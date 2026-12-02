/* Travessão em X com viga passante, 2 meios-braços e mesas de união. Chaves = células da aba "Calc Travessão X Passante". */
'use strict';
(function () {
  const N = x => App.N(x), rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI;

  function calcular(v) {
    const c = App.crit(), g = c.g, psi = c.psi, E = c.E, r = {};
    const m = App.material(v.C5), mm = App.material(v.C25);
    const s = App.secaoViga.calc({ tipo: v.C12, perfil: v.C14, d1: v.C15, d2: v.C16, e: v.C17, Ixm: v.C18, Wxm: v.C19, Avm: v.C20, pesom: v.C21 }, E, m.sy);
    r.sec = s; r.C13 = s.t; r.C22 = s.conf;
    r.C43 = s.A; r.C44 = s.peso; r.C45 = s.Ix; r.C46 = s.Wx; r.C47 = s.Av; r.C48 = s.k; r.C49 = s.H; r.C50 = s.B; r.C51 = s.tref;
    const A = N(v.C7), B = N(v.C8), np = N(v.C9), tp = N(v.C26), bp = N(v.C27), ap = N(v.C28);
    // geometria
    r.C31 = Math.sqrt((A / 2) ** 2 + (B / 2) ** 2); r.C32 = 2 * r.C31;
    r.C33 = deg(Math.atan(B / A)); r.C34 = 2 * r.C33;
    r.C35 = (r.C50 / 2) / Math.sin(rad(r.C34));
    r.C36 = r.C31 - r.C35; r.C37 = r.C31 - ap;
    r.C38 = ap > r.C35 + 10 ? 'OK' : 'Aumente ap';
    r.C39 = (2 * r.C31 + 2 * r.C36) / 1000 * N(r.C44);
    r.C40 = 2 * (2 * ap) ** 2 * tp * 7.85 / 1e6;
    // esforços
    r.C54 = N(v.C6) * g * psi; r.C55 = r.C54 / np;
    r.C56 = N(r.C44) * g * psi / 1000;
    const P = r.C55, q = r.C56, Lb = r.C31, Lc = r.C37, Lr = r.C31 - r.C35;
    r.C57 = P * Lc + q * Lc ** 2 / 2; r.C58 = P + q * Lb; r.C59 = P * Lb + q * Lb ** 2 / 2;
    r.C60 = P * Lr + q * Lr ** 2 / 2; r.C61 = P + q * Lr;
    // G) tubo na ponta da mesa
    r.C64 = m.sy; r.C65 = r.C57 / (r.C46 * 1000); r.C66 = m.sadm; r.C67 = r.C65 / r.C66;
    r.C68 = r.C67 <= 1 ? 'OK' : 'NÃO PASSA'; r.C69 = r.C57 / r.C66 / 1000;
    r.C70 = N(r.C47) <= 0 ? 'Informe Av' : r.C48 * r.C58 / (r.C47 * 100);
    r.C71 = m.tadm; const tn = typeof r.C70 === 'number';
    r.C72 = tn ? (r.C70 <= r.C71 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.D72 = tn ? r.C70 / r.C71 : '';
    r.C73 = tn ? Math.sqrt(r.C65 ** 2 + 3 * r.C70 ** 2) : '';
    r.C74 = typeof r.C73 === 'number' ? (r.C73 <= r.C66 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.D74 = typeof r.C73 === 'number' ? r.C73 / r.C66 : '';
    r.C75 = s.esb; r.C76 = s.verEsb; r.D76 = s.uEsb;
    const EI = E * r.C45 * 1e4;
    r.C77 = P * Lb ** 3 / (3 * EI) + q * Lb ** 4 / (8 * EI); r.C78 = 2 * Lb / c.nFlecha;
    r.C79 = r.C77 <= r.C78 ? 'OK' : 'NÃO PASSA'; r.D79 = r.C77 / r.C78;
    // H) seção composta
    r.C82 = mm.sy; r.C83 = mm.sadm;
    r.C84 = r.C45 + 2 * (bp * tp ** 3 / 12 + bp * tp * ((r.C49 + tp) / 2) ** 2) / 1e4;
    r.C85 = r.C84 * 10 / (r.C49 / 2 + tp);
    r.C86 = r.C59 / (r.C85 * 1000); r.C87 = Math.min(r.C66, r.C83);
    r.C88 = r.C86 <= r.C87 ? 'OK' : 'NÃO PASSA'; r.D88 = r.C86 / r.C87;
    // I) transferência pelas mesas
    r.C91 = r.C60 / (r.C49 + tp); r.C92 = r.C91 / (bp * tp);
    r.C93 = r.C92 <= r.C83 ? 'OK' : 'NÃO PASSA'; r.D93 = r.C92 / r.C83;
    const limAba = 0.56 * Math.sqrt(E / r.C82);
    r.C94 = Math.max(0, (bp - r.C50) / 2) / tp; r.limAba = limAba;
    r.C95 = r.C94 <= limAba ? 'OK' : 'NÃO PASSA'; r.D95 = r.C94 / limAba;
    const zp = N(v.C96);
    r.C97 = typeof r.C51 === 'number' ? (zp <= Math.min(tp, r.C51) ? 'OK' : 'NÃO PASSA') : (zp <= tp ? 'OK' : 'NÃO PASSA');
    r.C100 = 0.6 * N(v.C98) / (1.2 * N(v.C99));
    r.C101 = ap - r.C35; r.C102 = 2 * r.C101 + Math.min(bp, r.C50);
    r.C103 = r.C91 / (r.C102 * 0.707 * zp);
    r.C104 = r.C103 <= r.C100 ? 'OK' : 'NÃO PASSA'; r.D104 = r.C103 / r.C100;
    r.C105 = Math.max(0, (r.C91 / (r.C100 * 0.707 * zp) - Math.min(bp, r.C50)) / 2); r.apMin = r.C35 + r.C105;
    // J) cortante do meio-braço
    r.C109 = r.C61 / (2 * r.C49 * 0.707 * N(v.C108));
    r.C110 = r.C109 <= r.C100 ? 'OK' : 'NÃO PASSA'; r.D110 = r.C109 / r.C100;
    // K) cargas
    r.C113 = N(v.C6) + r.C39 + r.C40; r.C114 = N(v.C6) / np;
    const vs = [r.C68, r.C72, r.C74, r.C76, r.C79, r.C88, r.C93, r.C95, r.C97, r.C104, r.C110];
    r.C117 = (r.C22 !== 'OK' || r.C38 !== 'OK' || !tn) ? 'REVISAR DADOS' : (vs.every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
    return r;
  }

  App.travessaoXInterno = { calcular };
  App.modulos.push({
    id: 'travessao-x', titulo: 'Travessão X passante', desc: 'X com viga passante, meios-braços, mesas de união e soldas',
    abrir(tela) {
      const pad = { C5: 'SAE 1020', C6: 2000, C7: 1200, C8: 800, C9: 3, C12: 'Tubo quadrado', C14: 'W 200 x 22,5', C15: 100, C16: 150, C17: 6.35, C18: '', C19: '', C20: '', C21: '',
        C25: 'A36', C26: 6.35, C27: 250, C28: 250, C96: 6, C98: 482, C99: 3, C108: 6 };
      const v = App.estado('travessao-x', pad);
      let aba = App.aba('txAba', 'A');
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), c = App.crit(), mudou = () => { App.guardar('travessao-x', v); desenhar(); };
        const mats = () => App.materiais().map(m => m.nome);
        const abas = App.el('div', { class: 'abas' });
        [['A', 'Entradas e seção'], ['G', 'Tubo e flecha'], ['H', 'Mesas e soldas'], ['K', 'Cargas e resultado']].forEach(([k, t]) => { const b = App.el('button', k === aba ? { class: 'ativa' } : null, t); b.onclick = () => { aba = k; App.setAba('txAba', k); desenhar(); }; abas.appendChild(b); });
        tela.appendChild(abas);
        const Bl = (id, titulo, fig, campos, res) => App.montarBloco(tela, id, { titulo, figura: fig, campos, calcular: () => res }, v, mudou);
        if (aba === 'A') {
          Bl('txA', 'A) Entradas', 'img/txp-1.png', [
            { id: 'C5', rotulo: 'Material das vigas', tipo: 'lista', opcoes: mats }, { id: 'C6', rotulo: 'Capacidade (carga útil)', un: 'kg' },
            { id: 'C7', rotulo: 'A – pontos de pega no comprimento', un: 'mm' }, { id: 'C8', rotulo: 'B – pontos de pega na largura', un: 'mm' },
            { id: 'C9', rotulo: 'Nº de pontos que dividem a carga (4 pernas: 3)', un: '–' }], []);
          Bl('txB', 'B) Seção das vigas', 'img/txp-' + (r.C13 + 1) + '.png', App.secaoViga.campos(['C12', 'C14', 'C15', 'C16', 'C17', 'C18', 'C19', 'C20', 'C21'], v, r.sec), App.secaoViga.linhas(r.sec));
          Bl('txC', 'C) Mesas de união (superior e inferior)', null, [
            { id: 'C25', rotulo: 'Material das mesas', tipo: 'lista', opcoes: mats }, { id: 'C26', rotulo: 'tp – espessura de cada mesa', un: 'mm' },
            { id: 'C27', rotulo: 'bp – largura da mesa sobre cada braço', un: 'mm' }, { id: 'C28', rotulo: 'ap – avanço da mesa a partir do centro', un: 'mm' }], []);
          Bl('txD', 'D) Geometria do X', null, [], [
            { rotulo: 'Lb – comprimento de cada braço', valor: r.C31, un: 'mm', casas: 0 }, { rotulo: 'Comprimento da viga passante', valor: r.C32, un: 'mm', casas: 0 },
            { rotulo: 'θ = atan(B/A)', valor: r.C33, un: '°', casas: 1 }, { rotulo: 'Ângulo entre as vigas (lado B) = 2θ', valor: r.C34, un: '°', casas: 1, formula: 'e ' + App.fmt(180 - r.C34, 1) + '° do lado do comprimento A' },
            { rotulo: 's0 – centro até a face da viga passante', valor: r.C35, un: 'mm', casas: 0 }, { rotulo: 'Comprimento de cada meio-braço ≈ Lb − s0', valor: r.C36, un: 'mm', casas: 0 },
            { rotulo: 'Lc – balanço do tubo sozinho = Lb − ap', valor: r.C37, un: 'mm', casas: 0 }, { rotulo: 'Conferência: ap > s0', valor: r.C38, tipo: 'verif' },
            { rotulo: 'Massa das vigas', valor: r.C39, un: 'kg' }, { rotulo: 'Massa das 2 mesas (aprox.)', valor: r.C40, un: 'kg' }]);
        } else if (aba === 'G') {
          Bl('txF', 'F) Esforços', null, [], [
            { rotulo: 'F = kg · g · ψ', valor: r.C54, un: 'N', casas: 0 }, { rotulo: 'P – força em cada ponto de pega', valor: r.C55, un: 'N', casas: 0, formula: '= ' + App.fmt(r.C55 / c.g, 0) + ' kgf por ponta (já com ψ)' },
            { rotulo: 'q – peso próprio = massa · g · ψ', valor: r.C56, un: 'N/mm', casas: 4 },
            { rotulo: 'M1 – ponta da mesa = P·Lc + q·Lc²/2', valor: r.C57, un: 'N·mm', casas: 0 }, { rotulo: 'V – cortante no tubo = P + q·Lb', valor: r.C58, un: 'N', casas: 0 },
            { rotulo: 'M2 – centro da viga passante', valor: r.C59, un: 'N·mm', casas: 0 }, { rotulo: 'M3 – raiz do meio-braço', valor: r.C60, un: 'N·mm', casas: 0 },
            { rotulo: 'Vr – cortante na raiz do meio-braço', valor: r.C61, un: 'N', casas: 0 }]);
          Bl('txG', 'G) Tubo na ponta da mesa (tubo sozinho)', null, [], [
            { rotulo: 'σy', valor: r.C64, un: 'MPa' }, { rotulo: 'σ = M1 / Wx', valor: r.C65, un: 'MPa' }, { rotulo: 'σadm = σy / FS', valor: r.C66, un: 'MPa', tipo: 'base' },
            { rotulo: 'Utilização σ / σadm', valor: r.C67, tipo: 'util', formula: 'FS real = ' + App.fmt(r.C64 / r.C65, 2) }, { rotulo: 'Verificação de flexão', valor: r.C68, tipo: 'verif' },
            { rotulo: 'Wx necessário = M1 / σadm', valor: r.C69, un: 'cm³' },
            { rotulo: 'τ = k · V / Av', valor: r.C70, un: 'MPa' }, { rotulo: 'τadm', valor: r.C71, un: 'MPa', tipo: 'base' },
            { rotulo: 'Utilização τ', valor: r.D72, tipo: 'util' }, { rotulo: 'Verificação de cisalhamento', valor: r.C72, tipo: 'verif' },
            { rotulo: 'σeq = √(σ² + 3·τ²)', valor: r.C73, un: 'MPa' }, { rotulo: 'Utilização von Mises', valor: r.D74, tipo: 'util', ref: { rotulo: 'σadm = σy / FS', valor: r.C66, un: 'MPa' } }, { rotulo: 'Verificação von Mises', valor: r.C74, tipo: 'verif' },
            { rotulo: 'Esbeltez da parede', valor: r.C75, un: '–', casas: 2, formula: r.sec.esbTxt }, { rotulo: 'Utilização (÷ 0,07·E/fy)', valor: r.D76, tipo: 'util', ref: { rotulo: 'Referência da % = 0,07·E/fy', valor: typeof r.D76 === 'number' ? r.C75 / r.D76 : '', un: '–', casas: 1 } }, { rotulo: 'Flambagem local da parede', valor: r.C76, tipo: 'verif' },
            { rotulo: 'δ – flecha na ponta (tubo sozinho em Lb)', valor: r.C77, un: 'mm' }, { rotulo: 'δadm = 2·Lb / n', valor: r.C78, un: 'mm', tipo: 'base' },
            { rotulo: 'Utilização δ', valor: r.D79, tipo: 'util' }, { rotulo: 'Verificação de flecha', valor: r.C79, tipo: 'verif' },
            { tipo: 'html', html: App.desenhoFlecha({ caso: 4, d: r.C77, dadm: r.C78, L: r.C31, titulo: 'Braço em balanço a partir do centro (escala exagerada)' }) }]);
        } else if (aba === 'H') {
          Bl('txH', 'H) Seção composta no centro (viga + 2 mesas)', 'img/txp-10.png', [], [
            { rotulo: 'σy das mesas', valor: r.C82, un: 'MPa' }, { rotulo: 'σadm das mesas', valor: r.C83, un: 'MPa', tipo: 'base' },
            { rotulo: 'Ic = Ix + 2·[bp·tp³/12 + bp·tp·((H + tp)/2)²]', valor: r.C84, un: 'cm⁴' }, { rotulo: 'Wc = Ic / (H/2 + tp)', valor: r.C85, un: 'cm³' },
            { rotulo: 'σ no centro = M2 / Wc', valor: r.C86, un: 'MPa' }, { rotulo: 'σadm usada (menor)', valor: r.C87, un: 'MPa', tipo: 'base' },
            { rotulo: 'Utilização', valor: r.D88, tipo: 'util' }, { rotulo: 'Verificação da seção composta', valor: r.C88, tipo: 'verif' }]);
          Bl('txI', 'I) Momento do braço dividido transferido pelas mesas', 'img/txp-11.png', [
            { id: 'C96', rotulo: 'zp – perna do filete mesa × viga', un: 'mm' }, { id: 'C98', rotulo: 'FEXX – resistência do metal de solda', un: 'MPa' },
            { id: 'C99', rotulo: 'Nd – fator de projeto BTH-1 (A 2,0 · B 3,0)', un: '–' }], [
            { rotulo: 'T = M3 / (H + tp)', valor: r.C91, un: 'N', casas: 0 }, { rotulo: 'σ na mesa = T / (bp·tp)', valor: r.C92, un: 'MPa' },
            { rotulo: 'Utilização', valor: r.D93, tipo: 'util', ref: { rotulo: 'σadm das mesas', valor: r.C83, un: 'MPa' } }, { rotulo: 'Verificação da mesa', valor: r.C93, tipo: 'verif' },
            { rotulo: 'Aba livre = ((bp − B)/2) / tp', valor: r.C94, un: '–', formula: 'limite 0,56·√(E/fy) = ' + App.fmt(r.limAba, 1) }, { rotulo: 'Utilização', valor: r.D95, tipo: 'util', ref: { rotulo: 'Limite 0,56·√(E/fy)', valor: r.limAba, un: '–', casas: 1 } }, { rotulo: 'Verificação da aba livre', valor: r.C95, tipo: 'verif' },
            { rotulo: 'Conferência zp ≤ menor espessura', valor: r.C97, tipo: 'verif' },
            { rotulo: 'Fv adm da solda = 0,6·FEXX / (1,2·Nd)', valor: r.C100, un: 'MPa', tipo: 'base' },
            { rotulo: 'Lw – solda longitudinal por borda = ap − s0', valor: r.C101, un: 'mm', casas: 0 }, { rotulo: 'Comprimento de solda = 2·Lw + transversal', valor: r.C102, un: 'mm', casas: 0 },
            { rotulo: 'fw = T / (comprimento · 0,707 · zp)', valor: r.C103, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D104, tipo: 'util', ref: { rotulo: 'Fv adm da solda', valor: r.C100, un: 'MPa' } }, { rotulo: 'Verificação da solda das mesas', valor: r.C104, tipo: 'verif' },
            { rotulo: 'Lw mínimo por borda', valor: r.C105, un: 'mm', casas: 0, formula: 'ap mínimo ≈ ' + App.fmt(r.apMin, 0) + ' mm' }]);
          Bl('txJ', 'J) Cortante do meio-braço na lateral da viga passante', null, [{ id: 'C108', rotulo: 'zc – perna do filete do topo do meio-braço', un: 'mm' }], [
            { rotulo: 'fv = Vr / (2·H·0,707·zc)', valor: r.C109, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D110, tipo: 'util', ref: { rotulo: 'Fv adm da solda', valor: r.C100, un: 'MPa' } }, { rotulo: 'Verificação da solda de cortante', valor: r.C110, tipo: 'verif' }]);
        } else {
          Bl('txK', 'K) Cargas para olhais, pinos e acessórios', null, [], [
            { rotulo: 'Olhal / manilha CENTRAL – carga de trabalho', valor: r.C113, un: 'kg', formula: 'capacidade + vigas + mesas · use na tela Cisalhamento do pino (ela aplica ψ)' },
            { rotulo: 'Olhal / manilha de cada PONTA', valor: r.C114, un: 'kg', formula: 'manilha/corrente com WLL ≥ este valor' },
            { tipo: 'titulo', rotulo: 'Verificação geral' },
            { rotulo: 'Resultado (vigas + mesas + soldas)', valor: r.C117, tipo: 'verif' },
            { tipo: 'nota', rotulo: 'Hipóteses: correntes a prumo; CG no centro; viga passante inteira e o outro braço em 2 meios-braços soldados; mesas soldadas nas 4 vigas. Não coberto: olhal central na mesa, flexão local da mesa sob o olhal, esmagamento da parede lateral, carga excêntrica, pernas inclinadas.' }]);
        }
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
