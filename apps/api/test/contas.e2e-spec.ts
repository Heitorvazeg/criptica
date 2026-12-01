/**
 * Contas: cadastro, login, refresh, logout, papéis e a ligação do jogador do aparelho à conta.
 * Precisa do Postgres com o seed: pnpm db:up && pnpm db:migrate && pnpm db:seed
 */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { RespostaSessao } from '@criptica/shared';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/core/configurar-app';
import { PrismaService } from '../src/database/prisma.service';

describe('Contas', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `teste-${randomUUID()}@exemplo.com`;
  const senha = 'senha-de-teste-123';
  const aparelho1 = randomUUID();
  const aparelho2 = randomUUID();
  let sessao: RespostaSessao;

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configurarApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    const user = await prisma.user.findUnique({ where: { email }, include: { player: true } });
    if (user?.player) await prisma.player.delete({ where: { id: user.player.id } });
    await prisma.user.deleteMany({ where: { email } });
    await prisma.player.deleteMany({ where: { id: { in: [aparelho1, aparelho2] } } });
    await app.close();
  });

  it('cadastro cria conta player e adota o jogador do aparelho', async () => {
    // o aparelho já jogou a pista de hoje sem conta
    const { body: hoje } = await http().get('/v1/clues/today');
    await http()
      .post('/v1/plays')
      .set('X-Player-Id', aparelho1)
      .send({ clueNumber: hoje.number })
      .expect(201);

    const res = await http()
      .post('/v1/auth/signup')
      .set('X-Player-Id', aparelho1)
      .send({ name: 'Teste', email: email.toUpperCase(), password: senha })
      .expect(201);
    sessao = res.body;
    expect(sessao.user).toMatchObject({ email, role: 'player' });
    expect(sessao.playerId).toBe(aparelho1);
    expect(sessao.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(sessao)).not.toContain('password');
  });

  it('e-mail repetido dá 409 EMAIL_EM_USO', async () => {
    await http()
      .post('/v1/auth/signup')
      .send({ name: 'Outro', email, password: senha })
      .expect(409)
      .expect((r) => expect(r.body.code).toBe('EMAIL_EM_USO'));
  });

  it('senha errada dá 401 CREDENCIAIS_INVALIDAS (mesma resposta para e-mail inexistente)', async () => {
    const errada = await http()
      .post('/v1/auth/login')
      .send({ email, password: 'nao-e-essa' })
      .expect(401);
    const inexistente = await http()
      .post('/v1/auth/login')
      .send({ email: `nada-${randomUUID()}@x.com`, password: 'nao-e-essa' })
      .expect(401);
    expect(errada.body.code).toBe('CREDENCIAIS_INVALIDAS');
    expect(inexistente.body.message).toBe(errada.body.message);
  });

  it('login em outro aparelho devolve o jogador da conta e traz as partidas anônimas', async () => {
    const { body: arquivo } = await http().get('/v1/clues/1');
    await http()
      .post('/v1/plays')
      .set('X-Player-Id', aparelho2)
      .send({ clueNumber: arquivo.number })
      .expect(201);

    const res = await http()
      .post('/v1/auth/login')
      .set('X-Player-Id', aparelho2)
      .send({ email, password: senha })
      .expect(200);
    expect(res.body.playerId).toBe(aparelho1);

    const partidas = await prisma.play.count({ where: { playerId: aparelho1 } });
    expect(partidas).toBe(2);
    expect(await prisma.player.findUnique({ where: { id: aparelho2 } })).toBeNull();
  });

  it('/auth/me exige token e devolve a conta', async () => {
    await http()
      .get('/v1/auth/me')
      .expect(401)
      .expect((r) => expect(r.body.code).toBe('NAO_AUTENTICADO'));
    await http().get('/v1/auth/me').set('Authorization', 'Bearer lixo').expect(401);
    const me = await http()
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${sessao.accessToken}`)
      .expect(200);
    expect(me.body).toMatchObject({ email, role: 'player' });
  });

  it('rotas abertas seguem funcionando sem token', async () => {
    await http().get('/v1/clues/today').expect(200);
  });

  it('admin: conta player não entra; conta admin entra', async () => {
    const auth = { Authorization: `Bearer ${sessao.accessToken}` };
    await http().get('/v1/admin/clues').set(auth).expect(401);
    await prisma.user.update({ where: { email }, data: { role: 'admin' } });
    await http().get('/v1/admin/clues').set(auth).expect(200);
  });

  it('refresh renova; depois do logout, não', async () => {
    const r = await http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: sessao.refreshToken })
      .expect(200);
    expect(r.body.accessToken).toBeTruthy();
    await http().post('/v1/auth/logout').send({ refreshToken: sessao.refreshToken }).expect(204);
    await http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: sessao.refreshToken })
      .expect(401)
      .expect((res) => expect(res.body.code).toBe('SESSAO_INVALIDA'));
  });

  it('trocar a versão da credencial derruba o access token', async () => {
    await prisma.user.update({ where: { email }, data: { credentialVersion: { increment: 1 } } });
    await http()
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${sessao.accessToken}`)
      .expect(401);
  });
});
