const test = require('node:test');
const assert = require('node:assert');
const c = require('../js/cifras.js');

test('César', () => {
  assert.strictEqual(c.cesar('CASA', 3), 'FDVD');
  assert.strictEqual(c.cesar(c.cesar('ZEBRA AZUL', 7), -7), 'ZEBRA AZUL');
});
test('Vigenère', () => {
  assert.strictEqual(c.vigenere('ATTACKATDAWN', 'LEMON'), 'LXFOPVEFRNHR');
  assert.strictEqual(c.vigenere('LXFOPVEFRNHR', 'LEMON', true), 'ATTACKATDAWN');
});
test('Trilhos', () => {
  assert.strictEqual(c.trilhosCifrar('WEAREDISCOVEREDFLEEATONCE', 3), 'WECRLTEERDSOEEFEAOCAIVDEN');
  for (let n = 2; n <= 5; n++)
    assert.strictEqual(c.trilhosDecifrar(c.trilhosCifrar('SERVIDOR DO HOSPITAL', n), n), 'SERVIDORDOHOSPITAL');
});
