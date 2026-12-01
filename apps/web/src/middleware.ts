import { NextResponse, type NextRequest } from 'next/server';

/** /admin protegido por senha (Basic Auth) no MVP. */
export function middleware(req: NextRequest) {
  const senha = process.env.ADMIN_PASSWORD;
  // Em produção, senha de exemplo ou curta desliga o painel em vez de deixá-lo aberto
  if (
    process.env.NODE_ENV === 'production' &&
    (!senha || senha.length < 12 || /^troque/i.test(senha))
  ) {
    return new NextResponse('Painel desligado: defina ADMIN_PASSWORD forte', { status: 503 });
  }
  const auth = req.headers.get('authorization') ?? '';
  const [tipo, valor] = auth.split(' ');
  if (senha && tipo === 'Basic' && valor) {
    const [, recebida] = atob(valor).split(':');
    if (recebida === senha) return NextResponse.next();
  }
  return new NextResponse('Acesso restrito', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="CRIPTICA admin"' },
  });
}

// Runtime Node: lê ADMIN_PASSWORD na execução (no container), não no build
export const config = { matcher: ['/admin/:path*'], runtime: 'nodejs' };
