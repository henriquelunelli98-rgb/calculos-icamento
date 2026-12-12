/* Consulta: tabelas de referência da planilha (roscas, parafusos, arruelas, manilhas…) com busca. */
'use strict';
(function () {
  const ABAS = [
    ['roscas-padroes', 'Roscas padrões', 'MA, MB, UNC, UNF, BSW: passo e broca'],
    ['roscas-p-conexoes', 'Roscas para conexões', 'NPT e BSP para tubos'],
    ['medidas-de-parafusos-metricos', 'Parafusos métricos', 'Medidas de cabeça, porca e arruela'],
    ['medidas-de-parafusos-polegadas', 'Parafusos em polegadas', 'Medidas de cabeça e porca'],
    ['arruelas', 'Arruelas', 'DIN 125 e outras: diâmetros, espessura e peso'],
    ['torques-e-resistencias-p-roscas', 'Torques e resistências', 'Torque e força por classe de parafuso'],
    ['toto', 'Tratamento térmico', 'Padrões de cementação, retífica e dureza'],
    ['tubos-schedule', 'Tubos schedule', 'Diâmetro, parede e peso por SCH'],
    ['chumbadores-parabold', 'Chumbadores Parabold', 'Furo, profundidade, carga e torque'],
    ['bitolas-de-chaves', 'Bitolas de chaves', 'Chaves Allen e fixas'],
    ['gola-fim-de-retifica', 'Gola de fim de retífica', 'Dimensões das golas (rebaixos)'],
    ['manilhas', 'Manilhas', 'Carga de trabalho por configuração'],
    ['cabos-de-aco', 'Cabos de aço', 'Carga de trabalho por configuração'],
    ['olhal-din580', 'Olhal DIN 580', 'Dimensões e cargas dos olhais'],
    ['ergonomia', 'Ergonomia', 'Relações dimensionais do corpo humano'],
  ];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cache = {};
  async function carregar(id) { if (!cache[id]) cache[id] = await (await fetch('dados/consulta/' + id + '.json')).json(); return cache[id]; }
  // cor de fundo clara → texto escuro (mesmo no tema escuro)
  const claro = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 140; };

  const ehUrl = t => /^(https?:\/\/|www\.)\S+$/i.test(t.trim());
  const norm = t => t.toLowerCase().replace(/\s+/g, ' ').trim();
  // tira o título repetido da aba e separa os links de origem (viram "Fonte")
  function preparar(d) {
    if (d._pronto) return; d._pronto = true;
    const tit = norm(d.titulo || ''), ab = norm(d.aba || '');
    d.blocos.forEach(b => {
      b.fontes = [];
      b.linhas = b.linhas.filter(L => {
        if (L.length === 1 && ehUrl(L[0].t)) { b.fontes.push(L[0].t.trim()); return false; }
        if (L.length === 1 && (norm(L[0].t) === tit || norm(L[0].t) === ab) && (L[0].cs || 1) >= 3) return false;
        return true;
      });
      b.linhas.forEach(L => L.forEach(c => { if ((c.cs || 1) >= 5 && L.length <= 2) c.al = 'e'; }));
    });
    d.blocos = d.blocos.filter(b => b.linhas.some(L => L.length) || b.fontes.length);
  }

  function tabela(bl, filtro) {
    const ocup = {}; let h = '<table class="cons-tab">';
    bl.linhas.forEach((L, i) => {
      const txt = L.map(c => c.t).join(' ').toLowerCase();
      const mostra = !filtro || i < 2 || txt.includes(filtro);
      let tr = ''; let col = 0;
      const porCol = {}; L.forEach(c => porCol[c.c] = c);
      while (col < bl.ncol) {
        if (ocup[i + ',' + col]) { col++; continue; }
        const c = porCol[col];
        if (!c) { tr += '<td></td>'; col++; continue; }
        const cs = c.cs || 1, rs = c.rs || 1;
        for (let a = 0; a < rs; a++) for (let b = 0; b < cs; b++) if (a || b) ocup[(i + a) + ',' + (col + b)] = 1;
        let st = '';
        if (c.bg) st += `background:${c.bg};color:${claro(c.bg) ? '#111' : '#fff'};`;
        else if (c.fc && c.fc !== '#000000') st += `color:${c.fc};`;
        const t = esc(c.t).replace(/\n/g, '<br>');
        const marcado = filtro && c.t.toLowerCase().includes(filtro) ? ' class="cons-achado"' : '';
        tr += `<td${cs > 1 ? ` colspan="${cs}"` : ''}${rs > 1 ? ` rowspan="${rs}"` : ''}${c.al ? ` data-al="${c.al}"` : ''}${c.b ? ' data-b="1"' : ''}${st ? ` style="${st}"` : ''}${marcado}>${t}</td>`;
        col += cs;
      }
      h += `<tr${mostra ? '' : ' hidden'}>${tr}</tr>`;
    });
    return h + '</table>';
  }

  App.telaConsultaLista = function (tela) {
    const busca = App.el('input', { class: 'busca', type: 'search', placeholder: 'Buscar em todas as tabelas (ex.: M16, 1/2", schedule 40)…' });
    tela.appendChild(busca);
    const res = App.el('div'); tela.appendChild(res);
    const g = App.el('div', { class: 'grade' });
    // abas da planilha que fazem cálculo: abrem a calculadora correspondente
    [['consulta/pesos-de-materiais', 'Pesos de materiais', 'Tubos, barras e sextavados: peso bruto em 16 materiais'], ['raio', 'Raio de arco', 'Calculadora: raio pela corda e pela flecha'], ['ftools', 'Tensão admissível e Wx', 'Calculadora: σadm = TR/FS e Wx necessário']]
      .forEach(([id, t, d]) => { const a = App.el('a', { class: 'modulo modulo-calc', href: '#' + id }, `<b>${t}</b><small>${d}</small>`); a.onclick = () => sessionStorage.setItem('deConsulta', id); g.appendChild(a); });
    ABAS.forEach(([id, t, d]) => g.appendChild(App.el('a', { class: 'modulo', href: '#consulta/' + id }, `<b>${t}</b><small>${d}</small>`)));
    tela.appendChild(g);
    let tm;
    busca.oninput = () => { clearTimeout(tm); tm = setTimeout(async () => {
      const q = busca.value.trim().toLowerCase(); res.innerHTML = '';
      if (q.length < 2) return;
      const achados = [];
      for (const [id, t] of ABAS) { const d = await carregar(id); let n = 0; d.blocos.forEach(b => b.linhas.forEach(L => { if (L.some(c => c.t.toLowerCase().includes(q))) n++; })); if (n) achados.push(`<a class="item-lista" href="#consulta/${id}?q=${encodeURIComponent(q)}"><b>${t}</b><small>${n} linha(s) com “${esc(q)}”</small></a>`); }
      res.innerHTML = `<section class="cartao"><h2>Resultados</h2>${achados.join('') || '<p class="nota">Nada encontrado.</p>'}</section>`;
    }, 250); };
  };

  App.telaConsulta = async function (tela, id, q0) {
    const info = ABAS.find(a => a[0] === id);
    if (!info) { tela.appendChild(App.el('p', { class: 'nota' }, 'Tabela não encontrada.')); return; }
    const d = await carregar(id); preparar(d);
    const busca = App.el('input', { class: 'busca', type: 'search', placeholder: 'Filtrar linhas desta tabela…' }); busca.value = q0 || '';
    tela.appendChild(busca);
    if (d.notas && d.notas.length) tela.appendChild(App.el('section', { class: 'cartao cons-legenda' }, '<h2>Unidades e legenda</h2>' + d.notas.map(x => `<p>${x}</p>`).join('')));
    const corpo = App.el('div'); tela.appendChild(corpo);
    // figuras ficam junto do bloco mais próximo (acima dele)
    const figPorBloco = d.blocos.map(() => []);
    const soltas = [];
    d.figuras.forEach(f => {
      let melhor = -1, dist = 1e9;
      d.blocos.forEach((b, i) => { const dd = Math.abs(b.top - f.top) + Math.abs(b.left - f.left) * 0.5; if (dd < dist) { dist = dd; melhor = i; } });
      if (melhor >= 0 && dist < 900) figPorBloco[melhor].push(f); else soltas.push(f);
    });
    const desenhar = () => {
      const q = busca.value.trim().toLowerCase();
      let h = '';
      if (soltas.length) h += `<section class="cartao">${soltas.map(f => `<img class="cons-fig" src="${f.src}" alt="" loading="lazy">`).join('')}</section>`;
      d.blocos.forEach((b, i) => {
        const tem = !q || b.linhas.some(L => L.some(c => c.t.toLowerCase().includes(q)));
        if (!tem) return;
        const fontes = b.fontes.length ? `<p class="nota cons-fonte">Fonte: ${b.fontes.map(u => `<a href="${esc(/^www\./i.test(u) ? 'https://' + u : u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').split('/')[0])}</a>`).join(' · ')}</p>` : '';
        const temLinhas = b.linhas.some(L => L.length);
        h += `<section class="cartao">${figPorBloco[i].map(f => `<img class="cons-fig" src="${f.src}" alt="" loading="lazy">`).join('')}${temLinhas ? `<div class="cons-rolagem">${tabela(b, q)}</div>` : ''}${fontes}</section>`;
      });
      if (!d.blocos.length && !d.figuras.length) h = '<p class="nota">Aba sem conteúdo.</p>';
      corpo.innerHTML = h || '<p class="nota">Nada encontrado nesta tabela.</p>';
    };
    busca.oninput = desenhar;
    desenhar();
    tela.appendChild(App.el('p', { class: 'nota' }, `Fonte: aba “${esc(d.aba)}” da planilha DESENVOLVIMENTO. Arraste a tabela para o lado para ver todas as colunas.`));
  };
  // ---------- Pesos de materiais no formato da aba da planilha: 5 quadros com medidas e a tabela de 16 materiais ----------
  const ROTULOS = { C5: 'Diâmetro Externo', C6: 'Diâmetro Interno', C7: 'Comprimento', G5: 'Diâmetro Externo', G6: 'Comprimento', K5: 'Largura', K6: 'Altura', K7: 'Comprimento', K8: 'Parede', O5: 'Largura', O6: 'Altura', O7: 'Comprimento', S5: 'Largura Nominal', S6: 'Comprimento' };
  const DESTAQUE = ['Aço Comum', 'Alumínio', 'Latão/Bronze', 'Nylon'];   // linhas coloridas na planilha
  App.telaPesosPlanilha = function (tela) {
    const E = App.extrasInterno;
    const pad = { C5: '', C6: '', C7: '', G5: 63, G6: 47, K5: 40, K6: 20, K7: 6000, K8: 1.06, O5: '', O6: '', O7: '', S5: '', S6: '' };
    const v = App.estado('pesos', pad);   // mesmos valores da calculadora Pesos de materiais
    const grade = App.el('div', { class: 'pesos-grade' }); tela.appendChild(grade);
    const quadros = {};
    E.FORMAS.forEach(f => {
      const q = App.el('section', { class: 'cartao pesos-quadro' });
      let h = `<div class="pesos-tit">${f.nome.toUpperCase()}</div><table class="pesos-ent">`;
      f.ent.forEach(([id]) => { h += `<tr><td>${ROTULOS[id]}</td><td><input inputmode="decimal" data-id="${id}" value="${v[id] === '' || v[id] === undefined ? '' : String(v[id]).replace('.', ',')}"></td><td>mm</td></tr>`; });
      h += '</table><table class="pesos-tab"><thead><tr><th>TIPO DE MATERIAL</th><th colspan="2">PESO BRUTO</th></tr></thead><tbody></tbody></table>';
      q.innerHTML = h; grade.appendChild(q); quadros[f.k] = q;
      q.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => { v[inp.dataset.id] = inp.value.trim() === '' ? '' : App.num(inp.value); App.guardar('pesos', v); atualizar(); }));
    });
    function atualizar() {
      const r = E.calcPesos(v);
      E.FORMAS.forEach(f => {
        quadros[f.k].querySelector('.pesos-tab tbody').innerHTML = E.MATERIAIS.map(([nome], i) => {
          const val = r[f.k + (10 + i)];
          return `<tr${DESTAQUE.includes(nome) ? ' class="pesos-dest"' : ''}><td>${nome}</td><td class="num">${isFinite(val) ? App.fmt(val, 3) : '—'}</td><td>kg</td></tr>`;
        }).join('');
      });
    }
    atualizar();
    tela.appendChild(App.el('p', { class: 'nota' }, 'Digite as medidas em mm; o peso bruto aparece na hora para os 16 materiais (sem perdas de corte). Fonte: aba “Pesos de Materiais” da planilha DESENVOLVIMENTO. Os valores ficam salvos e são os mesmos da calculadora Pesos de materiais.'));
  };

  App.consultaAbas = ABAS;
})();
