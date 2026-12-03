import { CodigosErro } from '@criptica/shared';
import { API_INTERNA } from '@/lib/config';

export const dynamic = 'force-dynamic';

/**
 * Lista das charadas para o painel admin. O navegador não alcança /v1/admin (o Caddy bloqueia),
 * então o servidor do Next repassa a chamada pela rede interna com o token da própria conta.
 * Não usa chave de API: quem decide o acesso é a API, pelo papel `admin` da conta.
 */
export async function GET(req: Request) {
  const autorizacao = req.headers.get('authorization');
  try {
    const res = await fetch(`${API_INTERNA}/v1/admin/clues`, {
      headers: autorizacao ? { Authorization: autorizacao } : {},
      cache: 'no-store',
    });
    return new Response(res.body, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') ?? 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return Response.json(
      {
        statusCode: 503,
        code: CodigosErro.INDISPONIVEL,
        message: 'API indisponível',
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
