// Funções puras das cifras. Entrada: texto sem acentos (A-Z e espaços).
const A = 65;
const limpar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, '');
const girar = (letra, n) => String.fromCharCode(((letra.charCodeAt(0) - A + n + 26) % 26) + A);

function cesar(texto, chave) {
  return limpar(texto).replace(/[A-Z]/g, (l) => girar(l, chave % 26));
}

// Para decifrar, passe decifrar = true. Espaços não consomem letra da chave.
function vigenere(texto, chave, decifrar = false) {
  const k = limpar(chave).replace(/ /g, '');
  const t = limpar(texto);
  if (!k) return t;
  let i = 0;
  return t.replace(/[A-Z]/g, (l) => {
    const n = k.charCodeAt(i++ % k.length) - A;
    return girar(l, decifrar ? -n : n);
  });
}

// Linha (trilho) de cada posição no zigue-zague.
function padraoTrilhos(tamanho, trilhos) {
  const ciclo = 2 * (trilhos - 1);
  return Array.from({ length: tamanho }, (_, i) => Math.min(i % ciclo, ciclo - (i % ciclo)));
}

// Posições do texto claro na ordem em que são lidas (trilho a trilho).
function ordemTrilhos(tamanho, trilhos) {
  const p = padraoTrilhos(tamanho, trilhos);
  return p.map((_, i) => i).sort((a, b) => p[a] - p[b] || a - b);
}

// Na transposição os espaços são removidos.
function trilhosCifrar(texto, trilhos) {
  const t = limpar(texto).replace(/ /g, '');
  return ordemTrilhos(t.length, trilhos).map((i) => t[i]).join('');
}

function trilhosDecifrar(cifrado, trilhos) {
  const c = limpar(cifrado).replace(/ /g, '');
  const saida = [];
  ordemTrilhos(c.length, trilhos).forEach((pos, i) => { saida[pos] = c[i]; });
  return saida.join('');
}

// Atalho usado pelo jogo: tipo = 'cesar' | 'trilhos' | 'vigenere'.
function cifrarPor(tipo, texto, chave, decifrar = false) {
  if (tipo === 'cesar') return cesar(texto, decifrar ? -chave : chave);
  if (tipo === 'trilhos') return decifrar ? trilhosDecifrar(texto, chave) : trilhosCifrar(texto, chave);
  return vigenere(texto, chave, decifrar);
}

if (typeof module !== 'undefined') module.exports = { limpar, cesar, vigenere, trilhosCifrar, trilhosDecifrar, padraoTrilhos, cifrarPor };
