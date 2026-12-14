/* Navegação, tela inicial e configurações. */
'use strict';
const VERSAO = 'v3.0';
const CORES = ['#1f4e79', '#0f766e', '#15803d', '#b45309', '#b91c1c', '#7c3aed', '#be185d', '#334155'];
let hashAnterior = location.hash, ignorarProximo = false;

// tela "mãe" de cada rota (botão ←)
function pai(id) {
  const p = id.split('/');
  if (p[0] === 'projeto' && p.length > 2) return 'projeto/' + p[1];
  if (p[0] === 'projeto') return 'projetos';
  if (p[0] === 'relatorio') return 'projeto/' + p[1];
  if (p[0] === 'consulta' && p.length > 1) return 'consulta';
  if (sessionStorage.getItem('deConsulta') === id) return 'consulta';   // calculadora aberta pelas Tabelas de consulta
  if (App.modulos.find(x => x.id === id)) return 'verificar';
  if ((App.modulosRM || []).find(x => x.id === id)) return 'gerais';
  if (['verificar', 'projetos', 'relatorios'].includes(id)) return 'icamento';
  return '';
}

function rota() {
  if (ignorarProximo) { ignorarProximo = false; return; }
  // saindo de uma etapa de projeto com alterações não salvas
  if (App.ctx && App.ctx.alterado && location.hash !== hashAnterior && !confirm('A etapa tem alterações não salvas. Sair mesmo assim?')) {
    ignorarProximo = true; location.hash = hashAnterior; return;
  }
  hashAnterior = location.hash;
  App.ctx = null;
  document.body.classList.remove('modo-relatorio');
  document.getElementById('tela').classList.remove('inicio');
  const p = location.hash.replace('#', '').split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } }), id = p.join('/');
  const tela = document.getElementById('tela');
  tela.innerHTML = ''; window.scrollTo(0, 0);
  const tit = document.getElementById('titulo'), volta = document.getElementById('btVoltar');
  volta.hidden = !id; volta.onclick = () => { location.hash = pai(id); };
  if (id === 'config') { tit.textContent = 'Configurações'; telaConfig(tela); return; }
  if (id === 'icamento') { tit.textContent = 'Instrumentos de carga'; telaIcamento(tela); return; }
  if (id === 'gerais') { tit.textContent = 'Cálculos gerais'; telaGerais(tela); return; }
  if (id === 'verificar') { tit.textContent = 'Verificação rápida'; telaVerificar(tela); return; }
  if (id === 'projetos') { tit.textContent = 'Projetos'; App.telaProjetos(tela); return; }
  if (id === 'relatorios') { tit.textContent = 'Relatórios'; App.telaRelatorios(tela); return; }
  if (id === 'guia') { tit.textContent = 'Guia técnico'; App.telaGuia(tela); return; }
  if (id === 'consulta') { tit.textContent = 'Tabelas de consulta'; App.telaConsultaLista(tela); return; }
  if (p[0] === 'consulta' && p[1] === 'pesos-de-materiais') { tit.textContent = 'Pesos de materiais'; App.telaPesosPlanilha(tela); return; }
  if (p[0] === 'consulta') { const [cid, qs] = p[1].split('?'); const q = new URLSearchParams(qs || '').get('q') || ''; const inf = App.consultaAbas.find(a => a[0] === cid); tit.textContent = inf ? inf[1] : 'Consulta'; App.telaConsulta(tela, cid, q); return; }
  if (p[0] === 'projeto' && p.length === 2) { tit.textContent = 'Projeto ' + p[1]; App.telaProjeto(tela, p[1]); return; }
  if (p[0] === 'projeto' && p[2] === 'novo') { tit.textContent = 'Nova etapa'; App.telaEtapa(tela, p[1], p[3], null); return; }
  if (p[0] === 'projeto' && p[2] === 'etapa') { tit.textContent = 'Etapa do projeto'; App.telaEtapa(tela, p[1], null, p[3]); return; }
  if (p[0] === 'relatorio') { tit.textContent = 'Relatório ' + p[1]; App.telaRelatorio(tela, p[1], p[2]); return; }
  const m = App.modulos.concat(App.modulosRM || []).find(x => x.id === id);
  if (m) { tit.textContent = m.titulo; m.abrir(tela); return; }
  tit.textContent = 'HL Engenharia - EngCalc';
  telaInicial(tela);
}
App.rota = rota;

function telaInicial(tela) {
  tela.classList.add('inicio');
  tela.appendChild(App.el('div', { class: 'inicio-fundo' }, App.fundoSVG()));
  const cab = App.el('div', { class: 'inicio-logo' }, App.logoSVG({ largura: 230, cor: 'var(--logo)', cor2: 'var(--logo2)' }) + '<p class="nome-app">EngCalc</p><p>Içamento de cargas e resistência dos materiais</p>');
  tela.appendChild(cab);
  listaOps(tela, [
    ['icamento', 'Instrumentos de carga', 'Içamento de cargas: verificação rápida, projetos e relatórios (memoriais).', '🏗️'],
    ['gerais', 'Cálculos gerais', 'Resistência dos materiais: tração e compressão, flexão, chapas, impacto, torção, contato e Kt.', '📐'],
    ['consulta', 'Tabelas de consulta', 'Roscas, parafusos, arruelas, torques, manilhas, cabos, tubos e mais — com busca.', '📋'],
    ['guia', 'Guia técnico', 'Normas utilizadas, fórmulas de cada cálculo, como usar e o que avaliar.', '📘'],
  ]);
}
function listaOps(tela, ops) {
  const g = App.el('div', { class: 'inicio-ops' });
  ops.forEach(([h, t, d, ic]) => g.appendChild(App.el('a', { class: 'op', href: '#' + h }, `<span class="op-ic">${ic}</span><span><b>${t}</b><small>${d}</small></span>`)));
  tela.appendChild(g);
}

// pasta "Instrumentos de carga" (içamento)
function telaIcamento(tela) {
  const nProj = Object.keys(App.proj.todos()).length;
  listaOps(tela, [
    ['verificar', 'Verificação rápida', 'Calcular e conferir sem vincular a projeto. Os últimos valores ficam salvos.', '⚡'],
    ['projetos', 'Projetos', 'Estudo de caso: abra pelo código do projeto, salve cada etapa de cálculo e gere o memorial.' + (nProj ? ` (${nProj} salvo${nProj > 1 ? 's' : ''})` : ''), '📁'],
    ['relatorios', 'Relatórios', 'Memoriais emitidos por revisão, impressão em PDF e backup dos projetos.', '📄'],
  ]);
}

// guia "Cálculos gerais" (Resistência dos Materiais – abas RM da planilha)
function telaGerais(tela) {
  tela.appendChild(App.el('p', { class: 'nota' }, 'Resistência dos Materiais – mesmas fórmulas das abas RM-01 a RM-06 da planilha. Critérios (g, ψ, FS, E, n) e materiais vêm das Configurações.'));
  const g = App.el('div', { class: 'grade' });
  (App.modulosRM || []).forEach(m => g.appendChild(App.el('a', { class: 'modulo', href: '#' + m.id }, `<b>${m.titulo}</b><small>${m.desc}</small>`)));
  tela.appendChild(g);
}

function telaVerificar(tela) {
  const g = App.el('div', { class: 'grade' });
  App.modulos.forEach(m => { const a = App.el('a', { class: 'modulo', href: '#' + m.id }, `<b>${m.titulo}</b><small>${m.desc}</small>`); a.onclick = () => sessionStorage.removeItem('deConsulta'); g.appendChild(a); });
  tela.appendChild(g);
  tela.appendChild(App.el('p', { class: 'nota' }, 'Para guardar o cálculo num projeto e gerar relatório, use Projetos na tela inicial.'));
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

  // relatórios
  const rp = App.el('section', { class: 'cartao' }, '<h2>Relatórios</h2>');
  const lr = App.el('div', { class: 'campo campo-txt' }, '<label>Responsável técnico (padrão dos projetos novos)</label>');
  const ir = App.el('input', { type: 'text' }); ir.value = c.responsavel || 'Eng. Henrique Lunelli';
  ir.onchange = () => { c.responsavel = ir.value; App.salvarCfg(); };
  lr.appendChild(ir); rp.appendChild(lr); tela.appendChild(rp);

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
  document.getElementById('btConfig').onclick = () => { location.hash = 'config'; };
  window.addEventListener('hashchange', rota);
  rota();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();
