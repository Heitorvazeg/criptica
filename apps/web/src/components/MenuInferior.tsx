'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUsuario } from '@/lib/sessao';

/** Telas que já ocupam o pé da página (teclado do jogo) ou não são do jogador. */
const ESCONDER_EM = ['/charada/', '/admin'];

const traco = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Resolver: a caixa de letra da marca. Ativa, ganha o grifo por cima da caixa, como no logo. */
function IconeResolver({ ativo }: { ativo: boolean }) {
  return (
    <span
      className="caixa marca-icone h-[26px] w-[23px] rounded-[5px] border-current text-[14px] leading-none"
      data-on={ativo}
    >
      Í
    </span>
  );
}

function IconeConta(_: { ativo: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden {...traco}>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6" />
    </svg>
  );
}

/** Sobre nós: caderno aberto, com pauta. */
function IconeSobre(_: { ativo: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden {...traco}>
      <path d="M12 6.5C10 5 7.2 4.6 3.5 5v13.5c3.7-.4 6.5 0 8.5 1.5 2-1.5 4.8-1.9 8.5-1.5V5c-3.7-.4-6.5 0-8.5 1.5Z" />
      <path d="M12 6.5V20" />
      <path d="M6 9.2c1.3-.1 2.6 0 3.6.4M6 12.4c1.3-.1 2.6 0 3.6.4M14.4 9.6c1-.4 2.3-.5 3.6-.4" />
    </svg>
  );
}

/** Menu flutuante no pé da tela: Resolver, Conta e Sobre nós. */
export function MenuInferior() {
  const caminho = usePathname();
  const user = useUsuario();
  if (ESCONDER_EM.some((p) => caminho.startsWith(p))) return null;

  const itens = [
    { href: '/', rotulo: 'Resolver', Icone: IconeResolver, ativo: caminho === '/' },
    {
      href: user ? '/conta' : '/entrar',
      rotulo: 'Conta',
      Icone: IconeConta,
      ativo: ['/conta', '/entrar', '/criar-conta'].includes(caminho),
    },
    { href: '/sobre', rotulo: 'Sobre nós', Icone: IconeSobre, ativo: caminho === '/sobre' },
  ];

  return (
    <>
      {/* Espaço para o conteúdo não ficar escondido atrás do menu */}
      <div aria-hidden className="h-28" />
      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-4"
      >
        <ul className="flex gap-1 rounded-[1.75rem] border-[1.5px] border-grafite bg-cartao/95 p-1.5 shadow-[0_3px_0_var(--color-grafite),0_12px_28px_-12px_rgb(31_29_36/0.35)] backdrop-blur">
          {itens.map(({ href, rotulo, Icone, ativo }) => (
            <li key={rotulo}>
              <Link
                href={href}
                aria-current={ativo ? 'page' : undefined}
                className={`group flex w-[5.5rem] flex-col items-center gap-1 rounded-[1.35rem] px-2 pb-1.5 pt-2 text-xs transition-colors ${
                  ativo
                    ? 'bg-tinta-suave font-semibold text-tinta'
                    : 'text-lapis hover:bg-papel hover:text-grafite'
                }`}
              >
                <span
                  className={`grid h-7 place-items-center transition-transform duration-200 group-hover:-translate-y-0.5 ${Icone === IconeResolver ? '' : 'marca-icone'}`}
                  data-on={ativo}
                >
                  <Icone ativo={ativo} />
                </span>
                {rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
