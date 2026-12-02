import type { Metadata } from 'next';
import Link from 'next/link';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = { title: 'Privacidade' };

const BLOCOS: { letra: string; cor: string; titulo: string; itens: string[] }[] = [
  {
    letra: 'G',
    cor: 'bg-def',
    titulo: 'O que guardamos',
    itens: [
      'Um código anônimo deste aparelho, guardado no navegador. Jogar não exige conta.',
      'Suas partidas e palpites, para mostrar sequência, estrelas e o seu perfil.',
      'Com conta: nome, e-mail e a senha cifrada, só para levar seu progresso entre aparelhos.',
    ],
  },
  {
    letra: 'N',
    cor: 'bg-mat',
    titulo: 'O que não guardamos',
    itens: [
      'Seu IP: ele só é usado na hora, para limitar tentativas.',
      'Rastreadores de terceiros ou anúncios.',
      'Nada que mostre seus dados para outras pessoas: estatísticas públicas são sempre agregadas.',
    ],
  },
  {
    letra: 'V',
    cor: 'bg-ind',
    titulo: 'O que você pode fazer',
    itens: [
      'Apagar tudo a qualquer momento: partidas, palpites e sequência.',
      'Jogar sem conta, para sempre, se preferir.',
    ],
  },
];

// Rascunho. Revisar com alguém da área jurídica antes do lançamento (plano técnico, LGPD).
export default function Privacidade() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Topo voltar>
        <h1 className="font-serif text-2xl leading-tight">Privacidade</h1>
        <p className="truncate text-xs text-lapis">Como cuidamos dos seus dados</p>
      </Topo>

      <div className="pautado mt-6 rounded-2xl rounded-tr-none border border-linha bg-cartao px-5 py-4 font-serif text-[clamp(20px,5vw,24px)] shadow-sm">
        Guardamos{' '}
        <span className="grifo" data-on="true">
          só o necessário
        </span>{' '}
        para o jogo funcionar. Nada mais.
      </div>

      <div className="mt-6 grid gap-3">
        {BLOCOS.map((b) => (
          <section key={b.titulo} className="rounded-xl border border-linha bg-cartao p-4">
            <h2 className="flex items-center gap-3 font-serif text-lg">
              <span className="caixa relative isolate h-8 w-7 shrink-0 border-grafite font-sans text-sm">
                <span
                  aria-hidden
                  className={`absolute inset-x-[-14%] top-[42%] -z-10 h-[34%] -rotate-6 rounded-[2px_5px_3px_6px] ${b.cor}`}
                />
                {b.letra}
              </span>
              {b.titulo}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {b.itens.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <span aria-hidden className={`mt-1.5 size-2 shrink-0 rounded-sm ${b.cor}`} />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-grafite bg-cartao p-4 shadow-[0_3px_0_var(--color-grafite)]">
        <p className="text-sm">
          <b className="block font-serif text-lg font-normal">Quer apagar seus dados?</b>
          Fica na sua conta, em &quot;Seus dados&quot;.
        </p>
        <Link href="/conta#dados" className="botao-primario px-4 py-2.5 text-sm">
          Ir para Seus dados
        </Link>
      </div>
    </main>
  );
}
