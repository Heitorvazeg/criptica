import Link from 'next/link';
import { DiasRecentes } from '@/components/DiasRecentes';
import { Icone } from '@/components/Logo';
import { Rodape } from '@/components/Rodape';
import { pistaDeHoje } from '@/lib/api-servidor';

// Renderiza a cada requisição (nada pré-renderizado no build, quando a API ainda não existe).
// Não leva dados do jogador; a busca da pista fica 60 s no cache de dados (api-servidor.ts).
export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const pista = await pistaDeHoje();
  const data = pista
    ? new Date(`${pista.publishDate}T12:00:00`).toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <>
      <section className="border-b border-linha bg-[repeating-linear-gradient(to_bottom,transparent_0_31px,var(--color-pauta)_31px_32px)] bg-[color-mix(in_srgb,var(--color-papel)_70%,var(--color-tinta-suave))] px-4 pb-8 pt-5">
        <div className="mx-auto max-w-xl">
          <header className="mb-6 flex items-center justify-between">
            <Link href="/como-jogar" className="text-sm font-semibold">
              <span className="grifo" data-on="true">
                Como jogar
              </span>
            </Link>
            <Icone />
          </header>

          <div className="rounded-2xl rounded-tr-none border border-linha bg-cartao px-5 pb-5 pt-6 text-center shadow-sm">
            <h1 className="mb-3 font-serif text-2xl font-semibold">Charada de hoje</h1>
            {pista ? (
              <>
                <p className="mx-auto mb-5 max-w-md font-serif text-[clamp(21px,5vw,26px)] leading-snug">
                  {pista.text} <span className="text-lapis">{pista.enumeration}</span>
                </p>
                <Link
                  href={`/charada/${pista.number}`}
                  className="inline-block min-w-48 rounded-xl bg-tinta px-6 py-3 font-semibold text-white"
                >
                  Decifrar
                </Link>
                <p className="mt-3 text-sm text-lapis">
                  Charada #{String(pista.number).padStart(3, '0')} · {data} · por {pista.author}
                </p>
              </>
            ) : (
              <p className="py-6 text-lapis">
                A charada de hoje ainda não chegou. Volte daqui a pouco.
              </p>
            )}
          </div>

          <DiasRecentes />
        </div>
      </section>

      <main className="mx-auto max-w-xl px-4 pt-6">
        <h2 className="mb-3 font-semibold">Para hoje</h2>
        <Link
          href="/como-jogar"
          className="flex gap-3.5 rounded-xl border border-linha bg-cartao p-4"
        >
          <span className="caixa size-8 shrink-0 border-grafite text-sm">?</span>
          <span>
            <span className="block text-xs text-lapis">Como jogar · aprenda o anagrama</span>
            <span className="font-serif text-lg">
              <span className="grifo" data-role="fodder" data-on="true">
                Amor
              </span>{' '}
              <span className="grifo" data-role="indicator" data-on="true">
                bagunçado
              </span>{' '}
              na{' '}
              <span className="grifo" data-role="definition" data-on="true">
                capital italiana
              </span>{' '}
              (4)
            </span>
          </span>
        </Link>
        <Rodape ativo="/" />
      </main>
    </>
  );
}
