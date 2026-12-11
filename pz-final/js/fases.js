// Dados dos setores. Para criar um setor novo, copie um objeto de SETORES e troque os campos.
// Mapa: 24 colunas x 13 linhas. A parede do meio (coluna 10) tem a porta na linha 6.
// Posições [i, j] = coluna e linha. Entrada e saída ficam na linha 6.
function montarMapa(racks) {
  const g = Array.from({ length: 13 }, (_, j) => Array.from({ length: 24 }, (_, i) =>
    i === 0 || i === 23 || j === 0 || j === 12 || (i === 10 && j !== 6) ? '#' : '.'));
  racks.forEach(([i, j]) => { g[j][i] = 'R'; });
  return g.map((l) => l.join(''));
}

const SETORES = [
  {
    nome: 'Recepção', cifra: 'cesar',
    tema: { pisoA: '#1b2935', pisoB: '#1e2e3b', parede: '#3d5a73', base: '#2a4054', led: '#5ee08a', ledOff: '#244b36' },
    mapa: montarMapa([[3, 2], [4, 2], [14, 2], [15, 2], [19, 2], [20, 2], [5, 5], [6, 5], [14, 5], [15, 5], [19, 5], [20, 5],
      [5, 7], [6, 7], [14, 7], [15, 7], [19, 7], [20, 7], [3, 10], [4, 10], [14, 10], [15, 10], [19, 10], [20, 10]]),
    inicio: [2, 6],
    bilhetes: [{ i: 8, j: 10, texto: 'Um bilhete: "eles sempre assinam as mensagens com SOMBRA". Isso vai ajudar!' }],
    terminais: { porta: [8, 1], drone: [21, 10] },
    drones: [{ i: 17, j: 3, min: 100, max: 420, v: 95 }],
    interceptada: 'A SENHA DA PORTA E GIRASSOL ASS SOMBRA', chave: 7, senha: 'GIRASSOL', comando: 'DORMIR',
    descoberta: 'Setor 1 (César): deslocamento 7',
    manual: 'César: cada letra anda N casas no alfabeto. Para cifrar, ande N casas para a frente; para decifrar, N casas para trás. No disco, a letra de fora é a clara e a de dentro é a cifrada.',
    licao: {"titulo": "Lição 1: Cifra de César", "texto": ["Você é a Maya. Invasores estão copiando dados do hospital e escondem tudo com cifras.", "Vocabulário: texto claro é a mensagem normal. Texto cifrado é a mensagem escondida. A chave é o segredo da regra.", "César: cada letra anda N casas no alfabeto, e N é a chave. Com chave 3: A vira D, B vira E, C vira F. Então CASA vira FDVD.", "Para decifrar, ande N casas para trás. Para cifrar, ande para a frente.", "Como jogar: ande com WASD ou setas e aperte E nos bilhetes amarelos e nos terminais. Cada erro ou dica sobe o upload dos invasores. Em 100%, o setor recomeça."]},
    guia: {"porta": ["Gire o disco até a prévia virar uma frase em português.", "A senha é a palavra depois do E (antes da assinatura).", "Digite só a senha e envie."], "drone": ["Agora é você quem cifra: a letra de fora é a clara e a de dentro é a cifrada.", "Use a mesma chave que abriu a porta.", "Cifre cada letra do comando e digite o resultado."]},
    falas: {
      inicio: 'Os invasores trancaram a sala dos servidores. Vou procurar pistas e achar o terminal da porta.',
      porta: 'Porta aberta! Cuidado com o drone. O terminal dele fica no canto lá embaixo.',
      drone: 'Ele acreditou na ordem! Só existem 25 chaves, por isso César é tão fácil de quebrar. Pra saída!',
    },
    msgErro: { porta: 'Senha recusada. A prévia já parece português?', drone: 'Ordem ignorada. Procure cada letra por fora e leia a de dentro.' },
    dicas: {
      porta: ['Todas as letras andaram o mesmo número de casas.', 'O bilhete diz como eles assinam. Compare com a última palavra.', 'Exemplo: com chave 3, CASA vira FDVD.'],
      drone: ['Cifrar é o caminho inverso: ande para a frente no disco.', 'Use a mesma chave que decifrou a mensagem.', 'Com chave 3, CASA vira FDVD.'],
    },
    aprendeu: ['César troca cada letra por outra N casas adiante (substituição).', 'Só existem 25 chaves, então dá para testar todas (força bruta).'],
  },
  {
    nome: 'Laboratório', cifra: 'trilhos', analise: true,
    tema: { pisoA: '#221f3a', pisoB: '#272445', parede: '#5b4d8c', base: '#3f3463', led: '#b48cff', ledOff: '#3a2f5c' },
    mapa: montarMapa([[3, 2], [4, 2], [7, 2], [3, 10], [4, 10], [7, 10], [5, 4], [6, 4], [5, 8], [6, 8],
      [13, 2], [14, 2], [18, 2], [19, 2], [13, 4], [14, 4], [18, 4], [19, 4], [13, 8], [14, 8], [18, 8], [19, 8],
      [13, 10], [14, 10], [18, 10], [19, 10]]),
    inicio: [2, 6],
    bilhetes: [
      { i: 2, j: 2, texto: 'Anotação deles: "chega de trocar letras. Agora só embaralhamos as posições: escrevemos em zigue-zague e lemos linha por linha."' },
      { i: 8, j: 10, texto: 'Rascunho: "se as letras mais comuns do texto cifrado forem A, E e O, é porque só mudaram de lugar".' },
    ],
    terminais: { porta: [9, 3], drone: [21, 10] },
    drones: [{ i: 16, j: 2, min: 90, max: 430, v: 130 }],
    interceptada: 'A SENHA DA PORTA E ANDORINHA', chave: 3, senha: 'ANDORINHA', comando: 'DESLIGAR',
    descoberta: 'Setor 2 (Trilhos): 3 trilhos',
    manual: 'Transposição em trilhos: escreva o texto em zigue-zague sobre N linhas e leia linha por linha. Para decifrar, descubra N e remonte o zigue-zague. As letras não mudam, só a ordem.',
    licao: {"titulo": "Lição 2: Transposição em trilhos", "texto": ["Aqui as letras não mudam. Só a ordem muda.", "Escreve-se o texto em zigue-zague sobre N linhas (trilhos) e lê-se linha por linha.", "Exemplo com 2 trilhos: CASAMENTO. A linha 1 fica com C S M N O e a linha 2 com A A E T. Juntando: CSMNOAAET.", "Para decifrar, descubra quantos trilhos foram usados e refaça o zigue-zague. Dá para testar 2, 3, 4..."]},
    guia: {"porta": ["O desenho mostra a mensagem em zigue-zague com N trilhos.", "Mude os trilhos com + e − até a frase fazer sentido.", "Digite só a senha (a última palavra) e envie."], "drone": ["Agora é você quem cifra: o comando já está desenhado no zigue-zague.", "Use o mesmo número de trilhos da porta.", "Leia a linha 1, depois a 2, depois a 3, e junte tudo."]},
    falas: {
      inicio: 'Laboratório. Aqui o código parece outro tipo. Vou ler as anotações deles.',
      porta: 'Aberta! Anotei: 3 trilhos. Eles só embaralharam a ordem. Esse drone é mais rápido, cuidado.',
      drone: 'Ele obedeceu! Quem só embaralha posições deixa a frequência das letras intacta. Pra saída!',
    },
    msgErro: { porta: 'Senha recusada. Teste outro número de trilhos.', drone: 'Ordem ignorada. Escreva em zigue-zague e leia linha por linha.' },
    dicas: {
      porta: ['Veja o analisador: as letras mais comuns são A, E e O? Então só mudaram de lugar.', 'Teste 2, 3 e 4 trilhos até o texto fazer sentido.', 'A mensagem original se lê no zigue-zague, da esquerda para a direita.'],
      drone: ['Cifrar é o inverso: escreva o texto em zigue-zague e leia linha por linha.', 'Use o mesmo número de trilhos da porta.', 'Leia a linha 1 inteira, depois a 2 e assim por diante.'],
    },
    aprendeu: ['Transposição não troca letras, só embaralha as posições.', 'Por isso a frequência das letras continua igual à do português.', 'Substituição muda as letras; transposição muda a ordem.'],
  },
  {
    nome: 'Sala dos Servidores', cifra: 'vigenere',
    tema: { pisoA: '#2a1b1e', pisoB: '#311f23', parede: '#7a4a52', base: '#5a343b', led: '#ff6b6b', ledOff: '#4a2428' },
    mapa: montarMapa([[3, 3], [4, 3], [3, 9], [4, 9], [6, 5], [7, 5], [6, 7], [7, 7],
      [12, 2], [13, 2], [16, 2], [17, 2], [20, 2], [21, 2], [12, 4], [13, 4], [16, 4], [17, 4], [20, 4], [21, 4],
      [12, 8], [13, 8], [16, 8], [17, 8], [20, 8], [21, 8], [12, 10], [13, 10], [16, 10], [17, 10]]),
    inicio: [2, 6],
    bilhetes: [
      { i: 2, j: 2, texto: 'LOG 02:14: "Chave do Vigenère: nunca anotar. Usamos o nome do nosso grupo."' },
      { i: 5, j: 11, texto: 'LOG 02:31: "Lembrete: o nome é SOMBRA BINARIA, mas a chave usa só a primeira palavra."' },
      { i: 8, j: 3, texto: 'LOG 02:40: "Quem tiver a chave decifra tudo. Por isso ela é secreta e só nós conhecemos."' },
    ],
    terminais: { porta: [9, 9], drone: [21, 10], final: [22, 6] },
    drones: [{ i: 14, j: 2, min: 90, max: 430, v: 110 }, { i: 18, j: 10, min: 90, max: 430, v: -120 }],
    interceptada: 'A SENHA DO COFRE E AURORA', chave: 'SOMBRA', senha: 'AURORA', comando: 'PAUSAR',
    descoberta: 'Setor 3 (Vigenère): chave SOMBRA',
    manual: 'Vigenère: cada letra do texto é deslocada pela letra da chave (A=0, B=1, C=2...). A chave se repete. Na grade: linha da chave + coluna da letra clara = letra cifrada. Para decifrar, ache a letra cifrada na linha da chave e leia a coluna.',
    licao: {"titulo": "Lição 3: Cifra de Vigenère", "texto": ["Vigenère é como César, mas a chave é uma palavra. Cada letra da chave é um deslocamento diferente: A=0, B=1, C=2... S=18.", "Exemplo com chave ABC e texto CASA: C+0=C, A+1=B, S+2=U, e a chave recomeça: A+0=A. Resultado: CBUA.", "A chave se repete até o fim do texto. Para decifrar, ande para trás.", "A grade mostra tudo pronto: linha da chave + coluna da letra do texto = letra cifrada. Use o botão Passo a passo para ver letra por letra.", "No final você enfrenta duas cifras juntas. Lembre: o último passo deles é o primeiro que você desfaz."]},
    guia: {"porta": ["Digite a chave no campo Chave (ela está nos logs).", "A prévia decifra a mensagem. Clique em ▶ no Passo a passo para ver como cada letra é decifrada.", "Digite só a senha (a última palavra) e envie."], "drone": ["Agora é você quem cifra: cada letra do comando é deslocada pela letra da chave.", "Clique em ▶ no Passo a passo e acompanhe a grade: linha da chave, coluna do texto.", "Junte as letras que forem aparecendo e digite o resultado."], "final": ["Os invasores cifraram duas vezes: primeiro Vigenère, depois trilhos (veja o desenho).", "Você volta pelo caminho inverso: comece pelo último passo deles.", "Use as suas anotações (abaixo) e digite a ordem que aparecer."]},
    falas: {
      inicio: 'Sala dos servidores. Esses logs devem mostrar a chave que eles usam.',
      porta: 'Entrei! A chave decifrou tudo, e cada letra usou um deslocamento diferente. Cuidado com os dois drones.',
      drone: 'Os dois dormiram! Falta o servidor central, no fim do corredor.',
      final: 'Upload abortado! Desfiz as camadas na ordem inversa e os dados do hospital estão salvos.',
    },
    msgErro: {
      porta: 'Senha recusada. Confira a chave nos logs.', drone: 'Ordem ignorada. Confira a grade: linha da chave, coluna do texto.',
      final: 'Cancelamento recusado. Confira a ordem em que desfez as camadas.',
    },
    dicas: {
      porta: ['A chave está nos logs. Procure o nome do grupo.', 'Digite a chave no campo e veja a prévia mudar.', 'Cada letra da chave decifra uma letra do texto, e a chave se repete.'],
      drone: ['Alinhe cada letra do comando com uma letra da chave.', 'Na grade: linha da chave, coluna da letra do texto. O cruzamento é a cifrada.', 'Exemplo: linha S + coluna P cruza em H.'],
    },
    final: {
      plano: 'ABORTARUPLOAD', chave: 'SOMBRA', trilhos: 3, resposta: 'ABORTARUPLOAD',
      dicas: ['Duas cifras foram aplicadas, uma depois da outra.', 'A que foi aplicada por último precisa ser desfeita primeiro.', 'Eles usaram Vigenère e depois trilhos. Use as chaves do Manual de Campo.'],
    },
    aprendeu: ['Vigenère usa uma chave secreta e vários alfabetos.', 'A mesma letra pode virar letras diferentes, o que atrapalha a análise de frequência.', 'Camadas combinadas se desfazem na ordem inversa.', 'Hoje sistemas reais usam algoritmos modernos, como AES e RSA. Estas cifras são didáticas.'],
  },
];

if (typeof module !== 'undefined') module.exports = { SETORES, montarMapa };
