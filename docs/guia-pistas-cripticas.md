# Guia de pistas crípticas em português

> Essência de domínio do guia em PDF (`guia-pistas-cripticas.pdf`), em texto para consulta rápida e para busca no código.
> O PDF continua sendo a versão diagramada; se os dois divergirem, atualize os dois no mesmo PR.
> Detalhes técnicos (tabelas, rotas, infraestrutura) ficam no [plano técnico](plano-tecnico.md).

O jogo publica uma pista críptica por dia, com dicas progressivas, explicação no final e arquivo das pistas anteriores, no formato popularizado pelo Minute Cryptic. O sistema de dicas é uma proposta original, pensada para ensinar o jogador a resolver sozinho. Todas as pistas do guia são inéditas.

## Glossário

| Termo         | Significado                                                                                                               | No código                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Pista         | Frase que parece dizer uma coisa e, lida do jeito certo, diz outra                                                        | `Clue` / `clues`                 |
| Charada       | Nome da pista na interface do jogo (o código e o banco seguem com `clue`)                                                 | —                                |
| Resposta      | A palavra que resolve a pista                                                                                             | `answer`, `answer_norm`          |
| Enumeração    | Número de letras entre parênteses: (7), (6-5), (2,2,7)                                                                    | `enumeration`                    |
| Definição     | Sinônimo ou descrição direta da resposta, sempre no começo ou no fim                                                      | `role: definition`               |
| Matéria-prima | Palavras ou letras transformadas para montar a resposta (_fodder_)                                                        | `role: fodder`                   |
| Troca         | O que a matéria-prima vira: estrela → SOL                                                                                 | `becomes`                        |
| Indicador     | Palavra que diz o que fazer com a matéria-prima. Também é o nome da dica 2 na interface ("Qual é o indicador?")           | `role: indicator`, `hints.trick` |
| Ligação       | Palavrinha opcional entre definição e jogo de palavras                                                                    | `role: link`                     |
| Superfície    | Como a frase soa à primeira vista                                                                                         | —                                |
| Tipo (truque) | A operação que monta a resposta (anagrama, composição…). Na interface: sempre "tipo"; "truque" não aparece para o jogador | `types[]`                        |
| Acervo        | Nome do arquivo de charadas anteriores na interface (`/acervo`)                                                           | `archive`, `from_archive`        |
| Ajuda         | Cada degrau da escada de dicas ou letra revelada                                                                          | `hints_used + letters_revealed`  |
| Partida       | Uma tentativa de um jogador numa pista                                                                                    | `Play` / `plays`                 |
| Sequência     | Dias seguidos com a pista do dia resolvida                                                                                | —                                |

## 1. A anatomia de uma pista

Toda pista tem **duas formas de chegar à mesma resposta**: uma definição normal e um jogo de palavras que monta a resposta letra por letra. Quando as duas concordam, o jogador sabe que acertou: esse "clique" é o coração do gênero.

Exemplo anotado: **Estrela e cubo de jogo formam o militar (7)** → SOLDADO

| Peça          | Trecho                                            |
| ------------- | ------------------------------------------------- |
| Matéria-prima | "Estrela" (vira SOL) e "cubo de jogo" (vira DADO) |
| Indicador     | "e" (junte as duas partes)                        |
| Ligação       | "formam"                                          |
| Definição     | "o militar"                                       |

### Regras de ouro

- **Justiça:** toda letra da resposta é explicada pelo jogo de palavras. Nada sobra, nada falta.
- **Definição na ponta:** começo ou fim da pista, nunca no meio.
- **Definição exata:** mesma classe gramatical e número da resposta; em adjetivos e particípios, também o gênero. "Militar" serve para SOLDADO; "militares" não. Substantivos sinônimos podem ter gêneros diferentes ("lar" para CASA).
- **Indicador honesto:** a palavra sugere de verdade a operação ("bagunçado" sugere embaralhar; "bonito" não).
- **Superfície natural:** a frase é algo que alguém diria.
- **Sem enchimento:** fora definição, matéria-prima, indicadores e uma ligação curta, nenhuma palavra sobra.

## 2. Os tipos de pista

12 truques em três famílias. Valores de `types[]` entre crases.

### Família A: mexer nas letras

A resposta já está escrita na pista; basta reorganizar ou recortar.

| Tipo                          | Operação                                              | Exemplo                                                                            |
| ----------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Anagrama `anagrama`           | Embaralhar as letras da matéria-prima                 | _América revirada em romance de Alencar (7)_ → IRACEMA                             |
| Palavra escondida `escondida` | A resposta aparece em sequência atravessando palavras | _Metal precioso escondido na clínica do urologista (4)_ → OURO (d**O URO**logista) |
| Inversão `inversao`           | Ler de trás para frente                               | _Roma de trás pra frente é paixão (4)_ → AMOR                                      |
| Seleção de letras `selecao`   | Pegar primeiras, últimas, do meio ou alternadas       | _Lar: início de cada amigo sempre amado (4)_ → CASA                                |

### Família B: trocar e montar

A resposta não está escrita; primeiro troca-se palavras por outras, depois monta-se.

| Tipo                    | Operação                                             | Exemplo                                                        |
| ----------------------- | ---------------------------------------------------- | -------------------------------------------------------------- |
| Composição `composicao` | Juntar pedaços em sequência                          | _Uva seca e clima formam uma diversão (10)_ → PASSATEMPO       |
| Abreviação `abreviacao` | Palavra vira letra ou sigla convencional (glossário) | _Cem e ano formam o tubo (4)_ → CANO                           |
| Contêiner `conteiner`   | Uma parte entra dentro da outra                      | _Rua invade o pato e vira peça de louça (5)_ → PRATO (P(R)ATO) |
| Subtração `subtracao`   | Tirar letras (primeira, última, meio, pedaço)        | _Proteção da mão, decapitada, vira fruta (3)_ → UVA            |
| Homófono `homofono`     | Soa igual a outra palavra, escrita diferente         | _Cela de mosteiro, ao ouvido, vai no cavalo (4)_ → SELA        |

A **abreviação não conta como truque separado** no calendário de dificuldade: é uma troca, como a de um sinônimo, e quase sempre aparece dentro de outro truque.

### Família C: jogos de sentido

Sem matéria-prima no sentido estrito. Usar com menos frequência.

| Tipo                                    | Operação                                                        | Exemplo                                          |
| --------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------ |
| Dupla definição `dupla_definicao`       | Duas definições da mesma palavra                                | _Assento que guarda dinheiro (5)_ → BANCO        |
| Definição críptica `definicao_criptica` | A frase inteira tem duplo sentido; termina com "?"              | _Ele nunca sai de casa? (7)_ → CARACOL           |
| Tudo-em-um `tudo_em_um`                 | A frase toda é definição e jogo ao mesmo tempo; termina com "!" | Sem exemplo de propósito. No máximo uma por mês. |

### Pistas combinadas

Pistas difíceis combinam dois ou três truques. Exemplo: _Amor bagunçado e leste formam a ética (5)_ → MORAL: AMOR embaralhado = MORA (anagrama) + leste = L (abreviação), unidos por composição. Conta como dois truques.

## 3. O que muda no português

| Tema                   | Regra                                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Acentos e cedilha      | **Ignorados em tudo**: digitação, contagem, anagramas, escondidas. Ç = C, Ã = A.                                                     |
| Hífen e espaços        | A enumeração mostra a estrutura: (6-5) para hífen, (2,2,7) para espaço. O jogador digita só as letras.                               |
| Concordância           | A definição concorda com a resposta em classe e número, e em gênero quando é adjetivo ou particípio. Verbos no mesmo tempo e pessoa. |
| Sotaques               | Homófonos só quando valem para o Brasil inteiro (CELA/SELA, CONCERTO/CONSERTO, ACENTO/ASSENTO, CENSO/SENSO). Na dúvida, não use.     |
| Ortografia             | Acordo Ortográfico em vigor; VOLP da ABL como referência.                                                                            |
| Gírias e regionalismos | Permitidos, mas sinalizados nas dicas e com moderação.                                                                               |
| Nomes próprios         | Só muito conhecidos (ROMA, IRACEMA). Marcas, nunca.                                                                                  |
| Tamanho da resposta    | Entre 3 e 10 letras no dia a dia.                                                                                                    |

**Normalização da resposta:** a mesma função dos dois lados (`normalizar()` em `packages/shared`): maiúsculas, remoção de diacríticos (NFD sem marcas combinantes) e de tudo que não for letra. "Guarda-chuva", "GUARDACHUVA" e "guarda chuva" são o mesmo palpite.

## 4. Indicadores e abreviações

### Indicadores por tipo

| Tipo               | Indicadores                                                                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anagrama           | bagunçado, confuso, quebrado, revirado, desmontado, mexido, maluco, louco, em pedaços, rearranjado, dançando, novo, estranho, de outro jeito, reformado, solto |
| Escondida          | escondido em, dentro de, parte de, um pouco de, guardado em, no meio de, carrega, mostra, contém, um trecho de                                                 |
| Inversão           | de trás pra frente, volta, voltando, ao contrário, retorna, recua, no espelho, refletido                                                                       |
| Seleção            | início/começo/cabeça/primeiro de · fim/final/rabo/cauda de · coração/centro/miolo de · de vez em quando, alternado, pares, ímpares                             |
| Composição         | e, mais, com, junto de, seguido de, antes de, depois de, atrás de, ao lado de, sobre                                                                           |
| Abreviação         | sem indicador próprio: vale o glossário                                                                                                                        |
| Contêiner          | dentro de, em, invade, engole, abraça, cerca, segura, guarda, veste, prende, ao redor de                                                                       |
| Subtração          | sem, perde, deixa, larga, abandona · sem cabeça, decapitado · sem fim, sem rabo, interrompido · sem coração, oco, vazio                                        |
| Homófono           | ouvi, dizem, ao ouvido, falado, soa como, pelo que se escuta, no rádio, em voz alta                                                                            |
| Dupla definição    | nenhum; às vezes "e", "ou" ou "que"                                                                                                                            |
| Definição críptica | "?" no final                                                                                                                                                   |
| Tudo-em-um         | "!" no final                                                                                                                                                   |

### Glossário de abreviações (proposta inicial)

Só usar o que estiver publicado.

| Categoria           | Palavra → letras                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| Pontos cardeais     | norte → N · sul → S · leste → L · oeste → O                                                                   |
| Números romanos     | um → I · cinco → V · dez → X · cinquenta → L · cem → C · quinhentos → D · mil → M                             |
| Zero e formas       | nada, zero, anel, círculo, ovo → O                                                                            |
| Notas musicais      | dó → DO · ré → RE · mi → MI · fá → FA · sol → SOL · lá → LA · si → SI                                         |
| Elementos químicos  | ouro → AU · prata → AG · ferro → FE · cobre → CU · sódio → NA · cálcio → CA · oxigênio → O · hidrogênio → H   |
| Endereços e títulos | rua → R · avenida → AV · senhor → SR · senhora → SRA · doutor → DR                                            |
| Estados (UF)        | Pará → PA · Bahia → BA · Maranhão → MA · Alagoas → AL · Amazonas → AM · Sergipe → SE · Piauí → PI · Acre → AC |
| Unidades            | metro → M · litro → L · grama → G · hora → H · quilo → K                                                      |

## 5. O sistema de dicas

O objetivo das dicas é **ensinar a enxergar a estrutura**, não entregar a resposta. Cada dica revela uma peça da anatomia, na ordem em que um resolvedor experiente pensaria.

### A escada

| Degrau | Botão                  | O que acontece                                       | Custo             |
| ------ | ---------------------- | ---------------------------------------------------- | ----------------- |
| 0      | —                      | Pista crua com enumeração; palpites livres           | —                 |
| 1      | Onde está a definição? | Grifa e sublinha a definição                         | 1 ajuda           |
| 2      | Qual é o truque?       | Grifa os indicadores e diz o tipo                    | 1 ajuda           |
| 3      | Com o que eu trabalho? | Grifa a matéria-prima e mostra as trocas             | 1 ajuda           |
| L      | Revelar uma letra      | Mostra uma letra; fora da escada, a qualquer momento | 1 ajuda por letra |
| R      | Ver a resposta         | Revela tudo e encerra                                | encerra           |

Ordem: a definição sozinha já resolve as fáceis; nomear o truque é o que ensina; a matéria-prima quase entrega a resposta.

### Textos das dicas 2 e 3 (modelo por tipo)

| Tipo            | Dica 2 (truque)                                              | Dica 3 (matéria-prima)                             |
| --------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Anagrama        | "[indicador]" manda embaralhar letras.                       | Embaralhe as letras de [X].                        |
| Escondida       | A resposta está escrita dentro da pista.                     | Olhe com atenção para "[trecho]".                  |
| Inversão        | "[indicador]" manda ler ao contrário.                        | Leia [X] de trás pra frente.                       |
| Seleção         | Você só vai usar algumas letras.                             | Pegue as [primeiras/últimas] letras de "[trecho]". |
| Composição      | A resposta é feita de partes em sequência.                   | [a] → [A]; [b] → [B].                              |
| Abreviação      | Uma palavra vira letra ou sigla (veja o glossário).          | [a] → [A] (abreviação); [b] → [B].                 |
| Contêiner       | Uma parte entra dentro da outra.                             | [a] → [A]; coloque dentro de [B].                  |
| Subtração       | Você vai tirar letras de uma palavra.                        | [a] → [A]; tire [a primeira letra].                |
| Homófono        | A resposta soa igual a outra palavra.                        | Que palavra soa como [X]?                          |
| Dupla definição | São duas definições da mesma palavra.                        | Uma coisa que [sentido 1]… e também [sentido 2].   |
| Def. críptica   | A frase toda tem duplo sentido (veja o "?").                 | Não pense em [leitura óbvia]; pense em [outra].    |
| Tudo-em-um      | A frase toda é definição e jogo ao mesmo tempo (veja o "!"). | Modelo do truque interno.                          |

Pistas combinadas recebem os textos de cada truque, em sequência. Os destaques saem das marcações (`annotations`); o texto da dica 2 (`hints.trick`) é escrito à mão; o da dica 3 (`hints.fodder`) é pré-preenchido com as trocas e revisado.

### Palpites, pontuação e sequência

- **Palpites ilimitados**, só certo ou errado, sem cores por letra. Palpite com número errado de letras é recusado sem contar.
- **Estrelas** (`estrelas()` em `packages/shared`): nenhuma ajuda = 3; 1 ajuda = 2; 2 ou mais = 1; resposta revelada = 0.
- **Sequência:** continua sempre que a pista do dia é resolvida, com ou sem ajudas. Quebra ao ver a resposta ou pular o dia.
- **Tempo:** registrado, mas discreto.
- **Arquivo:** pistas antigas mantêm as estrelas, mas não contam para a sequência.

### Explicação final e compartilhamento

Ao resolver ou revelar, a pista aparece com todas as camadas grifadas e a frase de explicação: é o coração pedagógico do jogo. O cartão de compartilhamento **nunca contém a resposta**:

```text
CRÍPTICA · Pista #042 · Composição
Resolvida com 1 ajuda · 2 palpites
⭐⭐☆
criptica.com.br
```

## 6. Modelo de dados (resumo)

Detalhado no plano técnico e em `packages/db/prisma/schema.prisma`. A resposta só vai para o navegador quando a partida termina; a conferência é no servidor. "Hoje" é calculado no servidor, no fuso `America/Sao_Paulo`, e toda consulta filtra `publish_date <= hoje`.

Uma pista: `number`, `publish_date`, `text`, `enumeration`, `answer`, `answer_norm`, `types[]`, `difficulty` (1–3), `annotations` (`[{ role, span, becomes? }]`), `hints` (`{ trick, fodder }`), `explanation`, `status`, `author`.

## 7. Processo editorial

O gargalo é o conteúdo: 365 pistas por ano.

### Fluxo de status

Rascunho (`draft`) → Revisão (`review`, 2 pessoas resolvem sem ver a resposta) → Aprovada (`approved`, editor confere o checklist) → Agendada (`scheduled`, ganha data) → Publicada (derivada de `publish_date <= hoje`, não é gravada).

Na revisão, cada revisor anota se resolveu, quantas ajudas usou e o tempo. Se nenhum dos dois resolveu, a pista volta ao autor.

### Checklist de revisão

1. A definição está no começo ou no fim e concorda com a resposta em classe e número (e gênero, se adjetivo)?
2. Toda letra é explicada pelo jogo de palavras? Nada sobra?
3. Cada indicador sugere de verdade a operação? Está na lista (ou merece entrar)?
4. As abreviações estão no glossário publicado?
5. A superfície faz sentido como frase normal?
6. A enumeração confere (letras sem acento)?
7. A resposta é palavra que um adulto brasileiro comum conhece?
8. Existe outra resposta que também encaixe? (Se sim, reescrever.)
9. Marcações, textos das dicas 2 e 3 e explicação estão preenchidos?
10. A pista é inédita e não traduz pista de outro jogo?

### Calendário de dificuldade (`difficulty` 1–3)

| Dia              | Nível       | Perfil                                                        |
| ---------------- | ----------- | ------------------------------------------------------------- |
| Segunda e terça  | 1 · Fácil   | Um truque da família A                                        |
| Quarta e quinta  | 2 · Médio   | Um truque da família B ou dupla definição                     |
| Sexta            | 3 · Difícil | Dois truques combinados                                       |
| Sábado e domingo | 3 · Difícil | Até três truques, definição críptica e, raramente, tudo-em-um |

### Metas de estoque

- **Lançamento:** no mínimo 60 pistas agendadas (critério de pronto do MVP); ideal 90.
- **Operação:** nunca menos de 30 dias de estoque (a API avisa abaixo disso). Pista com menos de 30% de acerto deve ser revista.
- **Ritmo:** 7 pistas por semana; 3 ou 4 autores escrevendo 3 pistas por semana (9 a 12) dão folga para as que voltam da revisão. Envios da comunidade só depois de alguns meses.

## 8. Banco inicial de pistas

As 20 pistas para testar o formato. A carga inicial do banco usa outra lista, com 60 pistas: `packages/db/prisma/seed/pistas-iniciais.md`, que entra no banco com `pnpm db:seed`.

| Pista                                                 | Resposta   | Tipo               | Nível | Explicação                          |
| ----------------------------------------------------- | ---------- | ------------------ | ----- | ----------------------------------- |
| Amor bagunçado na capital italiana (4)                | ROMA       | Anagrama           | 1     | AMOR embaralhado                    |
| Lobo desmontado vira doce de festa (4)                | BOLO       | Anagrama           | 1     | LOBO embaralhado                    |
| América revirada em romance de Alencar (7)            | IRACEMA    | Anagrama           | 1     | AMÉRICA embaralhada                 |
| Metal precioso escondido na clínica do urologista (4) | OURO       | Escondida          | 1     | d(O URO)logista                     |
| Ave colorida que se esconde no recado para Raquel (5) | ARARA      | Escondida          | 1     | p(ARA RA)quel                       |
| Roma de trás pra frente é paixão (4)                  | AMOR       | Inversão           | 1     | ROMA ao contrário                   |
| Lar: início de cada amigo sempre amado (4)            | CASA       | Seleção            | 1     | Iniciais de Cada Amigo Sempre Amado |
| Estrela e cubo de jogo formam o militar (7)           | SOLDADO    | Composição         | 2     | SOL + DADO                          |
| Uva seca e clima formam uma diversão (10)             | PASSATEMPO | Composição         | 2     | PASSA + TEMPO                       |
| Estrela e atmosfera formam o casarão da nobreza (5)   | SOLAR      | Composição         | 2     | SOL + AR                            |
| Cem e ano formam o tubo (4)                           | CANO       | Abreviação         | 2     | C (cem) + ANO                       |
| Norte antes do ovo: recente (4)                       | NOVO       | Abreviação         | 2     | N (norte) + OVO                     |
| Rua invade o pato e vira peça de louça (5)            | PRATO      | Contêiner          | 2     | R (rua) dentro de PATO              |
| Proteção da mão, decapitada, vira fruta (3)           | UVA        | Subtração          | 2     | LUVA sem a primeira letra           |
| Louça sem cabeça é roedor (4)                         | RATO       | Subtração          | 2     | PRATO sem a primeira letra          |
| Ouvi falar do concerto, mas era um reparo (8)         | CONSERTO   | Homófono           | 2     | Soa como CONCERTO                   |
| Cela de mosteiro, ao ouvido, vai no cavalo (4)        | SELA       | Homófono           | 2     | Soa como CELA                       |
| Assento que guarda dinheiro (5)                       | BANCO      | Dupla definição    | 2     | Banco de sentar e banco financeiro  |
| Fruta que se veste no braço (5)                       | MANGA      | Dupla definição    | 2     | A fruta e a manga da camisa         |
| Ele nunca sai de casa? (7)                            | CARACOL    | Definição críptica | 3     | Carrega a casa nas costas           |

Próximo passo sugerido: testar com 5 a 10 pessoas que nunca viram o gênero, uma pista por dia, anotando ajudas e tempo. Se a maioria resolver as de nível 1 com no máximo uma ajuda, o formato está calibrado. Antes do lançamento, escrever mais pistas de nível 3 (combinadas) para sextas e fins de semana.
