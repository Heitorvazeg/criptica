import type { Metadata } from 'next';
import { ApagarDados } from '@/components/ApagarDados';
import { Rodape } from '@/components/Rodape';

export const metadata: Metadata = { title: 'Estatísticas' };

export default function Estatisticas() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-3xl">Estatísticas</h1>
      {/* TODO: sequência atual e recorde, distribuição de estrelas e pistas jogadas (precisa de uma rota de histórico na API) */}
      <p className="mt-2 text-lapis">
        Em breve: sua sequência, recorde e distribuição de estrelas.
      </p>
      <ApagarDados />
      <Rodape ativo="/estatisticas" />
    </main>
  );
}
