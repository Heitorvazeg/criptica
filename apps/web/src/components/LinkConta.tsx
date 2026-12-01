'use client';

import Link from 'next/link';
import { useUsuario } from '@/lib/sessao';

/** "Entrar" para anônimo; primeiro nome para quem tem conta. */
export function LinkConta({ ativo }: { ativo?: boolean }) {
  const user = useUsuario();
  return (
    <Link
      href={user ? '/conta' : '/entrar'}
      className={ativo ? 'font-semibold text-tinta' : 'text-lapis hover:text-grafite'}
    >
      {user ? user.name.split(' ')[0] : 'Entrar'}
    </Link>
  );
}
