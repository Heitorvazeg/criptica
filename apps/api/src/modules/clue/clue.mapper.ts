import type { Clue } from '@criptica/db';
import type { PistaPublica } from '@criptica/shared';
import { paraIso } from '../../common/utils/datas';

/** Tudo o que a pista expõe antes de a partida terminar: nada de resposta nem trocas. */
export function paraPublica(clue: Clue): PistaPublica {
  return {
    id: clue.id,
    number: clue.number,
    publishDate: clue.publishDate ? paraIso(clue.publishDate) : '',
    text: clue.text,
    enumeration: clue.enumeration,
    difficulty: clue.difficulty,
    author: clue.author,
  };
}
