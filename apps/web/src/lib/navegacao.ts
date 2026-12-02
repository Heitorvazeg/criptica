'use client';

/*
 * Pilha das telas visitadas nesta aba (sessionStorage), para o botão de voltar levar à tela
 * anterior. Quem chega direto pela URL não tem tela anterior: o voltar leva ao início.
 */
const CHAVE = 'criptica:pilha';

function ler(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE) ?? '[]') as string[];
  } catch {
    return [];
  }
}

function salvar(pilha: string[]) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(pilha.slice(-50)));
  } catch {
    // sem sessionStorage (modo privado antigo): o voltar cai no início
  }
}

/** Chamado a cada troca de rota. Voltar para a tela anterior desempilha; o resto empilha. */
export function registrarTela(caminho: string) {
  const pilha = ler();
  if (pilha[pilha.length - 1] === caminho) return;
  if (pilha[pilha.length - 2] === caminho) pilha.pop();
  else pilha.push(caminho);
  salvar(pilha);
}

/** Há uma tela do próprio site para onde voltar? */
export function temTelaAnterior(): boolean {
  return ler().length > 1;
}
