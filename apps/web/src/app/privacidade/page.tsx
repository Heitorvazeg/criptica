import type { Metadata } from 'next';
import { Rodape } from '@/components/Rodape';

export const metadata: Metadata = { title: 'Privacidade' };

// Rascunho. Revisar com alguém da área jurídica antes do lançamento (plano técnico, LGPD).
export default function Privacidade() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-3xl">Privacidade</h1>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
        <li>Não há login. Seu aparelho recebe um código anônimo, guardado no navegador.</li>
        <li>
          Guardamos suas partidas e palpites, para mostrar sequência, histórico e estatísticas do
          dia.
        </li>
        <li>Não guardamos seu IP. Ele só é usado na hora, para limitar tentativas.</li>
        <li>Não usamos rastreadores de terceiros.</li>
        <li>Estatísticas públicas são sempre agregadas: ninguém vê os seus dados.</li>
        <li>Você pode apagar tudo em Estatísticas → Apagar meus dados.</li>
      </ul>
      <Rodape />
    </main>
  );
}
