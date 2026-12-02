import type { Metadata } from 'next';
import { Calendario } from '@/components/Calendario';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = { title: 'Arquivo' };

export default function Arquivo() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Topo voltar>
        <h1 className="font-serif text-2xl leading-tight">Arquivo</h1>
        <p className="truncate text-xs text-lapis">Todas as charadas já publicadas</p>
      </Topo>
      <Calendario />
      <p className="mt-4 text-center text-xs text-lapis">
        Charadas jogadas pelo arquivo mantêm as estrelas, mas não contam para a sequência.
      </p>
    </main>
  );
}
