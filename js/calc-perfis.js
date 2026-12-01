/* Banco de perfis (aba B_DD - MATERIAIS): consulta com busca e filtro por família. */
'use strict';
(function () {
  App.modulos.push({
    id: 'perfis', titulo: 'Banco de perfis', desc: 'W, HP, I, U, L, tubos e barras: massa, A, Ix, Wx, rx, Iy, Wy, ry',
    abrir(tela) {
      const fams = [...new Set(App.dados.perfis.map(p => p.fam))];
      let fam = localStorage.getItem('perfilFam') || 'W', txt = '';
      const card = App.el('section', { class: 'cartao' }); tela.appendChild(card);
      const abas = App.el('div', { class: 'abas' }); card.appendChild(abas);
      const busca = App.el('input', { class: 'busca', placeholder: 'Buscar (ex.: W 200, 80 x 40)…', type: 'search' }); card.appendChild(busca);
      const minWx = App.el('input', { class: 'busca', placeholder: 'Wx mínimo (cm³) – opcional', inputmode: 'decimal' }); card.appendChild(minWx);
      const caixa = App.el('div', { class: 'rolagem' }); card.appendChild(caixa);
      card.appendChild(App.el('p', { class: 'nota' }, 'Unidades: dimensões em mm, massa em kg/m, A em cm², I em cm⁴, W em cm³, r em cm. Ordenado do mais leve ao mais pesado quando há Wx mínimo.'));
      const f = (v, n) => v === null || v === undefined ? '' : App.fmt(v, n);
      const desenhar = () => {
        abas.innerHTML = '';
        ['Todas', ...fams].forEach(x => { const b = App.el('button', x === fam ? { class: 'ativa' } : null, x); b.onclick = () => { fam = x; localStorage.setItem('perfilFam', fam); desenhar(); }; abas.appendChild(b); });
        const q = txt.toLowerCase().replace(/\s+/g, ''), w = App.num(minWx.value || 0);
        let lista = App.dados.perfis.filter(p => (fam === 'Todas' || p.fam === fam) && p.nome.toLowerCase().replace(/\s+/g, '').includes(q) && (!w || (p.Wx || 0) >= w));
        if (w) lista = lista.slice().sort((a, b) => (a.massa || 0) - (b.massa || 0));
        let h = '<table class="tabela"><thead><tr><th>Perfil</th><th>kg/m</th><th>A</th><th>Ix</th><th>Wx</th><th>rx</th><th>Iy</th><th>Wy</th><th>ry</th><th>h</th><th>b</th><th>tw</th><th>tf</th></tr></thead><tbody>';
        lista.forEach(p => { h += `<tr><td><b>${p.nome}</b></td><td>${f(p.massa)}</td><td>${f(p.A)}</td><td>${f(p.Ix, 1)}</td><td>${f(p.Wx, 1)}</td><td>${f(p.rx)}</td><td>${f(p.Iy, 1)}</td><td>${f(p.Wy, 1)}</td><td>${f(p.ry)}</td><td>${f(p.h, 1)}</td><td>${f(p.b, 1)}</td><td>${f(p.tw, 2)}</td><td>${f(p.tf, 2)}</td></tr>`; });
        caixa.innerHTML = h + '</tbody></table>' + (lista.length ? '' : '<p class="nota">Nenhum perfil encontrado.</p>');
      };
      busca.oninput = () => { txt = busca.value; desenhar(); };
      minWx.oninput = desenhar;
      desenhar();
    }
  });
})();
