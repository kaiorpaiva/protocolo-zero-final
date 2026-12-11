// Toda a arte é desenhada em código. Troquem por sprites quando quiserem.
const T = 40;
const TEMA_PADRAO = { pisoA: '#1b2935', pisoB: '#1e2e3b', parede: '#3d5a73', base: '#2a4054', led: '#5ee08a', ledOff: '#244b36' };
function ret(c, x, y, w, h, cor, r = 0) { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function circ(c, x, y, r, cor) { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

function desenharMapa(c, mapa, t, tema = TEMA_PADRAO) {
  mapa.forEach((linha, j) => [...linha].forEach((v, i) => {
    const x = i * T, y = j * T;
    ret(c, x, y, T, T, (i + j) % 2 ? tema.pisoA : tema.pisoB);
    if (v === '#') { ret(c, x, y, T, T, tema.parede); ret(c, x, y + T - 10, T, 10, tema.base); }
    if (v === 'R') {
      ret(c, x + 2, y + 2, T - 4, T - 4, '#0e151c', 4);
      for (let k = 0; k < 3; k++) circ(c, x + 10 + k * 10, y + 14, 2.5, Math.sin(t * 4 + i * 3 + j + k * 2) > 0 ? tema.led : tema.ledOff);
      ret(c, x + 7, y + 24, 26, 3, '#33485a');
    }
  }));
}

function desenharMaya(c, m, t) {
  const { x, y } = m, passo = m.andando ? Math.sin(t * 12) * 4 : 0;
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(x, y + 17, 13, 5, 0, 0, 7); c.fill();
  ret(c, x - 8, y + 6, 6, 11 + passo, '#26324a', 3); ret(c, x + 2, y + 6, 6, 11 - passo, '#26324a', 3);
  ret(c, x - 11, y - 8, 22, 18, '#ff7ab6', 7);                 // moletom
  circ(c, x, y - 17, 13, '#2b1b2f');                            // cabelo
  circ(c, x + 11, y - 26, 6, '#2b1b2f');                        // coque
  circ(c, x + m.dir * 2, y - 15, 9.5, '#f1c7a3');               // rosto
  circ(c, x + m.dir * 5 - 3, y - 16, 1.6, '#222'); circ(c, x + m.dir * 5 + 3, y - 16, 1.6, '#222');
}

function desenharDrone(c, d, t) {
  const y = d.y + Math.sin(t * 5) * 3;
  if (!d.dormindo) { circ(c, d.x, d.y, d.raio, '#ff4d5a22'); c.strokeStyle = '#ff4d5a88'; c.stroke(); }
  ret(c, d.x - 16, y - 9, 32, 18, '#8794a3', 9);
  ret(c, d.x - 24, y - 14, 14, 4, '#cdd6df'); ret(c, d.x + 10, y - 14, 14, 4, '#cdd6df');
  circ(c, d.x, y, 5, d.dormindo ? '#456' : '#ff4d5a');
  if (d.dormindo) { c.fillStyle = '#fff'; c.font = 'bold 16px monospace'; c.fillText('z Z', d.x + 10, y - 18); }
}

function desenharObjeto(c, o, t) {
  if (o.tipo === 'bilhete') { if (o.pego) return; ret(c, o.x - 11, o.y - 11, 22, 22, '#ffe066', 3); ret(c, o.x - 7, o.y - 4, 14, 2, '#8a7420'); ret(c, o.x - 7, o.y + 2, 10, 2, '#8a7420'); }
  else {
    ret(c, o.x - 18, o.y - 20, 36, 30, '#0d141b', 5); ret(c, o.x - 14, o.y - 16, 28, 20, o.feito ? '#5ee08a' : '#ffbf47', 3); ret(c, o.x - 5, o.y + 10, 10, 8, '#52677a');
    if (o.id === 'final') { c.fillStyle = '#fff'; c.font = 'bold 10px monospace'; c.fillText('CENTRAL', o.x - 24, o.y - 26); }
  }
}
