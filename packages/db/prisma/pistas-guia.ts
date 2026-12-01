/**
 * As 20 pistas do banco inicial (guia, seção 8), com marcações e textos de dica.
 * Formato igual ao do painel admin (pistaEntradaSchema), sem número nem data:
 * o seed distribui as datas.
 */
import type { Marcacao, TextosDica, TipoPista } from '@criptica/shared';

export interface PistaSeed {
  text: string;
  enumeration: string;
  answer: string;
  types: TipoPista[];
  difficulty: 1 | 2 | 3;
  annotations: Marcacao[];
  hints: TextosDica;
  explanation: string;
}

const d = (span: string): Marcacao => ({ role: 'definition', span });
const i = (span: string): Marcacao => ({ role: 'indicator', span });
const m = (span: string, becomes?: string): Marcacao =>
  becomes ? { role: 'fodder', span, becomes } : { role: 'fodder', span };
const l = (span: string): Marcacao => ({ role: 'link', span });

export const PISTAS_GUIA: PistaSeed[] = [
  {
    text: 'Amor bagunçado na capital italiana',
    enumeration: '(4)',
    answer: 'ROMA',
    types: ['anagrama'],
    difficulty: 1,
    annotations: [m('Amor'), i('bagunçado'), l('na'), d('capital italiana')],
    hints: {
      trick: '"bagunçado" manda embaralhar letras.',
      fodder: 'Embaralhe as letras de AMOR.',
    },
    explanation: '"Bagunçado" manda embaralhar AMOR, que vira ROMA, a capital da Itália.',
  },
  {
    text: 'Lobo desmontado vira doce de festa',
    enumeration: '(4)',
    answer: 'BOLO',
    types: ['anagrama'],
    difficulty: 1,
    annotations: [m('Lobo'), i('desmontado'), l('vira'), d('doce de festa')],
    hints: {
      trick: '"desmontado" manda embaralhar letras.',
      fodder: 'Embaralhe as letras de LOBO.',
    },
    explanation: 'LOBO embaralhado vira BOLO, o doce de festa.',
  },
  {
    text: 'América revirada em romance de Alencar',
    enumeration: '(7)',
    answer: 'IRACEMA',
    types: ['anagrama'],
    difficulty: 1,
    annotations: [m('América'), i('revirada'), l('em'), d('romance de Alencar')],
    hints: {
      trick: '"revirada" manda embaralhar letras.',
      fodder: 'Embaralhe as letras de AMÉRICA.',
    },
    explanation: 'As letras de AMÉRICA reorganizadas formam IRACEMA, romance de José de Alencar.',
  },
  {
    text: 'Metal precioso escondido na clínica do urologista',
    enumeration: '(4)',
    answer: 'OURO',
    types: ['escondida'],
    difficulty: 1,
    annotations: [d('Metal precioso'), i('escondido na'), m('clínica do urologista')],
    hints: {
      trick: 'A resposta está escrita dentro da pista.',
      fodder: 'Olhe com atenção para "do urologista".',
    },
    explanation: 'Leia "dO UROlogista" sem os espaços: OURO, o metal precioso.',
  },
  {
    text: 'Ave colorida que se esconde no recado para Raquel',
    enumeration: '(5)',
    answer: 'ARARA',
    types: ['escondida'],
    difficulty: 1,
    annotations: [d('Ave colorida'), l('que'), i('se esconde no'), m('recado para Raquel')],
    hints: {
      trick: 'A resposta está escrita dentro da pista.',
      fodder: 'Olhe com atenção para "para Raquel".',
    },
    explanation: 'Em "pARA RAquel" está escondida ARARA, a ave colorida.',
  },
  {
    text: 'Roma de trás pra frente é paixão',
    enumeration: '(4)',
    answer: 'AMOR',
    types: ['inversao'],
    difficulty: 1,
    annotations: [m('Roma'), i('de trás pra frente'), l('é'), d('paixão')],
    hints: {
      trick: '"de trás pra frente" manda ler ao contrário.',
      fodder: 'Leia ROMA de trás pra frente.',
    },
    explanation: 'ROMA lido ao contrário é AMOR, a paixão.',
  },
  {
    text: 'Lar: início de cada amigo sempre amado',
    enumeration: '(4)',
    answer: 'CASA',
    types: ['selecao'],
    difficulty: 1,
    annotations: [d('Lar'), l(':'), i('início de'), m('cada amigo sempre amado')],
    hints: {
      trick: 'Você só vai usar algumas letras.',
      fodder: 'Pegue as primeiras letras de "cada amigo sempre amado".',
    },
    explanation: 'As primeiras letras de Cada Amigo Sempre Amado formam CASA, o lar.',
  },
  {
    text: 'Estrela e cubo de jogo formam o militar',
    enumeration: '(7)',
    answer: 'SOLDADO',
    types: ['composicao'],
    difficulty: 2,
    annotations: [
      m('Estrela', 'SOL'),
      i('e'),
      m('cubo de jogo', 'DADO'),
      l('formam'),
      d('o militar'),
    ],
    hints: {
      trick: 'A resposta é feita de partes em sequência.',
      fodder: 'estrela → SOL; cubo de jogo → DADO',
    },
    explanation: 'Estrela = SOL, cubo de jogo = DADO. SOL + DADO = SOLDADO, um militar.',
  },
  {
    text: 'Uva seca e clima formam uma diversão',
    enumeration: '(10)',
    answer: 'PASSATEMPO',
    types: ['composicao'],
    difficulty: 2,
    annotations: [
      m('Uva seca', 'PASSA'),
      i('e'),
      m('clima', 'TEMPO'),
      l('formam'),
      d('uma diversão'),
    ],
    hints: {
      trick: 'A resposta é feita de partes em sequência.',
      fodder: 'uva seca → PASSA; clima → TEMPO',
    },
    explanation: 'Uva seca = PASSA, clima = TEMPO. PASSA + TEMPO = PASSATEMPO, uma diversão.',
  },
  {
    text: 'Estrela e atmosfera formam o casarão da nobreza',
    enumeration: '(5)',
    answer: 'SOLAR',
    types: ['composicao'],
    difficulty: 2,
    annotations: [
      m('Estrela', 'SOL'),
      i('e'),
      m('atmosfera', 'AR'),
      l('formam'),
      d('o casarão da nobreza'),
    ],
    hints: {
      trick: 'A resposta é feita de partes em sequência.',
      fodder: 'estrela → SOL; atmosfera → AR',
    },
    explanation: 'Estrela = SOL, atmosfera = AR. SOL + AR = SOLAR, a casa nobre.',
  },
  {
    text: 'Cem e ano formam o tubo',
    enumeration: '(4)',
    answer: 'CANO',
    types: ['abreviacao'],
    difficulty: 2,
    annotations: [m('Cem', 'C'), i('e'), m('ano', 'ANO'), l('formam'), d('o tubo')],
    hints: {
      trick: 'Uma palavra vira letra ou sigla (veja o glossário).',
      fodder: 'cem → C (abreviação); ano → ANO',
    },
    explanation: 'Cem = C (número romano). C + ANO = CANO, o tubo.',
  },
  {
    text: 'Norte antes do ovo: recente',
    enumeration: '(4)',
    answer: 'NOVO',
    types: ['abreviacao'],
    difficulty: 2,
    annotations: [m('Norte', 'N'), i('antes do'), m('ovo', 'OVO'), l(':'), d('recente')],
    hints: {
      trick: 'Uma palavra vira letra ou sigla (veja o glossário).',
      fodder: 'norte → N (abreviação); ovo → OVO',
    },
    explanation: 'Norte = N, antes de OVO. N + OVO = NOVO, recente.',
  },
  {
    text: 'Rua invade o pato e vira peça de louça',
    enumeration: '(5)',
    answer: 'PRATO',
    types: ['conteiner'],
    difficulty: 2,
    annotations: [m('Rua', 'R'), i('invade'), m('o pato', 'PATO'), l('e vira'), d('peça de louça')],
    hints: {
      trick: 'Uma parte entra dentro da outra.',
      fodder: 'rua → R; coloque dentro de PATO.',
    },
    explanation: 'Rua = R (abreviação de endereço). R entra em PATO: P(R)ATO = PRATO.',
  },
  {
    text: 'Proteção da mão, decapitada, vira fruta',
    enumeration: '(3)',
    answer: 'UVA',
    types: ['subtracao'],
    difficulty: 2,
    annotations: [m('Proteção da mão', 'LUVA'), i('decapitada'), l('vira'), d('fruta')],
    hints: {
      trick: 'Você vai tirar letras de uma palavra.',
      fodder: 'proteção da mão → LUVA; tire a primeira letra.',
    },
    explanation: 'Proteção da mão = LUVA. Sem a primeira letra, UVA, a fruta.',
  },
  {
    text: 'Louça sem cabeça é roedor',
    enumeration: '(4)',
    answer: 'RATO',
    types: ['subtracao'],
    difficulty: 2,
    annotations: [m('Louça', 'PRATO'), i('sem cabeça'), l('é'), d('roedor')],
    hints: {
      trick: 'Você vai tirar letras de uma palavra.',
      fodder: 'louça → PRATO; tire a primeira letra.',
    },
    explanation: 'Louça = PRATO. Sem a primeira letra, RATO, o roedor.',
  },
  {
    text: 'Ouvi falar do concerto, mas era um reparo',
    enumeration: '(8)',
    answer: 'CONSERTO',
    types: ['homofono'],
    difficulty: 2,
    annotations: [i('Ouvi falar do'), m('concerto'), l('mas era'), d('um reparo')],
    hints: {
      trick: 'A resposta soa igual a outra palavra.',
      fodder: 'Que palavra soa como CONCERTO?',
    },
    explanation: 'CONCERTO e CONSERTO soam iguais; conserto é um reparo.',
  },
  {
    text: 'Cela de mosteiro, ao ouvido, vai no cavalo',
    enumeration: '(4)',
    answer: 'SELA',
    types: ['homofono'],
    difficulty: 2,
    annotations: [m('Cela de mosteiro'), i('ao ouvido'), d('vai no cavalo')],
    hints: { trick: 'A resposta soa igual a outra palavra.', fodder: 'Que palavra soa como CELA?' },
    explanation: 'CELA e SELA soam iguais; a sela vai no cavalo.',
  },
  {
    text: 'Assento que guarda dinheiro',
    enumeration: '(5)',
    answer: 'BANCO',
    types: ['dupla_definicao'],
    difficulty: 2,
    annotations: [d('Assento'), l('que'), d('guarda dinheiro')],
    hints: {
      trick: 'São duas definições da mesma palavra.',
      fodder: 'Uma coisa em que se senta… e também onde se guarda dinheiro.',
    },
    explanation: 'Banco de sentar e banco que guarda dinheiro.',
  },
  {
    text: 'Fruta que se veste no braço',
    enumeration: '(5)',
    answer: 'MANGA',
    types: ['dupla_definicao'],
    difficulty: 2,
    annotations: [d('Fruta'), l('que'), d('se veste no braço')],
    hints: {
      trick: 'São duas definições da mesma palavra.',
      fodder: 'Uma fruta… e também uma parte da camisa.',
    },
    explanation: 'A fruta e a manga da camisa.',
  },
  {
    text: 'Ele nunca sai de casa?',
    enumeration: '(7)',
    answer: 'CARACOL',
    types: ['definicao_criptica'],
    difficulty: 3,
    annotations: [d('Ele nunca sai de casa?')],
    hints: {
      trick: 'A frase toda tem duplo sentido (veja o "?").',
      fodder: 'Não pense numa pessoa caseira; pense num bicho.',
    },
    explanation: 'Parece falar de uma pessoa caseira, mas é o bicho que carrega a casa nas costas.',
  },
];
