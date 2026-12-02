'use client';

import {
  feedbackJogador,
  NOME_TIPO,
  type DesempenhoRecorte,
  type EstatisticasJogador,
  type Feedback,
} from '@criptica/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ApagarDados } from '@/components/ApagarDados';
import { Topo } from '@/components/Topo';
import { api, conta } from '@/lib/api-cliente';
import { useUsuario } from '@/lib/sessao';

const NIVEL = ['Fácil', 'Médio', 'Difícil'];

function tempo(ms: number | null): string {
  if (ms === null) return '–';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}min${String(s % 60).padStart(2, '0')}`;
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const decimal = (n: number) => n.toFixed(1).replace('.', ',');

export default function Conta() {
  const user = useUsuario();
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    data: perfil,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['perfil', user?.id ?? 'anonimo'],
    queryFn: api.perfil,
  });

  const sair = async () => {
    await conta.sair();
    queryClient.clear();
    router.push('/');
    router.refresh();
  };

  const desde = perfil?.firstPlayedAt
    ? new Date(perfil.firstPlayedAt).toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <title>Conta · Críptica</title>
      <Topo voltar>
        <h1 className="font-serif text-2xl leading-tight">Sua conta</h1>
        <p className="truncate text-xs text-lapis">Seu jogo, em números</p>
      </Topo>

      {/* Quem é */}
      <section className="mt-6 flex items-center gap-4 rounded-2xl rounded-tr-none border border-linha bg-cartao p-4 shadow-sm">
        <span className="caixa caixa-grifada size-14 shrink-0 border-grafite font-serif text-2xl">
          {user ? user.name.trim()[0]?.toUpperCase() : '?'}
        </span>
        <div className="min-w-0 flex-1">
          {user ? (
            <>
              <p className="truncate font-serif text-xl">{user.name}</p>
              <p className="truncate text-sm text-lapis">{user.email}</p>
            </>
          ) : (
            <>
              <p className="font-serif text-xl">Jogando sem conta</p>
              <p className="text-sm text-lapis">
                Seu progresso fica só neste aparelho.{' '}
                <Link href="/criar-conta?voltar=/conta" className="link-grifo">
                  Criar conta
                </Link>{' '}
                ou{' '}
                <Link href="/entrar?voltar=/conta" className="link-grifo">
                  entrar
                </Link>
              </p>
            </>
          )}
          {desde && <p className="mt-0.5 text-xs text-lapis">Decifrando desde {desde}</p>}
        </div>
      </section>
      {user && (
        <div className="mt-2 flex items-center justify-end gap-2">
          {user.role === 'admin' && (
            <Link href="/admin" className="botao-secundario px-3 py-1.5 text-sm">
              Painel admin
            </Link>
          )}
          <button type="button" onClick={sair} className="botao-secundario px-3 py-1.5 text-sm">
            Sair deste aparelho
          </button>
        </div>
      )}

      {isLoading && <p className="py-16 text-center text-lapis">Lendo suas partidas…</p>}
      {isError && (
        <p className="py-16 text-center text-lapis">
          Não deu para carregar suas estatísticas agora.
        </p>
      )}
      {perfil && <Painel perfil={perfil} />}

      <ApagarDados />
    </main>
  );
}

function Painel({ perfil: p }: { perfil: EstatisticasJogador }) {
  const feedback = feedbackJogador(p);
  return (
    <>
      <section className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Numero
          valor={p.streak.current}
          rotulo={p.streak.current === 1 ? 'dia seguido' : 'dias seguidos'}
          destaque
        />
        <Numero valor={p.streak.best} rotulo="recorde" />
        <Numero valor={p.solved} rotulo={`resolvidas de ${p.played}`} />
        <Numero valor={p.totalStars} rotulo="estrelas" sufixo="★" />
      </section>
      <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl border border-linha bg-cartao px-4 py-3 text-sm sm:grid-cols-4">
        <Mini rotulo="Tempo mediano" valor={tempo(p.medianMs)} />
        <Mini rotulo="Mais rápida" valor={tempo(p.fastestMs)} />
        <Mini rotulo="Ajudas por charada" valor={p.avgHelps === null ? '–' : decimal(p.avgHelps)} />
        <Mini rotulo="Palpites errados" valor={String(p.wrongGuesses)} />
      </dl>

      <Secao titulo="A leitura do seu jogo">
        <div className="grid gap-2">
          {feedback.map((f) => (
            <CartaoFeedback key={f.titulo} f={f} />
          ))}
        </div>
        {p.played === 0 && (
          <Link href="/" className="botao-primario mt-3 block py-3 text-center">
            Resolver a charada de hoje
          </Link>
        )}
      </Secao>

      {p.played > 0 && (
        <>
          <Secao titulo="Estrelas" nota={`${p.played} partidas terminadas`}>
            <Barras
              linhas={[
                { rotulo: '★★★', valor: p.stars['3'] },
                { rotulo: '★★', valor: p.stars['2'] },
                { rotulo: '★', valor: p.stars['1'] },
                { rotulo: 'Revelada', valor: p.stars['0'] },
              ]}
              total={p.played}
            />
          </Secao>

          <Secao titulo="Por tipo de charada" nota="% resolvidas">
            <ul className="grid gap-2.5">
              {p.byType.map((t) => (
                <LinhaRecorte key={t.type} rotulo={NOME_TIPO[t.type]} r={t} />
              ))}
            </ul>
            <Link href="/como-jogar#tipos" className="link-grifo mt-3 inline-block text-sm">
              Rever os tipos de charada
            </Link>
          </Secao>

          <Secao titulo="Por nível">
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((n) => {
                const r = p.byDifficulty.find((d) => d.difficulty === n);
                return (
                  <div key={n} className="rounded-xl border border-linha bg-cartao p-3 text-center">
                    <span className="text-xs text-lapis">{NIVEL[n - 1]}</span>
                    <b className="block text-xl">{r ? `${pct(r.solved, r.played)}%` : '–'}</b>
                    <span className="text-xs text-lapis">
                      {r ? `${r.solved} de ${r.played}` : 'nenhuma ainda'}
                    </span>
                  </div>
                );
              })}
            </div>
          </Secao>

          <Secao titulo="Dicas que você abre" nota="em quantas partidas">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Dica cor="bg-def" rotulo="Definição" n={p.hintUsage.definition} />
              <Dica cor="bg-ind" rotulo="Indicador" n={p.hintUsage.trick} />
              <Dica cor="bg-mat" rotulo="Matéria-prima" n={p.hintUsage.fodder} />
              <Dica cor="bg-lig" rotulo="Letras" n={p.hintUsage.letters} />
            </div>
          </Secao>

          <Secao titulo="Últimas partidas">
            <ul className="grid grid-cols-1 gap-2">
              {p.recent.map((r) => (
                <li key={r.number} className="min-w-0">
                  <Link
                    href={`/charada/${r.number}`}
                    className="cartao-link flex items-center gap-3 rounded-xl p-3"
                  >
                    <span className="caixa h-10 w-9 shrink-0 border-grafite text-xs">
                      #{r.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif">
                        {r.text} <span className="text-lapis">{r.enumeration}</span>
                      </span>
                      <span className="text-xs text-lapis">
                        {r.types.map((t) => NOME_TIPO[t]).join(' + ')}
                        {r.durationMs !== null && r.outcome === 'solved'
                          ? ` · ${tempo(r.durationMs)}`
                          : ''}
                      </span>
                    </span>
                    <span
                      className="shrink-0 text-sm tracking-wider text-tinta"
                      aria-label={`${r.stars} estrelas`}
                    >
                      {r.outcome === 'revealed' ? (
                        <span className="text-xs text-lapis">revelada</span>
                      ) : (
                        <>
                          {'★'.repeat(r.stars)}
                          <span className="text-linha">{'★'.repeat(3 - r.stars)}</span>
                        </>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/acervo" className="link-grifo mt-3 inline-block text-sm">
              Ver todas no acervo
            </Link>
          </Secao>
        </>
      )}
    </>
  );
}

function Secao({
  titulo,
  nota,
  children,
}: {
  titulo: string;
  nota?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-xl">{titulo}</h2>
        {nota && <span className="text-xs text-lapis">{nota}</span>}
      </div>
      {children}
    </section>
  );
}

function Numero({
  valor,
  rotulo,
  sufixo,
  destaque,
}: {
  valor: number;
  rotulo: string;
  sufixo?: string;
  destaque?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 text-center ${destaque ? 'border-tinta bg-tinta-suave' : 'border-linha bg-cartao'}`}
    >
      <b className="block font-serif text-3xl leading-tight">
        {destaque && valor > 0 ? (
          <span className="grifo" data-on="true">
            {valor}
          </span>
        ) : (
          valor
        )}
        {sufixo && <span className="ml-0.5 text-xl text-tinta">{sufixo}</span>}
      </b>
      <span className="text-xs text-lapis">{rotulo}</span>
    </div>
  );
}

function Mini({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-lapis">{rotulo}</dt>
      <dd className="font-semibold">{valor}</dd>
    </div>
  );
}

const TOM: Record<Feedback['tom'], { cor: string; selo: string }> = {
  forte: { cor: 'bg-mat', selo: 'Ponto forte' },
  treinar: { cor: 'bg-ind', selo: 'Para treinar' },
  dica: { cor: 'bg-def', selo: 'Dica' },
};

function CartaoFeedback({ f }: { f: Feedback }) {
  const t = TOM[f.tom];
  return (
    <div className="flex gap-3 rounded-xl border border-linha bg-cartao p-3.5">
      <span aria-hidden className={`w-1.5 shrink-0 rounded-full ${t.cor}`} />
      <div>
        <span
          className={`inline-block rounded-[3px_6px_4px_7px] px-1.5 text-[11px] font-semibold ${t.cor}`}
        >
          {t.selo}
        </span>
        <p className="mt-1 font-serif text-lg leading-snug">{f.titulo}</p>
        <p className="text-sm text-lapis">{f.texto}</p>
      </div>
    </div>
  );
}

/** Barras horizontais de uma série só (tinta), com o número ao lado. */
function Barras({ linhas, total }: { linhas: { rotulo: string; valor: number }[]; total: number }) {
  return (
    <ul className="grid gap-2 rounded-xl border border-linha bg-cartao p-4">
      {linhas.map((l) => (
        <li
          key={l.rotulo}
          className="group grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3 text-sm"
          title={`${l.rotulo}: ${l.valor} (${pct(l.valor, total)}%)`}
        >
          <span className="text-tinta">{l.rotulo}</span>
          <span className="h-3 rounded-sm bg-papel">
            <span
              className="block h-full rounded-sm bg-tinta transition-opacity group-hover:opacity-80"
              style={{ width: `${pct(l.valor, total)}%`, minWidth: l.valor ? 4 : 0 }}
            />
          </span>
          <span className="text-right font-semibold">
            {l.valor} <span className="text-xs font-normal text-lapis">{pct(l.valor, total)}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function LinhaRecorte({ rotulo, r }: { rotulo: string; r: DesempenhoRecorte }) {
  const taxa = pct(r.solved, r.played);
  return (
    <li
      className="group rounded-xl border border-linha bg-cartao px-4 py-3"
      title={`${r.solved} de ${r.played} resolvidas · ${r.clean} sem ajuda`}
    >
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{rotulo}</span>
        <span className="text-xs text-lapis">
          {r.solved}/{r.played} · média {decimal(r.avgStars)} ★
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="h-2.5 flex-1 rounded-sm bg-papel">
          <span
            className="block h-full rounded-sm bg-tinta transition-opacity group-hover:opacity-80"
            style={{ width: `${taxa}%`, minWidth: r.solved ? 4 : 0 }}
          />
        </span>
        <span className="w-10 text-right text-sm font-semibold">{taxa}%</span>
      </div>
    </li>
  );
}

function Dica({ cor, rotulo, n }: { cor: string; rotulo: string; n: number }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-linha bg-cartao p-3">
      <span aria-hidden className={`size-6 shrink-0 -rotate-3 rounded-[4px_7px_5px_8px] ${cor}`} />
      <span className="leading-tight">
        <b className="block">{n}</b>
        <span className="text-xs text-lapis">{rotulo}</span>
      </span>
    </div>
  );
}
