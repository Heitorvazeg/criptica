'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api-cliente';

const SEMANA = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

const cor = (s: number | null | undefined, revelada: boolean) =>
  revelada
    ? 'border-dashed'
    : s === 3
      ? 'bg-tinta text-white border-transparent'
      : s === 2
        ? 'bg-tinta/50 text-white border-transparent'
        : s === 1
          ? 'bg-tinta/20 border-transparent'
          : '';

/** Calendário do mês com as estrelas de cada pista. */
export function Calendario() {
  const hoje = new Date();
  const [ref, setRef] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const mes = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
  const { data, isLoading } = useQuery({
    queryKey: ['arquivo', mes],
    queryFn: () => api.arquivo(mes),
  });

  const porDia = new Map((data ?? []).map((i) => [Number(i.publishDate.slice(8, 10)), i]));
  const vazios = (ref.getDay() + 6) % 7; // semana começa na segunda
  const dias = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  const titulo = ref.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const mudar = (n: number) => setRef(new Date(ref.getFullYear(), ref.getMonth() + n, 1));

  return (
    <section className="mt-5">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => mudar(-1)}
          aria-label="Mês anterior"
          className="px-2 text-xl"
        >
          ←
        </button>
        <h2 className="font-serif text-xl first-letter:uppercase">{titulo}</h2>
        <button
          type="button"
          onClick={() => mudar(1)}
          aria-label="Próximo mês"
          className="px-2 text-xl"
        >
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5" aria-busy={isLoading}>
        {SEMANA.map((d, i) => (
          <span key={i} className="text-center text-xs text-lapis">
            {d}
          </span>
        ))}
        {Array.from({ length: vazios }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: dias }, (_, i) => {
          const dia = i + 1;
          const item = porDia.get(dia);
          const classe = `caixa aspect-[1/1.15] text-sm ${cor(item?.stars, item?.outcome === 'revealed')}`;
          return item ? (
            <Link
              key={dia}
              href={`/charada/${item.number}`}
              className={classe}
              aria-label={`Dia ${dia}, ${item.stars ?? 0} estrelas`}
            >
              {dia}
            </Link>
          ) : (
            <span key={dia} className={`${classe} text-linha`}>
              {dia}
            </span>
          );
        })}
      </div>
    </section>
  );
}
