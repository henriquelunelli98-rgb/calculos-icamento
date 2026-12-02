/* Projetos (estudo de caso), etapas salvas e relatórios (memorial de cálculo).
   Tudo fica salvo no aparelho (localStorage). Backup / troca entre aparelhos: exportar e importar arquivo .json. */
'use strict';
(function () {
  const CHAVE = 'projetos';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const agora = () => new Date().toISOString();
  const dataBR = iso => { if (!iso) return ''; const d = new Date(iso); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const copia = o => JSON.parse(JSON.stringify(o));
  // telas cujas sub-abas formam um único cálculo: o relatório leva todas
  const CAPTURA_TODAS = ['travessao-x', 'travessao-ret'];

  const P = {
    todos() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } },
    gravar(t) { localStorage.setItem(CHAVE, JSON.stringify(t)); },
    get(cod) { return P.todos()[cod]; },
    put(p) { const t = P.todos(); p.alterado = agora(); t[p.cod] = p; P.gravar(t); },
    del(cod) { const t = P.todos(); delete t[cod]; P.gravar(t); },
  };
  App.proj = P;
  App.esc = esc;

  // ---------- captura do que está na tela (entradas, resultados, desenhos) ----------
  function capturarCartoes(raiz, grupo) {
    const cards = [];
    raiz.querySelectorAll('section.cartao').forEach(sec => {
      const c = { grupo: grupo || '', titulo: '', figura: '', entradas: [], linhas: [] };
      const img = sec.querySelector('img.figura'); if (img) c.figura = img.getAttribute('src');
      sec.querySelectorAll('h2, .campo, p.nota, .desenho').forEach(el => {
        if (el.tagName === 'H2') { if (!c.titulo) c.titulo = el.textContent.trim(); else c.linhas.push({ sub: el.textContent.trim() }); return; }
        if (el.classList.contains('nota')) { c.linhas.push({ nota: el.textContent.trim() }); return; }
        if (el.classList.contains('desenho')) { c.linhas.push({ html: el.innerHTML }); return; }
        const lab = el.querySelector('label'), inp = el.querySelector('input, select'), un = el.querySelector('.un');
        if (inp) { if (inp.type === 'search' || inp.classList.contains('busca')) return; c.entradas.push([lab ? lab.textContent.trim() : '', inp.value, un ? un.textContent.trim() : '']); return; }
        const f = lab && lab.querySelector('.formula');
        const rot = lab ? [...lab.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim() : '';
        const val = el.querySelector('.val');
        const pc = el.querySelector('.pct');
        c.linhas.push({ rot, formula: f ? f.textContent.trim() : '', val: val ? val.textContent.trim() : '', un: un ? un.textContent.trim() : '',
          pct: pc ? pc.textContent.trim() : '', pctCls: pc && pc.classList.contains('nok') ? 'nok' : (pc && pc.classList.contains('ok') ? 'ok' : ''), obt: el.classList.contains('obtido'),
          cls: el.classList.contains('base') ? 'base' : (val && val.classList.contains('ok') ? 'ok' : (val && val.classList.contains('nok') ? 'nok' : '')) });
      });
      if (c.titulo || c.entradas.length || c.linhas.length) cards.push(c);
    });
    return cards;
  }
  App.capturar = function (tela, modId) {
    const abas = tela.querySelector('.abas');
    if (!abas || !CAPTURA_TODAS.includes(modId)) {
      const ativa = abas && abas.querySelector('button.ativa');
      return capturarCartoes(tela, ativa && modId !== 'secoes' ? ativa.textContent.trim() : '');
    }
    const btns = () => [...tela.querySelectorAll('.abas button')];
    const original = btns().findIndex(b => b.classList.contains('ativa'));
    const y = window.scrollY, todos = [];
    btns().forEach((b, i) => { const bt = btns()[i]; const nome = bt.textContent.trim(); bt.click(); capturarCartoes(tela, nome).forEach(c => todos.push(c)); });
    if (original >= 0) btns()[original].click();
    window.scrollTo(0, y);
    return todos;
  };
  function avaliar(cards) {
    let nok = false, rev = false, ok = false, umax = null;
    cards.forEach(c => c.linhas.forEach(l => {
      if (!l.val) return;
      if (l.cls === 'nok' || l.pctCls === 'nok') nok = true;
      if (l.pct) { const m2 = /^(-?[\d.]+(?:,\d+)?) %$/.exec(l.pct); if (m2) { const u2 = parseFloat(m2[1].replace(/\./g, '').replace(',', '.')); if (isFinite(u2) && (umax === null || u2 > umax)) umax = u2; } }
      if (l.cls === 'ok') ok = true;
      if (/^(ERRO|REVISAR DADOS|VERIFICAR|Informe|Confira|Selecione|Preencha)/.test(l.val)) rev = true;
      const m = /^(-?[\d.]+(?:,\d+)?) %$/.exec(l.val); if (m) { const u = parseFloat(m[1].replace(/\./g, '').replace(',', '.')); if (isFinite(u) && (umax === null || u > umax)) umax = u; }
    }));
    return { status: nok ? 'REPROVADO' : (rev ? 'REVISAR' : (ok ? 'APROVADO' : '—')), utilMax: umax };
  }
  const selo = s => `<span class="selo ${s === 'APROVADO' ? 'ok' : (s === 'REPROVADO' ? 'nok' : 'x')}">${esc(s)}</span>`;
  const nomeMod = id => (App.modulos.find(m => m.id === id) || { titulo: id }).titulo;

  // ---------- telas ----------
  App.telaProjetos = function (tela) {
    const lista = Object.values(P.todos()).sort((a, b) => (b.alterado || '').localeCompare(a.alterado || ''));
    const novo = App.el('section', { class: 'cartao' }, '<h2>Novo projeto</h2>');
    const f = [['cod', 'Código do projeto *'], ['nome', 'Nome / descrição do dispositivo'], ['cliente', 'Cliente'], ['resp', 'Responsável técnico']];
    const inps = {};
    f.forEach(([k, t]) => { const l = App.el('div', { class: 'campo campo-txt' }, `<label>${t}</label>`); const i = App.el('input', { type: 'text' }); if (k === 'resp') i.value = App.cfg.responsavel || 'Eng. Henrique Lunelli'; inps[k] = i; l.appendChild(i); novo.appendChild(l); });
    const bt = App.el('button', { class: 'botao', style: 'margin-top:.6rem' }, 'Criar projeto');
    bt.onclick = () => {
      const cod = inps.cod.value.trim().replace(/[\/#?]/g, '-');
      if (!cod) { alert('Digite o código do projeto.'); return; }
      if (P.get(cod)) { if (confirm('Já existe o projeto ' + cod + '. Abrir?')) location.hash = 'projeto/' + encodeURIComponent(cod); return; }
      P.put({ cod, nome: inps.nome.value.trim(), cliente: inps.cliente.value.trim(), resp: inps.resp.value.trim(), desc: '', criado: agora(), itens: [], revisoes: [] });
      location.hash = 'projeto/' + encodeURIComponent(cod);
    };
    novo.appendChild(bt);
    tela.appendChild(novo);
    const card = App.el('section', { class: 'cartao' }, '<h2>Projetos salvos neste aparelho</h2>');
    if (!lista.length) card.appendChild(App.el('p', { class: 'nota' }, 'Nenhum projeto ainda. Crie o primeiro acima.'));
    lista.forEach(p => {
      const a = App.el('a', { class: 'item-lista', href: '#projeto/' + encodeURIComponent(p.cod) },
        `<b>${esc(p.cod)}</b> ${esc(p.nome || '')}<small>${esc(p.cliente || '')} · ${p.itens.length} etapa(s) · ${p.revisoes.length} relatório(s) · ${dataBR(p.alterado)}</small>`);
      card.appendChild(a);
    });
    tela.appendChild(card);
  };

  App.telaProjeto = function (tela, cod) {
    const p = P.get(cod);
    if (!p) { tela.appendChild(App.el('p', { class: 'nota' }, 'Projeto não encontrado.')); return; }
    const cab = App.el('section', { class: 'cartao' }, `<h2>Projeto ${esc(p.cod)}</h2>`);
    [['nome', 'Nome / dispositivo'], ['cliente', 'Cliente'], ['resp', 'Responsável técnico'], ['desc', 'Observações']].forEach(([k, t]) => {
      const l = App.el('div', { class: 'campo campo-txt' }, `<label>${t}</label>`);
      const i = App.el(k === 'desc' ? 'textarea' : 'input', k === 'desc' ? { rows: 2 } : { type: 'text' }); i.value = p[k] || '';
      i.onchange = () => { const q = P.get(cod); q[k] = i.value; P.put(q); };
      l.appendChild(i); cab.appendChild(l);
    });
    tela.appendChild(cab);
    // etapas
    const et = App.el('section', { class: 'cartao' }, '<h2>Etapas de cálculo</h2>');
    if (!p.itens.length) et.appendChild(App.el('p', { class: 'nota' }, 'Nenhuma etapa salva. Toque em “Adicionar cálculo”, faça o cálculo e toque em “Salvar etapa”.'));
    p.itens.forEach((it, i) => {
      const d = App.el('div', { class: 'etapa' });
      d.innerHTML = `<div class="etapa-txt"><b>${i + 1}. ${esc(it.titulo)}</b><small>${esc(nomeMod(it.mod))} · ${dataBR(it.alterado)}${it.utilMax !== null && it.utilMax !== undefined ? ' · utilização máx. ' + App.fmt(it.utilMax, 0) + ' %' : ''}</small></div>${selo(it.status)}`;
      const acoes = App.el('div', { class: 'etapa-acoes' });
      const b1 = App.el('button', { class: 'botao sec' }, 'Abrir'); b1.onclick = () => { location.hash = 'projeto/' + encodeURIComponent(cod) + '/etapa/' + it.id; };
      const b2 = App.el('button', { class: 'botao sec' }, 'Duplicar'); b2.onclick = () => { const q = P.get(cod); const c = copia(it); c.id = novoId(); c.titulo += ' (cópia)'; c.alterado = agora(); q.itens.splice(i + 1, 0, c); P.put(q); App.rota(); };
      const b3 = App.el('button', { class: 'botao sec' }, '↑'); b3.onclick = () => { if (!i) return; const q = P.get(cod); [q.itens[i - 1], q.itens[i]] = [q.itens[i], q.itens[i - 1]]; P.put(q); App.rota(); };
      const b4 = App.el('button', { class: 'botao sec perigo' }, 'Excluir'); b4.onclick = () => { if (!confirm('Excluir a etapa “' + it.titulo + '”?')) return; const q = P.get(cod); q.itens.splice(i, 1); P.put(q); App.rota(); };
      [b1, b2, b3, b4].forEach(b => acoes.appendChild(b));
      d.appendChild(acoes); et.appendChild(d);
    });
    tela.appendChild(et);
    // adicionar cálculo
    const ad = App.el('section', { class: 'cartao' }, '<h2>Adicionar cálculo</h2>');
    const g = App.el('div', { class: 'grade' });
    App.modulos.filter(m => m.id !== 'perfis').forEach(m => g.appendChild(App.el('a', { class: 'modulo', href: '#projeto/' + encodeURIComponent(cod) + '/novo/' + m.id }, `<b>${m.titulo}</b><small>${m.desc}</small>`)));
    ad.appendChild(g); tela.appendChild(ad);
    // relatório
    const rel = App.el('section', { class: 'cartao' }, '<h2>Relatório (memorial de cálculo)</h2>');
    rel.appendChild(App.el('p', { class: 'nota' }, 'A prévia mostra o relatório com as etapas atuais. “Emitir revisão” congela o relatório com data e número (Rev. 0, Rev. 1…), que fica guardado em Relatórios.'));
    const bp = App.el('button', { class: 'botao sec' }, 'Ver prévia'); bp.onclick = () => { location.hash = 'relatorio/' + encodeURIComponent(cod) + '/previa'; };
    const be = App.el('button', { class: 'botao', style: 'margin-left:.4rem' }, 'Emitir revisão');
    be.onclick = () => {
      const q = P.get(cod); if (!q.itens.length) { alert('Salve pelo menos uma etapa antes.'); return; }
      const obs = prompt('Descrição desta revisão (ex.: emissão inicial, alteração da carga…):', q.revisoes.length ? '' : 'Emissão inicial');
      if (obs === null) return;
      const rev = q.revisoes.length;
      q.revisoes.push({ rev, data: agora(), obs, projeto: { cod: q.cod, nome: q.nome, cliente: q.cliente, resp: q.resp, desc: q.desc }, itens: copia(q.itens) });
      P.put(q); location.hash = 'relatorio/' + encodeURIComponent(cod) + '/' + rev;
    };
    rel.appendChild(bp); rel.appendChild(be);
    if (p.revisoes.length) rel.appendChild(App.el('p', { class: 'nota' }, 'Revisões emitidas: ' + p.revisoes.map(r => `<a href="#relatorio/${encodeURIComponent(cod)}/${r.rev}">Rev. ${r.rev}</a> (${dataBR(r.data)})`).join(' · ')));
    tela.appendChild(rel);
    const ex = App.el('section', { class: 'cartao' }, '<h2>Projeto</h2>');
    const bx = App.el('button', { class: 'botao sec' }, 'Exportar projeto (.json)'); bx.onclick = () => exportar({ [cod]: P.get(cod) }, 'projeto-' + cod);
    const bd = App.el('button', { class: 'botao sec perigo', style: 'margin-left:.4rem' }, 'Excluir projeto');
    bd.onclick = () => { if (prompt('Para excluir, digite o código do projeto (' + cod + '):') === cod) { P.del(cod); location.hash = 'projetos'; } };
    ex.appendChild(bx); ex.appendChild(bd); tela.appendChild(ex);
  };

  // tela de cálculo aberta por um projeto (etapa nova ou existente)
  App.telaEtapa = function (tela, cod, modId, itemId) {
    const p = P.get(cod), it = itemId ? p && p.itens.find(x => x.id === itemId) : null;
    const m = App.modulos.find(x => x.id === (it ? it.mod : modId));
    if (!p || !m || (itemId && !it)) { tela.appendChild(App.el('p', { class: 'nota' }, 'Etapa não encontrada.')); return; }
    App.ctx = { entradas: it ? copia(it.entradas || {}) : {}, abas: it ? copia(it.abas || {}) : {}, alterado: !it };
    const barra = App.el('div', { class: 'barra-projeto' });
    barra.innerHTML = `<div><small>Projeto <b>${esc(cod)}</b> · ${esc(m.titulo)}</small></div>`;
    const titulo = App.el('input', { type: 'text', placeholder: 'Nome da etapa (ex.: Travessão principal)' });
    titulo.value = it ? it.titulo : m.titulo;
    const bs = App.el('button', { class: 'botao' }, 'Salvar etapa');
    const st = App.el('small', { class: 'estado-salvo' }, it ? 'salvo' : 'não salvo');
    App.ctx.aoMudar = () => { st.textContent = 'alterações não salvas'; st.className = 'estado-salvo pendente'; };
    bs.onclick = () => {
      const q = P.get(cod), cards = App.capturar(corpo, m.id), av = avaliar(cards);
      const dado = { mod: m.id, titulo: titulo.value.trim() || m.titulo, entradas: copia(App.ctx.entradas), abas: copia(App.ctx.abas), cards, status: av.status, utilMax: av.utilMax,
        criterios: copia(App.crit()), alterado: agora() };
      if (it) { const k = q.itens.findIndex(x => x.id === it.id); Object.assign(q.itens[k], dado); }
      else { dado.id = novoId(); dado.criado = agora(); q.itens.push(dado); }
      P.put(q); App.ctx.alterado = false; st.textContent = 'salvo ' + dataBR(agora()); st.className = 'estado-salvo';
      if (!it) location.replace('#projeto/' + encodeURIComponent(cod) + '/etapa/' + dado.id);
    };
    const linha = App.el('div', { class: 'barra-linha' }); linha.appendChild(titulo); linha.appendChild(bs);
    barra.appendChild(linha); barra.appendChild(st);
    tela.appendChild(barra);
    const corpo = App.el('div'); tela.appendChild(corpo);
    m.abrir(corpo);
  };

  App.telaRelatorios = function (tela) {
    const lista = Object.values(P.todos()).sort((a, b) => (b.alterado || '').localeCompare(a.alterado || ''));
    const card = App.el('section', { class: 'cartao' }, '<h2>Relatórios emitidos</h2>');
    let n = 0;
    lista.forEach(p => {
      if (!p.revisoes.length && !p.itens.length) return;
      const bl = App.el('div', { class: 'etapa' });
      bl.innerHTML = `<div class="etapa-txt"><b>${esc(p.cod)}</b> ${esc(p.nome || '')}<small>${esc(p.cliente || '')} · ${p.itens.length} etapa(s)</small></div>`;
      const ac = App.el('div', { class: 'etapa-acoes' });
      p.revisoes.slice().reverse().forEach(r => { n++; const a = App.el('a', { class: 'botao sec', href: '#relatorio/' + encodeURIComponent(p.cod) + '/' + r.rev }, 'Rev. ' + r.rev + ' · ' + new Date(r.data).toLocaleDateString('pt-BR')); ac.appendChild(a); });
      const pv = App.el('a', { class: 'botao sec', href: '#relatorio/' + encodeURIComponent(p.cod) + '/previa' }, 'Prévia atual'); ac.appendChild(pv);
      bl.appendChild(ac); card.appendChild(bl);
    });
    if (!lista.length) card.appendChild(App.el('p', { class: 'nota' }, 'Nenhum projeto salvo ainda. Crie um em Projetos.'));
    tela.appendChild(card);
    const bk = App.el('section', { class: 'cartao' }, '<h2>Backup</h2><p class="nota">Os projetos ficam só neste aparelho. Exporte o arquivo de backup para guardar no PC / Drive ou levar para outro aparelho, e importe-o lá.</p>');
    const be = App.el('button', { class: 'botao' }, 'Exportar todos os projetos'); be.onclick = () => exportar(P.todos(), 'backup-projetos');
    const bi = App.el('button', { class: 'botao sec', style: 'margin-left:.4rem' }, 'Importar arquivo');
    const fi = App.el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    bi.onclick = () => fi.click();
    fi.onchange = async () => {
      try {
        const dados = JSON.parse(await fi.files[0].text()); const t = P.todos(); let novos = 0, subst = 0;
        Object.values(dados).forEach(p => { if (!p || !p.cod || !Array.isArray(p.itens)) return; if (t[p.cod]) { if (!confirm('O projeto ' + p.cod + ' já existe. Substituir pelo do arquivo?')) return; subst++; } else novos++; t[p.cod] = p; });
        P.gravar(t); alert(`Importado: ${novos} novo(s), ${subst} substituído(s).`); App.rota();
      } catch (e) { alert('Arquivo inválido: ' + e.message); }
    };
    bk.appendChild(be); bk.appendChild(bi); bk.appendChild(fi);
    tela.appendChild(bk);
  };

  async function exportar(obj, nome) {
    const blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' });
    const arq = nome + '-' + new Date().toISOString().slice(0, 10) + '.json';
    try { const f = new File([blob], arq, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: arq }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = arq; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ---------- relatório (memorial de cálculo) ----------
  App.telaRelatorio = function (tela, cod, rev) {
    const p = P.get(cod);
    if (!p) { tela.appendChild(App.el('p', { class: 'nota' }, 'Projeto não encontrado.')); return; }
    const previa = rev === 'previa';
    const r = previa ? { rev: 'prévia', data: agora(), obs: 'Prévia (não emitida)', projeto: p, itens: p.itens } : p.revisoes.find(x => String(x.rev) === String(rev));
    if (!r) { tela.appendChild(App.el('p', { class: 'nota' }, 'Revisão não encontrada.')); return; }
    document.body.classList.add('modo-relatorio');
    const barra = App.el('div', { class: 'barra-rel nao-imprimir' });
    const bv = App.el('button', { class: 'botao sec' }, '← Voltar'); bv.onclick = () => { location.hash = 'projeto/' + encodeURIComponent(cod); };
    const bp = App.el('button', { class: 'botao' }, 'Imprimir / salvar PDF'); bp.onclick = () => window.print();
    barra.appendChild(bv); barra.appendChild(bp);
    barra.appendChild(App.el('small', null, 'No celular: Imprimir → “Salvar como PDF” ou Compartilhar.'));
    tela.appendChild(barra);
    const pj = r.projeto, crit = (r.itens.find(i => i.criterios) || {}).criterios || App.crit();
    let h = `<div class="rel-cab">${App.logoSVG({ largura: 150 })}<div><h1>Memorial de cálculo</h1><div>Dispositivo de içamento · ${esc(pj.nome || '')}</div></div></div>
      <table class="rel-tab"><tr><th>Projeto</th><td>${esc(pj.cod)}</td><th>Revisão</th><td>${previa ? 'Prévia' : 'Rev. ' + r.rev}</td></tr>
      <tr><th>Cliente</th><td>${esc(pj.cliente || '—')}</td><th>Data</th><td>${dataBR(r.data)}</td></tr>
      <tr><th>Responsável</th><td>${esc(pj.resp || '—')}</td><th>Descrição</th><td>${esc(r.obs || '')}</td></tr>
      ${pj.desc ? `<tr><th>Observações</th><td colspan="3">${esc(pj.desc)}</td></tr>` : ''}</table>
      <h2>Critérios de cálculo</h2>
      <p>Tensões admissíveis pelo escoamento: σadm = σy / FS, com FS = ${App.fmt(crit.FS, 2)}; τadm = ${App.fmt(crit.razaoTau, 3)} · σadm (von Mises).
      Fator dinâmico ψ = ${App.fmt(crit.psi, 2)}; g = ${App.fmt(crit.g, 2)} m/s²; E = ${App.fmt(crit.E, 0)} MPa; flecha admissível L/${App.fmt(crit.nFlecha, 0)}.
      Referências: ASME B30.20 / BTH-1, ABNT NBR 8800, AISC 360, EN 1993-1-1, ISO 898-1, ASME B30.9.</p>
      <h2>Resumo</h2><table class="rel-tab"><tr><th>#</th><th>Etapa</th><th>Cálculo</th><th>Utilização máx.</th><th>Resultado</th></tr>
      ${r.itens.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.titulo)}</td><td>${esc(nomeMod(it.mod))}</td><td>${it.utilMax !== null && it.utilMax !== undefined ? App.fmt(it.utilMax, 0) + ' %' : '—'}</td><td>${selo(it.status)}</td></tr>`).join('')}</table>`;
    const geral = r.itens.some(i => i.status === 'REPROVADO') ? 'REPROVADO' : (r.itens.some(i => i.status === 'REVISAR') ? 'REVISAR' : 'APROVADO');
    h += `<p class="rel-geral">Situação geral do projeto: ${selo(geral)}</p>`;
    r.itens.forEach((it, i) => {
      h += `<section class="rel-etapa"><h2>${i + 1}. ${esc(it.titulo)} <small>— ${esc(nomeMod(it.mod))}</small> ${selo(it.status)}</h2>`;
      (it.cards || []).forEach(c => {
        h += `<div class="rel-card"><h3>${c.grupo && c.grupo !== c.titulo ? esc(c.grupo) + ' · ' : ''}${esc(c.titulo)}</h3>`;
        if (c.figura) h += `<img class="rel-fig" src="${esc(c.figura)}" alt="">`;
        if (c.entradas.length) h += `<table class="rel-tab rel-ent"><tr><th colspan="2">Dados de entrada</th></tr>${c.entradas.map(e => `<tr><td>${esc(e[0])}</td><td class="num">${esc(e[1])} ${esc(e[2])}</td></tr>`).join('')}</table>`;
        const res = c.linhas;
        if (res.length) {
          h += '<table class="rel-tab rel-res">';
          res.forEach(l => {
            if (l.sub) h += `<tr><th colspan="2">${esc(l.sub)}</th></tr>`;
            else if (l.nota) h += `<tr><td colspan="2" class="rel-nota">${esc(l.nota)}</td></tr>`;
            else if (l.html) h += `<tr><td colspan="2">${l.html}</td></tr>`;
            else h += `<tr class="${l.cls}${l.obt ? ' obtido' : ''}"><td>${esc(l.rot)}${l.formula ? `<br><span class="formula">${esc(l.formula)}</span>` : ''}</td><td class="num"><span class="v">${esc(l.val)}</span> ${esc(l.un)}${l.pct ? ` <span class="rel-pct ${l.pctCls}">${esc(l.pct)}</span>` : ''}</td></tr>`;
          });
          h += '</table>';
        }
        h += '</div>';
      });
      h += '</section>';
    });
    h += `<div class="rel-ass"><div>______________________________<br>${esc(pj.resp || 'Responsável técnico')}</div><div>Gerado pelo app HL Engenharia – Cálculos de Içamento ${typeof VERSAO !== 'undefined' ? VERSAO : ''}. Confira com as normas vigentes antes da fabricação.</div></div>`;
    tela.appendChild(App.el('article', { class: 'relatorio' }, h));
  };
})();
