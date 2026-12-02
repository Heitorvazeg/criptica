'use client';

import type { ItemArquivo } from '@criptica/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api-cliente';

const SEMANA = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

/** Quanto mais estrelas, mais tinta (mesma escala da legenda). */
const cor = (it: ItemArquivo | undefined) =>
  !it?.outcome
    ? 'border-grafite'
    : it.outcome === 'revealed'
      ? 'border-dashed border-lapis text-lapis'
      : it.stars === 3
        ? 'border-transparent bg-tinta text-white'
        : it.stars === 2
          ? 'border-transparent bg-tinta/55 text-white'
          : 'border-transparent bg-tinta/20';

const LEGENDA = [
  { rotulo: '3★', classe: 'border-transparent bg-tinta' },
  { rotulo: '2★', classe: 'border-transparent bg-tinta/55' },
  { rotulo: '1★', classe: 'border-transparent bg-tinta/20' },
  { rotulo: 'Revelada', classe: 'border-dashed border-lapis' },
  { rotulo: 'Não jogada', classe: 'border-grafite' },
];

function Seta({
  dir,
  ...props
}: { dir: 'esq' | 'dir' } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="botao-caixa h-9 w-8 disabled:opacity-30" {...props}>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
        <path
          d={dir === 'esq' ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

/** Estrelas da charada dentro da caixa do dia (a cor já diz, as estrelas confirmam). */
function Estrelinhas({ item }: { item: ItemArquivo }) {
  if (!item.outcome)
    return (
      <span aria-hidden className="text-[8px] opacity-0">
        ★
      </span>
    );
  if (item.outcome === 'revealed')
    return (
      <span aria-hidden className="text-[8px] font-normal tracking-tight">
        revelada
      </span>
    );
  const n = item.stars ?? 0;
  return (
    <span aria-hidden className="text-[9px] tracking-[1px]">
      {'★'.repeat(n)}
      <span className="opacity-35">{'★'.repeat(3 - n)}</span>
    </span>
  );
}

/** Calendário do mês com as estrelas de cada charada. */
export function Calendario() {
  const hoje = new Date();
  const esteMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const [ref, setRef] = useState(esteMes);
  const mes = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
  const { data, isLoading } = useQuery({
    queryKey: ['arquivo', mes],
    queryFn: () => api.arquivo(mes),
  });

  const itens = data ?? [];
  const porDia = new Map(itens.map((i) => [Number(i.publishDate.slice(8, 10)), i]));
  const vazios = (ref.getDay() + 6) % 7; // semana começa na segunda
  const dias = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  const titulo = ref.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const mudar = (n: number) => setRef(new Date(ref.getFullYear(), ref.getMonth() + n, 1));
  const ehEsteMes = ref.getTime() === esteMes.getTime();

  const resolvidas = itens.filter((i) => i.outcome === 'solved').length;
  const estrelas = itens.reduce((s, i) => s + (i.stars ?? 0), 0);

  return (
    <section className="mt-6 rounded-2xl rounded-tr-none border border-linha bg-cartao p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <Seta dir="esq" onClick={() => mudar(-1)} aria-label="Mês anterior" />
        <div className="flex-1 text-center">
          <h2 className="font-serif text-xl first-letter:uppercase">{titulo}</h2>
          <p className="text-xs text-lapis" aria-live="polite">
            {isLoading
              ? 'Carregando…'
              : itens.length === 0
                ? 'Nenhuma charada neste mês'
                : `${resolvidas} de ${itens.length} resolvidas · ${estrelas} ★`}
          </p>
        </div>
        <Seta dir="dir" onClick={() => mudar(1)} disabled={ehEsteMes} aria-label="Próximo mês" />
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5" aria-busy={isLoading}>
        {SEMANA.map((d, i) => (
          <span key={i} className="pb-1 text-center text-[11px] font-semibold text-lapis">
            {d}
          </span>
        ))}
        {Array.from({ length: vazios }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: dias }, (_, i) => {
          const dia = i + 1;
          const item = porDia.get(dia);
          const ehHoje = ehEsteMes && dia === hoje.getDate();
          const base = 'caixa aspect-[1/1.3] content-center gap-0.5 text-sm leading-none';
          // Hoje ainda não jogada: caixa tracejada. Depois de jogar, pinta como os outros dias.
          if (ehHoje && !item?.outcome)
            return (
              <Link
                key={dia}
                href="/"
                aria-label={`Hoje, dia ${dia}`}
                className={`${base} border-dashed border-tinta text-tinta ring-3 ring-tinta-suave transition-transform hover:-translate-y-0.5`}
              >
                {dia}
              </Link>
            );
          return item ? (
            <Link
              key={dia}
              href={`/charada/${item.number}`}
              title={`Charada #${String(item.number).padStart(3, '0')}${item.stars !== null ? ` · ${item.stars} ★` : ''}`}
              aria-label={`Dia ${dia}, ${item.outcome ? `${item.stars ?? 0} estrelas` : 'não jogada'}`}
              className={`${base} ${cor(item)} ${ehHoje ? 'ring-3 ring-tinta-suave' : ''} transition-transform hover:-translate-y-0.5 hover:shadow-[0_2px_0_var(--color-grafite)]`}
            >
              {dia}
              <Estrelinhas item={item} />
            </Link>
          ) : (
            <span key={dia} className={`${base} border-linha bg-transparent text-linha`}>
              {dia}
            </span>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5 border-t border-linha pt-3 text-xs text-lapis">
        {LEGENDA.map((l) => (
          <li key={l.rotulo} className="flex items-center gap-1.5">
            <span className={`caixa h-3.5 w-3 rounded-[3px] ${l.classe}`} />
            {l.rotulo}
          </li>
        ))}
      </ul>
    </section>
  );
}
