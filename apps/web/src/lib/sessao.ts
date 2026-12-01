'use client';

import type { RespostaSessao, UsuarioPublico } from '@criptica/shared';
import { useSyncExternalStore } from 'react';
import { definirJogadorId, esquecerJogador } from './jogador';

const CHAVE = 'criptica:sessao';

export interface Sessao {
  accessToken: string;
  /** Milissegundos (Date.now) em que o access token vence. */
  expiraEm: number;
  refreshToken: string;
  user: UsuarioPublico;
}

/*
 * Sessão no localStorage do aparelho. Simples e suficiente enquanto a conta só guarda progresso;
 * se a conta passar a guardar algo sensível, trocar o refresh por cookie httpOnly emitido pela API.
 */

const ouvintes = new Set<() => void>();
let cache: { bruto: string | null; sessao: Sessao | null } = { bruto: null, sessao: null };

function avisar() {
  ouvintes.forEach((f) => f());
}

export function lerSessao(): Sessao | null {
  let bruto: string | null = null;
  try {
    bruto = localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
  if (bruto !== cache.bruto) {
    let sessao: Sessao | null = null;
    try {
      sessao = bruto ? (JSON.parse(bruto) as Sessao) : null;
    } catch {
      sessao = null;
    }
    cache = { bruto, sessao };
  }
  return cache.sessao;
}

/** Guarda a sessão de cadastro/login/refresh e adota o jogador da conta. */
export function salvarSessao(r: RespostaSessao): void {
  const sessao: Sessao = {
    accessToken: r.accessToken,
    // 30 s de folga para não mandar um token que vence no caminho
    expiraEm: Date.now() + (r.expiresIn - 30) * 1000,
    refreshToken: r.refreshToken,
    user: r.user,
  };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    // sem armazenamento: a sessão dura até fechar a aba
  }
  definirJogadorId(r.playerId);
  avisar();
}

/**
 * Sai da conta neste aparelho. O jogador da conta fica com a conta: o aparelho volta a ser
 * anônimo com um ID novo.
 */
export function limparSessao(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // nada a fazer
  }
  esquecerJogador();
  avisar();
}

function inscrever(f: () => void) {
  ouvintes.add(f);
  const outraAba = (e: StorageEvent) => e.key === CHAVE && f();
  window.addEventListener('storage', outraAba);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener('storage', outraAba);
  };
}

/** Usuário logado neste aparelho (null = anônimo). No servidor é sempre null. */
export function useUsuario(): UsuarioPublico | null {
  const sessao = useSyncExternalStore(inscrever, lerSessao, () => null);
  return sessao?.user ?? null;
}
