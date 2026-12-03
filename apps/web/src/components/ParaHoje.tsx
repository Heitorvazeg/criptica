'use client';

import { FUSO_JOGO } from '@criptica/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useUsuario } from '@/lib/sessao';
import { useRecentes } from './DiasRecentes';

const traco = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Atalho para a conta. Anônimo, convida a criar uma; logado, leva ao progresso. */
export function ConviteConta() {
  const usuario = useUsuario();

  return (
    <Link
      href="/conta"
      className="cartao-link flex items-center gap-3.5 rounded-xl bg-[color-mix(in_srgb,var(--color-papel)_60%,var(--color-linha))] px-4 py-4"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden className="shrink-0" {...traco}>
        <circle cx="12" cy="12" r="9.2" />
        <circle cx="12" cy="10" r="3.2" />
        <path d="M6.4 18.6c1.2-2.3 3.3-3.6 5.6-3.6s4.4 1.3 5.6 3.6" />
      </svg>
      <span className="flex-1 text-sm text-lapis">
        {usuario
          ? 'Veja seu progresso na sua conta'
          : 'Crie uma conta para acompanhar seu progresso'}
      </span>
      <span className="font-serif text-lg font-bold italic">
        <span className="grifo" data-on="true">
          {usuario ? 'conta' : 'criar'}
        </span>
      </span>
    </Link>
  );
}

/** Milissegundos até a meia-noite no fuso do jogo, quando sai a próxima charada. */
function msAteProxima(agora: Date): number {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: FUSO_JOGO,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(agora)
      .map((p) => [p.type, Number(p.value)]),
  ) as Record<string, number>;
  const passados = ((partes.hour ?? 0) * 60 + (partes.minute ?? 0)) * 60 + (partes.second ?? 0);
  return (86400 - passados) * 1000 - agora.getMilliseconds();
}

function formatar(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [h, m, s % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

/** Contagem regressiva para a próxima charada (meia-noite de Brasília). */
export function ProximaCharada() {
  const [restante, setRestante] = useState<number | null>(null);

  useEffect(() => {
    const tique = () => setRestante(msAteProxima(new Date()));
    tique();
    const id = setInterval(tique, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-lapis">
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden {...traco}>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9.5 3h5" />
      </svg>
      Próxima charada em
      <span className="font-semibold tabular-nums text-grafite">
        {restante === null ? '--:--:--' : formatar(restante)}
      </span>
    </p>
  );
}

/** Uma charada recente que o jogador ainda não abriu, para quem quer jogar mais. */
export function SugestaoAcervo() {
  const { data, hojeIso } = useRecentes();
  const pendente = (data ?? [])
    .filter((it) => it.publishDate < hojeIso && it.outcome === null)
    .at(-1);
  if (!pendente) return null;

  const dia = new Date(`${pendente.publishDate}T12:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <Link
      href={`/charada/${pendente.number}`}
      className="cartao-link flex items-center gap-3.5 rounded-xl px-4 py-4"
    >
      <span className="caixa h-8 w-7 shrink-0 border-grafite text-xs">
        {new Date(`${pendente.publishDate}T12:00:00`).getDate()}
      </span>
      <span className="flex-1">
        <span className="block text-xs text-lapis">Do acervo · você ainda não jogou</span>
        <span className="font-semibold">
          Charada #{String(pendente.number).padStart(3, '0')} · {dia}
        </span>
      </span>
      <span className="text-sm font-semibold text-tinta">Jogar →</span>
    </Link>
  );
}
