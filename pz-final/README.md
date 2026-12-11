# Protocolo Zero

Serious game 2D de criptografia clássica, feito em HTML, CSS e JavaScript puro. O jogador controla a Maya, uma estagiária de segurança que precisa impedir que o grupo hacker SombraBinária vaze os dados de um hospital público. Para isso, ela decifra as mensagens dos invasores e usa as mesmas cifras para dar ordens falsas aos drones.

Projeto da disciplina, feito em equipe de três.

## Objetivos educacionais

Ao terminar o jogo, o jogador deve conseguir:

1. Cifrar e decifrar com a **Cifra de César** e explicar por que 25 chaves caem por força bruta.
2. Diferenciar **substituição** (troca as letras) de **transposição** (troca as posições).
3. Cifrar e decifrar com **Vigenère** e explicar o papel da chave secreta.
4. Perceber que cifras combinadas se desfazem na **ordem inversa** e que estas cifras são didáticas: sistemas reais usam algoritmos modernos, como AES e RSA.

O jogo não é um quiz. O jogador avança operando as ferramentas de cifra: girando o disco, montando o zigue-zague e consultando a grade.

## Como jogar

Abra o `index.html` em um navegador de computador. Não precisa instalar nada nem ter internet.

| Ação | Controle |
| --- | --- |
| Andar | `W` `A` `S` `D` ou setas |
| Interagir com bilhetes e terminais | `E` |
| Abrir o Manual de Campo | `M` |
| Fechar janelas | `Esc` |
| Enviar resposta | `Enter` |

Em cada setor:

1. Leia a lição que aparece no começo.
2. Pegue os bilhetes amarelos para achar as pistas.
3. No terminal da porta, decifre a mensagem interceptada e digite a senha.
4. No terminal do drone, **cifre** a ordem pedida com a mesma regra, para desligá-lo.
5. Chegue à saída.

Cada erro ou dica aumenta a barra de **upload** dos invasores. Se ela chegar a 100%, o setor recomeça. A nota do setor vai de 1 a 3 estrelas, conforme erros e dicas usados.

## Os setores

| Setor | Cifra | Ferramenta | O que o jogador aprende |
| --- | --- | --- | --- |
| 1. Recepção | César | Disco giratório | Substituição por deslocamento fixo e força bruta |
| 2. Laboratório | Trilhos (Rail Fence) | Zigue-zague e analisador de frequência | Transposição: as letras não mudam, só a ordem |
| 3. Sala dos Servidores | Vigenère | Grade interativa com passo a passo | Chave secreta e vários alfabetos |
| Final | Vigenère + trilhos | Terminal com as duas camadas | Cifras combinadas se desfazem na ordem inversa |

Recursos de apoio ao aprendizado:

- Lição curta com exemplo resolvido antes de cada setor.
- Passo a passo de três itens em cada terminal.
- Dicas em camadas, que nunca entregam a resposta.
- Botão de passo a passo no Vigenère, que resolve a grade letra por letra.
- Manual de Campo com a regra de cada cifra, as pistas coletadas e as chaves descobertas.

## Estrutura do projeto

```
protocolo-zero/
├── index.html          página do jogo e das janelas
├── css/estilo.css      visual
├── js/
│   ├── cifras.js       algoritmos das cifras (funções puras, sem tela)
│   ├── fases.js        dados dos setores: mapa, lição, guias, dicas e falas
│   ├── ferramentas.js  disco de César, trilhos, grade de Vigenère e terminal final
│   ├── arte.js         desenho da Maya, dos drones e do cenário
│   ├── jogo.js         movimento, colisão, regras, estrelas, lições e manual
│   └── menu.js         menu inicial e volta ao menu
├── tests/              testes automáticos
├── docs/               GDD e resultados do teste com colegas
├── tracks/             músicas: sinal-fantasma.wav (menu) e protocolo-em-movimento.wav (jogo)
└── assets/             outras imagens e sons (anotar a licença de cada um)
```

Para mudar o conteúdo de um setor (mapa, textos, dicas, senha), mexa só em `js/fases.js`. Os algoritmos ficam isolados em `js/cifras.js`, o que permite testá-los sem abrir o jogo.

## Testes

Requer o [Node.js](https://nodejs.org). Na pasta do projeto:

```bash
node --test tests/*.test.js
```

Os testes verificam:

- as três cifras (ida e volta e exemplos conhecidos);
- que cada mapa é válido e que bilhetes, terminais e saída são alcançáveis;
- que a senha de cada setor aparece ao decifrar a mensagem;
- que o desafio final só se resolve na ordem certa;
- que os exemplos das lições estão corretos.

## Tecnologias

- HTML5, CSS3 e JavaScript, sem bibliotecas nem frameworks.
- Canvas 2D para o cenário e SVG para o disco e os trilhos.
- Toda a arte é desenhada em código, então não há arquivos de imagem.

## Equipe

- Kaio Paiva
- Gustavo Azevedo
- Arthur Picanço

## Teste com colegas

> Preencher depois da sessão de teste: quantas pessoas jogaram, o que acertaram antes e depois, onde travaram e o que mudamos por causa disso.

## Situação e próximos passos

- [x] Setores 1, 2 e 3 e desafio final
- [x] Estrelas, barra de upload, dicas, lições e Manual de Campo
- [x] Menu inicial
- [x] Música do menu e do jogo, com botão ♫ MÚSICA ON/OFF no menu 

## Créditos

Jogo, código e arte: equipe do projeto. Músicas (`tracks/sinal-fantasma.wav` e `tracks/protocolo-em-movimento.wav`): autoria e licença a confirmar pela equipe (anotar aqui o autor/ferramenta usada).
