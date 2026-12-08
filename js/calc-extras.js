/* Calculadoras das abas: Pesos de Materiais, calculo Raio e MF - Ftools. Chaves = células da planilha. */
'use strict';
(function () {
  const N = x => App.N(x), PI = 3.141592654;
  // densidades da aba Pesos de Materiais (kg/mm³), na ordem das linhas 10 a 25
  const MATERIAIS = [['Aço Comum', 0.00000785], ['Aços Rápidos', 0.00000863], ['Alumínio', 0.0000027], ['Chumbo', 0.00001131], ['Cobalto', 0.0000086], ['Cobre', 0.0000089], ['Cortiça', 0.00000024],
    ['Ferro Fundido Comum', 0.00000725], ['Inox', 0.0000079], ['Latão/Bronze', 0.00000855], ['Magnésio', 0.0000032], ['Nylon', 0.0000012], ['Poliacetal', 0.0000015], ['Teflon', 0.00000217], ['Tungstênio', 0.00001955], ['Zinco Laminado', 0.000007165]];
  const FORMAS = [
    { k: 'C', nome: 'Tubo redondo', ent: [['C5', 'Diâmetro externo'], ['C6', 'Diâmetro interno'], ['C7', 'Comprimento']], vol: v => PI * ((N(v.C5) / 2) ** 2 - (N(v.C6) / 2) ** 2) * N(v.C7) },
    { k: 'G', nome: 'Maciço redondo', ent: [['G5', 'Diâmetro externo'], ['G6', 'Comprimento']], vol: v => PI * (N(v.G5) / 2) ** 2 * N(v.G6) },
    { k: 'K', nome: 'Tubo retangular', ent: [['K5', 'Largura'], ['K6', 'Altura'], ['K7', 'Comprimento'], ['K8', 'Parede']], vol: v => N(v.K5) * N(v.K6) * N(v.K7) - (N(v.K5) - 2 * N(v.K8)) * (N(v.K6) - 2 * N(v.K8)) * N(v.K7) },
    { k: 'O', nome: 'Maciço retangular', ent: [['O5', 'Largura'], ['O6', 'Altura'], ['O7', 'Comprimento']], vol: v => N(v.O5) * N(v.O6) * N(v.O7) },
    // sextavado pela fórmula da planilha: s²·3·ρ/3460 (≈ 0,867·s²·L·ρ)
    { k: 'S', nome: 'Sextavado', ent: [['S5', 'Largura nominal (entre faces)'], ['S6', 'Comprimento']], massa: (v, rho) => ((N(v.S5) ** 2 * 3 * rho * 1e6) / 3460) / 1000 * N(v.S6) },
  ];

  function calcPesos(v) {
    const r = {};
    FORMAS.forEach(f => MATERIAIS.forEach(([, rho], i) => { r[f.k + (10 + i)] = f.massa ? f.massa(v, rho) : f.vol(v) * rho; }));
    return r;
  }
  function calcRaio(v) { const r = {}; r.M7 = ((N(v.M8) / 2) ** 2 + N(v.M9) ** 2) / (2 * N(v.M9)); r.M6 = r.M7 * 2; return r; }
  function calcFtools(v) {
    const c = App.crit(), r = {}, m = App.dados.materiais.find(x => x.nome === v.C5);
    r.C6 = m ? m.escoamento : '';
    r.C8 = N(v.C7) > 0 ? N(v.C7) : r.C6;
    r.C9 = c.FS;
    r.C10 = N(r.C8) <= 0 ? '' : r.C8 / r.C9;
    r.C11 = r.C10 === '' ? '' : r.C10 * c.razaoTau;
    r.C15 = (N(v.C14) <= 0 || r.C10 === '') ? '' : N(v.C14) / r.C10;
    r.C16 = r.C15 === '' ? '' : r.C15 / 1000;
    return r;
  }
  App.extrasInterno = { calcPesos, calcRaio, calcFtools, MATERIAIS, FORMAS };

  App.modulos.push({
    id: 'pesos', titulo: 'Pesos de materiais', desc: 'Peso de tubos, barras e sextavados em 16 materiais',
    abrir(tela) {
      const pad = { C5: '', C6: '', C7: '', G5: 63, G6: 47, K5: 40, K6: 20, K7: 6000, K8: 1.06, O5: '', O6: '', O7: '', S5: '', S6: '' };
      const v = App.estado('pesos', pad);
      let aba = App.aba('pesosAba', 'G');
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcPesos(v), mudou = () => { App.guardar('pesos', v); desenhar(); };
        const abas = App.el('div', { class: 'abas' });
        FORMAS.forEach(f => { const b = App.el('button', f.k === aba ? { class: 'ativa' } : null, f.nome); b.onclick = () => { aba = f.k; App.setAba('pesosAba', aba); desenhar(); }; abas.appendChild(b); });
        tela.appendChild(abas);
        const f = FORMAS.find(x => x.k === aba), idx = FORMAS.indexOf(f) + 1;
        App.montarBloco(tela, 'ps' + f.k, { titulo: f.nome, figura: ['img/secao2.png', 'img/secao1.png', 'img/secao6.png', 'img/secao5.png', 'img/secao8.png'][idx - 1],
          campos: f.ent.map(([id, rot]) => ({ id, rotulo: rot, un: 'mm' })),
          calcular: () => [{ tipo: 'titulo', rotulo: 'Peso bruto por material' }, ...MATERIAIS.map(([nome, rho], i) => ({ rotulo: nome, valor: r[f.k + (10 + i)], un: 'kg', casas: 3, tipo: 'res', formula: App.fmt(rho * 1e6, 2) + ' g/cm³' }))] }, v, mudou);
        tela.appendChild(App.el('p', { class: 'nota' }, 'Peso bruto, sem perdas de corte. Densidades conforme a aba Pesos de Materiais da planilha.'));
        const img = tela.querySelector('img.figura'); if (img) img.onerror = () => img.remove();
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });

  App.modulos.push({
    id: 'raio', titulo: 'Raio de arco', desc: 'Raio e diâmetro a partir da corda e da flecha do arco',
    abrir(tela) {
      const v = App.estado('raio', { M8: 38, M9: 7.8 });
      const desenhar = () => {
        tela.innerHTML = '';
        const r = calcRaio(v);
        App.montarBloco(tela, 'rr', { titulo: 'Raio, corda, flecha e ângulo de um arco de círculo', figura: 'img/consulta/calculo-raio-1.jpg', campos: [
          { id: 'M8', rotulo: 'C – corda (distância entre os dois pontos da curva)', un: 'mm' },
          { id: 'M9', rotulo: 'F – flecha (altura do arco no ponto médio)', un: 'mm' }], calcular: () => [
          { rotulo: 'R = ((C/2)² + F²) / (2·F)', valor: r.M7, un: 'mm', casas: 3 },
          { rotulo: 'Diâmetro = 2·R', valor: r.M6, un: 'mm', casas: 4 }] }, v, () => { App.guardar('raio', v); desenhar(); });
        const img = tela.querySelector('img.figura'); if (img) { img.style.maxHeight = '320px'; img.onerror = () => img.remove(); }
      };
      desenhar();
    }
  });

  App.modulos.push({
    id: 'ftools', titulo: 'Tensão admissível e Wx', desc: 'σadm = TR / FS e Wx necessário a partir do momento do Ftool',
    abrir(tela) {
      const v = App.estado('ftools', { C5: 'SAE 1045', C7: '', C14: 6000000 });
      const desenhar = () => {
        tela.innerHTML = '';
        const r = calcFtools(v), c = App.crit(), mudou = () => { App.guardar('ftools', v); desenhar(); };
        App.montarBloco(tela, 'fa', { titulo: 'A) Tensão admissível: σadm = TR / FS', campos: [
          { id: 'C5', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) },
          { id: 'C7', rotulo: 'TR manual (opcional, substitui σy)', un: 'MPa' }], calcular: () => [
          { rotulo: 'σy do material', valor: r.C6, un: 'MPa', casas: 1 },
          { rotulo: 'TR – tensão de referência usada', valor: r.C8, un: 'MPa', casas: 1 },
          { rotulo: 'FS – fator de segurança', valor: r.C9, un: '–' },
          { rotulo: 'σadm = TR / FS', valor: r.C10, un: 'MPa', tipo: 'base' },
          { rotulo: 'τadm = ' + App.fmt(c.razaoTau, 3) + ' · σadm', valor: r.C11, un: 'MPa', tipo: 'base' }] }, v, mudou);
        App.montarBloco(tela, 'fb', { titulo: 'B) Módulo resistente necessário: Wx = MF / σadm', campos: [
          { id: 'C14', rotulo: 'MF – momento fletor (do Ftool)', un: 'N·mm' }], calcular: () => [
          { rotulo: 'Wx necessário', valor: r.C15, un: 'mm³', casas: 1 },
          { rotulo: 'Wx necessário', valor: r.C16, un: 'cm³', formula: 'escolha uma seção com Wx ≥ este valor (Banco de perfis ou Seções)' }] }, v, mudou);
      };
      desenhar();
    }
  });
})();
