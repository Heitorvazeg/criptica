'use client';

import { cadastroSchema, loginSchema, SENHA_MIN } from '@criptica/shared';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { conta, ErroApi } from '@/lib/api-cliente';

type Modo = 'entrar' | 'criar';

const MENSAGENS: Record<string, string> = {
  CREDENCIAIS_INVALIDAS: 'E-mail ou senha incorretos.',
  EMAIL_EM_USO: 'Já existe uma conta com este e-mail. Que tal entrar?',
  USUARIO_DESATIVADO: 'Esta conta está desativada.',
  LIMITE_REQUISICOES: 'Muitas tentativas. Espere um minuto e tente de novo.',
};

/** Formulário de entrar e de criar conta (mesmo visual, campos diferentes). */
export function FormConta({ modo }: { modo: Modo }) {
  const router = useRouter();
  const voltar = useSearchParams().get('voltar') ?? '/';
  const queryClient = useQueryClient();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const criar = modo === 'criar';

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro(null);
    const campos = Object.fromEntries(new FormData(e.currentTarget));
    if (criar && campos.password !== campos.confirmar) {
      setErro('As senhas não conferem.');
      return;
    }
    const r = (criar ? cadastroSchema : loginSchema).safeParse(campos);
    if (!r.success) {
      setErro(r.error.issues[0]?.message ?? 'Confira os campos.');
      return;
    }
    setEnviando(true);
    try {
      if (criar) await conta.cadastrar(r.data as Parameters<typeof conta.cadastrar>[0]);
      else await conta.entrar(r.data);
      // o jogador pode ter mudado (o da conta): descarta o que estava em cache
      queryClient.clear();
      router.push(voltar.startsWith('/') ? voltar : '/');
      router.refresh();
    } catch (err) {
      setErro(
        err instanceof ErroApi
          ? (MENSAGENS[err.code ?? ''] ?? err.message)
          : 'Não deu para conectar. Tente de novo.',
      );
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} noValidate className="mt-6 space-y-4">
      {criar && (
        <Campo
          rotulo="Nome"
          nome="name"
          autoComplete="nickname"
          placeholder="Como quer ser chamado"
        />
      )}
      <Campo rotulo="E-mail" nome="email" type="email" autoComplete="email" inputMode="email" />
      <Campo
        rotulo="Senha"
        nome="password"
        type="password"
        autoComplete={criar ? 'new-password' : 'current-password'}
        dica={criar ? `Pelo menos ${SENHA_MIN} caracteres.` : undefined}
      />
      {criar && (
        <Campo
          rotulo="Confirmar senha"
          nome="confirmar"
          type="password"
          autoComplete="new-password"
        />
      )}

      <p role="alert" aria-live="polite" className="min-h-5 text-sm text-[#a33a3a]">
        {erro}
      </p>

      <button type="submit" disabled={enviando} className="botao-primario w-full py-3">
        {enviando ? 'Um instante…' : criar ? 'Criar conta' : 'Entrar'}
      </button>

      <p className="text-center text-sm text-lapis">
        {criar ? (
          <>
            Já tem conta?{' '}
            <Link href={`/entrar?voltar=${encodeURIComponent(voltar)}`} className="link-grifo">
              Entrar
            </Link>
          </>
        ) : (
          <>
            Ainda não tem conta?{' '}
            <Link href={`/criar-conta?voltar=${encodeURIComponent(voltar)}`} className="link-grifo">
              Criar conta
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

function Campo({
  rotulo,
  nome,
  dica,
  ...props
}: { rotulo: string; nome: string; dica?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{rotulo}</span>
      <input
        name={nome}
        required
        className="mt-1 block w-full rounded-xl border border-linha bg-cartao px-4 py-3 outline-none transition-colors hover:border-tinta/50 focus:border-tinta focus:ring-2 focus:ring-tinta-suave"
        {...props}
      />
      {dica && <span className="mt-1 block text-xs text-lapis">{dica}</span>}
    </label>
  );
}
