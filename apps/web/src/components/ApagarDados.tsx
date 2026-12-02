'use client';

import { useState } from 'react';
import { api, conta } from '@/lib/api-cliente';
import { esquecerJogador } from '@/lib/jogador';

/** "Apagar meus dados" (LGPD): remove jogador, partidas e palpites e gera um ID novo. */
export function ApagarDados() {
  const [estado, setEstado] = useState<'parado' | 'confirmar' | 'feito' | 'erro'>('parado');

  const apagar = async () => {
    try {
      await api.apagarDados();
      // com conta: sai também (a conta fica, sem partidas)
      await conta.sair();
      esquecerJogador();
      setEstado('feito');
    } catch {
      setEstado('erro');
    }
  };

  return (
    <section
      id="dados"
      className="mt-8 scroll-mt-6 rounded-xl border border-linha bg-cartao p-4 text-sm"
    >
      <h2 className="font-semibold">Seus dados</h2>
      <p className="mt-1 text-lapis">
        Guardamos só suas partidas e palpites, ligados a um código anônimo deste aparelho.
      </p>
      {estado === 'parado' && (
        <button
          type="button"
          className="mt-3 text-tinta underline transition-colors hover:text-tinta-forte"
          onClick={() => setEstado('confirmar')}
        >
          Apagar meus dados
        </button>
      )}
      {estado === 'confirmar' && (
        <p className="mt-3">
          Isso apaga sua sequência e seu histórico.{' '}
          <button
            type="button"
            className="font-semibold text-tinta underline transition-colors hover:text-[#a33a3a]"
            onClick={apagar}
          >
            Apagar mesmo
          </button>
        </p>
      )}
      {estado === 'feito' && <p className="mt-3">Pronto, seus dados foram apagados.</p>}
      {estado === 'erro' && <p className="mt-3">Não deu para apagar agora. Tente de novo.</p>}
    </section>
  );
}
