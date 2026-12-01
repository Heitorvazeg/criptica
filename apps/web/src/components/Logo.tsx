const LETRAS = ['C', 'R', 'Í', 'P', 'T', 'I', 'C', 'A'];

/** Logo: caixas de letras com o Í grifado. Nome provisório. */
export function Logo({ tamanho = 20 }: { tamanho?: number }) {
  return (
    <span className="inline-flex gap-[3px]" aria-label="CRÍPTICA" role="img">
      {LETRAS.map((l, i) => (
        <span
          key={i}
          aria-hidden
          className={`caixa border-grafite text-grafite ${l === 'Í' ? 'caixa-grifada' : ''}`}
          style={{
            width: tamanho,
            height: tamanho * 1.15,
            fontSize: tamanho * 0.56,
            borderRadius: tamanho / 5,
          }}
        >
          {l}
        </span>
      ))}
    </span>
  );
}

/** Ícone do app: só a caixa do Í. */
export function Icone({ tamanho = 28 }: { tamanho?: number }) {
  return (
    <span
      aria-label="CRÍPTICA"
      role="img"
      className="caixa caixa-grifada border-grafite text-grafite"
      style={{
        width: tamanho,
        height: tamanho * 1.15,
        fontSize: tamanho * 0.56,
        borderRadius: tamanho / 5,
      }}
    >
      Í
    </span>
  );
}
