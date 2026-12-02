import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Jogo } from '@/components/Jogo';
import { pistaPorNumero } from '@/lib/api-servidor';

export const revalidate = 60;

type Props = { params: Promise<{ numero: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { numero } = await params;
  return { title: `Charada #${numero.padStart(3, '0')}` };
}

/** Tela de jogo: charada de hoje ou do arquivo (só publicadas). */
export default async function PaginaPista({ params }: Props) {
  const numero = Number((await params).numero);
  if (!Number.isInteger(numero) || numero < 1) notFound();
  const pista = await pistaPorNumero(numero);
  if (!pista) notFound();
  return (
    <main className="mx-auto max-w-xl px-4 py-4">
      <Jogo pista={pista} />
    </main>
  );
}
