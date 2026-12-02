/* Travessão retangular: 2 longarinas + viga central, olhal central e 4 pontos de pega. Chaves = células da aba "Calc Travessão Retangular". */
'use strict';
(function () {
  const N = x => App.N(x);

  function viga(prefixo, r, sec, M, V, L, Pponta, q, E, nF, sadm, tadm) {
    // devolve objeto com σ, utilização, τ, von Mises, esbeltez e flecha de um balanço
    const o = {};
    o.s = M / (sec.Wx * 1000); o.u = o.s / sadm; o.ver = o.u <= 1 ? 'OK' : 'NÃO PASSA'; o.WxNec = M / sadm / 1000;
    o.tau = N(sec.Av) <= 0 ? 'Informe Av' : sec.k * V / (sec.Av * 100);
    const tn = typeof o.tau === 'number';
    o.verT = tn ? (o.tau <= tadm ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; o.uT = tn ? o.tau / tadm : '';
    o.seq = tn ? Math.sqrt(o.s ** 2 + 3 * o.tau ** 2) : '';
    o.verEq = typeof o.seq === 'number' ? (o.seq <= sadm ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; o.uEq = typeof o.seq === 'number' ? o.seq / sadm : '';
    const EI = E * sec.Ix * 1e4;
    o.d = Pponta * L ** 3 / (3 * EI) + q * L ** 4 / (8 * EI); o.dadm = 2 * L / nF;
    o.verD = o.d <= o.dadm ? 'OK' : 'NÃO PASSA'; o.uD = o.d / o.dadm; o.IxNec = sec.Ix * o.d / o.dadm;
    return o;
  }

  function calcular(v) {
    const c = App.crit(), g = c.g, psi = c.psi, E = c.E, r = {};
    const m = App.material(v.C5);
    const sL = App.secaoViga.calc({ tipo: v.C15, perfil: v.C17, d1: v.C18, d2: v.C19, e: v.C20, Ixm: v.C21, Wxm: v.C22, Avm: v.C23, pesom: v.C24 }, E, m.sy);
    const sC = App.secaoViga.calc({ tipo: v.C28, perfil: v.C30, d1: v.C31, d2: v.C32, e: v.C33, Ixm: v.C34, Wxm: v.C35, Avm: v.C36, pesom: v.C37 }, E, m.sy);
    r.sL = sL; r.sC = sC;
    r.C16 = sL.t; r.C25 = sL.conf; r.C29 = sC.t; r.C38 = sC.conf;
    [r.C49, r.C50, r.C51, r.C52, r.C53, r.C54, r.C55, r.C56, r.C57] = [sL.A, sL.peso, sL.Ix, sL.Wx, sL.Av, sL.k, sL.H, sL.B, sL.tref];
    [r.C60, r.C61, r.C62, r.C63, r.C64, r.C65, r.C66, r.C67, r.C68] = [sC.A, sC.peso, sC.Ix, sC.Wx, sC.Av, sC.k, sC.H, sC.B, sC.tref];
    const A = N(v.C7), B = N(v.C8), cab = v.C12 === 'Sim';
    r.C41 = A / 2 - N(v.C10); r.C42 = B / 2 - N(v.C11);
    r.C43 = 2 * A / 1000 * N(r.C50); r.C44 = cab ? 2 * B / 1000 * N(r.C50) : 0; r.C45 = B / 1000 * N(r.C61);
    r.C46 = r.C43 + r.C44 + r.C45;
    // longarinas
    r.C71 = N(v.C6) * g * psi; r.C72 = r.C71 / N(v.C9);
    r.C73 = N(r.C50) * g * psi / 1000; r.C74 = cab ? r.C73 * B / 2 : 0;
    const Pl = r.C72 + r.C74, La = r.C41;
    r.C75 = Pl * La + r.C73 * La ** 2 / 2; r.C76 = r.C75 / g / 1000; r.C77 = Pl + r.C73 * La;
    r.C79 = m.sadm; r.C84 = m.tadm; r.C102 = m.sadm; r.C107 = m.tadm; r.C119 = m.sy;
    const oL = viga('L', r, sL, r.C75, r.C77, La, Pl, r.C73, E, c.nFlecha, m.sadm, m.tadm);
    r.C78 = oL.s; r.C80 = oL.u; r.C81 = oL.ver; r.C82 = oL.WxNec; r.C83 = oL.tau; r.C85 = oL.verT; r.D85 = oL.uT; r.C86 = oL.seq; r.C87 = oL.verEq; r.D87 = oL.uEq;
    r.C88 = sL.esb; r.C89 = sL.verEsb; r.D89 = sL.uEsb; r.C90 = oL.d; r.C91 = oL.dadm; r.C92 = oL.verD; r.D92 = oL.uD; r.C93 = oL.IxNec;
    // viga central
    r.C96 = 2 * Pl + r.C73 * A; r.C97 = N(r.C61) * g * psi / 1000;
    const Lb = r.C42;
    r.C98 = r.C96 * Lb + r.C97 * Lb ** 2 / 2; r.C99 = r.C98 / g / 1000; r.C100 = r.C96 + r.C97 * Lb;
    const oC = viga('C', r, sC, r.C98, r.C100, Lb, r.C96, r.C97, E, c.nFlecha, m.sadm, m.tadm);
    r.C101 = oC.s; r.C103 = oC.u; r.C104 = oC.ver; r.C105 = oC.WxNec; r.C106 = oC.tau; r.C108 = oC.verT; r.D108 = oC.uT; r.C109 = oC.seq; r.C110 = oC.verEq; r.D110 = oC.uEq;
    r.C111 = sC.esb; r.C112 = sC.verEsb; r.D112 = sC.uEsb; r.C113 = oC.d; r.C114 = oC.dadm; r.C115 = oC.verD; r.D115 = oC.uD; r.C116 = oC.IxNec;
    // cargas
    r.C120 = N(v.C6) + r.C46; r.C121 = N(v.C6) / N(v.C9); r.C122 = r.C96 / g; r.C123 = r.C75 / g / 1000;
    const vs = [r.C81, r.C85, r.C87, r.C89, r.C92, r.C104, r.C108, r.C110, r.C112, r.C115];
    r.C126 = (r.C25 !== 'OK' || r.C38 !== 'OK' || typeof r.C83 !== 'number' || typeof r.C106 !== 'number') ? 'REVISAR DADOS' : (vs.every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
    return r;
  }

  const linhasViga = (r, k, titulo) => {
    const L = k === 'L';
    const g = a => r[a];
    const cs = L ? ['C75', 'C76', 'C77', 'C78', 'C79', 'C80', 'C81', 'C82', 'C83', 'C84', 'C85', 'D85', 'C86', 'C87', 'D87', 'C88', 'C89', 'D89', 'C90', 'C91', 'C92', 'D92', 'C93'] :
      ['C98', 'C99', 'C100', 'C101', 'C102', 'C103', 'C104', 'C105', 'C106', 'C107', 'C108', 'D108', 'C109', 'C110', 'D110', 'C111', 'C112', 'D112', 'C113', 'C114', 'C115', 'D115', 'C116'];
    const sec = L ? r.sL : r.sC;
    return [
      { rotulo: 'M – momento fletor máximo', valor: g(cs[0]), un: 'N·mm', casas: 0 }, { rotulo: 'M – momento fletor máximo', valor: g(cs[1]), un: 'kgf·m', casas: 1 },
      { rotulo: 'V – cortante máximo', valor: g(cs[2]), un: 'N', casas: 0 }, { rotulo: 'σ = M / Wx', valor: g(cs[3]), un: 'MPa' }, { rotulo: 'σadm = σy / FS', valor: g(cs[4]), un: 'MPa', tipo: 'base' },
      { rotulo: 'Utilização σ / σadm', valor: g(cs[5]), tipo: 'util', formula: 'FS real = ' + App.fmt(r.C119 / g(cs[3]), 2) }, { rotulo: 'Verificação de flexão', valor: g(cs[6]), tipo: 'verif' },
      { rotulo: 'Wx necessário = M / σadm', valor: g(cs[7]), un: 'cm³' },
      { rotulo: 'τ = k · V / Av', valor: g(cs[8]), un: 'MPa' }, { rotulo: 'τadm', valor: g(cs[9]), un: 'MPa', tipo: 'base' },
      { rotulo: 'Utilização τ', valor: g(cs[11]), tipo: 'util' }, { rotulo: 'Verificação de cisalhamento', valor: g(cs[10]), tipo: 'verif' },
      { rotulo: 'σeq = √(σ² + 3·τ²)', valor: g(cs[12]), un: 'MPa' }, { rotulo: 'Utilização von Mises', valor: g(cs[14]), tipo: 'util', ref: { rotulo: 'σadm = σy / FS', valor: g(cs[4]), un: 'MPa' } }, { rotulo: 'Verificação von Mises', valor: g(cs[13]), tipo: 'verif' },
      { rotulo: 'Esbeltez da parede', valor: g(cs[15]), un: '–', casas: 1, formula: sec.esbTxt }, { rotulo: 'Utilização (÷ 0,07·E/fy)', valor: g(cs[17]), tipo: 'util', ref: { rotulo: 'Referência da % = 0,07·E/fy', valor: typeof g(cs[17]) === 'number' ? g(cs[15]) / g(cs[17]) : '', un: '–', casas: 1 } }, { rotulo: 'Flambagem local da parede', valor: g(cs[16]), tipo: 'verif' },
      { rotulo: 'δ – flecha na ponta', valor: g(cs[18]), un: 'mm' }, { rotulo: 'δadm = 2·L / n', valor: g(cs[19]), un: 'mm', tipo: 'base' },
      { rotulo: 'Utilização δ', valor: g(cs[21]), tipo: 'util' }, { rotulo: 'Verificação de flecha', valor: g(cs[20]), tipo: 'verif' },
      { rotulo: 'Ix necessário para a flecha', valor: g(cs[22]), un: 'cm⁴' },
      { tipo: 'html', html: App.desenhoFlecha({ caso: 4, d: g(cs[18]), dadm: g(cs[19]), L: L ? r.C41 : r.C42, titulo: (L ? 'Longarina' : 'Viga central') + ': balanço a partir do apoio (escala exagerada)' }) }];
  };

  App.travessaoRetInterno = { calcular };
  App.modulos.push({
    id: 'travessao-ret', titulo: 'Travessão retangular', desc: '2 longarinas + viga central, olhal central e 4 pontos de pega',
    abrir(tela) {
      const pad = { C5: 'SAE 1020', C6: 2000, C7: 2000, C8: 1000, C9: 3, C10: 0, C11: 0, C12: 'Sim',
        C15: 'Tubo retangular', C17: 'W 200 x 22,5', C18: 100, C19: 150, C20: 6.35, C21: '', C22: '', C23: '', C24: '',
        C28: 'Tubo retangular', C30: 'W 250 x 25,3', C31: 100, C32: 200, C33: 6.35, C34: '', C35: '', C36: '', C37: '' };
      const v = App.estado('travessao-ret', pad);
      let aba = App.aba('trAba', 'A');
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), c = App.crit(), mudou = () => { App.guardar('travessao-ret', v); desenhar(); };
        const abas = App.el('div', { class: 'abas' });
        [['A', 'Entradas e seções'], ['G', 'Longarinas'], ['H', 'Viga central'], ['I', 'Cargas e resultado']].forEach(([k, t]) => { const b = App.el('button', k === aba ? { class: 'ativa' } : null, t); b.onclick = () => { aba = k; App.setAba('trAba', k); desenhar(); }; abas.appendChild(b); });
        tela.appendChild(abas);
        const Bl = (id, titulo, fig, campos, res) => App.montarBloco(tela, id, { titulo, figura: fig, campos, calcular: () => res }, v, mudou);
        if (aba === 'A') {
          Bl('trA', 'A) Entradas', 'img/tret-10.png', [
            { id: 'C5', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) }, { id: 'C6', rotulo: 'Capacidade (carga útil)', un: 'kg' },
            { id: 'C7', rotulo: 'A – pontos de pega no comprimento', un: 'mm' }, { id: 'C8', rotulo: 'B – distância entre longarinas', un: 'mm' },
            { id: 'C9', rotulo: 'Nº de pontos que dividem a carga (4 pernas: 3)', un: '–' },
            { id: 'C10', rotulo: 'rL – meia largura da viga central na ligação', un: 'mm' }, { id: 'C11', rotulo: 'rC – meia largura do cubo central', un: 'mm' },
            { id: 'C12', rotulo: 'Cabeceiras nas pontas?', tipo: 'lista', opcoes: ['Sim', 'Não'] }], []);
          Bl('trB', 'B) Seção das longarinas (e cabeceiras)', 'img/tret-' + r.C16 + '.png', App.secaoViga.campos(['C15', 'C17', 'C18', 'C19', 'C20', 'C21', 'C22', 'C23', 'C24'], v, r.sL), App.secaoViga.linhas(r.sL));
          Bl('trC', 'C) Seção da viga central', 'img/tret-' + r.C29 + '.png', App.secaoViga.campos(['C28', 'C30', 'C31', 'C32', 'C33', 'C34', 'C35', 'C36', 'C37'], v, r.sC), App.secaoViga.linhas(r.sC));
          Bl('trD', 'D) Geometria e massa', null, [], [
            { rotulo: 'La – balanço da longarina = A/2 − rL', valor: r.C41, un: 'mm', casas: 0 }, { rotulo: 'Lb – balanço da viga central = B/2 − rC', valor: r.C42, un: 'mm', casas: 0 },
            { rotulo: 'Massa das 2 longarinas', valor: r.C43, un: 'kg', casas: 1 }, { rotulo: 'Massa das 2 cabeceiras', valor: r.C44, un: 'kg', casas: 1 },
            { rotulo: 'Massa da viga central', valor: r.C45, un: 'kg', casas: 1 }, { rotulo: 'Massa da estrutura (tara parcial)', valor: r.C46, un: 'kg', casas: 1 }]);
        } else if (aba === 'G') {
          Bl('trG0', 'G) Longarinas: cargas (2 balanços de A/2)', null, [], [
            { rotulo: 'F = kg · g · ψ', valor: r.C71, un: 'N', casas: 0 }, { rotulo: 'P – força em cada ponto de pega', valor: r.C72, un: 'N', casas: 0, formula: '= ' + App.fmt(r.C72 / c.g, 0) + ' kgf por ponto (já com ψ)' },
            { rotulo: 'qL – peso próprio = massa · g · ψ', valor: r.C73, un: 'N/mm', casas: 4 }, { rotulo: 'Pcab – meia cabeceira em cada canto', valor: r.C74, un: 'N', casas: 0 }]);
          Bl('trG', 'Longarina: verificação', null, [], linhasViga(r, 'L'));
        } else if (aba === 'H') {
          Bl('trH0', 'H) Viga central: cargas (2 balanços de B/2)', null, [], [
            { rotulo: 'R – carga de cada longarina = 2·(P + Pcab) + qL·A', valor: r.C96, un: 'N', casas: 0, formula: '= ' + App.fmt(r.C96 / c.g, 0) + ' kgf (já com ψ)' },
            { rotulo: 'qC – peso próprio da viga central', valor: r.C97, un: 'N/mm', casas: 4 }]);
          Bl('trH', 'Viga central: verificação', null, [], linhasViga(r, 'C'));
        } else {
          Bl('trI', 'I) Cargas para olhais, pinos, ligações e acessórios', null, [], [
            { rotulo: 'σy do material', valor: r.C119, un: 'MPa', casas: 0 },
            { rotulo: 'Olhal / manilha CENTRAL – carga de trabalho', valor: r.C120, un: 'kg', casas: 1, formula: 'capacidade + tara parcial · use na tela Cisalhamento do pino (ela aplica ψ)' },
            { rotulo: 'Olhal / manilha de cada PONTA', valor: r.C121, un: 'kg', casas: 1 },
            { rotulo: 'Ligação longarina / viga central – força vertical', valor: r.C122, un: 'kgf', casas: 0, formula: 'já com ψ' },
            { rotulo: 'Ligação – momento (se a longarina for emendada)', valor: r.C123, un: 'kgf·m', casas: 1 },
            { tipo: 'titulo', rotulo: 'Verificação geral' },
            { rotulo: 'Resultado (longarinas + viga central)', valor: r.C126, tipo: 'verif' },
            { tipo: 'nota', rotulo: 'Hipóteses: correntes a prumo; CG no centro; pontos de pega nos cantos; longarina contínua apoiada na viga central. Não coberto: soldas e ligações (use as cargas acima), olhais, flambagem lateral de perfil aberto, torção por carga excêntrica.' }]);
        }
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
