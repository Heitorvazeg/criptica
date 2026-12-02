'use client';

import { normalizar, type Papel } from '@criptica/shared';
import Link from 'next/link';
import { useState } from 'react';
import { marcar, type Trecho } from './PistaGrifada';

/* Conteúdo tirado de docs/guia-pistas-cripticas.md. Se o guia mudar, atualize aqui. */

const COR: Record<Papel, string> = {
  definition: 'bg-def',
  indicator: 'bg-ind',
  fodder: 'bg-mat',
  link: 'bg-lig',
};

/** Pista com grifos que entram e saem (animados), conforme os papéis ligados. */
function PistaViva({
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
      'As palavras que você transforma para montar a resposta. Aqui, "Estrela" vira SOL e "cubo de jogo" vira DADO.',
  },
  {
    papel: 'indicator',
    nome: 'Indicador',
    texto: 'A palavra que diz o que fazer com a matéria-prima. O "e" manda juntar as partes.',
  },
  {
    papel: 'link',
    nome: 'Ligação',
    texto:
      'Uma palavrinha opcional entre a definição e o jogo de palavras. Só deixa a frase natural.',
  },
];

const SOLDADO: Trecho[] = [
  { span: 'Estrela', role: 'fodder' },
  { span: 'e', role: 'indicator' },
  { span: 'cubo de jogo', role: 'fodder' },
  { span: 'formam', role: 'link' },
  { span: 'o militar', role: 'definition' },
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
        <PistaViva
          texto="Estrela e cubo de jogo formam o militar"
          enumeracao="(7)"
          trechos={SOLDADO}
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
            <p className="mt-1">&quot;o militar&quot; → um soldado?</p>
          </div>
          <div className="rounded-xl bg-mat/55 p-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-lapis">
              Pelo jogo de palavras
            </span>
            <p className="mt-1">Estrela → SOL · cubo de jogo → DADO · &quot;e&quot; junta</p>
          </div>
        </div>
        <div
          className={`grid transition-all duration-500 ${clique ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-center gap-1.5 py-2">
              {'SOLDADO'.split('').map((l, i) => (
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
              SOL + DADO = SOLDADO, que é mesmo um militar. Quando os dois caminhos concordam,{' '}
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

/* ---------- 2. Regras de ouro ---------- */

const REGRAS = [
  ['Justiça', 'Toda letra da resposta é explicada pelo jogo de palavras. Nada sobra, nada falta.'],
  ['Definição na ponta', 'Começo ou fim da charada. Nunca no meio.'],
  [
    'Definição exata',
    'Mesma classe e número da resposta. "Militar" serve para SOLDADO; "militares", não.',
  ],
  ['Indicador honesto', '"Bagunçado" sugere embaralhar de verdade. Nada de truque escondido.'],
  ['Superfície natural', 'A frase faz sentido sozinha: é algo que alguém diria.'],
  ['Sem enchimento', 'Fora as peças e uma ligação curta, nenhuma palavra sobra.'],
];

function Regras() {
  return (
    <>
      <p className="text-lapis">
        Toda charada da Críptica segue estas regras. Elas são a sua garantia de que existe um
        caminho justo até a resposta.
      </p>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {REGRAS.map(([t, d], i) => (
          <li key={t} className="flex gap-3 rounded-xl border border-linha bg-cartao p-3">
            <span className="font-serif text-xl leading-none text-tinta">{i + 1}</span>
            <span className="text-sm">
              <b className="block">{t}</b>
              <span className="text-lapis">{d}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ---------- 3. Tipos de pista ---------- */

interface Tipo {
  nome: string;
  operacao: string;
  exemplo?: string;
  resposta?: string;
  explicacao: string;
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
        exemplo: 'América revirada em romance de Alencar (7)',
        resposta: 'IRACEMA',
        explicacao: 'AMÉRICA, com as letras embaralhadas, vira IRACEMA.',
        indicadores: 'bagunçado, confuso, revirado, desmontado, mexido, maluco, em pedaços, novo',
      },
      {
        nome: 'Palavra escondida',
        operacao: 'A resposta aparece em sequência, atravessando palavras.',
        exemplo: 'Metal precioso escondido na clínica do urologista (4)',
        resposta: 'OURO',
        explicacao: 'dO UROlogista: lido sem espaços, esconde OURO.',
        indicadores: 'escondido em, dentro de, parte de, um pouco de, no meio de, carrega, contém',
      },
      {
        nome: 'Inversão',
        operacao: 'Ler de trás para frente.',
        exemplo: 'Roma de trás pra frente é paixão (4)',
        resposta: 'AMOR',
        explicacao: 'ROMA ao contrário dá AMOR.',
        indicadores: 'de trás pra frente, volta, ao contrário, retorna, recua, no espelho',
      },
      {
        nome: 'Seleção de letras',
        operacao: 'Pegar primeiras, últimas, do meio ou alternadas.',
        exemplo: 'Lar: início de cada amigo sempre amado (4)',
        resposta: 'CASA',
        explicacao: 'As iniciais de Cada Amigo Sempre Amado.',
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
        exemplo: 'Uva seca e clima formam uma diversão (10)',
        resposta: 'PASSATEMPO',
        explicacao: 'Uva seca = PASSA; clima = TEMPO. PASSA + TEMPO.',
        indicadores: 'e, mais, com, junto de, seguido de, antes de, depois de, sobre',
      },
      {
        nome: 'Abreviação',
        operacao: 'Uma palavra vira letra ou sigla convencional (veja o glossário abaixo).',
        exemplo: 'Cem e ano formam o tubo (4)',
        resposta: 'CANO',
        explicacao: 'Cem = C (número romano). C + ANO = CANO.',
        indicadores: 'sem indicador próprio: vale o glossário',
      },
      {
        nome: 'Contêiner',
        operacao: 'Uma parte entra dentro da outra.',
        exemplo: 'Rua invade o pato e vira peça de louça (5)',
        resposta: 'PRATO',
        explicacao: 'Rua = R, que entra em PATO: P(R)ATO.',
        indicadores: 'dentro de, em, invade, engole, abraça, cerca, segura, veste, prende',
      },
      {
        nome: 'Subtração',
        operacao: 'Tirar letras: a primeira, a última, o meio, um pedaço.',
        exemplo: 'Proteção da mão, decapitada, vira fruta (3)',
        resposta: 'UVA',
        explicacao: 'Proteção da mão = LUVA. Sem a cabeça (L), UVA.',
        indicadores: 'sem, perde, deixa, decapitado, sem fim, sem rabo, oco, vazio',
      },
      {
        nome: 'Homófono',
        operacao: 'Soa igual a outra palavra, mas se escreve diferente.',
        exemplo: 'Cela de mosteiro, ao ouvido, vai no cavalo (4)',
        resposta: 'SELA',
        explicacao: 'CELA soa como SELA, que vai no cavalo.',
        indicadores: 'ouvi, dizem, ao ouvido, falado, soa como, no rádio, em voz alta',
      },
    ],
  },
  {
    letra: 'C',
    nome: 'Jogos de sentido',
    resumo: 'Sem matéria-prima: o truque está no significado. Aparecem com menos frequência.',
    tipos: [
      {
        nome: 'Dupla definição',
        operacao: 'Duas definições da mesma palavra, lado a lado.',
        exemplo: 'Assento que guarda dinheiro (5)',
        resposta: 'BANCO',
        explicacao: 'Banco de sentar e banco que guarda dinheiro.',
        indicadores: 'nenhum; às vezes "e", "ou" ou "que"',
      },
      {
        nome: 'Definição críptica',
        operacao: 'A frase inteira tem duplo sentido. Termina com "?".',
        exemplo: 'Ele nunca sai de casa? (7)',
        resposta: 'CARACOL',
        explicacao: 'Carrega a casa nas costas.',
        indicadores: '"?" no final',
      },
      {
        nome: 'Tudo-em-um',
        operacao: 'A frase toda é definição e jogo ao mesmo tempo. Termina com "!".',
        explicacao: 'O mais raro de todos: no máximo um por mês. Quando aparecer, você vai saber.',
        indicadores: '"!" no final',
      },
    ],
  },
];

function CartaoTipo({ t }: { t: Tipo }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="rounded-xl border border-linha bg-cartao p-4">
      <h4 className="font-semibold">{t.nome}</h4>
      <p className="text-sm text-lapis">{t.operacao}</p>
      {t.exemplo && (
        <p className="pautado mt-3 rounded-lg bg-papel px-3 py-1.5 font-serif text-lg">
          {t.exemplo}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {t.resposta ? (
          <button
            type="button"
            onClick={() => setVer((v) => !v)}
            aria-expanded={ver}
            className="botao-secundario px-3 py-1.5 text-sm"
          >
            {ver ? 'Esconder' : 'Ver resposta'}
          </button>
        ) : null}
        {ver && t.resposta && (
          <span className="flex gap-1">
            {t.resposta.split('').map((l, i) => (
              <span
                key={i}
                className="caixa virada h-8 w-7 text-sm"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                {l}
              </span>
            ))}
          </span>
        )}
      </div>
      {(ver || !t.resposta) && <p className="mt-2 text-sm">{t.explicacao}</p>}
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
        São 12 truques, em três famílias. Charadas difíceis combinam dois ou três.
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

/* ---------- 4. Treino ---------- */

interface Treino {
  texto: string;
  enumeracao: string;
  resposta: string;
  trechos: Trecho[];
  truque: string;
  materia: string;
  explicacao: string;
}

const TREINOS: Treino[] = [
  {
    texto: 'Amor bagunçado na capital italiana',
    enumeracao: '(4)',
    resposta: 'ROMA',
    trechos: [
      { span: 'Amor', role: 'fodder' },
      { span: 'bagunçado', role: 'indicator' },
      { span: 'na', role: 'link' },
      { span: 'capital italiana', role: 'definition' },
    ],
    truque: 'Anagrama: "bagunçado" manda embaralhar letras.',
    materia: 'Embaralhe as letras de AMOR.',
    explicacao: 'AMOR embaralhado vira ROMA, a capital da Itália.',
  },
  {
    texto: 'Ave colorida que se esconde no recado para Raquel',
    enumeracao: '(5)',
    resposta: 'ARARA',
    trechos: [
      { span: 'Ave colorida', role: 'definition' },
      { span: 'que', role: 'link' },
      { span: 'se esconde no', role: 'indicator' },
      { span: 'recado para Raquel', role: 'fodder' },
    ],
    truque: 'Palavra escondida: a resposta está escrita dentro da charada.',
    materia: 'Olhe com atenção para "para Raquel".',
    explicacao: 'Em "pARA RAquel" está escondida ARARA.',
  },
  {
    texto: 'Norte antes do ovo: recente',
    enumeracao: '(4)',
    resposta: 'NOVO',
    trechos: [
      { span: 'Norte', role: 'fodder' },
      { span: 'antes do', role: 'indicator' },
      { span: 'ovo', role: 'fodder' },
      { span: 'recente', role: 'definition' },
    ],
    truque: 'Abreviação + composição: uma palavra vira letra, e as partes se juntam.',
    materia: 'norte → N; ovo → OVO.',
    explicacao: 'Norte = N, antes de OVO: N + OVO = NOVO, recente.',
  },
];

const DICAS_TREINO: { papel: Papel; nome: string }[] = [
  { papel: 'definition', nome: 'Definição' },
  { papel: 'indicator', nome: 'Truque' },
  { papel: 'fodder', nome: 'Matéria-prima' },
];

function Treino() {
  const [i, setI] = useState(0);
  const [palpite, setPalpite] = useState('');
  const [abertas, setAbertas] = useState<Set<Papel>>(new Set());
  const [estado, setEstado] = useState<'jogando' | 'errou' | 'acertou'>('jogando');
  const t = TREINOS[i]!;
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
            Treino {i + 1} de {TREINOS.length}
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
          <PistaViva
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
            {abertas.has('indicator') && <li>{t.truque}</li>}
            {abertas.has('fodder') && <li>{t.materia}</li>}
          </ul>
        )}

        {estado === 'acertou' ? (
          <div className="mt-4 rounded-xl bg-tinta-suave p-3">
            <p className="font-serif text-xl text-tinta">
              <span className="grifo" data-on="true">
                Deu clique!
              </span>{' '}
              {t.resposta}
            </p>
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
              className={`min-w-0 flex-1 rounded-xl border bg-cartao px-4 py-2.5 font-semibold uppercase tracking-widest outline-none transition-colors placeholder:normal-case placeholder:tracking-normal placeholder:font-normal hover:border-tinta/50 focus:border-tinta focus:ring-2 focus:ring-tinta-suave ${estado === 'errou' ? 'treme border-[#a33a3a]' : 'border-linha'}`}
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

/* ---------- 5. Dicas e estrelas ---------- */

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
          ['bg-ind/45', 'Truque', 'Grifa os indicadores e diz o tipo. É a que mais ensina.'],
          [
            'bg-mat/55',
            'Matéria-prima',
            'Grifa o que transformar e mostra as trocas. Quase entrega.',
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
          <b>Arquivo.</b> Charadas antigas valem estrelas, mas não contam para a sequência.
        </li>
      </ul>
    </>
  );
}

/* ---------- 6. Português ---------- */

function Portugues() {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div className="rounded-xl border border-linha bg-cartao p-4">
        <b>Acentos e cedilha não contam</b>
        <p className="mt-1 text-sm text-lapis">Ç = C, Ã = A. Em tudo: digitação e anagramas.</p>
        <p className="mt-2 flex items-center gap-2 text-sm">
          <span className="font-serif text-lg">PRISÃO</span>→
          <span className="flex gap-0.5">
            {'PRISAO'.split('').map((l, i) => (
              <span key={i} className="caixa h-7 w-6 border-grafite text-xs">
                {l}
              </span>
            ))}
          </span>
        </p>
      </div>
      <div className="rounded-xl border border-linha bg-cartao p-4">
        <b>A enumeração mostra a forma</b>
        <p className="mt-1 text-sm text-lapis">
          (7) é uma palavra; (6-5) tem hífen; (2,2,7) são três palavras. Você digita só as letras.
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-0.5 text-sm">
          {'GUARDA'.split('').map((l, i) => (
            <span key={i} className="caixa h-7 w-6 border-grafite text-xs">
              {l}
            </span>
          ))}
          <span className="px-0.5 font-bold">-</span>
          {'CHUVA'.split('').map((l, i) => (
            <span key={i} className="caixa h-7 w-6 border-grafite text-xs">
              {l}
            </span>
          ))}
          <span className="ml-1 text-lapis">(6-5)</span>
        </p>
      </div>
    </div>
  );
}

/* ---------- 7. Abreviações ---------- */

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

const INDICE = [
  ['anatomia', 'Anatomia'],
  ['regras', 'Regras'],
  ['tipos', 'Tipos'],
  ['treino', 'Treino'],
  ['dicas', 'Dicas e estrelas'],
  ['portugues', 'Português'],
  ['abreviacoes', 'Abreviações'],
] as const;

export function ComoJogar() {
  return (
    <>
      <nav aria-label="Seções" className="mt-6 flex flex-wrap gap-1.5">
        {INDICE.map(([id, nome]) => (
          <a
            key={id}
            href={`#${id}`}
            className="rounded-full border border-linha bg-cartao px-3 py-1 text-xs font-semibold text-lapis transition-colors hover:border-tinta hover:text-tinta"
          >
            {nome}
          </a>
        ))}
      </nav>

      <Secao id="anatomia" numero={1} titulo="A anatomia de uma charada">
        <Anatomia />
      </Secao>
      <Secao id="regras" numero={2} titulo="Regras de ouro">
        <Regras />
      </Secao>
      <Secao id="tipos" numero={3} titulo="Os tipos de charada">
        <Tipos />
      </Secao>
      <Secao id="treino" numero={4} titulo="Treine aqui">
        <Treino />
      </Secao>
      <Secao id="dicas" numero={5} titulo="Dicas e estrelas">
        <DicasEstrelas />
      </Secao>
      <Secao id="portugues" numero={6} titulo="Em português">
        <Portugues />
      </Secao>
      <Secao id="abreviacoes" numero={7} titulo="Glossário de abreviações">
        <Abreviacoes />
      </Secao>

      <div className="mt-12 rounded-2xl rounded-tr-none border border-linha bg-cartao p-5 text-center shadow-sm">
        <p className="font-serif text-xl">Pronto para a de hoje?</p>
        <Link href="/" className="botao-primario mt-3 inline-block min-w-48 px-6 py-3">
          Resolver a charada do dia
        </Link>
      </div>
    </>
  );
}
