const $ = (id) => document.getElementById(id);
const c = $('tela').getContext('2d');
const pos = (i, j) => ({ x: i * T + 20, y: j * T + 20 });

const maya = { x: 0, y: 0, dir: 1, andando: false };
const jogo = { pausado: true, n: 0, upload: 10, erros: 0, dicas: 0, dicaIdx: {}, aberto: null, fim: false, est: {}, notas: [], chaves: [], estrelas: [], cifrada: '' };
let S, drones = [], objetos = [];
const teclas = new Set();
const obj = (id) => objetos.find((o) => o.id === id);
const falar = (t) => { $('fala').textContent = 'Maya: ' + t; };

function carregarSetor(n) {
  S = SETORES[n];
  if (n === 0) Object.assign(jogo, { notas: [], chaves: [], estrelas: [] });
  Object.assign(jogo, { n, upload: 10, erros: 0, dicas: 0, dicaIdx: {}, aberto: null, fim: false });
  jogo.est = { chave: 0, trilhos: 2, chaveV: '', linha: null, coluna: null, ordem: 'vigenere' };
  jogo.cifrada = cifrarPor(S.cifra, S.interceptada, S.chave);
  if (S.final) S.final.cifrada = cifrarPor('trilhos', cifrarPor('vigenere', S.final.plano, S.final.chave), S.final.trilhos);
  Object.assign(maya, pos(...S.inicio), { dir: 1, andando: false });
  drones = S.drones.map((d) => ({ ...pos(d.i, d.j), min: d.min, max: d.max, v: d.v, raio: 58, dormindo: false }));
  objetos = [
    ...S.bilhetes.map((b) => ({ id: 'bilhete', tipo: 'bilhete', texto: b.texto, ...pos(b.i, b.j), pego: false })),
    { id: 'porta', tipo: 'terminal', ...pos(...S.terminais.porta), feito: false },
    { id: 'drone', tipo: 'terminal', ...pos(...S.terminais.drone), feito: false },
  ];
  if (S.final) objetos.push({ id: 'final', tipo: 'terminal', ...pos(...S.terminais.final), feito: false });
  falar(S.falas.inicio);
  atualizarHud();
  abrirLicao();
}

function atualizarHud() {
  $('upload').value = jogo.upload; $('pct').textContent = jogo.upload + '%';
  $('setor').textContent = `Setor ${jogo.n + 1}/${SETORES.length} · ${S.nome}`;
  const porta = obj('porta'), dr = obj('drone');
  $('objetivo').textContent = !porta.feito ? 'Abra a porta dos servidores'
    : !dr.feito ? (drones.length > 1 ? 'Desligue os drones' : 'Desligue o drone')
    : S.final ? 'Vá ao servidor central' : 'Chegue à saída';
}

function penalizar(pontos, tipo) {
  if (tipo === 'dica') jogo.dicas++; else jogo.erros++;
  jogo.upload = Math.min(100, jogo.upload + pontos);
  if (jogo.upload >= 100) {
    jogo.upload = 10; Object.assign(maya, pos(...S.inicio));
    if ($('painel').open) $('painel').close();
    falar('O upload terminou! Voltei pro começo do setor. Vamos de novo.');
  }
  atualizarHud();
}

function livre(x, y) {
  return [[-10, 2], [10, 2], [-10, 16], [10, 16]].every(([dx, dy]) => {
    const i = Math.floor((x + dx) / T), j = Math.floor((y + dy) / T);
    const v = S.mapa[j]?.[i];
    if (v === undefined || v === '#' || v === 'R') return false;
    if (i === 10 && j === 6 && !obj('porta').feito) return false; // porta
    return true;
  });
}

const perto = () => objetos.find((o) => !o.pego && Math.hypot(o.x - maya.x, o.y - maya.y) < 48);

function interagir() {
  const o = perto();
  if (!o) return;
  if (o.tipo === 'bilhete') { o.pego = true; jogo.notas.push(`Setor ${jogo.n + 1}: ${o.texto}`); return falar(o.texto); }
  if (o.feito) return falar('Esse já foi.');
  if (o.id === 'drone' && !obj('porta').feito) return;
  if (o.id === 'final' && !obj('drone').feito) return falar('Os drones me pegam se eu ficar parada digitando. Preciso desligá-los antes.');
  abrirTerminal(o);
}

function abrirTerminal(o) {
  jogo.aberto = o; teclas.clear();
  const modo = o.id, final = modo === 'final';
  const cifrada = final ? S.final.cifrada : jogo.cifrada;
  $('titulo').textContent = { porta: 'Mensagem interceptada', drone: 'Controle do drone', final: 'Servidor central' }[modo];
  $('guia').innerHTML = '';
  (S.guia[modo] || []).forEach((t) => { const li = document.createElement('li'); li.textContent = t; $('guia').append(li); });
  $('texto').textContent = modo === 'porta' ? `${cifrada} — Digite a senha da porta.`
    : modo === 'drone' ? `Os drones só obedecem ordens cifradas com a chave dos invasores. Cifre: ${S.comando}`
    : `${cifrada} — Desfaça as duas camadas e digite a ordem de cancelamento.`;
  montarFerramenta($('ferramenta'), jogo.est, { tipo: final ? 'final' : S.cifra, modo, cifrada, comando: S.comando, analise: S.analise, chaves: jogo.chaves });
  $('resposta').value = ''; $('retorno').textContent = '';
  $('painel').showModal(); $('resposta').focus();
}

function conferir(modo, r) {
  const sem = r.replace(/ /g, '');
  if (modo === 'porta') return r.split(' ').includes(S.senha) || sem.endsWith(S.senha);
  const alvo = modo === 'drone' ? cifrarPor(S.cifra, S.comando, S.chave) : S.final.resposta;
  return sem === alvo;
}

function enviar() {
  const o = jogo.aberto;
  if (!o || typeof o !== 'object') return;
  const r = limpar($('resposta').value).trim();
  if (!conferir(o.id, r)) { $('retorno').textContent = S.msgErro[o.id]; $('resposta').value = ''; return penalizar(15, 'erro'); }
  o.feito = true; $('painel').close();
  if (o.id === 'porta') { jogo.chaves.push(S.descoberta); falar(S.falas.porta); }
  else if (o.id === 'drone') { drones.forEach((d) => { d.dormindo = true; }); falar(S.falas.drone); }
  else { falar(S.falas.final); concluirSetor(); }
  atualizarHud();
}
$('enviar').onclick = enviar;
$('resposta').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
$('fechar').onclick = () => $('painel').close();
$('painel').addEventListener('close', () => { jogo.aberto = null; });
$('dica').onclick = () => {
  const o = jogo.aberto, lista = o.id === 'final' ? S.final.dicas : S.dicas[o.id];
  const i = jogo.dicaIdx[o.id] || 0;
  jogo.dicaIdx[o.id] = i + 1;
  $('retorno').textContent = lista[Math.min(i, lista.length - 1)];
  penalizar(10, 'dica');
};

function concluirSetor() {
  jogo.fim = true;
  const est = Math.max(1, 3 - Math.floor((jogo.erros + jogo.dicas) / 2));
  jogo.estrelas[jogo.n] = est;
  const ultimo = jogo.n === SETORES.length - 1;
  const total = jogo.estrelas.reduce((a, b) => a + b, 0);
  $('t-titulo').textContent = ultimo ? 'Upload abortado!' : `Setor ${jogo.n + 1} limpo!`;
  $('t-estrelas').textContent = '★'.repeat(est) + '☆'.repeat(3 - est);
  $('t-texto').textContent = `Erros: ${jogo.erros} · Dicas: ${jogo.dicas}` + (ultimo ? ` · Total: ${total}/${SETORES.length * 3} estrelas` : '');
  $('t-aprendeu').innerHTML = '';
  S.aprendeu.forEach((t) => { const li = document.createElement('li'); li.textContent = t; $('t-aprendeu').append(li); });
  $('t-botao').textContent = ultimo ? 'Jogar de novo' : 'Próximo setor';
  jogo.aberto = 'transicao';
  $('transicao').showModal();
}
$('t-botao').onclick = () => { $('transicao').close(); carregarSetor(jogo.n === SETORES.length - 1 ? 0 : jogo.n + 1); };
$('transicao').addEventListener('cancel', (e) => e.preventDefault());

function abrirLicao() {
  jogo.aberto = 'licao'; teclas.clear();
  $('l-titulo').textContent = S.licao.titulo;
  $('l-texto').innerHTML = '';
  S.licao.texto.forEach((t) => { const p = document.createElement('p'); p.textContent = t; $('l-texto').append(p); });
  $('licao').showModal();
}
$('l-ok').onclick = () => $('licao').close();
$('licao').addEventListener('close', () => { jogo.aberto = null; document.activeElement.blur(); });
$('m-licao').onclick = () => { $('manual').close(); abrirLicao(); };

function abrirManual() {
  if (jogo.aberto) return;
  jogo.aberto = 'manual'; teclas.clear();
  $('m-regra').textContent = S.manual;
  const lista = (id, itens, vazio) => {
    $(id).innerHTML = '';
    (itens.length ? itens : [vazio]).forEach((t) => { const li = document.createElement('li'); li.textContent = t; $(id).append(li); });
  };
  lista('m-notas', jogo.notas, 'Nenhuma ainda. Procure os bilhetes amarelos.');
  lista('m-chaves', jogo.chaves, 'Nenhuma ainda. Abra as portas para descobrir.');
  $('manual').showModal();
}
$('btn-manual').onclick = abrirManual;
$('m-fechar').onclick = () => $('manual').close();
$('manual').addEventListener('close', () => { jogo.aberto = null; document.activeElement.blur(); });

addEventListener('keydown', (e) => {
  if (jogo.aberto || jogo.pausado) return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow')) e.preventDefault();
  if (k === 'e') { e.preventDefault(); interagir(); }
  else if (k === 'm') abrirManual();
  else teclas.add(k);
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));

function atualizar(dt) {
  if (jogo.aberto || jogo.fim || jogo.pausado) return;
  const eixo = (a, b, x, y) => (teclas.has(a) || teclas.has(b) ? 1 : 0) - (teclas.has(x) || teclas.has(y) ? 1 : 0);
  const dx = eixo('d', 'arrowright', 'a', 'arrowleft'), dy = eixo('s', 'arrowdown', 'w', 'arrowup');
  maya.andando = !!(dx || dy); if (dx) maya.dir = dx;
  if (livre(maya.x + dx * 150 * dt, maya.y)) maya.x += dx * 150 * dt;
  if (livre(maya.x, maya.y + dy * 150 * dt)) maya.y += dy * 150 * dt;
  // perto de um vão, alinha a Maya para não enroscar na quina
  const meio = pos(0, 6).y, vao = Math.abs(maya.x - pos(10, 6).x) < 34;
  if (dx && !dy && vao && Math.abs(maya.y - meio) < 30) maya.y += Math.sign(meio - maya.y) * Math.min(Math.abs(meio - maya.y), 150 * dt);
  for (const d of drones) {
    if (d.dormindo) continue;
    d.y += d.v * dt;
    if (d.y > d.max || d.y < d.min) { d.v *= -1; d.y = Math.max(d.min, Math.min(d.max, d.y)); }
    if (Math.hypot(d.x - maya.x, d.y - maya.y) < d.raio) {
      Object.assign(maya, pos(11, 6)); falar('O drone me viu! O upload acelerou.'); penalizar(15, 'erro'); break;
    }
  }
  if (!S.final && obj('drone').feito && maya.x > 21.8 * T && Math.abs(maya.y - pos(0, 6).y) < 20) concluirSetor();
}

let antes = 0;
function quadro(ms) {
  const t = ms / 1000, dt = Math.min(0.05, t - antes); antes = t;
  atualizar(dt);
  desenharMapa(c, S.mapa, t, S.tema);
  c.fillStyle = '#fffa'; c.font = 'bold 12px monospace'; c.fillText(S.nome.toUpperCase(), 14, 26);
  if (!obj('porta').feito) { ret(c, 400, 240, T, T, '#ffbf47', 4); ret(c, 417, 252, 6, 14, '#5a4210'); }
  if (!S.final) {
    ret(c, 22 * T, 240, T, T, obj('drone').feito ? '#2f8f55' : '#7a2a32', 4);
    c.fillStyle = '#fff'; c.font = 'bold 11px monospace'; c.fillText('SAÍDA', 22 * T + 4, 264);
  }
  objetos.forEach((o) => desenharObjeto(c, o, t));
  drones.forEach((d) => desenharDrone(c, d, t));
  desenharMaya(c, maya, t);
  const o = perto();
  if (o && !o.feito) { ret(c, maya.x - 24, maya.y - 56, 48, 20, '#fff', 6); c.fillStyle = '#111'; c.font = 'bold 13px monospace'; c.fillText('E ▸', maya.x - 12, maya.y - 41); }
  requestAnimationFrame(quadro);
}
let rodando = false;
function iniciarJogo() {
  carregarSetor(0);
  jogo.pausado = false;
  if (!rodando) { rodando = true; antes = 0; requestAnimationFrame(quadro); } // um único laço de desenho
}
function pausarJogo() { jogo.pausado = true; teclas.clear(); }
