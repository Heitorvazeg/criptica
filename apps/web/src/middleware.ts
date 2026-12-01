import { NextResponse, type NextRequest } from 'next/server';

/** /admin protegido por senha (Basic Auth) no MVP. */
export function middleware(req: NextRequest) {
  const senha = process.env.ADMIN_PASSWORD;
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

export const config = { matcher: ['/admin/:path*'] };
