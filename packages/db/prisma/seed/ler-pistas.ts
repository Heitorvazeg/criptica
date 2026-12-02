/**
 * Lê o pistas-iniciais.md e devolve as pistas no formato do painel admin (sem número nem data).
 * O formato está descrito no próprio .md, na seção "Formato lido pelo seed".
 */
import {
  NOME_TIPO,
  normalizar,
  type Marcacao,
  type TextosDica,
  type TipoPista,
} from '@criptica/shared';

export interface PistaSeed {
  /** Número da pista no .md (só para mensagens de erro). */
  ordem: number;
  text: string;
  enumeration: string;
  answer: string;
  types: TipoPista[];
  difficulty: 1 | 2 | 3;
  annotations: Marcacao[];
  hints: TextosDica;
  explanation: string;
}

/** Nome do tipo no .md → id do tipo. Acentos e maiúsculas não importam. */
const TIPO_POR_NOME: Record<string, TipoPista> = {
  anagrama: 'anagrama',
  escondida: 'escondida',
  inversao: 'inversao',
  selecao: 'selecao',
  composicao: 'composicao',
  abreviacao: 'abreviacao',
  conteiner: 'conteiner',
  subtracao: 'subtracao',
  homofono: 'homofono',
  dupladefinicao: 'dupla_definicao',
  definicaocriptica: 'definicao_criptica',
  tudoemum: 'tudo_em_um',
};

const PAPEL: Record<string, Marcacao['role']> = {
  d: 'definition',
  i: 'indicator',
  m: 'fodder',
  l: 'link',
};

const CABECALHO =
  /^\*\*(\d+)\. (.+?) (\(\d+(?:[,-]\d+)*\))\*\* · ([^·]+?)(?: · ([^·]+?))? · (\S+)$/;

/** Mesma regra do site (PistaGrifada): palavra inteira, maiúsculas iguais. */
function aparece(texto: string, trecho: string): boolean {
  const escapado = trecho.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<!\\p{L})${escapado}(?!\\p{L})`, 'u').test(texto);
}

function lerTipos(bruto: string | undefined, secaoCriptica: boolean, ordem: number): TipoPista[] {
  if (!bruto) {
    if (secaoCriptica) return ['definicao_criptica'];
    throw new Error(`Pista ${ordem}: falta o tipo no cabeçalho`);
  }
  return bruto.split('+').map((nome) => {
    const tipo = TIPO_POR_NOME[normalizar(nome).toLowerCase()];
    if (!tipo) throw new Error(`Pista ${ordem}: tipo desconhecido "${nome.trim()}"`);
    return tipo;
  });
}

function lerComentario(linha: string | undefined, ordem: number) {
  const m = linha?.match(/^<!--(.*)-->$/);
  if (!m) throw new Error(`Pista ${ordem}: falta a linha <!-- marcações --> abaixo do cabeçalho`);
  const annotations: Marcacao[] = [];
  let truque: string | undefined;
  let materia: string | undefined;
  for (const parte of (m[1] ?? '').split('|')) {
    const campo = parte.trim().match(/^(\w+):\s*(.+)$/);
    if (!campo) {
      if (parte.trim()) throw new Error(`Pista ${ordem}: marcação ilegível "${parte.trim()}"`);
      continue;
    }
    const [, chave = '', valor = ''] = campo;
    const papel = PAPEL[chave];
    if (chave === 'truque') truque = valor;
    else if (chave === 'materia') materia = valor;
    else if (papel) {
      const [span = '', becomes] = valor.split('=').map((v) => v.trim());
      annotations.push(becomes ? { role: papel, span, becomes } : { role: papel, span });
    } else throw new Error(`Pista ${ordem}: marcação desconhecida "${parte.trim()}"`);
  }
  return { annotations, truque, materia };
}

const juntar = (itens: string[]) =>
  itens.length <= 1
    ? (itens[0] ?? '')
    : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;

/** Textos automáticos das dicas 2 (truque) e 3 (matéria-prima), quando o .md não traz os seus. */
function dicasAutomaticas(tipos: TipoPista[], annotations: Marcacao[]): TextosDica {
  if (tipos.includes('definicao_criptica')) {
    return {
      trick: 'A frase toda é a definição, com duplo sentido. O "?" avisa.',
      fodder: 'Leia a frase de outro jeito.',
    };
  }
  if (tipos.includes('dupla_definicao')) {
    return {
      trick: 'Dupla definição: as duas partes da pista definem a mesma palavra.',
      fodder: 'Procure uma palavra que sirva para as duas partes.',
    };
  }
  const nomes = tipos.map((t) => NOME_TIPO[t]).join(' + ');
  const indicadores = annotations.filter((a) => a.role === 'indicator').map((a) => `"${a.span}"`);
  const trick = indicadores.length
    ? `${nomes}. ${juntar(indicadores)} ${indicadores.length > 1 ? 'são os indicadores' : 'é o indicador'}.`
    : `${nomes}. Sem indicador: as peças vêm uma depois da outra.`;
  // Só as palavras: as trocas (becomes) entregariam a resposta. A API monta o mesmo texto.
  const pecas = annotations.filter((a) => a.role === 'fodder').map((a) => `“${a.span}”`);
  return { trick, fodder: `Trabalhe com: ${juntar(pecas)}.` };
}

export function lerPistas(markdown: string): PistaSeed[] {
  const linhas = markdown.split('\n');
  const pistas: PistaSeed[] = [];
  let nivel: 1 | 2 | 3 | null = null;
  let secaoCriptica = false;

  for (let i = 0; i < linhas.length; i++) {
    const linha = (linhas[i] ?? '').trim();
    const secao = linha.match(/^## (.+)/);
    if (secao) {
      const n = (secao[1] ?? '').match(/^Nível ([123])\b/);
      nivel = n ? (Number(n[1]) as 1 | 2 | 3) : null;
      secaoCriptica = false;
      continue;
    }
    if (/^### Definições crípticas/.test(linha)) secaoCriptica = true;
    if (!nivel) continue;

    const c = linha.match(CABECALHO);
    if (!c) continue;
    const [, num, text, enumeration, answer, tiposBrutos] = c as unknown as [
      string,
      string,
      string,
      string,
      string,
      string | undefined,
    ];
    const ordem = Number(num);
    const types = lerTipos(tiposBrutos, secaoCriptica, ordem);
    const { annotations, truque, materia } = lerComentario(linhas[i + 1]?.trim(), ordem);

    // Explicação: o primeiro parágrafo depois do comentário
    let j = i + 2;
    while (j < linhas.length && !linhas[j]?.trim()) j++;
    const paragrafo: string[] = [];
    while (j < linhas.length && linhas[j]?.trim()) paragrafo.push((linhas[j++] ?? '').trim());
    const explanation = paragrafo.join(' ');

    // Confere o que o jogo vai precisar
    const tamanho = (enumeration.match(/\d+/g) ?? []).reduce((s, n) => s + Number(n), 0);
    if (normalizar(answer).length !== tamanho) {
      throw new Error(`Pista ${ordem}: ${answer} não tem ${tamanho} letras ${enumeration}`);
    }
    if (!explanation || explanation.startsWith('**')) {
      throw new Error(`Pista ${ordem}: falta o parágrafo de explicação`);
    }
    for (const a of annotations) {
      if (!aparece(text, a.span))
        throw new Error(`Pista ${ordem}: "${a.span}" não aparece em "${text}"`);
    }
    if (secaoCriptica) annotations.unshift({ role: 'definition', span: text.replace(/\?$/, '') });
    if (!annotations.some((a) => a.role === 'definition')) {
      throw new Error(`Pista ${ordem}: falta a definição (d:)`);
    }

    const auto = dicasAutomaticas(types, annotations);
    pistas.push({
      ordem,
      text,
      enumeration,
      answer,
      types,
      difficulty: nivel,
      annotations,
      hints: { trick: truque ?? auto.trick, fodder: materia ?? auto.fodder },
      explanation,
    });
  }
  return pistas;
}
