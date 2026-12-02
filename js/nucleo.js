/* Núcleo: dados da planilha, configurações, formatação e montagem de formulários de cálculo. */
'use strict';
const App = {
  dados: null,
  modulos: [],
  cfgPadrao: { tema: 'auto', cor: '#1f4e79', fonte: 16, casas: 2, criterios: null },
  cfg: null,
};

// ---------- configurações (salvas no aparelho) ----------
App.carregarCfg = function () {
  let c = {};
  try { c = JSON.parse(localStorage.getItem('cfg') || '{}'); } catch (e) { c = {}; }
  App.cfg = Object.assign({}, App.cfgPadrao, c);
  if (!App.cfg.criterios) App.cfg.criterios = Object.assign({}, App.dados.criterios);
};
App.salvarCfg = function () { localStorage.setItem('cfg', JSON.stringify(App.cfg)); App.aplicarAparencia(); };
App.aplicarAparencia = function () {
  const r = document.documentElement;
  let tema = App.cfg.tema;
  if (tema === 'auto') tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  r.dataset.tema = tema;
  r.style.setProperty('--cor', App.cfg.cor);
  r.style.setProperty('--fonte', App.cfg.fonte + 'px');
  document.querySelector('meta[name=theme-color]').content = App.cfg.cor;
};
App.crit = function () { return App.cfg.criterios; };

// ---------- materiais (Calc Critérios: σadm = σy / FS, τadm = razão · σadm) ----------
App.material = function (nome) {
  const m = App.materiais().find(x => x.nome === nome) || App.materiais()[0];
  const c = App.crit();
  return { nome: m.nome, sy: m.escoamento, su: m.ruptura, sadm: m.escoamento / c.FS, tadm: m.escoamento / c.FS * c.razaoTau };
};
App.materiais = function () { return (App.cfg.materiais && App.cfg.materiais.length) ? App.cfg.materiais : App.dados.materiais; };

// ---------- formatação pt-BR ----------
App.fmt = function (v, casas) {
  if (v === '' || v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  if (!isFinite(v)) return '—';
  const n = casas === undefined ? App.cfg.casas : casas;
  return v.toLocaleString('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n });
};
App.pct = function (v) { return (v === '' || !isFinite(v)) ? '' : (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + ' %'; };
App.num = function (s) { if (typeof s === 'number') return s; const t = String(s).trim().replace(/\./g, '').replace(',', '.'); const v = parseFloat(t); return isNaN(v) ? 0 : v; };

// ---------- montagem de formulário ----------
// def: { id, titulo, figura, campos:[{id, rotulo, un, tipo:'num'|'lista', opcoes, padrao}], calcular(v) -> [{rotulo, valor, un, tipo:'res'|'base'|'util'|'verif', formula}] }
App.el = function (tag, attrs, html) { const e = document.createElement(tag); if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); if (html !== undefined) e.innerHTML = html; return e; };

App.montarBloco = function (cont, chave, def, valores, aoMudar) {
  const card = App.el('section', { class: 'cartao' });
  card.appendChild(App.el('h2', null, def.titulo));
  if (def.figura) card.appendChild(App.el('img', { class: 'figura', src: def.figura, alt: def.titulo, loading: 'lazy' }));
  const entradas = App.el('div');
  def.campos.forEach(f => {
    if (f.mostrar && !f.mostrar(valores)) return;
    const linha = App.el('div', { class: 'campo' });
    linha.appendChild(App.el('label', { for: chave + f.id }, f.rotulo));
    let inp;
    if (f.tipo === 'lista') {
      inp = App.el('select', { id: chave + f.id });
      (typeof f.opcoes === 'function' ? f.opcoes() : f.opcoes).forEach(o => { const op = App.el('option', { value: o }, o); if (o === valores[f.id]) op.selected = true; inp.appendChild(op); });
    } else {
      inp = App.el('input', { id: chave + f.id, inputmode: 'decimal' });
      inp.value = (valores[f.id] === '' || valores[f.id] === undefined) ? '' : String(valores[f.id]).replace('.', ',');
    }
    inp.addEventListener('change', () => { valores[f.id] = f.tipo === 'lista' ? inp.value : (inp.value.trim() === '' ? '' : App.num(inp.value)); aoMudar(); });
    linha.appendChild(inp);
    linha.appendChild(App.el('span', { class: 'un' }, f.un || ''));
    entradas.appendChild(linha);
  });
  card.appendChild(entradas);
  const saida = App.el('div');
  App.agruparUtil(def.calcular(valores)).forEach(r => {
    if (r.tipo === 'titulo') { saida.appendChild(App.el('h2', { style: 'margin-top:.8rem' }, r.rotulo)); return; }
    if (r.tipo === 'nota') { saida.appendChild(App.el('p', { class: 'nota' }, r.rotulo)); return; }
    if (r.tipo === 'html') { if (r.html) saida.appendChild(App.el('div', { class: 'desenho' }, r.html)); return; }
    const linha = App.el('div', { class: 'campo ' + (r.tipo === 'base' ? 'base' : 'res') + (r.obtido ? ' obtido' : '') });
    const lab = App.el('label', null, r.rotulo + (r.formula ? '<br><span class="formula">' + r.formula + '</span>' : ''));
    linha.appendChild(lab);
    let txt = r.tipo === 'util' ? App.pct(r.valor) : App.fmt(r.valor, r.casas);
    const v = App.el('span', { class: 'val' }, txt);
    if (r.tipo === 'verif') v.classList.add(/^(OK|APROVADO)$/.test(r.valor) ? 'ok' : (/^(NÃO PASSA|REPROVADO)$/.test(r.valor) || /INVÁLID/.test(r.valor) ? 'nok' : 'x'));
    if (r.tipo === 'util' && isFinite(r.valor) && r.valor !== '') v.classList.add(r.valor <= 1 ? 'ok' : 'nok');
    linha.appendChild(v);
    linha.appendChild(App.el('span', { class: 'un' }, r.un || ''));
    // coluna da utilização (obtido ÷ referência), na linha do valor obtido
    const p = App.el('span', { class: 'pct' }, r.pct !== undefined ? App.pct(r.pct) : '');
    if (r.pct !== undefined && r.pct !== '' && isFinite(r.pct)) p.classList.add(r.pct <= 1 ? 'ok' : 'nok');
    linha.appendChild(p);
    saida.appendChild(linha);
  });
  card.appendChild(saida);
  cont.appendChild(card);
};

// ---------- utilização na mesma linha do valor obtido ----------
// Cada linha 'util' (obtido ÷ referência) é juntada à linha do valor obtido (fica verde, com a % ao lado)
// e a referência (amarela) é posta acima do obtido. Opções na linha util:
//   de: 'rótulo do obtido' (quando a regra automática não acerta) · solta: true (mantém a linha separada)
//   semMover: true (não reposiciona a referência)
App.agruparUtil = function (linhas) {
  const L = linhas.slice(), num = x => typeof x === 'number' && isFinite(x);
  const ehValor = r => r && !['titulo', 'nota', 'html', 'verif', 'util', 'base'].includes(r.tipo);
  for (let i = 0; i < L.length; i++) {
    const u = L[i];
    if (!u || u.tipo !== 'util' || u.solta) continue;
    let ini = i; while (ini > 0 && L[ini - 1].tipo !== 'titulo') ini--;   // início da seção
    let base = -1; for (let k = i - 1; k >= ini; k--) if (L[k].tipo === 'base') { base = k; break; }
    let ob = -1;
    if (u.de) { for (let k = i - 1; k >= 0; k--) if (L[k].rotulo === u.de) { ob = k; break; } }
    else {
      // valor obtido = linha de valor mais próxima acima; se a unidade dela não for a da referência
      // e a seguinte for, fica com a seguinte (ex.: σ em kgf/mm² logo abaixo de σ em MPa)
      const unB = base >= 0 ? L[base].un : null, cand = [];
      for (let k = i - 1; k >= ini && cand.length < 2; k--) if (ehValor(L[k]) && L[k].pct === undefined && (num(L[k].valor) || typeof L[k].valor === 'string')) cand.push(k);
      if (cand.length) ob = (unB && L[cand[0]].un !== unB && cand[1] !== undefined && L[cand[1]].un === unB) ? cand[1] : cand[0];
    }
    if (ob < 0) continue;
    const o = L[ob] = Object.assign({}, L[ob], { pct: u.valor, obtido: true });
    if (u.formula) o.formula = (o.formula ? o.formula + ' · ' : '') + u.formula;
    L.splice(i, 1); i--;
    if (u.ref) {   // referência explícita logo acima do obtido
      const ant = L[ob - 1];
      if (!(ant && ant.tipo === 'base' && ant.valor === u.ref.valor)) { L.splice(ob, 0, Object.assign({ tipo: 'base' }, u.ref)); i++; }
    } else if (base > ob && !u.semMover) { const [b] = L.splice(base, 1); L.splice(ob, 0, b); }
  }
  return L;
};

// ---------- validação contra a planilha (ferramentas/referencia_*.json gerado por cenarios.ps1) ----------
// calcular(ent) devolve { 'C14': valor, ... } com o endereço da célula da planilha como chave.
App.N = x => (x === '' || x === undefined || x === null || typeof x !== 'number') ? (typeof x === 'string' && x.trim() !== '' && !isNaN(+x) ? +x : 0) : x;
// verificação a ≤ b; com dado inválido (divisão por zero etc.) devolve ERRO, como o Excel
App.ok = (a, b) => (typeof a !== 'number' || typeof b !== 'number' || !isFinite(a) || !isFinite(b)) ? 'ERRO' : (a <= b ? 'OK' : 'NÃO PASSA');
App.validar = async function (calcular, url, ignorar) {
  const ref = await (await fetch(url, { cache: 'no-store' })).json();
  const rel = []; let n = 0; const acum = {};   // na planilha, o que um cenário não muda fica do anterior
  (Array.isArray(ref) ? ref : [ref]).forEach((c, i) => {
    Object.assign(acum, c.ent);
    const r = calcular(Object.assign({}, acum));
    Object.keys(r).forEach(k => {
      if (!(k in c.v) || (ignorar && ignorar.includes(k))) return;
      let a = r[k]; const x = c.v[k]; n++;
      if (typeof a === 'number' && !isFinite(a)) a = 'ERRO';
      const ok = typeof x === 'number' ? (typeof a === 'number' && Math.abs(a - x) <= 1e-9 * Math.max(1, Math.abs(x))) : String(a ?? '') === String(x ?? '');
      if (!ok) rel.push(`cen ${i + 1} ${k}: app=${a} planilha=${x}`);
    });
  });
  return `${n} comparações, ${rel.length} divergências` + (rel.length ? '\n' + rel.slice(0, 60).join('\n') : '');
};

// valores salvos por tela. Verificação rápida: ficam no aparelho (último uso).
// Dentro de um projeto (App.ctx): vêm da etapa do projeto e voltam para ela.
App.ctx = null;   // { entradas: {}, abas: {} } quando a tela é aberta por um projeto
App.estado = function (chave, padrao) {
  if (App.ctx) return Object.assign({}, padrao, App.ctx.entradas || {});
  let s = null; try { s = JSON.parse(localStorage.getItem('v:' + chave)); } catch (e) { }
  return Object.assign({}, padrao, s || {});
};
App.guardar = function (chave, v) {
  if (App.ctx) { App.ctx.entradas = Object.assign({}, v); App.ctx.alterado = true; if (App.ctx.aoMudar) App.ctx.aoMudar(); return; }
  localStorage.setItem('v:' + chave, JSON.stringify(v));
};
App.aba = function (chave, padrao) {
  if (App.ctx) return (App.ctx.abas && App.ctx.abas[chave]) || padrao;
  return localStorage.getItem(chave) || padrao;
};
App.setAba = function (chave, valor) {
  if (App.ctx) { App.ctx.abas = App.ctx.abas || {}; App.ctx.abas[chave] = valor; return; }
  localStorage.setItem(chave, valor);
};
