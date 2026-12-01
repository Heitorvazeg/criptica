import { z } from 'zod';
import {
  marcacaoSchema,
  textosDicaSchema,
  tipoPistaSchema,
  type ConteudoDica,
  type Marcacao,
  type TextosDica,
} from '@criptica/shared';

interface PistaComDicas {
  annotations: unknown;
  hints: unknown;
  types: string[];
}

export function lerMarcacoes(clue: { annotations: unknown }): Marcacao[] {
  return z.array(marcacaoSchema).parse(clue.annotations);
}

function lerTextos(clue: { hints: unknown }): TextosDica {
  return textosDicaSchema.parse(clue.hints);
}

/**
 * Conteúdo de cada degrau da escada (guia, seção 5):
 * 1 = definição, 2 = indicadores + tipo, 3 = matéria-prima + trocas.
 */
export function conteudoDica(clue: PistaComDicas, degrau: 1 | 2 | 3): ConteudoDica {
  const marcacoes = lerMarcacoes(clue);
  const textos = lerTextos(clue);
  const com = (papel: Marcacao['role']) => marcacoes.filter((m) => m.role === papel);

  switch (degrau) {
    case 1:
      return { step: 1, spans: com('definition').map((m) => m.span) };
    case 2:
      return {
        step: 2,
        spans: com('indicator').map((m) => m.span),
        types: z.array(tipoPistaSchema).parse(clue.types),
        text: textos.trick,
      };
    case 3:
      return {
        step: 3,
        spans: com('fodder').map((m) =>
          m.becomes ? { span: m.span, becomes: m.becomes } : { span: m.span },
        ),
        text: textos.fodder,
      };
  }
}
