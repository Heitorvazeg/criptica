import Link from 'next/link';

export default function NaoEncontrada() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-serif text-3xl">
        <span className="grifo" data-on="true">
          Nada grifado
        </span>{' '}
        por aqui
      </h1>
      <p className="mt-3 text-lapis">Essa pista não existe ou ainda não foi publicada.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-tinta underline">
        Ir para a pista de hoje
      </Link>
    </main>
  );
}
