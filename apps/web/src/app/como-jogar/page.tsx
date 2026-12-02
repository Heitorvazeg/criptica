import type { Metadata } from 'next';
import { ComoJogar } from '@/components/ComoJogar';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = { title: 'Como jogar' };

export default function PaginaComoJogar() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Topo voltar>
        <h1 className="font-serif text-2xl leading-tight">Como jogar</h1>
        <p className="truncate text-xs text-lapis">Leia a charada do jeito certo</p>
      </Topo>
      <p className="mt-6 font-serif text-xl leading-snug">
        Uma charada críptica é uma frase comum que, grifada do jeito certo, revela outra coisa.
      </p>
      <ComoJogar />
    </main>
  );
}
