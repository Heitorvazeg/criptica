'use client';

import type { ItemArquivo } from '@criptica/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api-cliente';

const DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function mes(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Charadas deste mês e do anterior, com o desfecho do jogador. A mesma chave serve a todos os
 * cartões da página inicial, então a busca acontece uma vez só.
 */
export function useRecentes() {
  const agora = new Date();
  const antes = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const consulta = useQuery({
    queryKey: ['recentes', mes(agora)],
    queryFn: async () => [...(await api.arquivo(mes(antes))), ...(await api.arquivo(mes(agora)))],
  });
  const hojeIso = `${mes(agora)}-${String(agora.getDate()).padStart(2, '0')}`;
  return { ...consulta, hojeIso };
}

/**
 * Sequência: dias seguidos resolvidos, contando para trás. A charada de hoje soma se já foi
 * resolvida; ainda não jogada, não quebra a sequência.
 */
function sequencia(passados: ItemArquivo[], deHoje: ItemArquivo | undefined): number {
  let n = deHoje?.outcome === 'solved' ? 1 : 0;
  if (deHoje?.outcome === 'revealed') return 0;
  for (const it of [...passados].reverse()) {
    if (it.outcome === 'solved') n++;
    else break;
  }
  return n;
}

const fundo = (s: number | null) =>
  s === 3
    ? 'bg-tinta text-white border-transparent'
    : s === 2
      ? 'bg-tinta/50 text-white border-transparent'
      : s === 1
        ? 'bg-tinta/20 border-transparent'
        : 'border-grafite';

/** Últimos dias e sequência. Dados do jogador, por isso carregados no cliente. */
export function DiasRecentes() {
  const agora = new Date();
  const { data, hojeIso } = useRecentes();
  const itens = data ?? [];
  const deHoje = itens.find((it) => it.publishDate === hojeIso);
  const passados = itens.filter((it) => it.publishDate < hojeIso);
  const ultimos = passados.slice(-4).reverse();
  const seq = sequencia(passados, deHoje);
  const estrelasHoje = deHoje?.outcome ? (deHoje.stars ?? 0) : null;

  return (
    <>
      <p className="mb-3.5 mt-6 text-center font-semibold">
        <span className="grifo" data-on="true">
          {seq > 0
            ? `Você está em ${seq} ${seq === 1 ? 'dia seguido' : 'dias seguidos'}`
            : 'Comece sua sequência hoje'}
        </span>
      </p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <Link
          href="/"
          className="flex flex-col items-center gap-1.5 cartao-link rounded-xl py-3 text-sm font-semibold outline-2 -outline-offset-2 outline-tinta"
        >
          {estrelasHoje === null ? (
            <span className="caixa h-8 w-7 border-dashed border-tinta text-xs text-tinta">?</span>
          ) : (
            <span className={`caixa h-8 w-7 text-xs ${fundo(estrelasHoje)}`}>
              {agora.getDate()}
            </span>
          )}
          Hoje
          {estrelasHoje !== null && (
            <span className="text-[10px] tracking-wider text-tinta">
              {'★'.repeat(estrelasHoje) + '☆'.repeat(3 - estrelasHoje)}
            </span>
          )}
        </Link>
        {ultimos.map((it) => {
          const d = new Date(`${it.publishDate}T12:00:00`);
          return (
            <Link
              key={it.number}
              href={`/charada/${it.number}`}
              className="flex flex-col items-center gap-1.5 cartao-link rounded-xl py-3 text-sm font-semibold"
            >
              <span className={`caixa h-8 w-7 text-xs ${fundo(it.stars)}`}>{d.getDate()}</span>
              {DIA[d.getDay()]}
              <span className="text-[10px] tracking-wider text-tinta">
                {it.stars !== null ? '★'.repeat(it.stars) + '☆'.repeat(3 - it.stars) : ' '}
              </span>
            </Link>
          );
        })}
        <Link
          href="/acervo"
          className="flex flex-col items-center gap-1.5 cartao-link rounded-xl py-3 text-sm font-semibold"
        >
          <span className="caixa h-8 w-7 border-grafite text-xs">···</span>Ver todas
        </Link>
      </div>
    </>
  );
}
