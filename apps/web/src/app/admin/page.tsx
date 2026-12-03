import type { Metadata } from 'next';
import { PainelAdmin } from '@/components/PainelAdmin';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };

/**
 * Painel interno, para contas com papel admin. A página em si não tem dados: a lista vem do
 * navegador, com o token da conta, e a API recusa quem não for admin.
 * TODO: formulário de cadastro, marcação de trechos e agendamento.
 */
export default function Admin() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="font-serif text-3xl">Charadas</h1>
      <PainelAdmin />
    </main>
  );
}
