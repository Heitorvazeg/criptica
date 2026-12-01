import Link from 'next/link';
import { Icone } from './Logo';

/** Topo das páginas de conta: ícone, título com grifo e o porquê da conta. */
export function CabecalhoConta({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <header className="text-center">
      <Link href="/" aria-label="Voltar ao início" className="inline-block">
        <Icone tamanho={40} />
      </Link>
      <h1 className="mt-4 font-serif text-3xl">
        <span className="grifo" data-on="true">
          {titulo}
        </span>
      </h1>
      <p className="mt-2 text-lapis">{children}</p>
    </header>
  );
}
