/* Cisalhamento do pino: A) cisalhamento puro numa seção, B) pino e chapa com furo (olhal), C) parafusos ISO 898-1.
   Chaves = endereços das células da aba "Calc Cisalhamento Pino". */
'use strict';
(function () {
  const SECOES = ['CÍRCULO', 'RETANGULAR', 'QUADRADA', 'TRIÂNGULO', 'TUBO CIRCULAR', 'TUBO RETANGULAR', 'TUBO QUADRADO'];
  const R10 = ['D – diâmetro', 'b – base', 'a – lado', 'b – base', 'D – diâmetro externo', 'B – base externa', 'a – lado externo'];
  const R11 = ['', 'h – altura', '', 'h – altura', '', 'H – altura externa', ''];
  const R12 = ['', '', '', '', 'e – espessura da parede', 'e – espessura da parede', 'e – espessura da parede'];
  const PI = Math.PI, N = x => App.N(x);
  const bitolas = () => App.dados.parafusos.bitolas;
  const classes = () => App.dados.parafusos.classes;

  function calcular(v) {
    const c = App.crit(), r = {}, g = c.g, psi = c.psi;
    // A) cisalhamento puro
    const s = SECOES.indexOf(v.C8) + 1 || 1; r.C9 = s;
    const a1 = N(v.C10), a2 = N(v.C11), e = N(v.C12);
    r.E12 = (s >= 5 && e <= 0) ? 'Informe a espessura.' : ((s === 5 && 2 * e >= a1) || (s === 6 && (2 * e >= a1 || 2 * e >= a2)) || (s === 7 && 2 * e >= a1)) ? 'ESPESSURA INVÁLIDA' : '';
    r.C14 = [PI * a1 ** 2 / 4, a1 * a2, a1 ** 2, a1 * a2 / 2, PI / 4 * (a1 ** 2 - (a1 - 2 * e) ** 2), a1 * a2 - (a1 - 2 * e) * (a2 - 2 * e), a1 ** 2 - (a1 - 2 * e) ** 2][s - 1];
    r.C15 = N(v.C6) * g * psi;
    r.C16 = r.C15 / (N(v.C7) * r.C14);
    const mA = App.material(v.C5);
    r.C17 = mA.tadm;
    r.C18 = r.C16 / r.C17;
    r.C19 = App.ok(r.C18, 1);
    r.C20 = r.C15 / (N(v.C7) * r.C17);
    r.fsA = mA.sy * c.razaoTau / r.C16;
    // B) pino e olhal
    const mp = App.material(v.C24), mc = App.material(v.C25);
    const d = N(v.C27), n = N(v.C28), t = N(v.C29), w = N(v.C30), ed = N(v.C31), fe = N(v.C32);
    r.C34 = N(v.C26) * g * psi;
    r.C35 = mc.sadm; r.C36 = mc.tadm; r.C37 = mp.tadm;
    r.C39 = r.C34 / (n * PI * d * d / 4); r.C40 = App.ok(r.C39, r.C37); r.D40 = r.C39 / r.C37;
    r.C41 = r.C34 / (d * t); r.C42 = App.ok(r.C41, fe * r.C35); r.D42 = r.C41 / (fe * r.C35);
    r.C43 = r.C34 / ((w - d) * t); r.C44 = App.ok(r.C43, r.C35); r.D44 = r.C43 / r.C35;
    r.C45 = r.C34 / (2 * t * (ed - d / 2)); r.C46 = App.ok(r.C45, r.C36); r.D46 = r.C45 / r.C36;
    r.C48 = [r.C40, r.C42, r.C44, r.C46].includes('ERRO') ? 'ERRO' : ([r.C40, r.C42, r.C44, r.C46].every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
    r.fsP = [mp.sy * c.razaoTau / r.C39, mc.sy / r.C41, mc.sy / r.C43, mc.sy * c.razaoTau / r.C45];
    // C) parafusos
    const b = bitolas().find(x => x.bitola === v.C54) || bitolas()[0];
    const k = classes().find(x => x.classe === v.C53) || classes()[0];
    r.C61 = b.d; r.C62 = b.passo;
    r.C63 = PI / 4 * (b.d - 0.9382 * b.passo) ** 2;
    r.C64 = v.C59 === 'Não' ? PI * b.d ** 2 / 4 : r.C63;
    r.C65 = k.Rp02; r.Rm = k.Rm; r.HRC = k.HRC;
    r.C66 = r.C65 / c.FS;
    r.C67 = r.C66 * c.razaoTau;
    r.C68 = N(v.C56) * g * psi / N(v.C55);
    r.C69 = N(v.C57) * g * psi / N(v.C55);
    r.C71 = r.C68 / r.C63; r.C72 = App.ok(r.C71, r.C66); r.D72 = r.C71 / r.C66;
    r.C73 = r.C69 / (N(v.C58) * r.C64); r.C74 = App.ok(r.C73, r.C67); r.D74 = r.C73 / r.C67;
    r.C75 = Math.sqrt(r.C71 ** 2 + 3 * r.C73 ** 2); r.C76 = App.ok(r.C75, r.C66); r.D76 = r.C75 / r.C66;
    r.C78 = [r.C72, r.C74, r.C76].includes('ERRO') ? 'ERRO' : ([r.C72, r.C74, r.C76].every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
    r.C80 = k.Sp * r.C63;
    return r;
  }

  App.pinoInterno = { calcular };
  App.modulos.push({
    id: 'pino', titulo: 'Cisalhamento do pino', desc: 'Cisalhamento puro, pino e olhal, parafusos 8.8 / 10.9 / 12.9',
    abrir(tela) {
      const pad = { C5: 'SAE 1045', C6: 600, C7: 1, C8: 'CÍRCULO', C10: 50, C11: 18, C12: '',
        C24: 'SAE 1045', C25: 'A36', C26: 1200, C27: 12, C28: 2, C29: 15.88, C30: 50, C31: 18, C32: 1,
        C53: '12.9', C54: 'M16', C55: 1, C56: 0, C57: 1000, C58: 1, C59: 'Não' };
      const v = App.estado('pino', pad);
      let aba = App.aba('pinoAba', 'A');
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), c = App.crit(), mudou = () => { App.guardar('pino', v); desenhar(); };
        const mats = () => App.materiais().map(m => m.nome);
        const abas = App.el('div', { class: 'abas' });
        [['A', 'A) Seção'], ['B', 'B) Pino e olhal'], ['C', 'C) Parafusos']].forEach(([k, t]) => { const b = App.el('button', k === aba ? { class: 'ativa' } : null, t); b.onclick = () => { aba = k; App.setAba('pinoAba', k); desenhar(); }; abas.appendChild(b); });
        tela.appendChild(abas);
        const s = r.C9;
        if (aba === 'A') {
          App.montarBloco(tela, 'pA', { titulo: 'A) Cisalhamento puro na seção', figura: 'img/pino-' + s + '.png', campos: [
            { id: 'C5', rotulo: 'Material', tipo: 'lista', opcoes: mats },
            { id: 'C6', rotulo: 'Carga', un: 'kg' },
            { id: 'C7', rotulo: 'Nº de planos de corte (1 simples, 2 duplo)', un: '–' },
            { id: 'C8', rotulo: 'Seção', tipo: 'lista', opcoes: SECOES },
            { id: 'C10', rotulo: R10[s - 1], un: 'mm' },
            { id: 'C11', rotulo: R11[s - 1], un: 'mm', mostrar: () => !!R11[s - 1] },
            { id: 'C12', rotulo: R12[s - 1], un: 'mm', mostrar: () => !!R12[s - 1] }],
            calcular: () => [
              ...(r.E12 ? [{ rotulo: 'Conferência da seção', valor: r.E12, tipo: 'verif' }] : []),
              { rotulo: 'Área da seção A', valor: r.C14, un: 'mm²' },
              { rotulo: 'F = kg · g · ψ', valor: r.C15, un: 'N' },
              { rotulo: 'τ = F / (n · A)', valor: r.C16, un: 'MPa' },
              { rotulo: 'τadm', valor: r.C17, un: 'MPa', tipo: 'base', formula: 'τadm = razão × σy / FS' },
              { rotulo: 'Utilização τ / τadm', valor: r.C18, tipo: 'util', formula: 'FS real = ' + App.fmt(r.fsA, 2) },
              { rotulo: 'Verificação', valor: r.C19, tipo: 'verif' },
              { rotulo: 'Área mínima necessária', valor: r.C20, un: 'mm²' }] }, v, mudou);
        } else if (aba === 'B') {
          App.montarBloco(tela, 'pB', { titulo: 'B) Pino e chapa com furo (olhal)', figura: 'img/pino-8.png', campos: [
            { id: 'C24', rotulo: 'Material do pino', tipo: 'lista', opcoes: mats },
            { id: 'C25', rotulo: 'Material da chapa', tipo: 'lista', opcoes: mats },
            { id: 'C26', rotulo: 'Carga', un: 'kg' },
            { id: 'C27', rotulo: 'd – diâmetro do pino', un: 'mm' },
            { id: 'C28', rotulo: 'n – planos de corte do pino', un: '–' },
            { id: 'C29', rotulo: 't – espessura que apoia no pino', un: 'mm' },
            { id: 'C30', rotulo: 'w – largura da chapa no furo', un: 'mm' },
            { id: 'C31', rotulo: 'e – centro do furo à borda', un: 'mm' },
            { id: 'C32', rotulo: 'Fator de esmagamento (× σadm)', un: '–' }],
            calcular: () => [
              { rotulo: 'Força de cálculo F', valor: r.C34, un: 'N' },
              { rotulo: 'σadm da chapa', valor: r.C35, un: 'MPa', tipo: 'base' },
              { rotulo: 'τadm da chapa', valor: r.C36, un: 'MPa', tipo: 'base' },
              { rotulo: 'τadm do pino', valor: r.C37, un: 'MPa', tipo: 'base' },
              { tipo: 'titulo', rotulo: '1) Cisalhamento do pino' },
              { rotulo: 'τ = F / (n·π·d²/4)', valor: r.C39, un: 'MPa', formula: 'FS real = ' + App.fmt(r.fsP[0], 2) },
              { rotulo: 'Utilização', valor: r.D40, tipo: 'util', ref: { rotulo: 'τadm do pino', valor: r.C37, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C40, tipo: 'verif' },
              { tipo: 'titulo', rotulo: '2) Esmagamento' },
              { rotulo: 'σb = F / (d·t)', valor: r.C41, un: 'MPa', formula: 'limite = fator × σadm da chapa · FS real = ' + App.fmt(r.fsP[1], 2) },
              { rotulo: 'Utilização', valor: r.D42, tipo: 'util', ref: { rotulo: 'Limite = fator × σadm da chapa', valor: r.C41 / r.D42, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C42, tipo: 'verif' },
              { tipo: 'titulo', rotulo: '3) Tração na seção líquida' },
              { rotulo: 'σ = F / ((w − d)·t)', valor: r.C43, un: 'MPa', formula: 'sem concentração de tensão · FS real = ' + App.fmt(r.fsP[2], 2) },
              { rotulo: 'Utilização', valor: r.D44, tipo: 'util', ref: { rotulo: 'σadm da chapa', valor: r.C35, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C44, tipo: 'verif' },
              { tipo: 'titulo', rotulo: '4) Rasgamento' },
              { rotulo: 'τ = F / (2·t·(e − d/2))', valor: r.C45, un: 'MPa', formula: 'simplificado · FS real = ' + App.fmt(r.fsP[3], 2) },
              { rotulo: 'Utilização', valor: r.D46, tipo: 'util', ref: { rotulo: 'τadm da chapa', valor: r.C36, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C46, tipo: 'verif' },
              { tipo: 'titulo', rotulo: 'Verificação geral (pino e chapa)' },
              { rotulo: 'Resultado', valor: r.C48, tipo: 'verif' }] }, v, mudou);
        } else {
          App.montarBloco(tela, 'pC', { titulo: 'C) Parafusos (ISO 898-1)', figura: 'img/pino-9.png', campos: [
            { id: 'C53', rotulo: 'Classe de resistência', tipo: 'lista', opcoes: () => classes().map(x => x.classe) },
            { id: 'C54', rotulo: 'Bitola (rosca métrica grossa)', tipo: 'lista', opcoes: () => bitolas().map(x => x.bitola) },
            { id: 'C55', rotulo: 'Nº de parafusos que dividem a carga', un: '–' },
            { id: 'C56', rotulo: 'Carga de tração total', un: 'kg' },
            { id: 'C57', rotulo: 'Carga de cisalhamento total', un: 'kg' },
            { id: 'C58', rotulo: 'Planos de corte por parafuso', un: '–' },
            { id: 'C59', rotulo: 'O plano de corte passa pela rosca?', tipo: 'lista', opcoes: ['Sim', 'Não'] }],
            calcular: () => [
              { rotulo: 'd – diâmetro nominal', valor: r.C61, un: 'mm', casas: 1 },
              { rotulo: 'P – passo', valor: r.C62, un: 'mm' },
              { rotulo: 'As = π/4·(d − 0,9382·P)²', valor: r.C63, un: 'mm²', casas: 1 },
              { rotulo: 'Área de corte usada (por plano)', valor: r.C64, un: 'mm²', casas: 1, formula: v.C59 === 'Não' ? 'haste lisa π·d²/4' : 'área As (rosca)' },
              { rotulo: 'Rp0,2 – escoamento mínimo', valor: r.C65, un: 'MPa', casas: 0, formula: 'Rm mín = ' + r.Rm + ' MPa · dureza ' + r.HRC + ' HRC' },
              { rotulo: 'σadm = Rp0,2 / FS', valor: r.C66, un: 'MPa', tipo: 'base' },
              { rotulo: 'τadm = razão × σadm', valor: r.C67, un: 'MPa', tipo: 'base' },
              { rotulo: 'Ft – tração por parafuso', valor: r.C68, un: 'N' },
              { rotulo: 'Fv – cortante por parafuso', valor: r.C69, un: 'N' },
              { tipo: 'titulo', rotulo: '1) Tração' },
              { rotulo: 'σ = Ft / As', valor: r.C71, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D72, tipo: 'util', ref: { rotulo: 'σadm = Rp0,2 / FS', valor: r.C66, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C72, tipo: 'verif' },
              { tipo: 'titulo', rotulo: '2) Cisalhamento' },
              { rotulo: 'τ = Fv / (planos · A)', valor: r.C73, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D74, tipo: 'util', ref: { rotulo: 'τadm = razão × σadm', valor: r.C67, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C74, tipo: 'verif' },
              { tipo: 'titulo', rotulo: '3) Combinada' },
              { rotulo: 'σeq = √(σ² + 3·τ²)', valor: r.C75, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D76, tipo: 'util', ref: { rotulo: 'σadm = Rp0,2 / FS', valor: r.C66, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C76, tipo: 'verif' },
              { tipo: 'titulo', rotulo: 'Verificação geral (parafuso)' },
              { rotulo: 'Resultado', valor: r.C78, tipo: 'verif' },
              { rotulo: 'Carga de prova Fp = Sp · As', valor: r.C80, un: 'N', casas: 0, formula: '= ' + App.fmt(r.C80 / 9.80665, 0) + ' kgf · carga de ensaio, não de trabalho' },
              { tipo: 'nota', rotulo: 'Não considerados: pré-carga/torque, fadiga, alavanca (prying) e esmagamento da chapa (use o bloco B). Classe 12.9: sensível à fragilização por hidrogênio — evitar zincagem eletrolítica e solda.' }] }, v, mudou);
        }
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
