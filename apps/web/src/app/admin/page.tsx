import type { Metadata } from 'next';
import { API_INTERNA } from '@/lib/config';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

interface LinhaPista {
  number: number;
  publishDate: string | null;
  text: string;
  enumeration: string;
  answer: string;
  difficulty: number;
  status: string;
}

/**
 * Painel interno. A chave de API fica no servidor do Next e nunca vai ao navegador.
 * TODO: formulário de cadastro, marcação de trechos e agendamento.
 */
export default async function Admin() {
  let pistas: LinhaPista[] = [];
  let erro = '';
  try {
    const res = await fetch(`${API_INTERNA}/v1/admin/clues`, {
      headers: { 'X-Api-Key': process.env.ADMIN_API_KEY ?? '' },
      cache: 'no-store',
    });
    if (res.ok) pistas = (await res.json()) as LinhaPista[];
    else erro = `API respondeu ${res.status}`;
  } catch {
    erro = 'API indisponível';
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="font-serif text-3xl">Charadas</h1>
      {erro && <p className="mt-2 text-lapis">{erro}</p>}
      <table className="mt-4 w-full border-collapse overflow-hidden rounded-xl bg-cartao text-sm">
        <thead className="bg-tinta text-left text-white">
          <tr>
            <th className="p-2">#</th>
            <th className="p-2">Data</th>
            <th className="p-2">Charada</th>
            <th className="p-2">Resposta</th>
            <th className="p-2">Nível</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {pistas.map((p) => (
            <tr key={p.number} className="border-b border-linha">
              <td className="p-2">{p.number}</td>
              <td className="p-2">{p.publishDate?.slice(0, 10) ?? '—'}</td>
              <td className="p-2 font-serif">
                {p.text} {p.enumeration}
              </td>
              <td className="p-2 font-semibold">{p.answer}</td>
              <td className="p-2">{p.difficulty}</td>
              <td className="p-2">{p.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
