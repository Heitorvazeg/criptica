'use client';

/** Caixas da resposta. Letras reveladas por dica ficam tracejadas, em tinta. */
export function Caixas({
  letras,
  reveladas,
  cursor,
  acertou,
  treme,
  onEscolher,
}: {
  letras: string[];
  reveladas: Set<number>;
  cursor: number;
  acertou: boolean;
  treme: boolean;
  onEscolher: (i: number) => void;
}) {
  const tam = letras.length > 9 ? 'h-11 w-9 text-lg' : 'h-13 w-11 text-2xl';
  return (
    <div
      className={`flex justify-center gap-1.5 ${treme ? 'treme' : ''}`}
      role="group"
      aria-label="Resposta"
    >
      {letras.map((l, i) => {
        const dada = reveladas.has(i);
        const atual = i === cursor && !acertou;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onEscolher(i)}
            aria-label={`Letra ${i + 1}${l ? `: ${l}` : ''}`}
            className={[
              'caixa',
              tam,
              l ? 'border-grafite' : '',
              dada ? 'border-dashed border-tinta text-tinta' : '',
              atual ? 'border-tinta ring-3 ring-tinta-suave' : '',
              dada || acertou ? 'cursor-default' : 'transition-colors hover:border-tinta',
              acertou ? 'virada' : '',
            ].join(' ')}
            style={acertou ? { animationDelay: `${i * 90}ms` } : undefined}
          >
            {l || ' '}
          </button>
        );
      })}
    </div>
  );
}
