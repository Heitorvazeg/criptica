import type { Metadata } from 'next';
import { Calendario } from '@/components/Calendario';
import { Rodape } from '@/components/Rodape';

export const metadata: Metadata = { title: 'Arquivo' };

export default function Arquivo() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-3xl">Arquivo</h1>
      <p className="text-sm text-lapis">Cada dia é uma caixa. Quanto mais estrelas, mais tinta.</p>
      <Calendario />
      <p className="mt-3 text-sm text-lapis">
        Charadas jogadas pelo arquivo mantêm as estrelas, mas não contam para a sequência.
      </p>
      <Rodape ativo="/arquivo" />
    </main>
  );
}
