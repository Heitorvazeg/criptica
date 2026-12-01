/**
 * Risco "Resposta vaza pelo front" (plano técnico): a resposta só sai da API ao terminar.
 * Precisa do Postgres com o seed: pnpm db:up && pnpm db:migrate && pnpm db:seed
 */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/core/configurar-app';

describe('A resposta não vaza', () => {
  let app: INestApplication;
  const jogador = randomUUID();

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  afterAll(async () => {
    await request(app.getHttpServer()).delete('/v1/players/me').set('X-Player-Id', jogador);
    await app.close();
  });

  it('GET /v1/clues/today não traz resposta', async () => {
    const res = await request(app.getHttpServer()).get('/v1/clues/today').expect(200);
    expect(res.body).not.toHaveProperty('answer');
    expect(res.body).not.toHaveProperty('answerNorm');
    expect(res.body).not.toHaveProperty('annotations');
  });

  it('a partida só devolve a resposta depois de revelar', async () => {
    const { body: pista } = await request(app.getHttpServer()).get('/v1/clues/today');
    const inicio = await request(app.getHttpServer())
      .post('/v1/plays')
      .set('X-Player-Id', jogador)
      .send({ clueNumber: pista.number })
      .expect(201);
    expect(inicio.body.result).toBeNull();

    const fim = await request(app.getHttpServer())
      .post(`/v1/plays/${inicio.body.playId}/reveal`)
      .set('X-Player-Id', jogador)
      .expect(200);
    expect(fim.body.outcome).toBe('revealed');
    expect(fim.body.result.answer).toBeTruthy();
    expect(fim.body.result.stars).toBe(0);
  });

  it('palpite com tamanho errado é recusado com 422', async () => {
    const { body: pista } = await request(app.getHttpServer()).get('/v1/clues/today');
    const outro = randomUUID();
    const inicio = await request(app.getHttpServer())
      .post('/v1/plays')
      .set('X-Player-Id', outro)
      .send({ clueNumber: pista.number });
    await request(app.getHttpServer())
      .post(`/v1/plays/${inicio.body.playId}/guess`)
      .set('X-Player-Id', outro)
      .send({ guess: 'X' })
      .expect(422)
      .expect((res) =>
        expect(res.body).toMatchObject({ code: 'TAMANHO_ERRADO', tamanho: inicio.body.length }),
      );
    await request(app.getHttpServer()).delete('/v1/players/me').set('X-Player-Id', outro);
  });
});
