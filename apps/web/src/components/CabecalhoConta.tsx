import { Topo } from './Topo';

/** Topo das páginas de entrar e criar conta: voltar, título com grifo e o porquê da conta. */
export function CabecalhoConta({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Topo voltar />
      <header className="mt-8 text-center">
        <h1 className="font-serif text-3xl">
          <span className="grifo" data-on="true">
            {titulo}
          </span>
        </h1>
        <p className="mt-2 text-lapis">{children}</p>
      </header>
    </>
  );
}
