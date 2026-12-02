import type { EstatisticasJogador } from './dto';
import { NOME_TIPO } from './schemas';

export interface Feedback {
  /** elogio, dica de estudo ou incentivo */
  tom: 'forte' | 'treinar' | 'dica';
  titulo: string;
  texto: string;
}

/** Mínimo de partidas num tipo para dizer algo sobre ele. */
const MIN_TIPO = 2;

/**
 * Leitura do perfil em frases curtas, das mais úteis para as menos.
 * Pura e determinística: o mesmo perfil gera sempre o mesmo feedback.
 */
export function feedbackJogador(e: EstatisticasJogador): Feedback[] {
  if (e.played === 0) {
    return [
      {
        tom: 'dica',
        titulo: 'Primeira charada',
        texto:
          'Resolva a charada de hoje para começar seu perfil. Toda charada tem uma definição na ponta: comece por ela.',
      },
    ];
  }

  const out: Feedback[] = [];
  const tipos = e.byType.filter((t) => t.played >= MIN_TIPO);
  const taxa = (t: { solved: number; played: number }) => t.solved / t.played;

  const melhor = [...tipos].sort((a, b) => b.avgStars - a.avgStars || b.played - a.played)[0];
  if (melhor && melhor.avgStars >= 2) {
    out.push({
      tom: 'forte',
      titulo: `Craque em ${NOME_TIPO[melhor.type].toLowerCase()}`,
      texto: `Média de ${melhor.avgStars.toFixed(1).replace('.', ',')} estrelas em ${melhor.played} charadas desse tipo.`,
    });
  }

  const pior = [...tipos].sort((a, b) => a.avgStars - b.avgStars || taxa(a) - taxa(b))[0];
  if (pior && pior !== melhor && pior.avgStars < 1.5) {
    out.push({
      tom: 'treinar',
      titulo: `${NOME_TIPO[pior.type]} ainda pega você`,
      texto: `${pior.solved} de ${pior.played} resolvidas. Releia esse tipo no Como jogar e preste atenção nos indicadores.`,
    });
  }

  const { definition, trick, fodder, letters } = e.hintUsage;
  const maisUsada = Math.max(definition, trick, fodder, letters);
  if (maisUsada > 0 && maisUsada >= e.played / 2) {
    if (maisUsada === letters)
      out.push({
        tom: 'dica',
        titulo: 'Menos letras, mais leitura',
        texto:
          'Você revela letras com frequência. Antes, tente a dica do indicador: ela ensina e custa o mesmo.',
      });
    else if (maisUsada === definition)
      out.push({
        tom: 'dica',
        titulo: 'Caçando a definição',
        texto:
          'A definição está sempre no começo ou no fim da charada. Teste as duas pontas antes de pedir ajuda.',
      });
    else if (maisUsada === trick)
      out.push({
        tom: 'dica',
        titulo: 'De olho nos indicadores',
        texto:
          'Você pede muito a dica do indicador. Procure palavras como "bagunçado", "dentro de" ou "sem": elas dizem o que fazer.',
      });
    else
      out.push({
        tom: 'dica',
        titulo: 'Troque antes de montar',
        texto:
          'A matéria-prima costuma virar outra coisa (estrela → SOL). Pense em sinônimos curtos e abreviações.',
      });
  }

  if (e.streak.current >= 3)
    out.push({
      tom: 'forte',
      titulo: `${e.streak.current} dias seguidos`,
      texto:
        e.streak.current >= e.streak.best
          ? 'É o seu recorde. Volte amanhã para aumentar.'
          : `Seu recorde é ${e.streak.best}. Falta pouco.`,
    });

  const limpas = e.stars['3'];
  if (e.solved >= 3 && limpas / e.solved >= 0.5)
    out.push({
      tom: 'forte',
      titulo: 'Sem rodinhas',
      texto: `Metade ou mais das suas resolvidas foram sem nenhuma ajuda (${limpas} de ${e.solved}).`,
    });

  if (e.revealed > e.solved)
    out.push({
      tom: 'treinar',
      titulo: 'Resista ao "ver a resposta"',
      texto:
        'Cada dica custa só uma estrela; ver a resposta zera e quebra a sequência. Abra as dicas antes de desistir.',
    });

  if (out.length === 0)
    out.push({
      tom: 'dica',
      titulo: 'Continue jogando',
      texto: 'Com mais algumas charadas a gente consegue dizer em que tipo de charada você brilha.',
    });
  return out.slice(0, 4);
}
