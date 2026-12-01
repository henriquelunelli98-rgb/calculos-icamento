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
  def.calcular(valores).forEach(r => {
    if (r.tipo === 'titulo') { saida.appendChild(App.el('h2', { style: 'margin-top:.8rem' }, r.rotulo)); return; }
    if (r.tipo === 'nota') { saida.appendChild(App.el('p', { class: 'nota' }, r.rotulo)); return; }
    const linha = App.el('div', { class: 'campo ' + (r.tipo === 'base' ? 'base' : 'res') });
    const lab = App.el('label', null, r.rotulo + (r.formula ? '<br><span class="formula">' + r.formula + '</span>' : ''));
    linha.appendChild(lab);
    let txt = r.tipo === 'util' ? App.pct(r.valor) : App.fmt(r.valor, r.casas);
    const v = App.el('span', { class: 'val' }, txt);
    if (r.tipo === 'verif') v.classList.add(/^(OK|APROVADO)$/.test(r.valor) ? 'ok' : (/^(NÃO PASSA|REPROVADO)$/.test(r.valor) || /INVÁLID/.test(r.valor) ? 'nok' : 'x'));
    if (r.tipo === 'util' && isFinite(r.valor) && r.valor !== '') v.classList.add(r.valor <= 1 ? 'ok' : 'nok');
    linha.appendChild(v);
    linha.appendChild(App.el('span', { class: 'un' }, r.un || ''));
    saida.appendChild(linha);
  });
  card.appendChild(saida);
  cont.appendChild(card);
};

// valores salvos por tela (os últimos dados digitados ficam no aparelho)
App.estado = function (chave, padrao) {
  let s = null; try { s = JSON.parse(localStorage.getItem('v:' + chave)); } catch (e) { }
  return Object.assign({}, padrao, s || {});
};
App.guardar = function (chave, v) { localStorage.setItem('v:' + chave, JSON.stringify(v)); };
