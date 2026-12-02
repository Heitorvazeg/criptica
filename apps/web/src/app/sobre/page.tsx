import type { Metadata } from 'next';
import Link from 'next/link';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = { title: 'Sobre nós' };

// TODO: texto provisório. Trocar pela história de quem faz o jogo.
export default function Sobre() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Topo voltar>
        <h1 className="font-serif text-2xl">
          <span className="grifo" data-on="true">
            Sobre nós
          </span>
        </h1>
      </Topo>
      <p className="mt-6 font-serif text-lg leading-relaxed">
        A CRÍPTICA publica uma charada críptica por dia, em português. Cada charada é uma frase
        comum que, grifada do jeito certo, revela outra coisa.
      </p>
      <p className="mt-3 text-lapis">
        Charadas crípticas são tradição nas palavras cruzadas em inglês. Aqui elas são escritas
        direto em português, com os jogos de palavras que a nossa língua permite: anagramas,
        palavras escondidas, sons parecidos e muito mais.
      </p>

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        <Link href="/como-jogar" className="cartao-link rounded-xl p-4">
          <span className="block text-xs text-lapis">Primeira vez?</span>
          <span className="font-semibold">Aprenda a jogar</span>
        </Link>
        <Link href="/privacidade" className="cartao-link rounded-xl p-4">
          <span className="block text-xs text-lapis">Seus dados</span>
          <span className="font-semibold">Como cuidamos deles</span>
        </Link>
      </div>
    </main>
  );
}
