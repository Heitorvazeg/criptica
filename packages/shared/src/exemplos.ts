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
  texto: 'Flor amarela que roda com a estrela',
  enumeracao: '(8)',
  resposta: 'GIRASSOL',
  tipo: 'Composição',
  trechos: [
    { span: 'Flor amarela', role: 'definition' },
    { span: 'que', role: 'link' },
    { span: 'roda', role: 'fodder' },
    { span: 'com', role: 'indicator' },
    { span: 'a estrela', role: 'fodder' },
  ],
  indicador: '"com" manda juntar as partes, uma depois da outra.',
  materia: 'roda (do verbo rodar) → GIRA; a estrela (a nossa) → SOL.',
  explicacao: 'Roda = GIRA e a estrela = SOL. GIRA + SOL = GIRASSOL, a flor amarela.',
};

/** Treino: três charadas para resolver na própria página, da mais fácil à mais difícil. */
export const TREINOS: CharadaEnsino[] = [
  {
    texto: 'Rato desastrado quer ser artista de novela',
    enumeracao: '(4)',
    resposta: 'ATOR',
    tipo: 'Anagrama',
    trechos: [
      { span: 'Rato', role: 'fodder' },
      { span: 'desastrado', role: 'indicator' },
      { span: 'quer ser', role: 'link' },
      { span: 'artista de novela', role: 'definition' },
    ],
    indicador: 'Anagrama: "desastrado" manda embaralhar as letras.',
    materia: 'Trabalhe com: “Rato”.',
    explicacao: 'RATO embaralhado vira ATOR, o artista de novela.',
  },
  {
    texto: 'Na cadeira torta se esconde um roedor',
    enumeracao: '(4)',
    resposta: 'RATO',
    tipo: 'Palavra escondida',
    trechos: [
      { span: 'Na', role: 'indicator' },
      { span: 'cadeira torta', role: 'fodder' },
      { span: 'se esconde', role: 'indicator' },
      { span: 'roedor', role: 'definition' },
    ],
    indicador: 'Palavra escondida: a resposta está escrita dentro da charada.',
    materia: 'Trabalhe com: “cadeira torta”.',
    explicacao: 'Em "cadeiRA TOrta" está escondido RATO, o roedor.',
  },
  {
    texto: 'Esquenta a mão no inverno: leste antes da fruta do vinho',
    enumeracao: '(4)',
    resposta: 'LUVA',
    tipo: 'Abreviação + composição',
    trechos: [
      { span: 'Esquenta a mão no inverno', role: 'definition' },
      { span: 'leste', role: 'fodder' },
      { span: 'antes da', role: 'indicator' },
      { span: 'fruta do vinho', role: 'fodder' },
    ],
    indicador:
      'Abreviação + composição: uma palavra vira letra, e "antes da" diz a ordem das partes.',
    materia: 'Trabalhe com: “leste” e “fruta do vinho”.',
    explicacao: 'Leste = L, e a fruta do vinho é a UVA. L + UVA = LUVA, que esquenta a mão.',
  },
];

/** Um exemplo por tipo, na ordem das famílias do guia (sem tudo-em-um, de propósito). */
export const EXEMPLOS_POR_TIPO: Record<
  string,
  Omit<CharadaEnsino, 'trechos' | 'indicador' | 'materia'>
> = {
  anagrama: {
    texto: 'Amasse a lima e encontre um país africano',
    enumeracao: '(4)',
    resposta: 'MALI',
    tipo: 'Anagrama',
    explicacao: '"Amasse" manda embaralhar LIMA, que vira MALI.',
  },
  escondida: {
    texto: 'Ave do lago aparece numa sopa tomada às pressas',
    enumeracao: '(4)',
    resposta: 'PATO',
    tipo: 'Palavra escondida',
    explicacao: 'soPA TOmada: lido sem o espaço, esconde PATO.',
  },
  inversao: {
    texto: 'Puxa a água da cozinha: odor de trás para frente',
    enumeracao: '(4)',
    resposta: 'RODO',
    tipo: 'Inversão',
    explicacao: 'ODOR de trás para frente dá RODO, que puxa a água do chão.',
  },
  selecao: {
    texto: 'O que adoça o chá? As iniciais de Maria, Eva e Lia',
    enumeracao: '(3)',
    resposta: 'MEL',
    tipo: 'Seleção de letras',
    explicacao: 'As iniciais de Maria, Eva e Lia: M + E + L = MEL.',
  },
  composicao: {
    texto: 'A avó reza nas contas dele: uma flor seguida de um rio',
    enumeracao: '(7)',
    resposta: 'ROSARIO',
    tipo: 'Composição',
    explicacao: "Flor = ROSA; curso d'água = RIO. ROSA + RIO = ROSÁRIO.",
  },
  abreviacao: {
    texto: 'Cem leva a babá para onde se dorme',
    enumeracao: '(4)',
    resposta: 'CAMA',
    tipo: 'Abreviação',
    explicacao: 'Cem = C (número romano); babá = AMA. C + AMA = CAMA.',
  },
  conteiner: {
    texto: 'Agradecido, o gato deixa a rua entrar',
    enumeracao: '(5)',
    resposta: 'GRATO',
    tipo: 'Contêiner',
    explicacao: 'Rua = R, que o GATO deixa entrar: G(R)ATO = GRATO, agradecido.',
  },
  subtracao: {
    texto: 'Trinta dias, mais ou menos, numa mesa sem fim',
    enumeracao: '(3)',
    resposta: 'MES',
    tipo: 'Subtração',
    explicacao: 'MESA sem a última letra: MÊS, uns trinta dias.',
  },
  homofono: {
    texto: 'Fica em cima da letra e, ao ouvido, parece lugar de sentar',
    enumeracao: '(6)',
    resposta: 'ACENTO',
    tipo: 'Homófono',
    explicacao: 'ASSENTO (lugar de sentar) soa como ACENTO, que vai em cima da letra.',
  },
  dupla_definicao: {
    texto: 'Faz o controle funcionar e se acumula na pia',
    enumeracao: '(5)',
    resposta: 'PILHA',
    tipo: 'Dupla definição',
    explicacao: 'A pilha do controle remoto e a pilha de pratos na pia.',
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
