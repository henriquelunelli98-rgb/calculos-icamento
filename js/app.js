/* Navegação, tela inicial e configurações. */
'use strict';
const VERSAO = 'v0.1';
const PROXIMOS = [
  ['MF - Pré-dimensionamento', 'MF dos 6 casos, Wx/Ix necessários, perfil sugerido'],
  ['Travessão', 'Flexão, flecha e olhais'],
  ['Cisalhamento do pino', 'Pino, olhal BTH-1, parafusos 8.8/10.9/12.9'],
  ['Gancho', 'Winkler-Bach, gancho C/Z, chapa'],
  ['Forças', 'Eslingas, alavancas, decomposição'],
  ['Flambagem', 'Euler, BTH-1, NBR 8800, EN 1993'],
  ['Torque', 'Torque e torção de eixo'],
  ['Travessão X passante', ''], ['Travessão retangular', ''], ['Tenaz', 'Força de aperto N'],
];
const CORES = ['#1f4e79', '#0f766e', '#15803d', '#b45309', '#b91c1c', '#7c3aed', '#be185d', '#334155'];

function rota() {
  const tela = document.getElementById('tela'), id = location.hash.replace('#', '');
  tela.innerHTML = ''; window.scrollTo(0, 0);
  const tit = document.getElementById('titulo'), volta = document.getElementById('btVoltar');
  volta.hidden = !id;
  if (id === 'config') { tit.textContent = 'Configurações'; telaConfig(tela); return; }
  const m = App.modulos.find(x => x.id === id);
  if (m) { tit.textContent = m.titulo; m.abrir(tela); return; }
  tit.textContent = 'Cálculos de Içamento';
  const g = App.el('div', { class: 'grade' });
  App.modulos.forEach(m => { const a = App.el('a', { class: 'modulo', href: '#' + m.id }, `<b>${m.titulo}</b><small>${m.desc}</small>`); g.appendChild(a); });
  PROXIMOS.forEach(([t, d]) => g.appendChild(App.el('div', { class: 'modulo breve' }, `<b>${t}</b><small>${d || ''} · em breve</small>`)));
  tela.appendChild(g);
}

function telaConfig(tela) {
  const c = App.cfg;
  // aparência
  const ap = App.el('section', { class: 'cartao' }, '<h2>Aparência</h2>');
  const linhaTema = App.el('div', { class: 'campo' }, '<label>Tema</label>');
  const selTema = App.el('select');
  [['auto', 'Automático (do celular)'], ['claro', 'Claro'], ['escuro', 'Escuro']].forEach(([v, t]) => { const o = App.el('option', { value: v }, t); if (c.tema === v) o.selected = true; selTema.appendChild(o); });
  selTema.onchange = () => { c.tema = selTema.value; App.salvarCfg(); };
  linhaTema.appendChild(selTema); linhaTema.appendChild(App.el('span')); ap.appendChild(linhaTema);
  ap.appendChild(App.el('p', { class: 'nota' }, 'Cor principal'));
  const cores = App.el('div', { class: 'cores' });
  CORES.forEach(k => { const b = App.el('button', { style: 'background:' + k, 'aria-label': k }); if (k === c.cor) b.classList.add('ativa'); b.onclick = () => { c.cor = k; App.salvarCfg(); rota(); }; cores.appendChild(b); });
  const livre = App.el('input', { type: 'color', value: c.cor, style: 'width:2.4rem;height:2.4rem;border:0;background:none' });
  livre.oninput = () => { c.cor = livre.value; App.salvarCfg(); };
  cores.appendChild(livre); ap.appendChild(cores);
  const linhaFonte = App.el('div', { class: 'campo', style: 'margin-top:.6rem' }, '<label>Tamanho do texto</label>');
  const fonte = App.el('input', { type: 'range', min: 13, max: 20, value: c.fonte });
  fonte.oninput = () => { c.fonte = +fonte.value; App.salvarCfg(); };
  linhaFonte.appendChild(fonte); linhaFonte.appendChild(App.el('span')); ap.appendChild(linhaFonte);
  const linhaCasas = App.el('div', { class: 'campo' }, '<label>Casas decimais</label>');
  const casas = App.el('select');
  [0, 1, 2, 3, 4].forEach(n => { const o = App.el('option', { value: n }, n); if (c.casas === n) o.selected = true; casas.appendChild(o); });
  casas.onchange = () => { c.casas = +casas.value; App.salvarCfg(); };
  linhaCasas.appendChild(casas); linhaCasas.appendChild(App.el('span')); ap.appendChild(linhaCasas);
  tela.appendChild(ap);

  // critérios
  const cr = App.el('section', { class: 'cartao' }, '<h2>Critérios de cálculo (Calc Critérios)</h2>');
  const itens = [['g', 'Aceleração da gravidade g', 'm/s²'], ['psi', 'Fator dinâmico ψ (fator cagaço)', '–'], ['FS', 'Fator de segurança FS (σadm = σy/FS)', '–'], ['razaoTau', 'Razão τadm / σadm', '–'], ['E', 'Módulo de elasticidade E', 'MPa'], ['nFlecha', 'Limite de flecha L / n, n =', '–']];
  itens.forEach(([k, t, u]) => {
    const l = App.el('div', { class: 'campo' }, `<label>${t}</label>`);
    const i = App.el('input', { inputmode: 'decimal' }); i.value = String(c.criterios[k]).replace('.', ',');
    i.onchange = () => { c.criterios[k] = App.num(i.value); App.salvarCfg(); };
    l.appendChild(i); l.appendChild(App.el('span', { class: 'un' }, u)); cr.appendChild(l);
  });
  const rest = App.el('button', { class: 'botao sec', style: 'margin-top:.6rem' }, 'Restaurar valores da planilha');
  rest.onclick = () => { c.criterios = Object.assign({}, App.dados.criterios); App.salvarCfg(); rota(); };
  cr.appendChild(rest);
  tela.appendChild(cr);

  // materiais
  const mt = App.el('section', { class: 'cartao' }, '<h2>Materiais</h2>');
  let h = '<div class="rolagem"><table class="tabela"><thead><tr><th>Material</th><th>σr</th><th>σy</th><th>σadm</th><th>τadm</th></tr></thead><tbody>';
  App.materiais().forEach(m => { const x = App.material(m.nome); h += `<tr><td>${m.nome}</td><td>${App.fmt(m.ruptura, 0)}</td><td>${App.fmt(m.escoamento, 0)}</td><td><b>${App.fmt(x.sadm, 1)}</b></td><td><b>${App.fmt(x.tadm, 1)}</b></td></tr>`; });
  mt.appendChild(App.el('div', null, h + '</tbody></table></div><p class="nota">MPa. σadm = σy / FS; τadm = razão · σadm.</p>'));
  tela.appendChild(mt);

  const sobre = App.el('section', { class: 'cartao' }, `<h2>Sobre</h2><p class="nota">Versão ${VERSAO} · dados extraídos da planilha em ${App.dados.extraido}. Funciona sem internet depois de aberto uma vez. As configurações e os últimos valores digitados ficam salvos só neste aparelho.</p>`);
  const limpar = App.el('button', { class: 'botao sec' }, 'Apagar valores digitados');
  limpar.onclick = () => { if (confirm('Apagar todos os valores digitados nas telas?')) { Object.keys(localStorage).filter(k => k.startsWith('v:')).forEach(k => localStorage.removeItem(k)); } };
  sobre.appendChild(limpar);
  tela.appendChild(sobre);
}

(async function iniciar() {
  document.getElementById('versao').textContent = VERSAO;
  App.dados = await (await fetch('dados/dados.json')).json();
  App.carregarCfg(); App.aplicarAparencia();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', App.aplicarAparencia);
  document.getElementById('btVoltar').onclick = () => { location.hash = ''; };
  document.getElementById('btConfig').onclick = () => { location.hash = 'config'; };
  window.addEventListener('hashchange', rota);
  rota();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();
