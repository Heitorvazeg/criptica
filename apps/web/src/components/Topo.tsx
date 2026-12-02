import Link from 'next/link';
import { Icone } from './Logo';

/** Seta de voltar dentro de uma caixa de letra (ganha o grifo no hover). */
export function BotaoVoltar({ href = '/', rotulo = 'Voltar ao início' }) {
  return (
    <Link href={href} aria-label={rotulo} className="botao-caixa shrink-0">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
        <path
          d="M16 10H4.5M9.5 4.5 4 10l5.5 5.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}

/** Cadeado: atalho para a página de privacidade. */
export function BotaoPrivacidade() {
  return (
    <Link
      href="/privacidade"
      aria-label="Privacidade"
      title="Privacidade"
      className="botao-caixa h-9 w-8 shrink-0"
    >
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="4" y="8.5" width="12" height="8.5" rx="2" />
          <path d="M6.8 8.5V6.3a3.2 3.2 0 0 1 6.4 0v2.2" />
          <path d="M10 12v1.8" />
        </g>
      </svg>
    </Link>
  );
}

/**
 * Topo das páginas: voltar (opcional) à esquerda, conteúdo no meio,
 * privacidade e o ícone da marca no canto superior direito.
 */
export function Topo({
  voltar = false,
  children,
}: {
  voltar?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex items-center gap-3">
      {voltar && <BotaoVoltar />}
      <div className="min-w-0 flex-1">{children}</div>
      <BotaoPrivacidade />
      <Link
        href="/"
        aria-label="Início"
        className="shrink-0 transition-transform hover:-rotate-3 hover:scale-110"
      >
        <Icone />
      </Link>
    </header>
  );
}
