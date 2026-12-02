'use client';

const LINHAS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM⌫'];

/** Teclado na tela. Sem Ç nem acentos: a resposta ignora diacríticos. */
export function Teclado({
  onLetra,
  onApagar,
}: {
  onLetra: (l: string) => void;
  onApagar: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5" aria-label="Teclado">
      {LINHAS.map((linha) => (
        <div key={linha} className="flex justify-center gap-1.5">
          {linha.split('').map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => (k === '⌫' ? onApagar() : onLetra(k))}
              aria-label={k === '⌫' ? 'Apagar' : k}
              className={`h-11 ${k === '⌫' ? 'max-w-20 flex-[1.5]' : 'max-w-14 flex-1'} rounded-md border border-b-2 border-linha bg-cartao font-semibold transition-colors hover:border-tinta/40 hover:bg-tinta-suave active:translate-y-px`}
            >
              {k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
