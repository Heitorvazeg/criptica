import type { Metadata } from 'next';
import { Rodape } from '@/components/Rodape';

export const metadata: Metadata = { title: 'Como jogar' };

// TODO: trazer do guia (docs/guia-pistas-cripticas.pdf) os tipos de pista, indicadores e o glossário de abreviações
export default function ComoJogar() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-3xl">Como jogar</h1>
      <p className="mt-3">
        Toda charada tem <b>duas formas de chegar à mesma resposta</b>: uma{' '}
        <span className="grifo" data-role="definition" data-on="true">
          definição
        </span>
        , no começo ou no fim, e um jogo de palavras com{' '}
        <span className="grifo" data-role="indicator" data-on="true">
          indicadores
        </span>{' '}
        e{' '}
        <span className="grifo" data-role="fodder" data-on="true">
          matéria-prima
        </span>
        .
      </p>
      <div className="pautado mt-5 rounded-xl border border-linha bg-cartao px-4 py-3 font-serif text-xl">
        <span className="grifo" data-role="fodder" data-on="true">
          Amor
        </span>{' '}
        <span className="grifo" data-role="indicator" data-on="true">
          bagunçado
        </span>{' '}
        <span className="grifo" data-role="link" data-on="true">
          na
        </span>{' '}
        <span className="grifo" data-role="definition" data-on="true">
          capital italiana
        </span>{' '}
        <span className="text-lapis">(4)</span>
      </div>
      <p className="mt-2 text-sm text-lapis">ROMA: &quot;bagunçado&quot; manda embaralhar AMOR.</p>
      <h2 className="mt-6 font-semibold">Dicas e estrelas</h2>
      <p className="mt-1 text-sm">
        A escada de dicas mostra a definição, depois o truque, depois a matéria-prima. Sem ajudas
        você leva 3 estrelas; com 1, 2; com mais, 1. Acentos e hífens não contam na resposta.
      </p>
      <Rodape ativo="/como-jogar" />
    </main>
  );
}
