'use client';

import type { ItemArquivo } from '@criptica/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api-cliente';

const DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function mes(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Sequência: dias seguidos resolvidos, contando para trás a partir de ontem. */
function sequencia(itens: ItemArquivo[]): number {
  let n = 0;
  for (const it of [...itens].reverse()) {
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
  const antes = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const { data } = useQuery({
    queryKey: ['recentes', mes(agora)],
    queryFn: async () => [...(await api.arquivo(mes(antes))), ...(await api.arquivo(mes(agora)))],
  });
  const itens = data ?? [];
  const ultimos = itens.slice(-4).reverse();
  const seq = sequencia(itens);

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
          className="flex flex-col items-center gap-1.5 rounded-xl border border-linha bg-cartao py-3 text-sm font-semibold outline-2 -outline-offset-2 outline-tinta"
        >
          <span className="caixa h-8 w-7 border-dashed border-tinta text-xs text-tinta">?</span>Hoje
        </Link>
        {ultimos.map((it) => {
          const d = new Date(`${it.publishDate}T12:00:00`);
          return (
            <Link
              key={it.number}
              href={`/charada/${it.number}`}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-linha bg-cartao py-3 text-sm font-semibold"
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
          href="/arquivo"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-linha bg-cartao py-3 text-sm font-semibold"
        >
          <span className="caixa h-8 w-7 border-grafite text-xs">···</span>Ver todas
        </Link>
      </div>
    </>
  );
}
