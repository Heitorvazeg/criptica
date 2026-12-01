# Pistas iniciais

60 pistas, já no calendário do guia: **17 de nível 1, 17 de nível 2 e 26 de nível 3**.

- **Nível 1:** um truque da família A. Vai na segunda e na terça.
- **Nível 2:** um truque da família B ou dupla definição. Vai na quarta e na quinta.
- **Nível 3:** truques combinados ou definição críptica. Vai de sexta a domingo.

Pistas ligadas à cultura brasileira: 10 de 60. Acentos e cedilha não contam.

## Como ler as explicações

Cada explicação é um parágrafo curto que passa por quatro partes. A **definição** é o sinônimo direto da resposta e fica no começo ou no fim da pista. O **indicador** é a palavra que avisa o truque: "bagunçado" indica anagrama, "volta" indica inversão, "dentro" indica contêiner, "sem" indica subtração e "ouvi dizer" indica homófono. A **matéria-prima** são as letras ou palavras que o truque transforma. Os **conectores** ("é", "vira", "dá", ":") só ligam as partes para a frase soar natural.

## Formato lido pelo seed

Este arquivo é a carga inicial do banco (`pnpm db:seed`). O seed lê três coisas de cada pista:

- **Cabeçalho:** `**N. Texto (enumeração)** · RESPOSTA · Tipo + tipo · origem`. O nível vem da seção (`## Nível N`). Na seção de definições crípticas, o tipo é implícito.
- **Comentário:** a linha `<!-- ... -->` logo abaixo traz as marcações, separadas por `|`. `d:` é definição, `i:` é indicador, `m:` é matéria-prima (`m: estrela = SOL` diz no que ela vira) e `l:` é conector. Cada trecho precisa aparecer na pista como palavra inteira, com as mesmas maiúsculas. Os opcionais `truque:` e `materia:` substituem os textos automáticos das dicas 2 e 3.
- **Parágrafo:** vira a explicação mostrada no fim da partida.

A reserva e as observações são ignoradas.

---

## Nível 1 (17)

**1. Capital que se esconde no aroma (4)** · ROMA · Escondida · guia
<!-- d: Capital | i: que se esconde no | m: aroma -->

A definição é "Capital", logo no começo. O indicador "que se esconde no" avisa que a resposta está escondida dentro da matéria-prima, a palavra "aroma". Não há conector: o próprio indicador faz a ponte. Basta olhar as quatro últimas letras de a(ROMA) para achar ROMA.

**2. Lobo mal-acabado é a estrela do aniversário (4)** · BOLO · Anagrama · guia
<!-- m: Lobo | i: mal-acabado | l: é | d: a estrela do aniversário -->

A definição está no fim: "a estrela do aniversário", que é o bolo. A matéria-prima é LOBO, e o indicador "mal-acabado" diz que as letras estão fora de ordem. O conector "é" liga as duas partes. Reorganizando LOBO, sai BOLO.

**3. América revirada em romance de Alencar (7)** · IRACEMA · Anagrama · guia
<!-- m: América | i: revirada | l: em | d: romance de Alencar -->

A definição é "romance de Alencar". O indicador "revirada" pede um anagrama da matéria-prima, AMÉRICA (sete letras, sem contar o acento). O conector "em" costura a frase. Revirando AMERICA, aparece IRACEMA, o romance, que é um anagrama perfeito.

**4. Parte do tesouro é medalha de campeão (4)** · OURO · Escondida · guia
<!-- i: Parte do | m: tesouro | l: é | d: medalha de campeão -->

A definição é "medalha de campeão". O indicador "parte do" avisa que a resposta é um pedaço da matéria-prima, "tesouro". O conector "é" faz a frase soar como uma afirmação. As quatro últimas letras de tes(OURO) dão OURO.

**5. Pássaro preso na tiara rara (5)** · ARARA · Escondida · guia
<!-- d: Pássaro | i: preso na | m: tiara rara -->

A definição é "Pássaro", no começo. O indicador "preso na" diz que a resposta está presa dentro da matéria-prima, "tiara rara". Aqui a palavra escondida atravessa o espaço entre as duas palavras: ti(ARA RA)ra. Juntando, sai ARARA, sem nenhum conector.

**6. Alas recuam para o cômodo de estar (4)** · SALA · Inversão · guia
<!-- m: Alas | i: recuam | l: para | d: o cômodo de estar -->

A definição é "o cômodo de estar", ou seja, a sala de estar. O indicador "recuam" manda ler a matéria-prima, ALAS, de trás para frente. O conector "para" leva da manobra à definição. Invertendo ALAS, chega-se a SALA.

**7. Serpente embrulhada é um mimo de aniversário (8)** · PRESENTE · Anagrama · nova
<!-- m: Serpente | i: embrulhada | l: é | d: um mimo de aniversário -->

A definição é "um mimo de aniversário". A matéria-prima é SERPENTE, e o indicador "embrulhada" avisa que as letras foram misturadas; a graça é que a palavra também combina com o presente. O conector "é" liga tudo. Desembrulhando as oito letras de SERPENTE, sai PRESENTE.

**8. Libras trocadas dão nome ao país (6)** · BRASIL · Anagrama · nova
<!-- m: Libras | i: trocadas | l: dão nome ao | d: país -->

A definição é "país". A matéria-prima é LIBRAS, e o indicador "trocadas" diz que as letras mudaram de lugar. O conector "dão nome ao" leva até a definição. Reorganizando LIBRAS, aparece BRASIL.

**9. Padre convertido vira rocha (5)** · PEDRA · Anagrama · nova
<!-- m: Padre | i: convertido | l: vira | d: rocha -->

A definição é "rocha". O indicador "convertido" parece falar de religião por causa do padre, mas na verdade avisa que as letras da matéria-prima, PADRE, foram convertidas em outra palavra. O conector "vira" fecha a frase. Embaralhando PADRE, sai PEDRA.

**10. Coletas reformadas abrigam o rei (7)** · CASTELO · Anagrama · nova
<!-- m: Coletas | i: reformadas | d: abrigam o rei -->

A definição é "abrigam o rei", isto é, o lugar onde o rei mora. A matéria-prima é COLETAS, e o indicador "reformadas" diz que as letras foram rearrumadas. Não há conector: a definição já é o verbo da frase. Reformando COLETAS, sai CASTELO.

**11. Batucando, não perdi o instrumento do samba (8)** · PANDEIRO · Anagrama · nova
<!-- i: Batucando | m: não perdi | d: o instrumento do samba -->

A definição é "o instrumento do samba". O indicador "batucando" sugere letras sacudidas como num batuque, e a matéria-prima são duas palavras juntas, NÃO PERDI, com oito letras no total. Não há conector. Batucando NAOPERDI, sai PANDEIRO.

**12. Golfinho do rio se esconde no cabo torto (4)** · BOTO · Escondida · nova
<!-- d: Golfinho do rio | i: se esconde no | m: cabo torto -->

A definição é "Golfinho do rio". O indicador "se esconde no" aponta para a matéria-prima "cabo torto". A pegadinha é o "torto", que parece pedir um anagrama, mas só está ali para formar a frase. A resposta junta o fim de uma palavra com o começo da outra: ca(BO TO)rto, BOTO.

**13. Espírito presente no animal manso (4)** · ALMA · Escondida · nova
<!-- d: Espírito | i: presente no | m: animal manso -->

A definição é "Espírito". O indicador "presente no" avisa que a resposta está dentro da matéria-prima, "animal manso". Ela atravessa as duas palavras: anim(AL MA)nso. Sem conector, chega-se a ALMA.

**14. Omito, lido de trás pra frente, é excelente (5)** · ÓTIMO · Inversão · nova
<!-- m: Omito | i: lido de trás pra frente | l: é | d: excelente -->

A definição é "excelente", no fim. O indicador "lido de trás pra frente" é bem direto e se aplica à matéria-prima, OMITO. O conector "é" liga as partes. Lendo OMITO ao contrário, sai ÓTIMO.

**15. Rezar é raro ao contrário (4)** · ORAR · Inversão · nova
<!-- d: Rezar | l: é | m: raro | i: ao contrário -->

Aqui a definição vem no começo: "Rezar". O conector "é" leva à manobra, em que o indicador "ao contrário" se aplica à matéria-prima RARO. A frase parece uma opinião sobre a frequência da reza, mas invertendo RARO sai ORAR.

**16. Jardim, rua e flor terminam no oceano (3)** · MAR · Seleção · nova
<!-- m: Jardim = M | m: rua = A | m: flor = R | i: terminam | l: no | d: oceano -->

A definição é "oceano". O indicador "terminam" manda pegar a última letra de cada palavra da matéria-prima: jardiM, ruA e floR. O conector "no" leva até a definição. As três letras finais formam MAR.

**17. Metade da parede já é um casal (3)** · PAR · Seleção · nova
<!-- i: Metade da | m: parede = PAR | l: já é | d: um casal -->

A definição é "um casal". O indicador "metade da" manda ficar com a primeira metade da matéria-prima, PAREDE, que tem seis letras. O conector "já é" dá naturalidade à frase. As três primeiras letras, PAR(ede), dão PAR.

---

## Nível 2 (17)

**18. Estrela entregue pelo militar (7)** · SOLDADO · Composição · guia
<!-- m: Estrela = SOL | m: entregue = DADO | l: pelo | d: militar -->

A definição é "militar", no fim. Na composição não há indicador: as peças simplesmente vêm uma depois da outra. A matéria-prima é "estrela", que vira SOL, e "entregue", que vira DADO. O conector "pelo" faz a frase soar natural. SOL + DADO dá SOLDADO.

**19. Servido no jantar e tocado na bateria (5)** · PRATO · Dupla definição · guia
<!-- d: Servido no jantar | l: e | d: tocado na bateria | materia: Uma palavra que sirva para os dois lados: algo que vai à mesa e algo da bateria. -->

Na dupla definição, as duas metades da pista são sinônimos da mesma palavra, sem indicador nem matéria-prima. "Servido no jantar" é o prato de comida, e "tocado na bateria" é o prato do instrumento. O conector "e" junta as duas leituras. A palavra que serve para ambas é PRATO.

**20. Marco perde o mil e acompanha o violino (4)** · ARCO · Subtração · guia
<!-- m: Marco | i: perde | m: o mil = M | l: e | d: acompanha o violino -->

A definição é "acompanha o violino", pensando no arco que toca as cordas. A matéria-prima é MARCO, e o indicador "perde" pede que se tire uma letra: "o mil", que é M em algarismo romano. O conector "e" liga as partes. MARCO sem o M dá ARCO.

**21. Uiva sem um: fruta da videira (3)** · UVA · Subtração · guia
<!-- m: Uiva | i: sem | m: um = I | d: fruta da videira -->

A definição é "fruta da videira". A matéria-prima é UIVA, e o indicador "sem" manda retirar "um", que em algarismo romano é I. Os dois-pontos servem de conector. Tirando o I de UIVA, sobra UVA.

**22. O mecânico faz o que a orquestra toca, pelo som (8)** · CONSERTO · Homófono · guia
<!-- d: O mecânico faz | m: o que a orquestra toca = CONCERTO | i: pelo som -->

A definição é "o que o mecânico faz", um conserto. O indicador "pelo som" avisa que a resposta soa como a matéria-prima, "o que a orquestra toca", um concerto. O conector "faz" torna a frase quase absurda: o mecânico fazendo um concerto. Como CONCERTO e CONSERTO soam igual, a resposta é CONSERTO.

**23. Ouvi dizer que o quarto do preso vai no lombo do cavalo (4)** · SELA · Homófono · guia
<!-- i: Ouvi dizer | l: que | m: o quarto do preso = CELA | d: vai no lombo do cavalo -->

A definição é "vai no lombo do cavalo". O indicador "ouvi dizer" pede que se pense no som, e não na grafia, da matéria-prima "o quarto do preso", que é a CELA. O conector "que" liga as partes. CELA e SELA soam igual, e a resposta é SELA.

**24. Parte da camisa que dá em árvore (5)** · MANGA · Dupla definição · guia
<!-- d: Parte da camisa | l: que | d: dá em árvore | materia: Uma palavra que sirva para a roupa e para a fruta. -->

Dupla definição: "parte da camisa" é a manga da roupa, e "dá em árvore" é a fruta. Não há indicador. O conector "que" faz a frase parecer uma descrição só, de uma camisa que nasce em árvore. A palavra que serve para as duas é MANGA.

**25. Lar onde o botão também mora (4)** · CASA · Dupla definição · guia
<!-- d: Lar | l: onde | d: o botão também mora | materia: Pense no buraco por onde o botão passa na roupa. -->

Dupla definição: "Lar" é a casa onde se mora, e "onde o botão mora" é a casa do botão, na roupa. O "também" sugere que a mesma palavra vale duas vezes, e o conector "onde" une as partes. A resposta é CASA.

**26. Com tom e atitude, bate no peito (7)** · CORAÇÃO · Composição · guia
<!-- l: Com | m: tom = COR | l: e | m: atitude = AÇÃO | d: bate no peito -->

A definição é "bate no peito". É uma composição, então não há indicador: as peças se somam em ordem. A matéria-prima é "tom", que vira COR, e "atitude", que vira AÇÃO. Os conectores "com", "e" e a vírgula fazem a frase fluir. COR + AÇÃO dá CORAÇÃO.

**27. No meio do sono, a hora vira fantasia (5)** · SONHO · Contêiner + abreviação · guia
<!-- i: No meio do | m: sono | m: a hora = H | l: vira | d: fantasia -->

A definição é "fantasia". O indicador "no meio do" avisa que uma peça entra dentro da outra. A matéria-prima é SONO, que fica por fora, e "a hora", abreviada como H. O conector "vira" leva à definição. Colocando o H no meio, SO + H + NO, sai SONHO.

**28. Quinhentos para um amante: a pedra do noivado (8)** · DIAMANTE · Composição + abreviação · guia
<!-- m: Quinhentos = D | l: para | m: um = I | m: amante | d: a pedra do noivado -->

A definição é "a pedra do noivado". A composição dispensa indicador. A matéria-prima traz duas abreviações romanas, "quinhentos" (D) e "um" (I), seguidas de AMANTE, que entra inteiro. Os conectores são "para" e os dois-pontos. D + I + AMANTE dá DIAMANTE.

**29. Caro com sódio: viagem de graça (6)** · CARONA · Composição + abreviação · nova
<!-- m: Caro | l: com | m: sódio = NA | d: viagem de graça -->

A definição é "viagem de graça", e a graça da pista é que o caro vira grátis. A matéria-prima é CARO, que entra inteiro, e "sódio", que é NA na tabela periódica. Os conectores "com" e os dois-pontos ligam as partes, sem indicador. CARO + NA dá CARONA.

**30. Aguardo o norte com cálcio: a última que morre (9)** · ESPERANÇA · Composição + abreviação · nova
<!-- m: Aguardo = ESPERA | m: o norte = N | l: com | m: cálcio = CA | d: a última que morre -->

A definição é "a última que morre", do ditado. A matéria-prima é "aguardo", que vira ESPERA, "o norte", que vira N, e "cálcio", que vira CA. Os conectores "com" e os dois-pontos costuram a frase. ESPERA + N + CA dá ESPERANÇA.

**31. Nada idosa, mas dá lã (6)** · OVELHA · Composição + abreviação · nova
<!-- m: Nada = O | m: idosa = VELHA | l: mas | d: dá lã -->

A definição é "dá lã". A pegadinha está em "Nada idosa", que se lê como "nem um pouco velha". Na verdade é matéria-prima: "nada" vale O (zero), e "idosa" é VELHA. O conector "mas" dá o tom de contraste. O + VELHA dá OVELHA.

**32. Prata no pódio que dura um instante (7)** · SEGUNDO · Dupla definição · nova
<!-- d: Prata no pódio | l: que | d: dura um instante | materia: Pense em quem chega logo depois do campeão e numa unidade de tempo. -->

Dupla definição: "prata no pódio" é o segundo lugar, e "dura um instante" é o segundo do relógio. Não há indicador, e o conector "que" faz parecer que a medalha é que dura pouco. A palavra que serve para os dois sentidos é SEGUNDO.

**33. Cálcio dos dois lados do rio: gente da Cidade Maravilhosa (7)** · CARIOCA · Contêiner + abreviação · nova
<!-- m: Cálcio = CA | i: dos dois lados do | m: rio | d: gente da Cidade Maravilhosa -->

A definição é "gente da Cidade Maravilhosa". O indicador "dos dois lados do" põe uma peça em cada ponta. A matéria-prima é "cálcio" (CA), usado duas vezes, com RIO no meio. Os dois-pontos servem de conector. CA + RIO + CA dá CARIOCA.

**34. Pará guarda o anel que vai ao fogo (6)** · PANELA · Contêiner + abreviação · nova
<!-- m: Pará = PA | i: guarda | m: o anel = ANEL | l: que | d: vai ao fogo -->

A definição é "vai ao fogo". O indicador "guarda" diz que uma peça fica dentro da outra. A matéria-prima é "Pará", abreviado como PA, guardando ANEL. O conector "que" liga as partes. P + ANEL + A dá PANELA.

---

## Nível 3 (26)

### Combinadas (16)

**35. Tubo de cem anos, sem fim (4)** · CANO · Abreviação + subtração · guia
<!-- d: Tubo | l: de | m: cem = C | m: anos | i: sem fim -->

A definição é "Tubo", logo no começo, e o conector "de" leva à manobra. A matéria-prima é "cem", que vira C em romano, e ANOS. O indicador "sem fim" manda cortar a última letra, e ANOS vira ANO. C + ANO dá CANO.

**36. Amor bagunçado a leste dá a lição da fábula (5)** · MORAL · Anagrama + composição · guia
<!-- m: Amor | i: bagunçado | m: a leste = L | l: dá | d: a lição da fábula -->

A definição é "a lição da fábula", a moral da história. O indicador "bagunçado" pede um anagrama da matéria-prima AMOR, que vira MORA. "A leste" acrescenta um L no fim. O conector "dá" leva à definição. MORA + L dá MORAL.

**37. Cabeça sem fim e raiva: o que faz crescer o nariz (7)** · MENTIRA · Subtração + composição · nova
<!-- m: Cabeça = MENTE | i: sem fim | m: raiva = IRA | d: o que faz crescer o nariz -->

A definição é "o que faz crescer o nariz", como no Pinóquio. A matéria-prima é "cabeça", que vira MENTE e perde a última letra pelo indicador "sem fim", ficando MENT. Depois vem "raiva", que é IRA. Os conectores são "e" e os dois-pontos. MENT + IRA dá MENTIRA.

**38. Pintura, por exemplo, volta escondida nas letras (4)** · ARTE · Escondida + inversão · nova
<!-- d: Pintura, por exemplo | i: volta | i: escondida nas | m: letras -->

A definição é "Pintura, por exemplo". Há dois indicadores: "escondida nas" mostra que a resposta está dentro da matéria-prima "letras", e "volta" manda ler ao contrário. Dentro de l(ETRA)s está ETRA. Sem conector, lendo de trás para frente, sai ARTE.

**39. Te e ator desnorteado: casa de espetáculos (6)** · TEATRO · Composição + anagrama · nova
<!-- m: Te | m: ator | i: desnorteado | d: casa de espetáculos -->

A definição é "casa de espetáculos". A matéria-prima é TE, que entra inteiro, e ATOR, que fica "desnorteado": esse é o indicador de anagrama e transforma ATOR em ATRO. Os conectores são "e" e os dois-pontos. TE + ATRO dá TEATRO.

**40. Si, e um dentro do lenço: pedido da biblioteca (8)** · SILÊNCIO · Composição + contêiner · nova
<!-- m: Si | m: um = I | i: dentro do | m: lenço | d: pedido da biblioteca -->

A definição é "pedido da biblioteca". A matéria-prima começa com SI, a nota musical, que vai na frente. Depois, o indicador "dentro do" manda colocar "um" (I, em romano) dentro de LENÇO, formando LENC(I)O. Os conectores são "e" e os dois-pontos. SI + LENCIO dá SILÊNCIO.

**41. Constante do círculo e amarrar de volta: ladrão dos mares (6)** · PIRATA · Composição + inversão · nova
<!-- m: Constante do círculo = PI | m: amarrar = ATAR | i: de volta | d: ladrão dos mares -->

A definição é "ladrão dos mares". A matéria-prima é "constante do círculo", que é PI (π), e "amarrar", que é ATAR. O indicador "de volta" inverte ATAR para RATA. Os conectores são "e" e os dois-pontos. PI + RATA dá PIRATA.

**42. Tripa revirada dá a largada (7)** · PARTIDA · Anagrama + composição · nova
<!-- m: Tripa | i: revirada | m: dá = DA | d: a largada -->

A definição é "a largada". O indicador "revirada" pede um anagrama da matéria-prima TRIPA, que vira PARTI. A pegadinha é o "dá": parece conector, mas também é matéria-prima e entra como DA. Por isso a pista não tem conector de verdade. PARTI + DA dá PARTIDA.

**43. Nem, de volta, dentro do sete: começo da árvore (7)** · SEMENTE · Contêiner + inversão · nova
<!-- m: Nem | i: de volta | i: dentro do | m: sete | d: começo da árvore -->

A definição é "começo da árvore". Há dois indicadores: "de volta" inverte a matéria-prima NEM para MEN, e "dentro do" coloca o resultado no meio de SETE. Os dois-pontos são o conector. SE + MEN + TE dá SEMENTE.

**44. Riso sem fim dentro do pão leva à cadeia (6)** · PRISÃO · Subtração + contêiner · nova
<!-- m: Riso | i: sem fim | i: dentro do | m: pão | l: leva à | d: cadeia -->

A definição é "cadeia", no fim. A matéria-prima é RISO, que perde a última letra pelo indicador "sem fim" e vira RIS. Depois, "dentro do" põe RIS no meio de PÃO. O conector "leva à" faz a frase parecer um aviso. P + RIS + ÃO dá PRISÃO.

**45. Arte inacabada dentro do lago: um réptil (7)** · LAGARTO · Contêiner + subtração · nova
<!-- m: Arte | i: inacabada | i: dentro do | m: lago | d: um réptil -->

A definição é "um réptil". A matéria-prima é ARTE, que fica "inacabada" (o indicador corta a última letra) e vira ART. Depois, "dentro do" coloca ART no meio de LAGO. Os dois-pontos são o conector. LAG + ART + O dá LAGARTO.

**46. Cabeça de bagre dá olá ao que rola no gramado (4)** · BOLA · Seleção + composição · nova
<!-- i: Cabeça de | m: bagre = B | l: dá | m: olá | l: ao | d: que rola no gramado -->

A definição é "o que rola no gramado". O indicador "cabeça de" manda pegar a primeira letra de bagre, B. A pegadinha é que, no futebol, "cabeça de bagre" é o jogador perna de pau. Em seguida vem OLÁ, inteiro, e os conectores "dá" e "ao" costuram a frase. B + OLÁ dá BOLA.

**47. Ao sul, opa vira o bicho que vira príncipe (4)** · SAPO · Composição + inversão · nova
<!-- m: sul = S | m: opa | i: vira | d: o bicho que vira príncipe -->

A definição é "o bicho que vira príncipe". A matéria-prima é "sul", que vira S, e OPA. O primeiro "vira" é o indicador e inverte OPA para APO; o segundo "vira" já faz parte da definição. O conector é "ao". S + APO dá SAPO.

**48. Moleque de uma perna volta escondido nas músicas (4)** · SACI · Escondida + inversão · nova
<!-- d: Moleque de uma perna | i: volta | i: escondido nas | m: músicas -->

A definição é "Moleque de uma perna". Há dois indicadores: "escondido nas" mostra que a resposta está dentro da matéria-prima "músicas", e "volta" manda ler ao contrário. No fim de mús(ICAS) está ICAS. Lendo de trás para frente, sem conector, sai SACI.

**49. Pátio bagunçado ganha cálcio: comida de goma (7)** · TAPIOCA · Anagrama + composição · nova
<!-- m: Pátio | i: bagunçado | l: ganha | m: cálcio = CA | d: comida de goma -->

A definição é "comida de goma". O indicador "bagunçado" pede um anagrama da matéria-prima PÁTIO, que vira TAPIO. Depois entra "cálcio", que é CA. Os conectores "ganha" e os dois-pontos ligam as partes. TAPIO + CA dá TAPIOCA.

**50. Caneta quebrada com nada: Veloso da Tropicália (7)** · CAETANO · Anagrama + composição · nova
<!-- m: Caneta | i: quebrada | l: com | m: nada = O | d: Veloso da Tropicália -->

A definição é "Veloso da Tropicália". O indicador "quebrada" pede um anagrama da matéria-prima CANETA, que vira CAETAN. Depois vem "nada", que vale O. Os conectores são "com" e os dois-pontos. CAETAN + O dá CAETANO.

### Definições crípticas (10)

**51. Mora na própria mudança? (7)** · CARACOL · guia
<!-- materia: Não pense numa pessoa; pense num bicho que carrega a casa. -->

Não há indicador nem matéria-prima: a pista inteira é a definição, e o "?" avisa que a leitura é enganosa. À primeira vista parece alguém que vive se mudando. Mas "mudança" também é a casa carregada nas costas, e quem mora dentro dela é o CARACOL.

**52. Faz a hora voar? (10)** · PASSATEMPO · guia
<!-- materia: Leia ao pé da letra: o que faz o tempo passar? -->

A pista inteira é a definição, com o "?" avisando que é preciso ler de outro jeito. "Fazer a hora voar" parece algo mágico, mas é só fazer o tempo passar. A resposta é a expressão ao pé da letra, passa + tempo: PASSATEMPO.

**53. Interrompe as quedas? (10)** · PARAQUEDAS · nova
<!-- materia: Separe o nome do objeto em duas palavras. -->

A pista inteira é a definição. Lida rápido, parece algo que evita tombos. A virada é ler o nome do objeto separando as partes: aquilo que "para quedas". A resposta é PARAQUEDAS.

**54. Só abre quando o tempo fecha? (6-5)** · GUARDA-CHUVA · nova
<!-- materia: O tempo aqui é o clima, não o relógio. -->

A pista inteira é a definição. A leitura óbvia é algo que abre quando o horário acaba. Mas "o tempo fecha" fala do céu fechando para a chuva, e o jogo entre abrir e fechar esconde o objeto. A resposta é GUARDA-CHUVA, e a enumeração (6-5) indica o hífen.

**55. Ouve os segredos da noite e nunca conta? (11)** · TRAVESSEIRO · nova
<!-- materia: Não é uma pessoa: é um objeto do quarto. -->

A pista inteira é a definição. Ela trata um objeto como se fosse gente: alguém que escuta tudo e guarda segredo. Quem ouve os pensamentos da noite sem contar a ninguém é o TRAVESSEIRO.

**56. Sempre fica com a última palavra? (3)** · ECO · nova
<!-- materia: Pense em algo que repete o fim do que você diz. -->

A pista inteira é a definição. A leitura óbvia é uma pessoa teimosa que sempre quer vencer a discussão. Mas "a última palavra" vale ao pé da letra: o que repete o final do que foi dito é o ECO.

**57. Trabalha para que a rede nunca balance? (7)** · GOLEIRO · nova
<!-- materia: A rede é a do gol. -->

A pista inteira é a definição. "Rede" faz pensar em informática ou em rede de dormir. A virada é a rede do gol, que balança quando a bola entra, como em "balançar as redes". Quem trabalha para que isso não aconteça é o GOLEIRO.

**58. Faz entregas sem precisar de CEP? (7)** · CEGONHA · nova
<!-- materia: Pense no conto de onde vêm os bebês. -->

A pista inteira é a definição. O jeito de falar de logística faz pensar num entregador ou motoboy. A virada é o conto infantil: a ave que entrega os bebês, sem endereço nenhum, é a CEGONHA.

**59. Enfrentou a coroa, inclusive a dos dentes? (10)** · TIRADENTES · nova
<!-- materia: A coroa também pode ser a do dente. -->

A pista inteira é a definição. Parece descrever qualquer rebelde contra o rei. A virada é que "coroa" também é a coroa dentária, e o inconfidente que enfrentou a Coroa portuguesa era dentista. A resposta é TIRADENTES.

**60. Anda para a frente deixando rastro para trás? (8)** · CURUPIRA · nova
<!-- materia: Pense numa figura do folclore com os pés virados. -->

A pista inteira é a definição. Qualquer pessoa que caminha deixa rastro atrás de si, então a frase parece óbvia. A virada é que "para trás" é a direção das pegadas, que apontam para trás porque os pés são virados. Quem anda assim é o CURUPIRA.

---

## Reserva (para trocar)

| Pista                                                 | Resposta | Tipo                                    | Nível |
| ----------------------------------------------------- | -------- | --------------------------------------- | ----- |
| Assopra de outro jeito e sai voando (7)               | PÁSSARO  | Anagrama                                | 1     |
| Adestra, fora de ordem, o caminho (7)                 | ESTRADA  | Anagrama                                | 1     |
| Monte desfeito ficou no passado (5)                   | ONTEM    | Anagrama                                | 1     |
| Atores perdidos no interior nordestino (6)            | SERTÃO   | Anagrama                                | 1     |
| Um dentro da mão: o mês das noivas (4)                | MAIO     | Contêiner + abreviação (MÃ(I)O)         | 2     |
| Rua com elogio marca as horas (7)                     | RELÓGIO  | Composição + abreviação (R + ELOGIO)    | 2     |
| Planeta vermelho, cinquenta e nada: bate no prego (7) | MARTELO  | Composição + abreviação (MARTE + L + O) | 2     |
| Mancha o chá e apaga o erro (8)                       | BORRACHA | Composição (BORRA + CHÁ)                | 2     |
| Boteco na Bahia cresce no rosto (5)                   | BARBA    | Composição + abreviação (BAR + BA)      | 2     |
| Cinquenta se atreve: quadro da escola (5)             | LOUSA    | Composição + abreviação (L + OUSA)      | 2     |
| Vaga com fogo pisca no escuro (8)                     | VAGALUME | Composição (VAGA + LUME)                | 2     |
| Cama com o rei da selva muda de cor (8)               | CAMALEÃO | Composição (CAMA + LEÃO)                | 2     |
| Esquina de onde sai a música (5)                      | CANTO    | Dupla definição                         | 2     |
| Ouvi falar em caçar, mas era tirar o mandato (6)      | CASSAR   | Homófono                                | 2     |
| Ganha o pão antes de o sol nascer? (7)                | PADEIRO  | Definição críptica                      | 3     |
| Sobe e desce sem sair do lugar? (6)                   | ESCADA   | Definição críptica                      | 3     |
| Entrega cartas sem jogar? (8)                         | CARTEIRO | Definição críptica                      | 3     |

## Observações

- **Definições crípticas demais?** O nível 3 ficou com 10 delas, porque o calendário pede 26 pistas difíceis. O guia sugere usá-las com moderação. Se preferir, troco algumas por combinadas.
- **Tudo-em-um:** ainda nenhuma.
- **O que muda junto:** quando a lista fechar, o guia (PDF e .md) e o `pistas-guia.ts` do seed precisam ser atualizados com as 20 reescritas.
