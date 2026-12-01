/** URL da API para o navegador. */
export const API_PUBLICA = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
/** URL da API para o servidor do Next (pode ser a rede interna). */
export const API_INTERNA = process.env.API_URL ?? API_PUBLICA;
