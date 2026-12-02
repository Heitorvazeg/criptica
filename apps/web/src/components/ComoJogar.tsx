'use client';

import {
  ANATOMIA,
  EXEMPLOS_POR_TIPO,
  normalizar,
  TREINOS,
  type CharadaEnsino,
  type Papel,
} from '@criptica/shared';
import Link from 'next/link';
import { useState } from 'react';
import { marcar, type Trecho } from './PistaGrifada';

/*
 * Conteúdo tirado de docs/guia-pistas-cripticas.md. As charadas mostradas aqui são só de
 * ensino (packages/shared/src/exemplos.ts): nunca entram no jogo, porque a página mostra a resposta.
 */

const COR: Record<Papel, string> = {
  definition: 'bg-def',
  indicator: 'bg-ind',
  fodder: 'bg-mat',
  link: 'bg-lig',
};

/** Charada com grifos que entram e saem (animados), conforme os papéis ligados. */
function CharadaViva({
  texto,
  enumeracao,
  trechos,
  ligados,
  className = '',
}: {
  texto: string;
  enumeracao: string;
  trechos: Trecho[];
  ligados: Set<Papel>;
  className?: string;
}) {
  return (
    <p className={`font-serif ${className}`}>
      {marcar(texto, trechos).map((p, i) =>
        p.role ? (
          <span key={i} className="grifo" data-role={p.role} data-on={ligados.has(p.role)}>
            {p.texto}
          </span>
        ) : (
          <span key={i}>{p.texto}</span>
        ),
      )}{' '}
      <span className="text-[0.85em] text-lapis">{enumeracao}</span>
    </p>
  );
}

/** Letras em caixas, opcionalmente viradas em tinta (com atraso em cascata). */
function Caixinhas({ palavra, virada = false }: { palavra: string; virada?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {palavra.split('').map((l, i) => (
        <span
          key={i}
          className={`caixa h-8 w-7 border-grafite text-sm ${virada ? 'virada' : ''}`}
          style={virada ? { animationDelay: `${i * 70}ms` } : undefined}
        >
          {l}
        </span>
      ))}
    </span>
  );
}

function Secao({
  id,
  numero,
  titulo,
  children,
}: {
  id: string;
  numero: number;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-12 scroll-mt-6">
      <div className="flex items-center gap-3">
        <span className="caixa h-9 w-8 shrink-0 border-grafite font-serif text-base">{numero}</span>
        <h2 className="font-serif text-2xl">{titulo}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* ---------- 1. Anatomia ---------- */

const PECAS: { papel: Papel; nome: string; texto: string }[] = [
  {
    papel: 'definition',
    nome: 'Definição',
    texto:
      'Um sinônimo ou descrição direta da resposta. Fica sempre no começo ou no fim da charada, nunca no meio.',
  },
  {
    papel: 'fodder',
    nome: 'Matéria-prima',
    texto:
      'As palavras que você transforma para montar a resposta. Aqui, "roda" vira GIRA (do verbo rodar) e "a estrela" vira SOL.',
  },
  {
    papel: 'indicator',
    nome: 'Indicador',
    texto: 'A palavra que diz o que fazer com a matéria-prima. O "com" manda juntar as partes.',
  },
  {
    papel: 'link',
    nome: 'Ligação',
    texto:
      'Uma palavrinha opcional entre a definição e o jogo de palavras. Só deixa a frase natural.',
  },
];

function Anatomia() {
  const [ligados, setLigados] = useState<Set<Papel>>(new Set());
  const [clique, setClique] = useState(false);
  const alternar = (p: Papel) =>
    setLigados((s) => {
      const n = new Set(s);
      if (n.has(p)) n.delete(p);
      else n.add(p);
      return n;
    });
  const todos = ligados.size === PECAS.length;

  return (
    <>
      <p>
        Toda charada tem <b>duas formas de chegar à mesma resposta</b>: uma definição normal e um
        jogo de palavras que monta a resposta letra por letra. Toque nas peças para grifar.
      </p>
      <div className="pautado mt-4 rounded-2xl rounded-tr-none border border-linha bg-cartao px-5 py-4 text-[clamp(20px,5vw,26px)] shadow-sm">
        <CharadaViva
          texto={ANATOMIA.texto}
          enumeracao={ANATOMIA.enumeracao}
          trechos={ANATOMIA.trechos}
          ligados={ligados}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PECAS.map((p) => {
          const on = ligados.has(p.papel);
          return (
            <button
              key={p.papel}
              type="button"
              aria-pressed={on}
              onClick={() => alternar(p.papel)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
                on
                  ? 'border-grafite bg-cartao shadow-[0_2px_0_var(--color-grafite)]'
                  : 'border-linha bg-cartao hover:-translate-y-0.5 hover:border-tinta'
              }`}
            >
              <span
                aria-hidden
                className={`size-4 shrink-0 -rotate-6 rounded-[3px_6px_4px_7px] ${COR[p.papel]} ${on ? '' : 'opacity-50'}`}
              />
              {p.nome}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setLigados(todos ? new Set() : new Set(PECAS.map((p) => p.papel)))}
        className="link-grifo mt-2 text-sm"
      >
        {todos ? 'Limpar grifos' : 'Grifar tudo'}
      </button>

      <div className="mt-3 grid gap-2" aria-live="polite">
        {PECAS.filter((p) => ligados.has(p.papel)).map((p) => (
          <p
            key={p.papel}
            className="flex gap-3 rounded-xl border border-linha bg-cartao p-3 text-sm"
          >
            <span aria-hidden className={`w-1.5 shrink-0 rounded-full ${COR[p.papel]}`} />
            <span>
              <b>{p.nome}.</b> {p.texto}
            </span>
          </p>
        ))}
      </div>

      {/* O clique: os dois caminhos chegam à mesma palavra */}
      <div className="mt-5 rounded-2xl border-[1.5px] border-grafite bg-cartao p-4 shadow-[0_3px_0_var(--color-grafite)]">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-lg">O clique</h3>
          <button
            type="button"
            onClick={() => setClique((c) => !c)}
            className="botao-primario px-4 py-2 text-sm"
          >
            {clique ? 'Esconder' : 'Juntar os caminhos'}
          </button>
        </div>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-def/45 p-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-lapis">
              Pela definição
            </span>
            <p className="mt-1">&quot;Flor amarela&quot; → um girassol?</p>
          </div>
          <div className="rounded-xl bg-mat/55 p-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-lapis">
              Pelo jogo de palavras
            </span>
            <p className="mt-1">roda → GIRA · a estrela → SOL · &quot;com&quot; junta</p>
          </div>
        </div>
        <div
          className={`grid transition-all duration-500 ${clique ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-center gap-1.5 py-2">
              {ANATOMIA.resposta.split('').map((l, i) => (
                <span
                  key={i}
                  className={`caixa h-11 w-9 text-xl ${clique ? 'virada' : ''}`}
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  {l}
                </span>
              ))}
            </div>
            <p className="text-center text-sm text-lapis">
              GIRA + SOL = GIRASSOL, que é mesmo uma flor amarela. Quando os dois caminhos
              concordam,{' '}
              <span className="grifo" data-on={clique}>
                deu clique
              </span>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- 2. Tipos de charada ---------- */

interface Tipo {
  nome: string;
  operacao: string;
  /** Chave em EXEMPLOS_POR_TIPO; sem chave, o tipo não tem exemplo. */
  exemplo?: keyof typeof EXEMPLOS_POR_TIPO;
  sem_exemplo?: string;
  indicadores: string;
}

const FAMILIAS: { letra: string; nome: string; resumo: string; tipos: Tipo[] }[] = [
  {
    letra: 'A',
    nome: 'Mexer nas letras',
    resumo: 'A resposta já está escrita na charada; basta reorganizar ou recortar.',
    tipos: [
      {
        nome: 'Anagrama',
        operacao: 'Embaralhar as letras da matéria-prima.',
        exemplo: 'anagrama',
        indicadores: 'bagunçado, confuso, revirado, desmontado, mexido, maluco, em pedaços, novo',
      },
      {
        nome: 'Palavra escondida',
        operacao: 'A resposta aparece em sequência, atravessando palavras.',
        exemplo: 'escondida',
        indicadores: 'escondido em, dentro de, parte de, um pouco de, no meio de, carrega, contém',
      },
      {
        nome: 'Inversão',
        operacao: 'Ler de trás para frente.',
        exemplo: 'inversao',
        indicadores: 'de trás pra frente, volta, ao contrário, retorna, recua, no espelho',
      },
      {
        nome: 'Seleção de letras',
        operacao: 'Pegar primeiras, últimas, do meio ou alternadas.',
        exemplo: 'selecao',
        indicadores: 'início de, cabeça de, fim de, rabo de, coração de, de vez em quando, pares',
      },
    ],
  },
  {
    letra: 'B',
    nome: 'Trocar e montar',
    resumo: 'A resposta não está escrita: primeiro troque palavras por outras, depois monte.',
    tipos: [
      {
        nome: 'Composição',
        operacao: 'Juntar pedaços em sequência.',
        exemplo: 'composicao',
        indicadores: 'e, mais, com, junto de, seguido de, antes de, depois de, sobre',
      },
      {
        nome: 'Abreviação',
        operacao: 'Uma palavra vira letra ou sigla convencional (veja o glossário abaixo).',
        exemplo: 'abreviacao',
        indicadores: 'sem indicador próprio: vale o glossário',
      },
      {
        nome: 'Contêiner',
        operacao: 'Uma parte entra dentro da outra.',
        exemplo: 'conteiner',
        indicadores: 'dentro de, em, invade, engole, abraça, cerca, segura, veste, prende',
      },
      {
        nome: 'Subtração',
        operacao: 'Tirar letras: a primeira, a última, o meio, um pedaço.',
        exemplo: 'subtracao',
        indicadores: 'sem, perde, deixa, decapitado, sem fim, sem rabo, oco, vazio',
      },
      {
        nome: 'Homófono',
        operacao: 'Soa igual a outra palavra, mas se escreve diferente.',
        exemplo: 'homofono',
        indicadores: 'ouvi, dizem, ao ouvido, falado, soa como, no rádio, em voz alta',
      },
    ],
  },
  {
    letra: 'C',
    nome: 'Jogos de sentido',
    resumo: 'Sem matéria-prima: o jogo está no significado. Aparecem com menos frequência.',
    tipos: [
      {
        nome: 'Dupla definição',
        operacao: 'Duas definições da mesma palavra, lado a lado.',
        exemplo: 'dupla_definicao',
        indicadores: 'nenhum; às vezes "e", "ou" ou "que"',
      },
      {
        nome: 'Definição críptica',
        operacao: 'A frase inteira tem duplo sentido. Termina com "?".',
        exemplo: 'definicao_criptica',
        indicadores: '"?" no final',
      },
      {
        nome: 'Tudo-em-um',
        operacao: 'A frase toda é definição e jogo ao mesmo tempo. Termina com "!".',
        sem_exemplo: 'O mais raro de todos: no máximo um por mês. Quando aparecer, você vai saber.',
        indicadores: '"!" no final',
      },
    ],
  },
];

function CartaoTipo({ t }: { t: Tipo }) {
  const [ver, setVer] = useState(false);
  const ex = t.exemplo ? EXEMPLOS_POR_TIPO[t.exemplo] : undefined;
  return (
    <div className="rounded-xl border border-linha bg-cartao p-4">
      <h4 className="font-semibold">{t.nome}</h4>
      <p className="text-sm text-lapis">{t.operacao}</p>
      {ex ? (
        <>
          <p className="mt-3 rounded-lg bg-papel px-3 py-2 font-serif text-lg leading-snug">
            {ex.texto} <span className="text-[0.85em] text-lapis">{ex.enumeracao}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVer((v) => !v)}
              aria-expanded={ver}
              className="botao-secundario px-3 py-1.5 text-sm"
            >
              {ver ? 'Esconder' : 'Ver resposta'}
            </button>
            {ver && <Caixinhas palavra={ex.resposta} virada />}
          </div>
          {ver && <p className="mt-2 text-sm">{ex.explicacao}</p>}
        </>
      ) : (
        <p className="mt-2 text-sm">{t.sem_exemplo}</p>
      )}
      <p className="mt-3 border-t border-linha pt-2 text-xs text-lapis">
        <span className="grifo font-semibold text-grafite" data-role="indicator" data-on="true">
          Indicadores
        </span>{' '}
        {t.indicadores}
      </p>
    </div>
  );
}

function Tipos() {
  const [familia, setFamilia] = useState(0);
  const f = FAMILIAS[familia]!;
  return (
    <>
      <p className="text-lapis">
        São 12 tipos, em três famílias. O indicador é quem diz qual tipo você tem na frente.
        Charadas difíceis combinam dois ou três.
      </p>
      <div role="tablist" className="mt-4 grid grid-cols-3 gap-2">
        {FAMILIAS.map((x, i) => (
          <button
            key={x.letra}
            type="button"
            role="tab"
            aria-selected={i === familia}
            onClick={() => setFamilia(i)}
            className={`rounded-xl border px-2 py-2.5 text-center text-sm transition ${
              i === familia
                ? 'border-grafite bg-cartao font-semibold shadow-[0_2px_0_var(--color-grafite)]'
                : 'border-linha bg-cartao text-lapis hover:border-tinta hover:text-grafite'
            }`}
          >
            <span className="caixa mx-auto mb-1 h-7 w-6 border-current text-xs">{x.letra}</span>
            {x.nome}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm">{f.resumo}</p>
      <div role="tabpanel" className="mt-3 grid gap-2.5">
        {f.tipos.map((t) => (
          <CartaoTipo key={t.nome} t={t} />
        ))}
      </div>
    </>
  );
}

/* ---------- 3. Treino ---------- */

const DICAS_TREINO: { papel: Papel; nome: string }[] = [
  { papel: 'definition', nome: 'Definição' },
  { papel: 'indicator', nome: 'Indicador' },
  { papel: 'fodder', nome: 'Matéria-prima' },
];

function Treino() {
  const [i, setI] = useState(0);
  const [palpite, setPalpite] = useState('');
  const [abertas, setAbertas] = useState<Set<Papel>>(new Set());
  const [estado, setEstado] = useState<'jogando' | 'errou' | 'acertou'>('jogando');
  const t: CharadaEnsino = TREINOS[i]!;
  const ligados = new Set<Papel>(
    estado === 'acertou' ? ['definition', 'indicator', 'fodder', 'link'] : abertas,
  );

  const conferir = (e: React.FormEvent) => {
    e.preventDefault();
    setEstado(normalizar(palpite) === normalizar(t.resposta) ? 'acertou' : 'errou');
  };
  const proxima = () => {
    setI((i + 1) % TREINOS.length);
    setPalpite('');
    setAbertas(new Set());
    setEstado('jogando');
  };

  return (
    <>
      <p className="text-lapis">
        Agora é com você. As dicas abrem em qualquer ordem, como no jogo de verdade.
      </p>
      <div className="mt-4 rounded-2xl rounded-tr-none border-[1.5px] border-grafite bg-cartao p-4 shadow-[0_3px_0_var(--color-grafite)]">
        <div className="flex items-center justify-between text-xs text-lapis">
          <span>
            Treino {i + 1} de {TREINOS.length} · {t.tipo}
          </span>
          <span className="flex gap-1">
            {TREINOS.map((_, j) => (
              <i
                key={j}
                className={`block size-2 rounded-full ${j === i ? 'bg-tinta' : 'bg-linha'}`}
              />
            ))}
          </span>
        </div>
        <div className="pautado mt-2 text-[clamp(19px,4.6vw,23px)]">
          <CharadaViva
            texto={t.texto}
            enumeracao={t.enumeracao}
            trechos={t.trechos}
            ligados={ligados}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {DICAS_TREINO.map((d) => {
            const on = abertas.has(d.papel);
            return (
              <button
                key={d.papel}
                type="button"
                disabled={on || estado === 'acertou'}
                onClick={() => setAbertas((s) => new Set(s).add(d.papel))}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  on
                    ? `border-transparent ${COR[d.papel]}`
                    : 'border-linha hover:border-tinta hover:bg-tinta-suave'
                }`}
              >
                <span aria-hidden className={`size-2.5 rounded-sm ${COR[d.papel]}`} />
                {d.nome}
                {on && ' ✓'}
              </button>
            );
          })}
        </div>
        {(abertas.has('indicator') || abertas.has('fodder')) && estado !== 'acertou' && (
          <ul className="mt-2 space-y-1 text-sm text-lapis">
            {abertas.has('indicator') && <li>{t.indicador}</li>}
            {abertas.has('fodder') && <li>{t.materia}</li>}
          </ul>
        )}

        {estado === 'acertou' ? (
          <div className="mt-4 rounded-xl bg-tinta-suave p-3">
            <p className="font-serif text-xl text-tinta">
              <span className="grifo" data-on="true">
                Deu clique!
              </span>
            </p>
            <div className="mt-2">
              <Caixinhas palavra={t.resposta} virada />
            </div>
            <p className="mt-1 text-sm">{t.explicacao}</p>
            <button
              type="button"
              onClick={proxima}
              className="botao-primario mt-3 px-4 py-2 text-sm"
            >
              Próximo treino
            </button>
          </div>
        ) : (
          <form onSubmit={conferir} className="mt-4 flex gap-2">
            <input
              value={palpite}
              onChange={(e) => {
                setPalpite(e.target.value);
                setEstado('jogando');
              }}
              aria-label="Sua resposta"
              placeholder={`Resposta ${t.enumeracao}`}
              maxLength={20}
              className={`min-w-0 flex-1 rounded-xl border bg-cartao px-4 py-2.5 font-semibold uppercase tracking-widest outline-none transition-colors placeholder:font-normal placeholder:normal-case placeholder:tracking-normal hover:border-tinta/50 focus:border-tinta focus:ring-2 focus:ring-tinta-suave ${estado === 'errou' ? 'treme border-[#a33a3a]' : 'border-linha'}`}
            />
            <button type="submit" className="botao-primario px-4" disabled={!palpite.trim()}>
              Conferir
            </button>
          </form>
        )}
        <p className="mt-2 min-h-5 text-sm text-lapis" aria-live="polite">
          {estado === 'errou' ? 'Ainda não. Tente outra leitura.' : ''}
        </p>
      </div>
    </>
  );
}

/* ---------- 4. Dicas e estrelas ---------- */

function DicasEstrelas() {
  const linhas = [
    { ajudas: 'Sem ajuda', estrelas: 3 },
    { ajudas: '1 ajuda', estrelas: 2 },
    { ajudas: '2 ou mais', estrelas: 1 },
    { ajudas: 'Ver a resposta', estrelas: 0 },
  ];
  return (
    <>
      <p className="text-lapis">
        As dicas não entregam a resposta: cada uma revela uma peça da charada. Abra só a que você
        quiser, na ordem que quiser.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          [
            'bg-def/45',
            'Definição',
            'Grifa e sublinha a definição. Sozinha, já resolve as fáceis.',
          ],
          [
            'bg-ind/45',
            'Indicador',
            'Grifa o indicador e diz o tipo da charada. É a que mais ensina.',
          ],
          [
            'bg-mat/55',
            'Matéria-prima',
            'Grifa as palavras que você vai transformar. O resto é com você.',
          ],
        ].map(([cor, nome, texto]) => (
          <div key={nome} className={`rounded-xl p-3 ${cor}`}>
            <b className="text-sm">{nome}</b>
            <p className="text-sm">{texto}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm">
        Também dá para <b>revelar uma letra</b> (cada uma é uma ajuda) ou <b>ver a resposta</b>, que
        encerra a partida.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {linhas.map((l) => (
          <div key={l.ajudas} className="rounded-xl border border-linha bg-cartao p-3 text-center">
            <span className="block text-xl tracking-[3px] text-tinta">
              {'★'.repeat(l.estrelas)}
              <span className="text-linha">{'★'.repeat(3 - l.estrelas)}</span>
            </span>
            <span className="text-xs text-lapis">{l.ajudas}</span>
          </div>
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        <li>
          <b>Palpites ilimitados.</b> Só dizemos certo ou errado. Palpite com o número errado de
          letras nem conta.
        </li>
        <li>
          <b>Sequência.</b> Continua sempre que você resolve a charada do dia, com ou sem ajudas.
          Quebra se você ver a resposta ou pular um dia.
        </li>
        <li>
          <b>Acervo.</b> Charadas antigas valem estrelas, mas não contam para a sequência.
        </li>
      </ul>
    </>
  );
}

/* ---------- 5. Português ---------- */

function Portugues() {
  return (
    <div className="grid gap-2.5">
      <div className="rounded-xl border border-linha bg-cartao p-4">
        <b>Acentos e cedilha não contam</b>
        <p className="mt-1 text-sm text-lapis">
          Ç = C, Ã = A. Vale para tudo: digitação, anagramas e palavras escondidas.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="font-serif text-lg">MAÇÃ</span>
          <span aria-hidden className="text-lapis">
            →
          </span>
          <Caixinhas palavra="MACA" />
        </div>
      </div>
      <div className="rounded-xl border border-linha bg-cartao p-4">
        <b>A enumeração mostra a forma</b>
        <p className="mt-1 text-sm text-lapis">
          (7) é uma palavra; (5-4) tem hífen; (2,2,7) são três palavras. Você digita só as letras.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm">
          <Caixinhas palavra="BEIJA" />
          <span aria-hidden className="font-bold">
            -
          </span>
          <Caixinhas palavra="FLOR" />
          <span className="ml-1 text-lapis">(5-4)</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. Abreviações ---------- */

const ABREVIACOES: [string, [string, string][]][] = [
  [
    'Pontos cardeais',
    [
      ['norte', 'N'],
      ['sul', 'S'],
      ['leste', 'L'],
      ['oeste', 'O'],
    ],
  ],
  [
    'Números romanos',
    [
      ['um', 'I'],
      ['cinco', 'V'],
      ['dez', 'X'],
      ['cinquenta', 'L'],
      ['cem', 'C'],
      ['mil', 'M'],
    ],
  ],
  [
    'Zero e formas',
    [
      ['nada', 'O'],
      ['zero', 'O'],
      ['anel', 'O'],
      ['ovo', 'O'],
    ],
  ],
  [
    'Notas musicais',
    [
      ['dó', 'DO'],
      ['ré', 'RE'],
      ['mi', 'MI'],
      ['sol', 'SOL'],
      ['lá', 'LA'],
    ],
  ],
  [
    'Elementos químicos',
    [
      ['ouro', 'AU'],
      ['prata', 'AG'],
      ['ferro', 'FE'],
      ['sódio', 'NA'],
      ['oxigênio', 'O'],
    ],
  ],
  [
    'Endereços e títulos',
    [
      ['rua', 'R'],
      ['avenida', 'AV'],
      ['senhor', 'SR'],
      ['doutor', 'DR'],
    ],
  ],
  [
    'Unidades',
    [
      ['metro', 'M'],
      ['litro', 'L'],
      ['grama', 'G'],
      ['hora', 'H'],
    ],
  ],
];

function Abreviacoes() {
  const [cat, setCat] = useState(0);
  const [lado, setLado] = useState<Set<string>>(new Set());
  const [, lista] = ABREVIACOES[cat]!;
  return (
    <>
      <p className="text-lapis">
        Algumas palavras viram letras por convenção. Toque numa palavra para ver em que ela vira.
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {ABREVIACOES.map(([nome], i) => (
          <button
            key={nome}
            type="button"
            aria-pressed={i === cat}
            onClick={() => {
              setCat(i);
              setLado(new Set());
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              i === cat
                ? 'border-tinta bg-tinta text-white'
                : 'border-linha bg-cartao text-lapis hover:border-tinta hover:text-tinta'
            }`}
          >
            {nome}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {lista.map(([palavra, letras]) => {
          const virada = lado.has(palavra);
          return (
            <button
              key={palavra}
              type="button"
              onClick={() =>
                setLado((s) => {
                  const n = new Set(s);
                  if (n.has(palavra)) n.delete(palavra);
                  else n.add(palavra);
                  return n;
                })
              }
              className="cartao-link flex h-16 items-center justify-center gap-2 rounded-xl px-3"
            >
              <span className="font-serif text-lg">{palavra}</span>
              {virada && (
                <>
                  <span className="text-lapis">→</span>
                  <span className="caixa caixa-grifada h-8 min-w-7 border-grafite px-1 text-sm">
                    {letras}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ---------- página ---------- */

const SECOES = [
  { id: 'anatomia', titulo: 'A anatomia de uma charada', curto: 'Anatomia', Corpo: Anatomia },
  { id: 'tipos', titulo: 'Os tipos de charada', curto: 'Tipos', Corpo: Tipos },
  { id: 'treino', titulo: 'Treine aqui', curto: 'Treino', Corpo: Treino },
  { id: 'dicas', titulo: 'Dicas e estrelas', curto: 'Dicas e estrelas', Corpo: DicasEstrelas },
  { id: 'portugues', titulo: 'Em português', curto: 'Português', Corpo: Portugues },
  {
    id: 'abreviacoes',
    titulo: 'Glossário de abreviações',
    curto: 'Abreviações',
    Corpo: Abreviacoes,
  },
] as const;

export function ComoJogar() {
  return (
    <>
      {/* Sumário: os mesmos números das seções, para ficar claro que é um índice */}
      <nav
        aria-labelledby="sumario"
        className="mt-6 rounded-xl border border-dashed border-linha p-3"
      >
        <p
          id="sumario"
          className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-lapis"
        >
          Nesta página
        </p>
        <ol className="flex flex-wrap gap-1.5">
          {SECOES.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="group flex items-center gap-1.5 rounded-full border border-linha bg-cartao py-1 pl-1 pr-3 text-xs font-semibold text-lapis transition-colors hover:border-tinta hover:text-tinta"
              >
                <span className="caixa size-5 rounded-full border-linha text-[10px] group-hover:border-tinta">
                  {i + 1}
                </span>
                {s.curto}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {SECOES.map(({ id, titulo, Corpo }, i) => (
        <Secao key={id} id={id} numero={i + 1} titulo={titulo}>
          <Corpo />
        </Secao>
      ))}

      <div className="mt-12 rounded-2xl rounded-tr-none border border-linha bg-cartao p-5 text-center shadow-sm">
        <p className="font-serif text-xl">Pronto para a de hoje?</p>
        <Link href="/" className="botao-primario mt-3 inline-block min-w-48 px-6 py-3">
          Resolver a charada do dia
        </Link>
      </div>
    </>
  );
}
