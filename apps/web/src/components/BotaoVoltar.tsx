'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { temTelaAnterior } from '@/lib/navegacao';

/**
 * Seta de voltar dentro de uma caixa de letra (ganha o grifo no hover).
 * Volta para a tela anterior do site; sem tela anterior (entrou pela URL), vai ao início.
 */
export function BotaoVoltar() {
  const router = useRouter();
  return (
    <Link
      href="/"
      aria-label="Voltar"
      className="botao-caixa shrink-0"
      onClick={(e) => {
        if (!temTelaAnterior()) return; // segue o link para o início
        e.preventDefault();
        router.back();
      }}
    >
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
