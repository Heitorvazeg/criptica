import { z } from 'zod';

/** Os 12 tipos de pista do guia (seção 2). */
export const TIPOS_PISTA = [
  'anagrama',
  'escondida',
  'inversao',
  'selecao',
  'composicao',
  'abreviacao',
  'conteiner',
  'subtracao',
  'homofono',
  'dupla_definicao',
  'definicao_criptica',
  'tudo_em_um',
] as const;
export const tipoPistaSchema = z.enum(TIPOS_PISTA);
export type TipoPista = z.infer<typeof tipoPistaSchema>;

export const NOME_TIPO: Record<TipoPista, string> = {
  anagrama: 'Anagrama',
  escondida: 'Palavra escondida',
  inversao: 'Inversão',
  selecao: 'Seleção de letras',
  composicao: 'Composição',
  abreviacao: 'Abreviação',
  conteiner: 'Contêiner',
  subtracao: 'Subtração',
  homofono: 'Homófono',
  dupla_definicao: 'Dupla definição',
  definicao_criptica: 'Definição críptica',
  tudo_em_um: 'Tudo-em-um',
};

/** Papéis das marcações (as quatro cores do marca-texto). */
export const papelSchema = z.enum(['definition', 'indicator', 'fodder', 'link']);
export type Papel = z.infer<typeof papelSchema>;

export const marcacaoSchema = z.object({
  role: papelSchema,
  span: z.string().min(1),
  becomes: z.string().optional(),
});
export type Marcacao = z.infer<typeof marcacaoSchema>;

/** Textos escritos pelo autor para as dicas 2 (truque) e 3 (matéria-prima). */
export const textosDicaSchema = z.object({
  trick: z.string().min(1),
  fodder: z.string().min(1),
});
export type TextosDica = z.infer<typeof textosDicaSchema>;

export const statusPistaSchema = z.enum(['draft', 'review', 'approved', 'scheduled']);
export type StatusPista = z.infer<typeof statusPistaSchema>;

const dataSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use AAAA-MM-DD');

/** Cadastro e edição de pista pelo painel admin. `answer_norm` é calculada pela API. */
export const pistaEntradaSchema = z.object({
  number: z.number().int().positive(),
  publishDate: dataSchema.nullable(),
  text: z.string().min(3),
  enumeration: z.string().regex(/^\(\d+([,-]\d+)*\)$/, 'Ex.: (7), (6-5), (2,2,7)'),
  answer: z.string().min(1),
  types: z.array(tipoPistaSchema).min(1),
  difficulty: z.number().int().min(1).max(3),
  annotations: z.array(marcacaoSchema),
  hints: textosDicaSchema,
  explanation: z.string().min(1),
  status: statusPistaSchema,
  author: z.string().min(1),
});
export type PistaEntrada = z.infer<typeof pistaEntradaSchema>;

// ---------- entradas das rotas do jogador ----------

export const playerIdSchema = z.string().uuid();

export const criarPartidaSchema = z.object({ clueNumber: z.number().int().positive() });
export type CriarPartida = z.infer<typeof criarPartidaSchema>;

export const degrauDicaSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type DegrauDica = z.infer<typeof degrauDicaSchema>;

/** `step` escolhe a dica (qualquer ordem); sem ele, abre a primeira ainda fechada. */
export const pedirDicaSchema = z.object({
  kind: z.enum(['step', 'letter']),
  step: degrauDicaSchema.optional(),
});
export type PedirDica = z.infer<typeof pedirDicaSchema>;

export const palpiteSchema = z.object({ guess: z.string().min(1).max(60) });
export type Palpite = z.infer<typeof palpiteSchema>;

export const mesSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Use AAAA-MM');
