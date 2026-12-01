import { hoje } from '@criptica/shared';

/** Converte AAAA-MM-DD para o Date que o Prisma usa em colunas @db.Date (meia-noite UTC). */
export function paraData(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

/** Date de coluna @db.Date para AAAA-MM-DD. */
export function paraIso(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function dataDeHoje(): Date {
  return paraData(hoje());
}

export function somarDias(data: Date, dias: number): Date {
  const d = new Date(data);
  d.setUTCDate(d.getUTCDate() + dias);
  return d;
}
