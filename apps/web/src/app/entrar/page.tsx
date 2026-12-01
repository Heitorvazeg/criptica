import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CabecalhoConta } from '@/components/CabecalhoConta';
import { FormConta } from '@/components/FormConta';

export const metadata: Metadata = { title: 'Entrar' };

export default function Entrar() {
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <CabecalhoConta titulo="Entrar">
        Sua sequência e seu histórico em qualquer aparelho.
      </CabecalhoConta>
      <Suspense>
        <FormConta modo="entrar" />
      </Suspense>
    </main>
  );
}
