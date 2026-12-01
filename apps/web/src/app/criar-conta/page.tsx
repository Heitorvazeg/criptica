import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CabecalhoConta } from '@/components/CabecalhoConta';
import { FormConta } from '@/components/FormConta';

export const metadata: Metadata = { title: 'Criar conta' };

export default function CriarConta() {
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <CabecalhoConta titulo="Criar conta">
        Opcional: dá para jogar sem conta. Com ela, o que você já jogou neste aparelho vai junto.
      </CabecalhoConta>
      <Suspense>
        <FormConta modo="criar" />
      </Suspense>
    </main>
  );
}
