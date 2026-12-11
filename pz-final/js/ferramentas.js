// Ferramentas dos terminais. Cada uma desenha dentro de `el`, lê e grava o estado em `est`.
// ctx = { modo: 'porta' | 'drone' | 'final', cifrada, comando, analise }
const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const semEspaco = (t) => limpar(t).replace(/ /g, '');

function montarFerramenta(el, est, ctx) {
  if (ctx.tipo === 'cesar') return ferramentaCesar(el, est, ctx);
  if (ctx.tipo === 'trilhos') return ferramentaTrilhos(el, est, ctx);
  if (ctx.tipo === 'vigenere') return ferramentaVigenere(el, est, ctx);
  return ferramentaFinal(el, est, ctx);
}

// Alinha a chave com o texto: espaços não consomem letra da chave.
function alinharChave(texto, k) {
  let j = 0;
  return [...texto].map((ch) => (ch === ' ' ? ' ' : k ? k[j++ % k.length] : '·')).join('');
}

function ferramentaCesar(el, est, ctx) {
  el.innerHTML = `<svg viewBox="-110 -110 220 220" width="230" height="230" role="img" aria-label="Disco de César"></svg>
    <p><button type="button" data-d="-1" aria-label="Girar para trás">⟲</button> chave <b class="v-chave"></b> <button type="button" data-d="1" aria-label="Girar para frente">⟳</button></p>
    <p class="mono previa"></p>`;
  const anel = (r, desloc, cor) => [...ALFA].map((_, i) => {
    const a = (i / 26) * 2 * Math.PI - Math.PI / 2;
    const letra = ALFA[(i + desloc) % 26];
    return `<text x="${Math.cos(a) * r}" y="${Math.sin(a) * r + 4}" text-anchor="middle" font-size="11" fill="${cor}">${letra}</text>`;
  }).join('');
  const desenhar = () => {
    el.querySelector('svg').innerHTML = '<circle r="108" fill="#1d2c39"/><circle r="82" fill="#0d141b"/>' + anel(95, 0, '#e4eef4') + anel(69, est.chave, '#5ee08a')
      + '<text y="-6" text-anchor="middle" font-size="10" fill="#e4eef4">fora: claro</text><text y="10" text-anchor="middle" font-size="10" fill="#5ee08a">dentro: cifrado</text>';
    el.querySelector('.v-chave').textContent = est.chave;
    el.querySelector('.previa').textContent = ctx.modo === 'porta' ? cesar(ctx.cifrada, -est.chave) : '';
  };
  el.querySelectorAll('button').forEach((b) => { b.onclick = () => { est.chave = (est.chave + Number(b.dataset.d) + 26) % 26; desenhar(); }; });
  desenhar();
}

function ferramentaTrilhos(el, est, ctx) {
  const analise = ctx.analise && ctx.modo === 'porta';
  el.innerHTML = `<svg class="trilhos" role="img" aria-label="Trilhos em zigue-zague"></svg>
    <p><button type="button" data-d="-1" aria-label="Menos trilhos">−</button> trilhos <b class="v-n"></b> <button type="button" data-d="1" aria-label="Mais trilhos">+</button></p>
    <p class="mono previa"></p>
    ${ctx.modo === 'drone' ? '<p class="nota">Leia as linhas de cima para baixo, da esquerda para a direita.</p>' : ''}
    ${analise ? '<div class="analise"></div>' : ''}`;
  if (analise) {
    const cont = {};
    for (const l of semEspaco(ctx.cifrada)) cont[l] = (cont[l] || 0) + 1;
    const top = Object.entries(cont).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
    el.querySelector('.analise').innerHTML = '<b>Analisador de frequência</b> (no português, as mais comuns são A, E e O)<br>'
      + top.map(([l, n]) => `${l} ${'█'.repeat(n)} ${n}`).join(' · ')
      + '<br><span class="nota">Se as mais comuns forem A, E e O, as letras não foram trocadas, só mudaram de lugar.</span>';
  }
  const desenhar = () => {
    const n = est.trilhos;
    const texto = ctx.modo === 'porta' ? trilhosDecifrar(ctx.cifrada, n) : semEspaco(ctx.comando);
    const p = padraoTrilhos(texto.length, n), w = 22, h = 28, W = texto.length * w + 34, H = n * h + 8;
    const svg = el.querySelector('svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const largura = Math.min(W * 1.4, 560);
    svg.setAttribute('width', largura); svg.setAttribute('height', (largura * H) / W);
    const px = (i) => 26 + i * w, py = (r) => 4 + r * h + 14;
    let s = '';
    for (let r = 0; r < n; r++) s += `<line x1="18" x2="${W - 4}" y1="${py(r)}" y2="${py(r)}" stroke="#2c4256"/><text x="6" y="${py(r) + 4}" font-size="10" fill="#8fa6b6">${r + 1}</text>`;
    s += `<polyline fill="none" stroke="#5ee08a55" stroke-width="2" points="${texto.length ? [...texto].map((_, i) => `${px(i)},${py(p[i])}`).join(' ') : ''}"/>`;
    s += [...texto].map((l, i) => `<circle cx="${px(i)}" cy="${py(p[i])}" r="10" fill="#0d141b" stroke="#5ee08a"/><text x="${px(i)}" y="${py(p[i]) + 4}" text-anchor="middle" font-size="12" fill="#e4eef4">${l}</text>`).join('');
    svg.innerHTML = s;
    el.querySelector('.v-n').textContent = n;
    el.querySelector('.previa').textContent = ctx.modo === 'porta' ? texto : '';
  };
  el.querySelectorAll('button').forEach((b) => { b.onclick = () => { est.trilhos = Math.max(2, Math.min(5, est.trilhos + Number(b.dataset.d))); desenhar(); }; });
  desenhar();
}

function ferramentaVigenere(el, est, ctx) {
  const porta = ctx.modo === 'porta';
  const letras = porta ? semEspaco(ctx.cifrada) : semEspaco(ctx.comando);
  est.passo = -1; est.linha = null; est.coluna = null;
  el.innerHTML = `<p>Chave: <input class="chaveV" maxlength="12" autocomplete="off" aria-label="Chave" value="${est.chaveV}"></p>
    <div class="pares mono"></div><p class="mono previa"></p>
    <p class="passos">Passo a passo: <button type="button" data-p="-1" aria-label="Letra anterior">◀</button>
      letra <b class="v-passo"></b> <button type="button" data-p="1" aria-label="Próxima letra">▶</button></p>
    <div class="explica"></div>
    <div class="grade-caixa"></div><p class="nota info-grade"></p>`;
  const texto = porta ? limpar(ctx.cifrada) : semEspaco(ctx.comando);
  const rotulo = porta ? 'cifrado' : 'texto  ';
  const caixa = el.querySelector('.grade-caixa');
  const grade = () => {
    const L = est.linha, C = est.coluna;
    let h = '<table class="grade"><tr><th></th>' + [...ALFA].map((l) => `<th data-c="${l}" class="${l === C ? 'sel' : ''}">${l}</th>`).join('') + '</tr>';
    for (let r = 0; r < 26; r++) {
      h += `<tr><th data-l="${ALFA[r]}" class="${ALFA[r] === L ? 'sel' : ''}">${ALFA[r]}</th>` + [...ALFA].map((col, ci) => {
        const cls = (ALFA[r] === L && col === C) ? 'cruz' : (ALFA[r] === L || col === C) ? 'sel' : '';
        return `<td data-l="${ALFA[r]}" data-c="${col}" class="${cls}">${ALFA[(r + ci) % 26]}</td>`;
      }).join('') + '</tr>';
    }
    caixa.innerHTML = h + '</table>';
    el.querySelector('.info-grade').textContent = L && C
      ? `linha ${L} + coluna ${C} → ${ALFA[(ALFA.indexOf(L) + ALFA.indexOf(C)) % 26]}`
      : 'Dá para clicar na grade: linha = letra da chave, coluna = letra do texto, cruzamento = letra cifrada.';
  };
  const explicar = () => {
    const k = semEspaco(est.chaveV), box = el.querySelector('.explica');
    el.querySelector('.v-passo').textContent = `${Math.max(est.passo + 1, 0)}/${letras.length}`;
    if (est.passo < 0) { box.textContent = 'Clique em ▶ para ver, letra por letra, como a grade funciona.'; return grade(); }
    if (!k) { box.textContent = 'Digite a chave primeiro.'; return grade(); }
    const i = est.passo, K = k[i % k.length], ki = ALFA.indexOf(K), X = letras[i], xi = ALFA.indexOf(X);
    if (porta) {
      const pi = (xi - ki + 26) % 26;
      est.linha = K; est.coluna = ALFA[pi];
      box.innerHTML = `Letra ${i + 1}: a chave é <b>${K}</b>. Na linha ${K}, ache <b>${X}</b>. No topo dessa coluna está <b>${ALFA[pi]}</b>.<br>`
        + `<span class="nota">${X}=${xi} e ${K}=${ki}: ${xi} − ${ki} = ${xi - ki}${xi - ki < 0 ? ` (volta ao fim do alfabeto: ${pi})` : ''} → ${ALFA[pi]}</span>`;
    } else {
      const ci = (xi + ki) % 26;
      est.linha = K; est.coluna = X;
      box.innerHTML = `Letra ${i + 1}: texto <b>${X}</b>, chave <b>${K}</b>. Linha ${K} + coluna ${X} cruzam em <b>${ALFA[ci]}</b>.<br>`
        + `<span class="nota">${X}=${xi} e ${K}=${ki}: ${xi} + ${ki} = ${xi + ki}${xi + ki >= 26 ? ` (volta ao início do alfabeto: ${ci})` : ''} → ${ALFA[ci]}</span>`;
    }
    grade();
  };
  const atualizar = () => {
    const k = semEspaco(est.chaveV);
    el.querySelector('.pares').textContent = `${rotulo}: ${texto}\nchave  : ${alinharChave(texto, k)}`;
    el.querySelector('.previa').textContent = porta && k ? vigenere(ctx.cifrada, k, true) : '';
    explicar();
  };
  caixa.onclick = (e) => {
    const t = e.target.closest('[data-l],[data-c]');
    if (!t) return;
    if (t.dataset.l) est.linha = t.dataset.l;
    if (t.dataset.c) est.coluna = t.dataset.c;
    est.passo = -1; grade();
  };
  el.querySelectorAll('[data-p]').forEach((b) => {
    b.onclick = () => { est.passo = Math.max(0, Math.min(letras.length - 1, est.passo + Number(b.dataset.p))); explicar(); };
  });
  el.querySelector('.chaveV').oninput = (e) => { est.chaveV = e.target.value; atualizar(); };
  atualizar();
}

function ferramentaFinal(el, est, ctx) {
  el.innerHTML = `<p class="fluxo"><span class="caixa">Texto original</span> ➜ <span class="caixa">1º Vigenère</span> ➜ <span class="caixa">2º Trilhos</span> ➜ <span class="caixa">Mensagem enviada</span></p>
    <p class="nota">Suas anotações: <b>${(ctx.chaves || []).join(' · ') || 'nenhuma'}</b></p>
    <p>Desfazer primeiro: <button type="button" data-o="trilhos">Trilhos</button> <button type="button" data-o="vigenere">Vigenère</button></p>
    <p>Trilhos: <button type="button" data-d="-1" aria-label="Menos trilhos">−</button> <b class="v-n"></b> <button type="button" data-d="1" aria-label="Mais trilhos">+</button>
    &nbsp; Chave: <input class="chaveV" maxlength="12" autocomplete="off" aria-label="Chave" value="${est.chaveV}"></p>
    <p class="nota l1"></p><p class="mono p1"></p><p class="nota l2"></p><p class="mono p2"></p><p class="nota erro-ordem"></p>`;
  const nome = (o) => (o === 'trilhos' ? 'desfazendo os trilhos' : 'desfazendo o Vigenère');
  const desenhar = () => {
    const k = semEspaco(est.chaveV), n = est.trilhos;
    const desT = (t) => trilhosDecifrar(t, n), desV = (t) => (k ? vigenere(t, k, true) : t);
    const [f1, f2] = est.ordem === 'trilhos' ? [desT, desV] : [desV, desT];
    const a = f1(ctx.cifrada);
    el.querySelector('.p1').textContent = a; el.querySelector('.p2').textContent = f2(a);
    el.querySelector('.l1').textContent = `Passo 1: ${nome(est.ordem)}`;
    el.querySelector('.l2').textContent = `Passo 2: ${nome(est.ordem === 'trilhos' ? 'vigenere' : 'trilhos')}`;
    el.querySelector('.erro-ordem').textContent = est.ordem === 'vigenere'
      ? 'Texto sem sentido? Eles aplicaram os trilhos por último, então os trilhos têm de ser desfeitos primeiro.' : '';
    el.querySelector('.v-n').textContent = n;
    el.querySelectorAll('[data-o]').forEach((b) => b.classList.toggle('ativo', b.dataset.o === est.ordem));
  };
  el.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => { est.ordem = b.dataset.o; desenhar(); }; });
  el.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { est.trilhos = Math.max(2, Math.min(5, est.trilhos + Number(b.dataset.d))); desenhar(); }; });
  el.querySelector('.chaveV').oninput = (e) => { est.chaveV = e.target.value; desenhar(); };
  desenhar();
}
