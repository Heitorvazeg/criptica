'use client';

import {
  estrelas,
  NOME_TIPO,
  type ConteudoDica,
  type EstadoPartida,
  type PistaPublica,
} from '@criptica/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, ErroApi } from '@/lib/api-cliente';
import { Caixas } from './Caixas';
import { Icone } from './Logo';
import { PistaGrifada, type Trecho } from './PistaGrifada';
import { Teclado } from './Teclado';

const ROTULO_DEGRAU = ['1 · definição', '2 · truque', '3 · matéria-prima'];
const PERGUNTA_DEGRAU = ['Onde está a definição?', 'Qual é o truque?', 'Com o que eu trabalho?'];
const COR_DEGRAU = ['bg-def', 'bg-ind', 'bg-mat'];

/** Trechos grifados pelas dicas já usadas (o degrau 3 também mostra as trocas). */
function trechosDasDicas(dicas: ConteudoDica[]): Trecho[] {
  return dicas.flatMap((d): Trecho[] => {
    if (d.step === 1) return d.spans.map((span) => ({ span, role: 'definition' }));
    if (d.step === 2) return d.spans.map((span) => ({ span, role: 'indicator' }));
    return d.spans.map((s) => ({ span: s.span, role: 'fodder' }));
  });
}

function textoDaDica(d: ConteudoDica | undefined): React.ReactNode {
  if (!d) return ' ';
  if (d.step === 1) return 'A definição está grifada e sublinhada.';
  if (d.step === 2)
    return (
      <>
        Tipo: <b>{d.types.map((t) => NOME_TIPO[t]).join(' + ')}</b>. {d.text}
      </>
    );
  return d.text;
}

export function Jogo({ pista }: { pista: PistaPublica }) {
  const [estado, setEstado] = useState<EstadoPartida | null>(null);
  const [letras, setLetras] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [aviso, setAviso] = useState(' ');
  const [treme, setTreme] = useState(false);
  const [painel, setPainel] = useState(false);

  const reveladas = useMemo(() => new Set(estado?.letters.map((l) => l.position)), [estado]);
  const terminou = !!estado?.outcome;

  // Cria ou retoma a partida (a API é a fonte da verdade)
  const inicio = useMutation({
    mutationFn: () => api.iniciarPartida(pista.number),
    onSuccess: (e) => {
      setEstado(e);
      const base = Array<string>(e.length).fill('');
      for (const l of e.letters) base[l.position] = l.letter;
      setLetras(base);
      setCursor(base.findIndex((x, i) => !x && !e.letters.some((l) => l.position === i)));
    },
  });
  const iniciar = inicio.mutate;
  useEffect(() => iniciar(), [iniciar]);

  const proxLivre = useCallback(
    (de: number, ls: string[]) => {
      for (let i = de; i < ls.length; i++) if (!reveladas.has(i) && !ls[i]) return i;
      for (let i = de; i < ls.length; i++) if (!reveladas.has(i)) return i;
      return ls.length;
    },
    [reveladas],
  );

  const digitar = useCallback(
    (l: string) => {
      if (terminou) return;
      setLetras((atual) => {
        let pos = cursor;
        while (pos < atual.length && reveladas.has(pos)) pos++;
        if (pos >= atual.length) return atual;
        const novo = [...atual];
        novo[pos] = l;
        setCursor(proxLivre(pos + 1, novo));
        return novo;
      });
      setAviso(' ');
    },
    [cursor, reveladas, terminou, proxLivre],
  );

  const apagar = useCallback(() => {
    if (terminou) return;
    setLetras((atual) => {
      const novo = [...atual];
      let pos = Math.min(cursor, atual.length) - (atual[cursor] && !reveladas.has(cursor) ? 0 : 1);
      while (pos >= 0 && reveladas.has(pos)) pos--;
      if (pos >= 0) {
        novo[pos] = '';
        setCursor(pos);
      }
      return novo;
    });
  }, [cursor, reveladas, terminou]);

  const tremer = (msg: string) => {
    setAviso(msg);
    setTreme(false);
    requestAnimationFrame(() => setTreme(true));
  };

  const palpite = useMutation({
    mutationFn: (guess: string) => api.palpitar(estado!.playId, guess),
    onSuccess: (r) => {
      if (r.correct) setEstado(r.state);
      else tremer('Ainda não. Tente outra leitura.');
    },
    onError: (e) => tremer(e instanceof ErroApi ? e.message : 'Não deu para conferir agora.'),
  });

  const decifrar = () => {
    if (!estado || terminou) return;
    if (letras.some((l) => !l)) return tremer(`Faltam letras: a resposta tem ${estado.length}`);
    palpite.mutate(letras.join(''));
  };

  const degrau = useMutation({
    mutationFn: () => api.pedirDegrau(estado!.playId),
    onSuccess: (d) => {
      setEstado((e) => (e ? { ...e, hints: [...e.hints, d] } : e));
      setPainel(false);
    },
  });
  const letra = useMutation({
    mutationFn: () => api.pedirLetra(estado!.playId),
    onSuccess: (l) => {
      setEstado((e) => (e ? { ...e, letters: [...e.letters, l] } : e));
      setLetras((ls) => {
        const novo = [...ls];
        novo[l.position] = l.letter;
        return novo;
      });
      setPainel(false);
    },
  });
  const revelar = useMutation({
    mutationFn: () => api.revelar(estado!.playId),
    onSuccess: (e) => setEstado(e),
  });

  // Teclado físico
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === 'Backspace') apagar();
      else if (ev.key === 'Enter') decifrar();
      else if (ev.key === 'ArrowLeft') setCursor((c) => Math.max(0, c - 1));
      else if (ev.key === 'ArrowRight') setCursor((c) => Math.min(letras.length - 1, c + 1));
      else if (/^\p{L}$/u.test(ev.key)) {
        const l = ev.key
          .normalize('NFD')
          .replace(/\p{Mn}/gu, '')
          .toUpperCase();
        if (/^[A-Z]$/.test(l)) digitar(l);
      } else return;
      ev.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (inicio.isError) {
    return (
      <p className="py-20 text-center text-lapis">
        Não foi possível abrir a partida. Tente recarregar.
      </p>
    );
  }
  if (!estado) return <p className="py-20 text-center text-lapis">Abrindo a charada…</p>;

  if (estado.result) return <Resultado pista={pista} estado={estado} />;

  const ajudas = estado.hints.length + estado.letters.length;
  const agora = estrelas('solved', estado.hints.length, estado.letters.length);
  const ultima = estado.hints[estado.hints.length - 1];

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col">
      <Cabecalho pista={pista} />

      <div className="pautado my-4 rounded-xl border border-linha bg-cartao px-4 py-3 text-[clamp(20px,5vw,24px)]">
        <PistaGrifada
          texto={pista.text}
          enumeracao={pista.enumeration}
          trechos={trechosDasDicas(estado.hints)}
        />
      </div>

      <Caixas
        letras={letras}
        reveladas={reveladas}
        cursor={cursor}
        acertou={false}
        treme={treme}
        onEscolher={(i) => !reveladas.has(i) && setCursor(i)}
      />

      <div className="mt-4 text-center">
        <div
          className="text-2xl tracking-[6px] text-tinta"
          aria-label={`${agora} estrelas se acertar agora`}
        >
          {'★'.repeat(agora)}
          <span className="text-linha">{'★'.repeat(3 - agora)}</span>
        </div>
        <small className="text-lapis">
          {agora === 1 ? '1 estrela' : `${agora} estrelas`} se acertar agora
          {ajudas > 0 ? ` · ${ajudas} ${ajudas === 1 ? 'ajuda' : 'ajudas'}` : ''}
        </small>
      </div>

      <p className="min-h-6 text-center text-sm text-lapis" aria-live="polite">
        {aviso !== ' ' ? aviso : textoDaDica(ultima)}
      </p>

      <div className="relative mt-3 flex justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setPainel((p) => !p)}
          aria-expanded={painel}
          className="min-w-32 rounded-xl border border-linha bg-cartao px-4 py-3 font-semibold"
        >
          Dicas
          <span className="ml-2 inline-flex gap-0.5 align-middle">
            {COR_DEGRAU.map((c, i) => (
              <i
                key={c}
                className={`block size-2 rounded-sm ${c} ${i < estado.hints.length ? '' : 'opacity-40'}`}
              />
            ))}
          </span>
        </button>
        <button
          type="button"
          onClick={decifrar}
          disabled={palpite.isPending}
          className="min-w-32 rounded-xl bg-tinta px-4 py-3 font-semibold text-white disabled:opacity-60"
        >
          Decifrar
        </button>

        {painel && (
          <div className="absolute top-full z-10 mt-2 w-[min(360px,92vw)] rounded-2xl border border-linha bg-cartao p-3 shadow-lg">
            <div className="grid gap-1.5">
              {PERGUNTA_DEGRAU.map((p, i) => {
                const feito = i < estado.hints.length;
                const proximo = i === estado.hints.length;
                return (
                  <button
                    key={p}
                    type="button"
                    disabled={!proximo || degrau.isPending}
                    onClick={() => degrau.mutate()}
                    className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-left text-sm ${feito ? 'border-transparent bg-tinta-suave' : 'border-linha'} ${!feito && !proximo ? 'opacity-45' : ''}`}
                  >
                    <span
                      className={`rounded-sm px-1.5 text-[11px] font-semibold ${COR_DEGRAU[i]}`}
                    >
                      {ROTULO_DEGRAU[i]}
                    </span>
                    {p}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <button
                type="button"
                className="text-tinta underline"
                onClick={() => letra.mutate()}
                disabled={letra.isPending}
              >
                Revelar uma letra
              </button>
              <button
                type="button"
                className="text-tinta underline"
                onClick={() => revelar.mutate()}
                disabled={revelar.isPending}
              >
                Ver a resposta
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto pt-6">
        <Teclado onLetra={digitar} onApagar={apagar} />
      </div>
    </div>
  );
}

function Cabecalho({ pista }: { pista: PistaPublica }) {
  const data = new Date(`${pista.publishDate}T12:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const nivel = ['fácil', 'médio', 'difícil'][pista.difficulty - 1];
  return (
    <header className="flex items-center gap-3">
      <Link href="/" aria-label="Voltar ao início" className="text-2xl">
        ←
      </Link>
      <div className="flex-1 leading-tight">
        <b className="block text-sm first-letter:uppercase">{data}</b>
        <span className="text-xs text-lapis">
          Charada #{String(pista.number).padStart(3, '0')} · nível {nivel} · por {pista.author}
        </span>
      </div>
      <Link
        href="/como-jogar"
        aria-label="Como jogar"
        className="grid size-8 place-items-center rounded-full border-[1.5px] border-grafite font-bold"
      >
        ?
      </Link>
      <Icone tamanho={26} />
    </header>
  );
}

function Resultado({ pista, estado }: { pista: PistaPublica; estado: EstadoPartida }) {
  const r = estado.result!;
  const ajudas = estado.hints.length + estado.letters.length;
  const revelou = estado.outcome === 'revealed';
  const [grifado, setGrifado] = useState(false);
  const [copiado, setCopiado] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setGrifado(true), 150);
    return () => clearTimeout(t);
  }, []);

  const stats = useQuery({
    queryKey: ['stats', pista.number],
    queryFn: () => api.estatisticas(pista.number),
  });

  const compartilhar = async () => {
    // O texto nunca contém a resposta
    const texto = [
      `CRÍPTICA · Charada #${String(pista.number).padStart(3, '0')} · ${r.types.map((t) => NOME_TIPO[t]).join(' + ')}`,
      revelou
        ? 'Resposta revelada'
        : `Resolvida ${ajudas === 0 ? 'sem ajudas' : ajudas === 1 ? 'com 1 ajuda' : `com ${ajudas} ajudas`} · ${estado.wrongGuesses + 1} ${estado.wrongGuesses === 0 ? 'palpite' : 'palpites'}`,
      '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars),
      window.location.origin,
    ].join('\n');
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ text: texto });
      else {
        await navigator.clipboard.writeText(texto);
        setCopiado('Copiado, sem a resposta.');
      }
    } catch {
      setCopiado(texto);
    }
  };

  return (
    <div>
      <Cabecalho pista={pista} />
      <h1 className="mt-6 font-serif text-3xl font-semibold text-tinta">
        {revelou ? (
          `Essa era ${r.answer}`
        ) : (
          <span className="grifo" data-on={grifado}>
            Deu clique!
          </span>
        )}
      </h1>
      <p className="mt-1 text-xl tracking-[3px] text-tinta">
        {'★'.repeat(r.stars)}
        <span className="text-linha">{'★'.repeat(3 - r.stars)}</span>
      </p>

      <div className="mt-4 rounded-2xl rounded-tr-none border border-linha bg-cartao p-4">
        <PistaGrifada
          className="text-xl"
          texto={pista.text}
          enumeracao={pista.enumeration}
          trechos={r.annotations.map((a) => ({ span: a.span, role: a.role }))}
        />
        <p className="mt-3 text-sm">
          <b>{r.answer}</b>: {r.explanation}
        </p>
      </div>

      {stats.data && (
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Numero valor={stats.data.players.toLocaleString('pt-BR')} rotulo="jogaram hoje" />
          <Numero
            valor={
              stats.data.players
                ? `${Math.round((stats.data.solved / stats.data.players) * 100)}%`
                : '–'
            }
            rotulo="resolveram sem revelar"
          />
          <Numero
            valor={
              stats.data.medianMs
                ? `${Math.floor(stats.data.medianMs / 60000)}min${String(Math.round((stats.data.medianMs % 60000) / 1000)).padStart(2, '0')}`
                : '–'
            }
            rotulo="tempo mediano"
          />
        </div>
      )}

      <button
        type="button"
        onClick={compartilhar}
        className="mt-4 w-full rounded-xl bg-tinta py-3 font-semibold text-white"
      >
        Compartilhar
      </button>
      <p className="mt-2 text-center text-sm text-lapis">{copiado || ' '}</p>
    </div>
  );
}

function Numero({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div className="rounded-xl border border-linha bg-cartao p-2.5">
      <b className="block text-lg">{valor}</b>
      <span className="text-xs text-lapis">{rotulo}</span>
    </div>
  );
}
