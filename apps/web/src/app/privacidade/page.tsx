import type { Metadata } from 'next';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = { title: 'Privacidade' };

// Rascunho. Revisar com alguém da área jurídica antes do lançamento (plano técnico, LGPD).
export default function Privacidade() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <Topo voltar>
        <h1 className="font-serif text-2xl">Privacidade</h1>
      </Topo>
      <ul className="mt-6 space-y-3 text-sm">
        {[
          'Jogar não exige conta. Seu aparelho recebe um código anônimo, guardado no navegador.',
          'Com conta, guardamos nome, e-mail e a senha cifrada, só para levar seu progresso entre aparelhos.',
          'Guardamos suas partidas e palpites, para mostrar sequência, histórico e estatísticas.',
          'Não guardamos seu IP. Ele só é usado na hora, para limitar tentativas.',
          'Não usamos rastreadores de terceiros.',
          'Estatísticas públicas são sempre agregadas: ninguém vê os seus dados.',
          'Você pode apagar tudo em Conta → Apagar meus dados.',
        ].map((t) => (
          <li key={t} className="flex gap-3 rounded-xl border border-linha bg-cartao p-3">
            <span aria-hidden className="mt-0.5 size-2 shrink-0 rounded-full bg-tinta" />
            {t}
          </li>
        ))}
      </ul>
    </main>
  );
}
