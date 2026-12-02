'use client';

import {
  estrelas,
  NOME_TIPO,
  type ConteudoDica,
  type DegrauDica,
  type EstadoPartida,
  type PistaPublica,
  type ResultadoPartida,
} from '@criptica/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, ErroApi } from '@/lib/api-cliente';
import { motorApi, motorLocal, type Motor } from '@/lib/motor';
import { Caixas } from './Caixas';
import { Icone } from './Logo';
import { PistaGrifada, type Trecho } from './PistaGrifada';
import { Teclado } from './Teclado';
import { BotaoVoltar } from './BotaoVoltar';

/** As três dicas. Cada uma pode ser aberta a qualquer momento, em qualquer ordem. */
const DICAS: { step: DegrauDica; nome: string; pergunta: string; cor: string; fundo: string }[] = [
  {
    step: 1,
    nome: 'Definição',
    pergunta: 'Onde está a definição?',
    cor: 'bg-def',
    fundo: 'bg-def/45',
  },
  {
    step: 2,
    nome: 'Indicador',
    pergunta: 'Qual é o indicador?',
    cor: 'bg-ind',
    fundo: 'bg-ind/45',
  },
  {
    step: 3,
    nome: 'Matéria-prima',
    pergunta: 'Com o que eu trabalho?',
    cor: 'bg-mat',
    fundo: 'bg-mat/55',
  },
];

/** Trechos grifados pelas dicas já usadas (o degrau 3 também mostra as trocas). */
function trechosDasDicas(dicas: ConteudoDica[]): Trecho[] {
  return dicas.flatMap((d): Trecho[] => {
    if (d.step === 1) return d.spans.map((span) => ({ span, role: 'definition' }));
    if (d.step === 2) return d.spans.map((span) => ({ span, role: 'indicator' }));
    return d.spans.map((s) => ({ span: s.span, role: 'fodder' }));
  });
}

const aspas = (spans: string[]) => spans.map((t) => `“${t}”`).join(', ');

/** O que a dica diz, dentro do cartão aberto. */
function detalheDaDica(d: ConteudoDica): React.ReactNode {
  if (d.step === 1)
    return (
      <>
        Grifada e sublinhada na charada: <b>{aspas(d.spans)}</b>.
      </>
    );
  if (d.step === 2)
    return (
      <>
        Tipo: <b>{d.types.map((t) => NOME_TIPO[t]).join(' + ')}</b>.{' '}
        {d.spans.length > 0 && <>Indicador: {aspas(d.spans)}. </>}
        {d.text}
      </>
    );
  return d.text;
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

/**
 * Tela de jogo. Depois de terminar, "Jogar de novo" troca a API por um motor local
 * (lib/motor.ts): a nova partida não é gravada e não vale estrelas.
 */
export function Jogo({ pista }: { pista: PistaPublica }) {
  const [deNovo, setDeNovo] = useState<{ resultado: ResultadoPartida; rodada: number }>();
  const motor = useMemo(
    () => (deNovo ? motorLocal(pista, deNovo.resultado) : motorApi(pista)),
    [pista, deNovo],
  );
  return (
    <Partida
      key={deNovo?.rodada ?? 0}
      pista={pista}
      motor={motor}
      deNovo={!!deNovo}
      onJogarDeNovo={(resultado) => {
        setDeNovo((d) => ({ resultado, rodada: (d?.rodada ?? 0) + 1 }));
        window.scrollTo({ top: 0 });
      }}
    />
  );
}

function Partida({
  pista,
  motor,
  deNovo,
  onJogarDeNovo,
}: {
  pista: PistaPublica;
  motor: Motor;
  deNovo: boolean;
  onJogarDeNovo: (r: ResultadoPartida) => void;
}) {
  const [estado, setEstado] = useState<EstadoPartida | null>(null);
  const [letras, setLetras] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [aviso, setAviso] = useState(' ');
  const [treme, setTreme] = useState(false);
  const [painel, setPainel] = useState(false);
  const [ultimaDica, setUltimaDica] = useState<ConteudoDica>();
  const areaDicas = useRef<HTMLDivElement>(null);

  // Fecha o painel de dicas ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!painel) return;
    const fora = (ev: PointerEvent) => {
      if (!areaDicas.current?.contains(ev.target as Node)) setPainel(false);
    };
    const esc = (ev: KeyboardEvent) => ev.key === 'Escape' && setPainel(false);
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', esc);
    };
  }, [painel]);

  const reveladas = useMemo(() => new Set(estado?.letters.map((l) => l.position)), [estado]);
  // Partida de verdade terminada: acervo, dias recentes e perfil precisam buscar de novo
  const queryClient = useQueryClient();
  const fechou = !!estado?.outcome;
  useEffect(() => {
    if (!fechou || deNovo) return;
    for (const chave of ['arquivo', 'recentes', 'perfil'])
      void queryClient.invalidateQueries({ queryKey: [chave] });
  }, [fechou, deNovo, queryClient]);

  // Acertou: as caixas viram em cascata e só depois entra o resultado
  const [acertou, setAcertou] = useState(false);
  const terminou = !!estado?.outcome || acertou;

  // Cria ou retoma a partida (a API é a fonte da verdade)
  const inicio = useMutation({
    mutationFn: () => motor.iniciar(),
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
    mutationFn: (guess: string) => motor.palpitar(estado!.playId, guess),
    onSuccess: (r) => {
      if (r.correct) {
        setAcertou(true);
        setAviso(' ');
        setTimeout(() => setEstado(r.state), letras.length * 90 + 800);
      } else tremer('Ainda não. Tente outra leitura.');
    },
    onError: (e) => tremer(e instanceof ErroApi ? e.message : 'Não deu para conferir agora.'),
  });

  const decifrar = () => {
    if (!estado || terminou) return;
    if (letras.some((l) => !l)) return tremer(`Faltam letras: a resposta tem ${estado.length}`);
    palpite.mutate(letras.join(''));
  };

  // O painel fica aberto: a dica aparece no próprio cartão
  const dica = useMutation({
    mutationFn: (step: DegrauDica) => motor.dica(estado!.playId, step),
    onSuccess: (d) => {
      setEstado((e) =>
        e && !e.hints.some((h) => h.step === d.step)
          ? { ...e, hints: [...e.hints, d].sort((a, b) => a.step - b.step) }
          : e,
      );
      setUltimaDica(d);
    },
  });
  const letra = useMutation({
    mutationFn: () => motor.letra(estado!.playId),
    onSuccess: (l) => {
      setEstado((e) => (e ? { ...e, letters: [...e.letters, l] } : e));
      setLetras((ls) => {
        const novo = [...ls];
        novo[l.position] = l.letter;
        return novo;
      });
    },
  });
  const revelar = useMutation({
    mutationFn: () => motor.revelar(estado!.playId),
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

  if (estado.result)
    return (
      <Resultado pista={pista} estado={estado} deNovo={deNovo} onJogarDeNovo={onJogarDeNovo} />
    );

  const ajudas = estado.hints.length + estado.letters.length;
  const agora = estrelas('solved', estado.hints.length, estado.letters.length);
  const ultima = ultimaDica ?? estado.hints[estado.hints.length - 1];
  const aberta = (step: DegrauDica) => estado.hints.find((h) => h.step === step);

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col">
      <Cabecalho pista={pista} />
      {deNovo && <AvisoDeNovo />}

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
        acertou={acertou}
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
          {deNovo ? ' (só de treino)' : ''}
          {ajudas > 0 ? ` · ${ajudas} ${ajudas === 1 ? 'ajuda' : 'ajudas'}` : ''}
        </small>
      </div>

      <p className="min-h-6 text-center text-sm text-lapis" aria-live="polite">
        {acertou ? (
          <span className="grifo font-serif text-lg text-tinta" data-on="true">
            Deu clique!
          </span>
        ) : aviso !== ' ' ? (
          aviso
        ) : (
          textoDaDica(ultima)
        )}
      </p>

      <div ref={areaDicas} className="relative mt-3 flex justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setPainel((p) => !p)}
          aria-expanded={painel}
          aria-controls="painel-dicas"
          className={`botao-secundario min-w-32 px-4 py-3 ${painel ? 'border-tinta bg-tinta-suave' : ''}`}
        >
          Dicas
          <span className="ml-2 inline-flex gap-0.5 align-middle">
            {DICAS.map((d) => (
              <i
                key={d.step}
                className={`block size-2 rounded-sm ${d.cor} ${aberta(d.step) ? '' : 'opacity-40'}`}
              />
            ))}
          </span>
        </button>
        <button
          type="button"
          onClick={decifrar}
          disabled={palpite.isPending}
          className="botao-primario min-w-32 px-4 py-3"
        >
          Decifrar
        </button>

        {painel && (
          <div
            id="painel-dicas"
            role="dialog"
            aria-label="Dicas"
            className="absolute top-full z-20 mt-2 w-[min(400px,94vw)] rounded-2xl rounded-tr-none border-[1.5px] border-grafite bg-cartao p-3 shadow-[0_3px_0_var(--color-grafite),0_18px_40px_-16px_rgb(31_29_36/0.45)]"
          >
            <div className="mb-2.5 flex items-baseline justify-between px-1">
              <h2 className="font-serif text-lg font-semibold">Dicas</h2>
              <span className="text-xs text-lapis">Abra qualquer uma · cada uma é 1 ajuda</span>
            </div>

            <div className="grid gap-2">
              {DICAS.map((d) => {
                const conteudo = aberta(d.step);
                const abrindo = dica.isPending && dica.variables === d.step;
                const cabeca = (
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className={`grid size-8 shrink-0 -rotate-3 place-items-center rounded-[4px_8px_5px_9px] font-serif font-semibold ${d.cor}`}
                    >
                      {d.step}
                    </span>
                    <span className="flex-1 leading-tight">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-lapis">
                        {d.nome}
                      </span>
                      <span className="font-serif text-[17px]">{d.pergunta}</span>
                    </span>
                    {conteudo ? (
                      <span className="text-sm font-semibold text-tinta" aria-label="Aberta">
                        ✓
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-linha px-2.5 py-1 text-xs font-semibold text-lapis transition-colors group-hover:border-tinta group-hover:bg-tinta group-hover:text-white">
                        {abrindo ? 'Abrindo…' : 'Abrir'}
                      </span>
                    )}
                  </span>
                );
                return conteudo ? (
                  <div key={d.step} className={`rounded-xl p-3 ${d.fundo}`}>
                    {cabeca}
                    <p className="mt-2 border-t border-grafite/10 pt-2 text-sm leading-snug">
                      {detalheDaDica(conteudo)}
                    </p>
                  </div>
                ) : (
                  <button
                    key={d.step}
                    type="button"
                    disabled={dica.isPending}
                    onClick={() => dica.mutate(d.step)}
                    className="cartao-link group rounded-xl p-3 text-left disabled:opacity-60"
                  >
                    {cabeca}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center gap-2 border-t border-linha pt-3">
              <button
                type="button"
                className="botao-secundario flex-1 px-3 py-2 text-sm"
                onClick={() => letra.mutate()}
                disabled={letra.isPending}
              >
                Revelar uma letra
              </button>
              <button
                type="button"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-lapis transition-colors hover:bg-papel hover:text-[#a33a3a]"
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
      <BotaoVoltar />
      <div className="flex-1 leading-tight">
        <b className="block text-sm first-letter:uppercase">{data}</b>
        <span className="text-xs text-lapis">
          Charada #{String(pista.number).padStart(3, '0')} · nível {nivel} · por {pista.author}
        </span>
      </div>
      <Link href="/como-jogar" aria-label="Como jogar" className="botao-caixa font-serif text-lg">
        ?
      </Link>
      <Icone tamanho={26} />
    </header>
  );
}

/** Faixa do modo "jogar de novo": deixa claro que nada é gravado. */
function AvisoDeNovo() {
  return (
    <p className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-tinta/50 bg-tinta-suave px-3 py-2 text-xs text-tinta">
      <span aria-hidden className="text-base">
        ↻
      </span>
      <span>
        <b>Jogando de novo.</b> Fica só neste aparelho: não vale estrelas nem conta para a
        sequência.
      </span>
    </p>
  );
}

function Resultado({
  pista,
  estado,
  deNovo,
  onJogarDeNovo,
}: {
  pista: PistaPublica;
  estado: EstadoPartida;
  deNovo: boolean;
  onJogarDeNovo: (r: ResultadoPartida) => void;
}) {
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
      {deNovo && <AvisoDeNovo />}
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

      {!deNovo && (
        <>
          <button type="button" onClick={compartilhar} className="botao-primario mt-4 w-full py-3">
            Compartilhar
          </button>
          <p className="mt-2 text-center text-sm text-lapis">{copiado || ' '}</p>
        </>
      )}
      <button
        type="button"
        onClick={() => onJogarDeNovo(r)}
        className={`${deNovo ? 'botao-primario mt-4' : 'botao-secundario'} w-full py-3`}
      >
        Jogar de novo
      </button>
      <p className="mt-2 text-center text-xs text-lapis">
        {deNovo
          ? 'Sua partida de verdade continua guardada como estava.'
          : 'Só neste aparelho: não vale estrelas nem conta para a sequência.'}
      </p>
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
