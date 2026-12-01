import { lerSegredo } from './segredos';

describe('lerSegredo', () => {
  const original = process.env.NODE_ENV;
  afterEach(() => (process.env.NODE_ENV = original));

  it('recusa vazio, curto e valor de exemplo', () => {
    expect(() => lerSegredo('X', undefined)).toThrow(/X ausente/);
    expect(() => lerSegredo('X', 'curto')).toThrow();
    expect(() => lerSegredo('X', 'troque-' + 'a'.repeat(40))).toThrow();
  });

  it('aceita o segredo de desenvolvimento só fora de produção', () => {
    const dev = 'dev-' + 'a'.repeat(40);
    process.env.NODE_ENV = 'development';
    expect(lerSegredo('X', dev)).toBe(dev);
    process.env.NODE_ENV = 'production';
    expect(() => lerSegredo('X', dev)).toThrow();
  });
});
