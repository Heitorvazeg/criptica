/**
 * Recusa subir com segredo fraco ou de exemplo: com o valor do .env.example,
 * qualquer um assinaria tokens ou entraria no admin.
 */
export function lerSegredo(nome: string, valor: string | undefined, minimo = 32): string {
  const producao = process.env.NODE_ENV === 'production';
  const fraco =
    !valor || valor.length < minimo || /^troque/i.test(valor) || (producao && /^dev-/i.test(valor));
  if (fraco) {
    throw new Error(
      `${nome} ausente ou fraco: use pelo menos ${minimo} caracteres aleatórios ` +
        `(ex.: openssl rand -hex 32, ou rode infra/scripts/gerar-segredos.sh).`,
    );
  }
  return valor;
}
