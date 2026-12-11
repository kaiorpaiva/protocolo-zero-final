const menuInicial = document.getElementById('menu-inicial');
const quadroJogo = document.getElementById('quadro');

const dialogo = document.getElementById('dialogo-menu');
const titulo = document.getElementById('menu-dialogo-titulo');
const texto = document.getElementById('menu-dialogo-texto');
const trilhaMenu = document.getElementById('trilha-menu');
const trilhaJogo = document.getElementById('trilha-jogo');
const botaoMusica = document.getElementById('btn-musica');

// ---------- Música ----------
// Caminho principal: Web Audio (loop sem falha entre repetições). Funciona quando o jogo
// roda em um servidor (GitHub Pages, Live Server). Aberto direto do arquivo (file://) o
// navegador bloqueia a leitura do .wav; nesse caso cai no plano B, a tag <audio> comum.
let emGameplay = false;
let musicaLigada = true;
let modoBuffer = true;
const AudioContexto = window.AudioContext || window.webkitAudioContext;
const contextoAudio = AudioContexto ? new AudioContexto() : null;
if (!contextoAudio) modoBuffer = false;
const buffers = {};
const fontes = {};
const carregamentos = {};
const faixas = { menu: trilhaMenu, jogo: trilhaJogo };

for (const trilha of [trilhaMenu, trilhaJogo]) trilha.volume = 0.35;

function carregarBuffer(nome) {
  carregamentos[nome] ||= fetch(faixas[nome].src)
    .then((resposta) => resposta.arrayBuffer())
    .then((dados) => contextoAudio.decodeAudioData(dados))
    .then((buffer) => { buffers[nome] = buffer; });
  return carregamentos[nome];
}
if (modoBuffer) for (const nome of ['menu', 'jogo']) carregarBuffer(nome).catch(() => {});

function pararSom(nome) {
  if (fontes[nome]) { fontes[nome].stop(); fontes[nome].disconnect(); fontes[nome] = null; }
  faixas[nome].pause();
}

function tocarElemento(nome) {
  const trilha = faixas[nome];
  trilha.loop = true;
  if (trilha.paused) trilha.play().catch(() => {}); // sem gesto do usuário o navegador recusa; tentamos de novo no 1º clique
}

function tocarSom(nome) {
  if (!musicaLigada) return;
  pararSom(nome === 'menu' ? 'jogo' : 'menu');
  if (!modoBuffer) return tocarElemento(nome);
  carregarBuffer(nome).then(() => {
    if (!musicaLigada || (nome === 'jogo') !== emGameplay || fontes[nome]) return;
    const fonte = contextoAudio.createBufferSource();
    fonte.buffer = buffers[nome];
    fonte.loop = true;
    fonte.connect(contextoAudio.destination);
    fontes[nome] = fonte;
    fonte.start();
    contextoAudio.resume();
  }).catch(() => { modoBuffer = false; tocarSom(nome); }); // não conseguiu ler o arquivo: plano B
}

function atualizarBotaoMusica() {
  botaoMusica.textContent = musicaLigada ? '♫ MÚSICA: ON' : '♫ MÚSICA: OFF';
  botaoMusica.setAttribute('aria-pressed', String(musicaLigada));
}

botaoMusica.addEventListener('click', () => {
  musicaLigada = !musicaLigada;
  if (musicaLigada) {
    if (contextoAudio) contextoAudio.resume();
    tocarSom(emGameplay ? 'jogo' : 'menu');
  } else {
    pararSom('menu'); pararSom('jogo');
    if (contextoAudio) contextoAudio.suspend();
  }
  atualizarBotaoMusica();
});

// Os navegadores só liberam som depois de um gesto do usuário: no primeiro clique ou tecla, liberamos.
function liberarSom() {
  if (!musicaLigada) return;
  if (contextoAudio) contextoAudio.resume();
  if (!modoBuffer) tocarElemento(emGameplay ? 'jogo' : 'menu');
}
document.addEventListener('pointerdown', liberarSom, { once: true });
document.addEventListener('keydown', liberarSom, { once: true });

tocarSom('menu');

// ---------- Menu ----------
function voltarAoMenu() {
  pausarJogo();
  emGameplay = false;
  tocarSom('menu');
  atualizarBotaoMusica();
  quadroJogo.hidden = true;
  menuInicial.hidden = false;
  menuInicial.style.display = 'flex';
}

// Botão JOGAR
document.getElementById('btn-jogar').addEventListener('click', () => {
  menuInicial.style.display = 'none';
  quadroJogo.hidden = false;
  emGameplay = true;
  tocarSom('jogo');
  atualizarBotaoMusica();
  iniciarJogo();
});

// Botão COMO JOGAR
document.getElementById('btn-como-jogar').addEventListener('click', () => {
  titulo.textContent = 'COMO JOGAR';
  texto.textContent =
    'Use WASD ou as setas para andar. Pressione E para interagir com objetos e terminais. Pressione M para abrir o Manual de Campo. Pressione Esc para fechar diálogos.';

  menuInicial.hidden = true;
  dialogo.showModal();
});

// Botão CRÉDITOS
document.getElementById('btn-creditos').addEventListener('click', () => {
  titulo.textContent = 'CRÉDITOS';
  texto.textContent =
    'PROTOCOLO ZERO — Um jogo de investigação e infiltração digital.';

  menuInicial.hidden = true;
  dialogo.showModal();
});

// Botão VOLTAR das janelas
document.getElementById('menu-dialogo-fechar').addEventListener('click', () => {
  dialogo.close();
  voltarAoMenu();
});

// Botão MENU PRINCIPAL dentro do jogo
document.getElementById('btn-voltar-menu').addEventListener('click', () => {
  voltarAoMenu();
});
