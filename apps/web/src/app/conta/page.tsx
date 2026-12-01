'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CabecalhoConta } from '@/components/CabecalhoConta';
import { Rodape } from '@/components/Rodape';
import { conta } from '@/lib/api-cliente';
import { useUsuario } from '@/lib/sessao';

export default function Conta() {
  const user = useUsuario();
  const router = useRouter();
  const queryClient = useQueryClient();

  const sair = async () => {
    await conta.sair();
    queryClient.clear();
    router.push('/');
    router.refresh();
  };

  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <title>Conta · CRÍPTICA</title>
      <CabecalhoConta titulo="Sua conta">
        Progresso salvo e sincronizado entre aparelhos.
      </CabecalhoConta>

      {user ? (
        <section className="mt-6 rounded-xl border border-linha bg-cartao px-5 py-4">
          <p className="font-serif text-xl">{user.name}</p>
          <p className="text-sm text-lapis">{user.email}</p>
          {user.role === 'admin' && (
            <p className="mt-2 text-sm">
              <span className="grifo" data-role="indicator" data-on="true">
                Admin
              </span>{' '}
              <Link href="/admin" className="text-tinta underline">
                abrir painel
              </Link>
            </p>
          )}
          <button
            type="button"
            onClick={sair}
            className="mt-4 w-full rounded-xl border border-linha bg-cartao py-3 font-semibold"
          >
            Sair deste aparelho
          </button>
        </section>
      ) : (
        <p className="mt-6 text-center">
          Você está jogando sem conta.{' '}
          <Link href="/entrar?voltar=/conta" className="font-semibold text-tinta">
            Entrar
          </Link>{' '}
          ou{' '}
          <Link href="/criar-conta?voltar=/conta" className="font-semibold text-tinta">
            criar conta
          </Link>
          .
        </p>
      )}
      <Rodape ativo="/conta" />
    </main>
  );
}
