import Link from 'next/link';
import { LinkConta } from './LinkConta';

const LINKS = [
  { href: '/', rotulo: 'Hoje' },
  { href: '/arquivo', rotulo: 'Arquivo' },
  { href: '/estatisticas', rotulo: 'Estatísticas' },
  { href: '/como-jogar', rotulo: 'Como jogar' },
];

/** Navegação em texto simples no pé da página (sem barra flutuante). */
export function Rodape({ ativo }: { ativo?: string }) {
  return (
    <nav className="mt-10 flex flex-wrap justify-center gap-5 border-t border-linha py-5 text-sm">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={
            l.href === ativo ? 'font-semibold text-tinta' : 'text-lapis hover:text-grafite'
          }
        >
          {l.rotulo}
        </Link>
      ))}
      <Link href="/privacidade" className="text-lapis hover:text-grafite">
        Privacidade
      </Link>
      <LinkConta ativo={ativo === '/conta'} />
    </nav>
  );
}
