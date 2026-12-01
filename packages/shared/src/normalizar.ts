/**
 * Normaliza um palpite ou uma resposta antes da comparação (guia, seção 3).
 * Maiúsculas, sem acentos nem cedilha, sem hífens, espaços e apóstrofos.
 * "Guarda-chuva", "GUARDACHUVA" e "guarda chuva" viram "GUARDACHUVA".
 */
export function normalizar(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}
