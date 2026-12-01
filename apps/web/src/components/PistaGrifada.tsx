import type { Papel } from '@criptica/shared';

export interface Trecho {
  span: string;
  role: Papel;
}

interface Pedaco {
  texto: string;
  role?: Papel;
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Quebra a pista em pedaços marcados. Procura cada trecho como palavra inteira
 * ("e" não casa dentro de "Estrela") e sem sobrepor trechos já marcados.
 */
export function marcar(texto: string, trechos: Trecho[]): Pedaco[] {
  const usados: { ini: number; fim: number; role: Papel }[] = [];
  for (const t of trechos) {
    const re = new RegExp(`(?<!\\p{L})${escapar(t.span)}(?!\\p{L})`, 'gu');
    for (const m of texto.matchAll(re)) {
      const ini = m.index ?? 0;
      const fim = ini + m[0].length;
      if (usados.every((u) => fim <= u.ini || ini >= u.fim)) {
        usados.push({ ini, fim, role: t.role });
        break;
      }
    }
  }
  usados.sort((a, b) => a.ini - b.ini);
  const pedacos: Pedaco[] = [];
  let pos = 0;
  for (const u of usados) {
    if (u.ini > pos) pedacos.push({ texto: texto.slice(pos, u.ini) });
    pedacos.push({ texto: texto.slice(u.ini, u.fim), role: u.role });
    pos = u.fim;
  }
  if (pos < texto.length) pedacos.push({ texto: texto.slice(pos) });
  return pedacos;
}

/** Pista com os trechos grifados nas cores de cada peça. */
export function PistaGrifada({
  texto,
  enumeracao,
  trechos,
  className = '',
}: {
  texto: string;
  enumeracao: string;
  trechos: Trecho[];
  className?: string;
}) {
  return (
    <p className={`font-serif ${className}`}>
      {marcar(texto, trechos).map((p, i) =>
        p.role ? (
          <span key={i} className="grifo" data-role={p.role} data-on="true">
            {p.texto}
          </span>
        ) : (
          <span key={i}>{p.texto}</span>
        ),
      )}{' '}
      <span className="text-lapis text-[0.85em]">{enumeracao}</span>
    </p>
  );
}
