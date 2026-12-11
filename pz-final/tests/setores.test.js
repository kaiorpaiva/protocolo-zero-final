const test = require('node:test');
const assert = require('node:assert');
const c = require('../js/cifras.js');
const { SETORES } = require('../js/fases.js');

const livre = (m, i, j, aberta) => {
  const v = m[j]?.[i];
  return v !== undefined && v !== '#' && v !== 'R' && (aberta || !(i === 10 && j === 6));
};
function alcance(m, [i0, j0], aberta) {
  const vis = new Set([`${i0},${j0}`]), fila = [[i0, j0]];
  while (fila.length) {
    const [i, j] = fila.shift();
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj, k = `${ni},${nj}`;
      if (!vis.has(k) && livre(m, ni, nj, aberta)) { vis.add(k); fila.push([ni, nj]); }
    }
  }
  return vis;
}

SETORES.forEach((s, n) => {
  test(`Setor ${n + 1}: mapa válido e alcançável`, () => {
    assert.strictEqual(s.mapa.length, 13);
    s.mapa.forEach((l) => assert.strictEqual(l.length, 24));
    const fechada = alcance(s.mapa, s.inicio, false), aberta = alcance(s.mapa, s.inicio, true);
    s.bilhetes.forEach((b) => assert.ok(fechada.has(`${b.i},${b.j}`), 'bilhete inalcançável'));
    assert.ok(fechada.has(s.terminais.porta.join(',')), 'terminal da porta');
    assert.ok(!fechada.has('11,6'), 'a porta fechada deve bloquear');
    ['drone', 'final'].forEach((t) => s.terminais[t] && assert.ok(aberta.has(s.terminais[t].join(',')), t));
    assert.ok(aberta.has('22,6'), 'saída');
  });
  test(`Setor ${n + 1}: cifra ida e volta e senha na mensagem`, () => {
    const cif = c.cifrarPor(s.cifra, s.interceptada, s.chave);
    assert.notStrictEqual(cif, s.interceptada);
    const claro = c.cifrarPor(s.cifra, cif, s.chave, true);
    assert.ok(claro.replace(/ /g, '').includes(s.senha), 'senha deve aparecer ao decifrar');
    assert.strictEqual(s.dicas.porta.length, 3);
  });
});

test('Desafio final: ordem certa desfaz, ordem errada não', () => {
  const f = SETORES[2].final;
  const cif = c.trilhosCifrar(c.vigenere(f.plano, f.chave), f.trilhos);
  assert.strictEqual(c.vigenere(c.trilhosDecifrar(cif, f.trilhos), f.chave, true), f.resposta);
  assert.notStrictEqual(c.trilhosDecifrar(c.vigenere(cif, f.chave, true), f.trilhos), f.resposta);
});

test('Vigenère com chave vazia não quebra', () => assert.strictEqual(c.vigenere('ABC', ''), 'ABC'));

test('Exemplos das lições estão corretos', () => {
  assert.strictEqual(c.cesar('CASA', 3), 'FDVD');
  assert.strictEqual(c.trilhosCifrar('CASAMENTO', 2), 'CSMNOAAET');
  assert.strictEqual(c.vigenere('CASA', 'ABC'), 'CBUA');
});

SETORES.forEach((s, n) => test(`Setor ${n + 1}: lição e guias presentes`, () => {
  assert.ok(s.licao.titulo && s.licao.texto.length >= 3);
  ['porta', 'drone'].forEach((m) => assert.strictEqual(s.guia[m].length, 3));
}));
