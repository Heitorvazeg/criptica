import type { Papel } from './schemas';

/**
 * Charadas de ENSINO: só para o "Como jogar" e a página inicial. Nunca vão para o banco.
 *
 * Como usar:
 * - Toda charada que mostra a resposta na tela de ensino tem que estar aqui, para não
 *   entregar a resposta de uma charada de verdade.
 * - O seed recusa carregar uma charada cuja resposta esteja nesta lista
 *   (RESPOSTAS_DE_ENSINO). Se um autor quiser usar uma destas respostas no jogo,
 *   troque o exemplo aqui primeiro.
 * - `trechos` usa os mesmos papéis das marcações do banco; cada trecho precisa aparecer
 *   na frase como palavra inteira (mesma regra do PistaGrifada).
 */
export interface CharadaEnsino {
  texto: string;
  enumeracao: string;
  resposta: string;
  /** Nome do tipo, como aparece na interface. */
  tipo: string;
  trechos: { span: string; role: Papel }[];
  /** Dica do indicador: o que o indicador manda fazer. */
  indicador: string;
  /** Dica da matéria-prima: as trocas. */
  materia: string;
  explicacao: string;
}

/** Anatomia: a charada que a seção 1 desmonta peça por peça. */
export const ANATOMIA: CharadaEnsino = {
  texto: 'Roda e estrela formam a flor amarela',
  enumeracao: '(8)',
  resposta: 'GIRASSOL',
  tipo: 'Composição',
  trechos: [
    { span: 'Roda', role: 'fodder' },
    { span: 'e', role: 'indicator' },
    { span: 'estrela', role: 'fodder' },
    { span: 'formam', role: 'link' },
    { span: 'a flor amarela', role: 'definition' },
  ],
  indicador: '"e" manda juntar as partes, uma depois da outra.',
  materia: 'roda (do verbo rodar) → GIRA; estrela → SOL.',
  explicacao: 'Roda = GIRA e estrela = SOL. GIRA + SOL = GIRASSOL, a flor amarela.',
};

/** Treino: três charadas para resolver na própria página, da mais fácil à mais difícil. */
export const TREINOS: CharadaEnsino[] = [
  {
    texto: 'Rato maluco vira artista de teatro',
    enumeracao: '(4)',
    resposta: 'ATOR',
    tipo: 'Anagrama',
    trechos: [
      { span: 'Rato', role: 'fodder' },
      { span: 'maluco', role: 'indicator' },
      { span: 'vira', role: 'link' },
      { span: 'artista de teatro', role: 'definition' },
    ],
    indicador: 'Anagrama: "maluco" manda embaralhar as letras.',
    materia: 'Embaralhe as letras de RATO.',
    explicacao: 'RATO embaralhado vira ATOR, o artista de teatro.',
  },
  {
    texto: 'Roedor escondido na cadeira torta',
    enumeracao: '(4)',
    resposta: 'RATO',
    tipo: 'Palavra escondida',
    trechos: [
      { span: 'Roedor', role: 'definition' },
      { span: 'escondido na', role: 'indicator' },
      { span: 'cadeira torta', role: 'fodder' },
    ],
    indicador: 'Palavra escondida: a resposta está escrita dentro da charada.',
    materia: 'Olhe com atenção para o fim de "cadeira" e o começo de "torta".',
    explicacao: 'Em "cadeiRA TOrta" está escondido RATO, o roedor.',
  },
  {
    texto: 'Leste e fruta da videira formam a proteção da mão',
    enumeracao: '(4)',
    resposta: 'LUVA',
    tipo: 'Abreviação + composição',
    trechos: [
      { span: 'Leste', role: 'fodder' },
      { span: 'e', role: 'indicator' },
      { span: 'fruta da videira', role: 'fodder' },
      { span: 'formam', role: 'link' },
      { span: 'a proteção da mão', role: 'definition' },
    ],
    indicador: 'Abreviação + composição: uma palavra vira letra, e as partes se juntam.',
    materia: 'leste → L (abreviação); fruta da videira → UVA.',
    explicacao: 'Leste = L e a fruta da videira é a UVA. L + UVA = LUVA, a proteção da mão.',
  },
];

/** Um exemplo por tipo, na ordem das famílias do guia (sem tudo-em-um, de propósito). */
export const EXEMPLOS_POR_TIPO: Record<
  string,
  Omit<CharadaEnsino, 'trechos' | 'indicador' | 'materia'>
> = {
  anagrama: {
    texto: 'Lima bagunçada vira país africano',
    enumeracao: '(4)',
    resposta: 'MALI',
    tipo: 'Anagrama',
    explicacao: 'LIMA, com as letras embaralhadas, vira MALI.',
  },
  escondida: {
    texto: 'Ave escondida na chapa torta',
    enumeracao: '(4)',
    resposta: 'PATO',
    tipo: 'Palavra escondida',
    explicacao: 'chaPA TOrta: lido sem o espaço, esconde PATO.',
  },
  inversao: {
    texto: 'Odor volta como ferramenta de limpar o chão',
    enumeracao: '(4)',
    resposta: 'RODO',
    tipo: 'Inversão',
    explicacao: 'ODOR de trás para frente dá RODO.',
  },
  selecao: {
    texto: 'Doce das abelhas: início de muitas estrelas lindas',
    enumeracao: '(3)',
    resposta: 'MEL',
    tipo: 'Seleção de letras',
    explicacao: 'As iniciais de Muitas Estrelas Lindas.',
  },
  composicao: {
    texto: "Flor e curso d'água formam a reza das contas",
    enumeracao: '(7)',
    resposta: 'ROSARIO',
    tipo: 'Composição',
    explicacao: "Flor = ROSA; curso d'água = RIO. ROSA + RIO = ROSÁRIO.",
  },
  abreviacao: {
    texto: 'Cem e babá formam o lugar de dormir',
    enumeracao: '(4)',
    resposta: 'CAMA',
    tipo: 'Abreviação',
    explicacao: 'Cem = C (número romano); babá = AMA. C + AMA = CAMA.',
  },
  conteiner: {
    texto: 'Rua invade o gato, que fica agradecido',
    enumeracao: '(5)',
    resposta: 'GRATO',
    tipo: 'Contêiner',
    explicacao: 'Rua = R, que entra em GATO: G(R)ATO = GRATO.',
  },
  subtracao: {
    texto: 'Mesa sem fim é período do calendário',
    enumeracao: '(3)',
    resposta: 'MES',
    tipo: 'Subtração',
    explicacao: 'MESA sem a última letra: MÊS.',
  },
  homofono: {
    texto: 'Lugar de sentar, ao ouvido, vai em cima da letra',
    enumeracao: '(6)',
    resposta: 'ACENTO',
    tipo: 'Homófono',
    explicacao: 'ASSENTO (lugar de sentar) soa como ACENTO, que vai em cima da letra.',
  },
  dupla_definicao: {
    texto: 'Bateria do controle e monte de pratos',
    enumeracao: '(5)',
    resposta: 'PILHA',
    tipo: 'Dupla definição',
    explicacao: 'Pilha de controle remoto e pilha de pratos.',
  },
  definicao_criptica: {
    texto: 'Tem dentes, mas não morde?',
    enumeracao: '(5)',
    resposta: 'PENTE',
    tipo: 'Definição críptica',
    explicacao: 'Os dentes do pente não mordem ninguém.',
  },
};

/** Respostas (normalizadas) que o seed recusa, para os exemplos nunca entregarem o jogo. */
export const RESPOSTAS_DE_ENSINO: string[] = [
  ANATOMIA.resposta,
  ...TREINOS.map((t) => t.resposta),
  ...Object.values(EXEMPLOS_POR_TIPO).map((e) => e.resposta),
];
