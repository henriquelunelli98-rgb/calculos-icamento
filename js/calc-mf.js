/* MF - Pré-dimensionamento: momento fletor dos 6 casos, σadm, Wx e Ix necessários e
   perfil mais leve / de menor altura de cada família. Igual à aba "MF - PRÉ DIMENCIONAMENTO". */
'use strict';
(function () {
  const CASOS = ['1 – Bi-apoiada, carga central', "2 – Bi-apoiada, carga a 'a' do apoio A", '3 – Bi-apoiada, carga distribuída', '4 – Em balanço, carga na ponta', '5 – Em balanço, carga distribuída', "6 – Bi-apoiada, 2 cargas iguais a 'a' dos apoios"];
  const ROT_CARGA = ['P: carga central', 'P: carga aplicada', 'W: carga TOTAL distribuída (q·L)', 'P: carga na ponta', 'W: carga TOTAL distribuída', 'P: valor de CADA carga'];
  const F_MF = ['P·L/4', 'P·a·(L−a)/L', 'W·L/8', 'P·L', 'W·L/2', 'P·a'];
  const FAMILIAS = [
    ['Perfil W (laminado, sem H)', p => p.fam === 'W' && !/\(H\)/i.test(p.nome)],
    ['Perfil W (H) (laminado, aba larga)', p => p.fam === 'W' && /\(H\)/i.test(p.nome)],
    ['Perfil I (laminado)', p => p.fam === 'I'],
    ['Perfil U (laminado)', p => p.fam === 'U'],
    ['Tubo quadrado', p => p.fam === 'TQ'],
    ['Tubo retangular', p => p.fam === 'TR'],
  ];
  // altura h: coluna do banco ou, se vazia, a polegada do nome (U10" = 254 mm)
  // (arredondada a 1e-6 para 12" · 25,4 empatar com 304,8 como no Excel)
  const altura = p => { if (typeof p.h === 'number') return p.h; const m = /^.(\d+(?:[.,]\d+)?)"/.exec(p.nome); return m ? Math.round(parseFloat(m[1].replace(',', '.')) * 25.4 * 1e6) / 1e6 : 0; };
  // massa vazia no banco: usa a do nome (ex.: "U3" x 1.½" x 6,11" → 6,11 kg/m)
  const massa = p => { if (typeof p.massa === 'number') return p.massa; const m = /x\s*(\d+(?:,\d+)?)\s*(\(H\))?\s*$/i.exec(p.nome); return m ? parseFloat(m[1].replace(',', '.')) : null; };

  function calcular(v) {
    const c = App.crit(), n = CASOS.indexOf(v.caso) + 1 || 1, L = v.L, a = v.a || 0;
    const r = { n };
    r.conf = (n === 2 || n === 6) ? ((a <= 0 || a >= L) ? 'a fora do vão' : (n === 6 && a > L / 2 ? 'Caso 6: a ≤ L/2' : 'OK')) : 'OK';
    r.F = v.kg * c.g * (v.psi === 'Sim' ? c.psi : 1);
    r.MFc = [r.F * L / 4, r.F * a * (L - a) / L, r.F * L / 8, r.F * L, r.F * L / 2, r.F * a][n - 1];
    r.MF = v.MFm > 0 ? v.MFm : r.MFc;
    r.MFkgfm = r.MF / c.g / 1000;
    r.V = [r.F / 2, Math.max(r.F * (L - a) / L, r.F * a / L), r.F / 2, r.F, r.F, r.F][n - 1];
    r.sy = App.material(v.mat).sy;
    r.TR = v.TRm > 0 ? v.TRm : r.sy;
    r.sadm = r.TR / c.FS;
    r.WxNec = r.MF / r.sadm / 1000;
    const m = Math.min(a, L - a);
    r.Kd = [L ** 3 / 48, m * (L * L - m * m) ** 1.5 / (9 * Math.sqrt(3) * L), 5 * L ** 3 / 384, L ** 3 / 3, L ** 3 / 8, a * (3 * L * L - 4 * a * a) / 24][n - 1];
    r.dadm = L / c.nFlecha;
    r.IxNec = r.F * r.Kd / (c.E * r.dadm) / 10000;
    // busca no banco (mesmo intervalo da planilha: linhas 13 a 243 da B_DD)
    const banco = App.dados.perfis.filter(p => p.linha >= 13 && p.linha <= 243).sort((x, y) => x.linha - y.linha)
      .map(p => Object.assign({}, p, { massa: massa(p), massaDoNome: typeof p.massa !== 'number' }));
    const info = p => ({ nome: p.nome, massa: p.massa, massaDoNome: p.massaDoNome, Wx: p.Wx, Ix: p.Ix, h: altura(p), sig: r.MF / (p.Wx * 1000), util: r.MF / (p.Wx * 1000) / r.sadm, d: r.F * r.Kd / (c.E * p.Ix * 10000), folga: p.Ix / r.IxNec - 1 });
    r.fam = FAMILIAS.map(([nome, filtro]) => {
      const ok = banco.filter(p => filtro(p) && typeof p.massa === 'number' && p.Wx >= r.WxNec && p.Ix >= r.IxNec);
      if (!ok.length) return { nome, leve: null, baixo: null };
      const mMin = Math.min(...ok.map(p => p.massa));
      const leve = info(ok.find(p => p.massa === mMin));
      const comH = ok.filter(p => altura(p) > 0);
      let baixo = null;
      if (comH.length) { const hMin = Math.min(...comH.map(altura)); const emp = comH.filter(p => altura(p) === hMin); const m2 = Math.min(...emp.map(p => p.massa)); baixo = info(emp.find(p => p.massa === m2)); baixo.relLeve = baixo.massa / mMin - 1; }
      return { nome, leve, baixo };
    });
    return r;
  }

  function linhasPerfil(x, r, tipo) {
    const L = [];
    if (!x) { L.push({ rotulo: 'Perfil', valor: 'nenhum atende', tipo: 'verif' }); return L; }
    L.push({ rotulo: 'Perfil', valor: x.nome, tipo: 'res' });
    if (tipo === 'baixo') L.push({ rotulo: 'Altura h', valor: x.h, un: 'mm', casas: 1 });
    const obs = [tipo === 'baixo' ? (x.relLeve >= 0 ? '+' : '') + Math.round(x.relLeve * 100) + ' % em relação ao mais leve' : '', x.massaDoNome ? 'massa tirada do nome (vazia no banco)' : ''].filter(Boolean).join(' · ');
    L.push({ rotulo: 'Massa', valor: x.massa, un: 'kg/m', casas: 2, formula: obs || null });
    L.push({ rotulo: 'Wx', valor: x.Wx, un: 'cm³', casas: 1 });
    L.push({ rotulo: 'σ = MF / Wx', valor: x.sig, un: 'MPa', casas: 1 });
    L.push({ rotulo: 'Utilização σ / σadm', valor: x.util, tipo: 'util', ref: { rotulo: 'σadm = TR / FS', valor: r.sadm, un: 'MPa' } });
    L.push({ rotulo: 'δ – flecha com este perfil', valor: x.d, un: 'mm' });
    L.push({ rotulo: 'Ix', valor: x.Ix, un: 'cm⁴', casas: 1, formula: 'folga ' + Math.round(x.folga * 100) + ' % sobre o Ix necessário' });
    return L;
  }

  App.mfInterno = { CASOS, calcular };   // usado na validação
  App.modulos.push({
    id: 'mf', titulo: 'MF - Pré-dimensionamento', desc: 'MF dos 6 casos, Wx/Ix necessários e perfil sugerido por família',
    abrir(tela) {
      const pad = { mat: 'SAE 1020', caso: CASOS[0], kg: 1000, L: 4500, a: 500, psi: 'Sim', MFm: '', TRm: '' };
      const v = App.estado('mf', pad);
      let modo = App.aba('mfModo', 'leve');
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), c = App.crit(), mudou = () => { App.guardar('mf', v); desenhar(); };
        App.montarBloco(tela, 'mfA', {
          titulo: 'A) Entradas', figura: 'img/caso' + r.n + '.png', campos: [
            { id: 'mat', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) },
            { id: 'caso', rotulo: 'Caso de carga', tipo: 'lista', opcoes: CASOS },
            { id: 'kg', rotulo: 'Carga – ' + ROT_CARGA[r.n - 1], un: 'kg' },
            { id: 'L', rotulo: 'L – vão (ou balanço)', un: 'mm' },
            { id: 'a', rotulo: 'a – distância da carga ao apoio', un: 'mm', mostrar: x => /^[26]/.test(x.caso) },
            { id: 'psi', rotulo: 'Aplicar fator dinâmico ψ = ' + App.fmt(c.psi, 2) + '?', tipo: 'lista', opcoes: ['Sim', 'Não'] },
            { id: 'MFm', rotulo: 'MF manual – Ftool (opcional)', un: 'N·mm' },
            { id: 'TRm', rotulo: 'TR manual (opcional, substitui σy)', un: 'MPa' }],
          calcular: () => [{ rotulo: 'Conferência do carregamento', valor: r.conf, tipo: 'verif' }]
        }, v, mudou);
        App.montarBloco(tela, 'mfB', { titulo: 'B) Esforços', campos: [], calcular: () => [
          { rotulo: 'F = carga · g' + (v.psi === 'Sim' ? ' · ψ' : ''), valor: r.F, un: 'N' },
          { rotulo: 'MF do caso', valor: r.MFc, un: 'N·mm', formula: F_MF[r.n - 1] },
          { rotulo: 'MF usado', valor: r.MF, un: 'N·mm', formula: v.MFm > 0 ? 'Valor manual (Ftool)' : 'Valor do caso' },
          { rotulo: 'MF usado', valor: r.MFkgfm, un: 'kgf·m' },
          { rotulo: 'V – cortante máximo', valor: r.V, un: 'N' }] }, v, mudou);
        App.montarBloco(tela, 'mfC', { titulo: 'C) Tensão admissível e seção necessária', campos: [], calcular: () => [
          { rotulo: 'σy do material', valor: r.sy, un: 'MPa' },
          { rotulo: 'TR – tensão de referência usada', valor: r.TR, un: 'MPa', formula: v.TRm > 0 ? 'TR manual' : 'σy do material' },
          { rotulo: 'σadm = TR / FS (FS = ' + App.fmt(c.FS, 1) + ')', valor: r.sadm, un: 'MPa', tipo: 'base' },
          { rotulo: 'Wx necessário = MF / σadm', valor: r.WxNec, un: 'cm³' },
          { rotulo: 'Fator de flecha do caso Kd', valor: r.Kd, un: 'mm³', casas: 0, formula: 'δ = F·Kd / (E·I)' },
          { rotulo: 'δadm = L / ' + c.nFlecha, valor: r.dadm, un: 'mm', tipo: 'base' },
          { rotulo: 'Ix necessário para a flecha', valor: r.IxNec, un: 'cm⁴', formula: 'Sem peso próprio' }] }, v, mudou);
        // D/E) perfis sugeridos
        const card = App.el('section', { class: 'cartao' });
        card.appendChild(App.el('h2', null, modo === 'leve' ? 'D) Perfil mais leve de cada família' : 'E) Perfil de menor altura de cada família'));
        const abas = App.el('div', { class: 'abas' });
        [['leve', 'Mais leve'], ['baixo', 'Menor altura']].forEach(([k, t]) => { const b = App.el('button', k === modo ? { class: 'ativa' } : null, t); b.onclick = () => { modo = k; App.setAba('mfModo', k); desenhar(); }; abas.appendChild(b); });
        card.appendChild(abas);
        tela.appendChild(card);
        r.fam.forEach((f, i) => App.montarBloco(tela, 'mfF' + i, { titulo: f.nome, campos: [], calcular: () => linhasPerfil(f[modo], r, modo) }, v, mudou));
        tela.appendChild(App.el('p', { class: 'nota' }, 'Critério: Wx ≥ Wx necessário e Ix ≥ Ix necessário. Mais leve = menor kg/m; menor altura = menor h (empate: menor massa). U e I sem h no banco usam a altura nominal do nome. Peso próprio não incluído. Para a verificação completa (cisalhamento, von Mises), leve o perfil para a tela Travessão.'));
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
