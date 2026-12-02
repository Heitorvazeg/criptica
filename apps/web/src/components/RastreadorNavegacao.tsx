'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { registrarTela } from '@/lib/navegacao';

/** Registra cada tela visitada (ver lib/navegacao.ts). Não renderiza nada. */
export function RastreadorNavegacao() {
  const caminho = usePathname();
  useEffect(() => registrarTela(caminho), [caminho]);
  return null;
}
