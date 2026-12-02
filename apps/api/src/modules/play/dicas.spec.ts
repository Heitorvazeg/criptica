import { conteudoDica } from './dicas';

const soldado = {
  types: ['composicao'],
  annotations: [
    { role: 'fodder', span: 'Estrela', becomes: 'SOL' },
    { role: 'indicator', span: 'e' },
    { role: 'fodder', span: 'cubo de jogo', becomes: 'DADO' },
    { role: 'link', span: 'formam' },
    { role: 'definition', span: 'o militar' },
  ],
  hints: {
    trick: 'A resposta é feita de partes em sequência.',
    fodder: 'estrela → SOL; cubo de jogo → DADO',
  },
};

describe('conteudoDica', () => {
  it('degrau 1 mostra só a definição', () => {
    expect(conteudoDica(soldado, 1)).toEqual({ step: 1, spans: ['o militar'] });
  });

  it('degrau 2 mostra indicadores e tipo', () => {
    expect(conteudoDica(soldado, 2)).toEqual({
      step: 2,
      spans: ['e'],
      types: ['composicao'],
      text: 'A resposta é feita de partes em sequência.',
    });
  });

  it('degrau 3 mostra só as palavras da matéria-prima, sem as trocas', () => {
    const d = conteudoDica(soldado, 3);
    expect(d.step).toBe(3);
    expect(d.spans).toEqual([{ span: 'Estrela' }, { span: 'cubo de jogo' }]);
    expect(d).toMatchObject({ text: 'Trabalhe com: “Estrela” e “cubo de jogo”.' });
    // As trocas entregariam a resposta (SOL + DADO)
    expect(JSON.stringify(d)).not.toMatch(/SOL|DADO/);
  });

  it('degrau 3 sem matéria-prima usa o texto do autor', () => {
    const d = conteudoDica({ ...soldado, annotations: [] }, 3);
    expect(d).toMatchObject({ text: 'estrela → SOL; cubo de jogo → DADO' });
  });

  it('nenhum degrau entrega a resposta', () => {
    for (const s of [1, 2, 3] as const) {
      expect(JSON.stringify(conteudoDica(soldado, s))).not.toContain('SOLDADO');
    }
  });
});
