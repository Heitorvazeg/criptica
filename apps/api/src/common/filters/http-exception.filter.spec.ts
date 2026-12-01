import { ArgumentsHost, NotFoundException } from '@nestjs/common';
import { CodigosErro } from '@criptica/shared';
import { AppException } from '../errors/app.exception';
import { GlobalExceptionFilter } from './http-exception.filter';

function capturar(exception: unknown) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const host = { switchToHttp: () => ({ getResponse: () => res }) } as unknown as ArgumentsHost;
  new GlobalExceptionFilter().catch(exception, host);
  return { status: res.status.mock.calls[0][0] as number, corpo: res.json.mock.calls[0][0] };
}

describe('GlobalExceptionFilter', () => {
  it('mantém code e detalhes da AppException', () => {
    const { status, corpo } = capturar(
      AppException.regra(CodigosErro.TAMANHO_ERRADO, 'A resposta tem 7 letras', { tamanho: 7 }),
    );
    expect(status).toBe(422);
    expect(corpo).toMatchObject({
      code: 'TAMANHO_ERRADO',
      message: 'A resposta tem 7 letras',
      tamanho: 7,
    });
  });

  it('dá code pelo status quando a exceção não traz um', () => {
    const { corpo } = capturar(new NotFoundException('x'));
    expect(corpo.code).toBe('NAO_ENCONTRADO');
    expect(corpo).not.toHaveProperty('error');
  });

  it('esconde detalhes de erro inesperado', () => {
    const { status, corpo } = capturar(new Error('senha do banco no stack'));
    expect(status).toBe(500);
    expect(corpo).toMatchObject({
      code: 'ERRO_INTERNO',
      message: 'Erro interno. Tente novamente.',
    });
  });
});
