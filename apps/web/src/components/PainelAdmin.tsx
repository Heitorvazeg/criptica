'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { admin, ErroApi } from '@/lib/api-cliente';
import { useUsuario } from '@/lib/sessao';

/** Painel interno: só para conta com papel admin. A API confere o papel em toda chamada. */
export function PainelAdmin() {
  const user = useUsuario();
  const ehAdmin = user?.role === 'admin';
  const {
    data: pistas = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['admin', 'pistas', user?.id],
    queryFn: admin.pistas,
    enabled: ehAdmin,
    retry: false,
  });

  if (!user) {
    return (
      <Aviso>
        Entre com uma conta de administrador para ver o painel.{' '}
        <Link href="/entrar?voltar=/admin" className="link-grifo">
          Entrar
        </Link>
      </Aviso>
    );
  }
  if (!ehAdmin || (error instanceof ErroApi && error.status === 401)) {
    return <Aviso>A conta {user.email} não tem acesso ao painel.</Aviso>;
  }

  return (
    <>
      {isLoading && <p className="mt-2 text-lapis">Carregando…</p>}
      {error && <p className="mt-2 text-lapis">Não foi possível carregar: {error.message}</p>}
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
    </>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 rounded-xl bg-cartao p-4 text-lapis">{children}</p>;
}
