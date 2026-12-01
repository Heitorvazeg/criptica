import { SetMetadata } from '@nestjs/common';
import type { PapelConta } from '@criptica/shared';

export const PAPEIS_KEY = 'papeis';

/** A rota exige login com um destes papéis (ex.: @Papeis('admin')). */
export const Papeis = (...papeis: PapelConta[]) => SetMetadata(PAPEIS_KEY, papeis);
