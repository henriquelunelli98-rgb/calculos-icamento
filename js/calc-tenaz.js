/* Tenaz tipo tesoura (atrito): aperto, escorregamento, braço, pino central, elos e garras. Chaves = células da aba "Calc Tenaz". */
'use strict';
(function () {
  const N = x => App.N(x), rad = x => x * Math.PI / 180, PI = Math.PI;

  function calcular(v) {
    const c = App.crit(), g = c.g, r = {};
    const h1 = N(v.C12), b1 = N(v.C13), al = N(v.C14), h2 = N(v.C15), b2 = N(v.C16), mu = N(v.C8), S = N(v.C9);
    r.C19 = N(v.C6) * g * (v.C7 === 'Sim' ? c.psi : 1); const Wc = r.C19;
    r.C20 = Wc / (2 * Math.cos(rad(al))); r.C21 = r.C20 * Math.sin(rad(al));
    r.C22 = h2 <= 0 ? 'Informe h2' : Wc / (2 * h2) * (b1 + b2 + h1 * Math.tan(rad(al)));
    const nN = typeof r.C22 === 'number';
    r.C23 = nN ? r.C22 / (Wc / 2) : '';
    r.C24 = nN ? 2 * mu * r.C22 / Wc : '';
    r.C25 = nN ? (r.C24 >= S ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.D25 = nN ? S / r.C24 : '';
    r.muMin = nN ? S * Wc / (2 * r.C22) : '';
    r.C26 = nN ? r.C22 + r.C21 : '';
    r.C27 = Wc / 2 * b1 + r.C21 * h1;
    r.conf27 = nN ? r.C22 * h2 - Wc / 2 * b2 : 0;
    // braço
    const t = N(v.C30), Hb = N(v.C31), dh = N(v.C32);
    r.C33 = t * (Hb ** 3 - dh ** 3) / (6 * Hb);
    r.C34 = r.C33 <= 0 ? '' : r.C27 / r.C33;
    const m = App.material(v.C5); r.C35 = m.sadm;
    r.C36 = typeof r.C34 === 'number' ? (r.C34 <= r.C35 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.uBraco = typeof r.C34 === 'number' ? r.C34 / r.C35 : '';
    r.C37 = Math.sqrt(6 * r.C27 / (t * r.C35));
    r.C38 = nN ? r.C26 / (dh * t) : '';
    r.C39 = typeof r.C38 === 'number' ? (r.C38 <= r.C35 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.D39 = typeof r.C38 === 'number' ? r.C38 / r.C35 : '';
    // pino
    const d = N(v.C43), n = N(v.C44);
    r.C45 = nN ? r.C26 / (n * PI * d * d / 4) : '';
    r.C46 = App.material(v.C42).tadm;
    r.C47 = typeof r.C45 === 'number' ? (r.C45 <= r.C46 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.D47 = typeof r.C45 === 'number' ? r.C45 / r.C46 : '';
    r.dMin = nN ? Math.sqrt(4 * r.C26 / (n * PI * r.C46)) : '';
    // elos
    const ne = N(v.C50), te = N(v.C51), we = N(v.C52), de = N(v.C53);
    r.C54 = (we - de) * te * ne <= 0 ? 'Confira os dados' : r.C20 / (ne * (we - de) * te);
    r.C55 = typeof r.C54 === 'number' ? (r.C54 <= r.C35 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS'; r.D55 = typeof r.C54 === 'number' ? r.C54 / r.C35 : '';
    // garras
    r.C59 = (nN && N(v.C58) > 0) ? r.C22 / N(v.C58) : '';
    r.C62 = (!nN || typeof r.C34 !== 'number' || typeof r.C45 !== 'number' || typeof r.C54 !== 'number') ? 'REVISAR DADOS' : ([r.C25, r.C36, r.C39, r.C47, r.C55].every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
    return r;
  }

  App.tenazInterno = { calcular };
  App.modulos.push({
    id: 'tenaz', titulo: 'Tenaz', desc: 'Tenaz tesoura: aperto N, escorregamento, braço, pino, elos e garras',
    abrir(tela) {
      const pad = { C5: 'SAE 1045', C6: 1000, C7: 'Sim', C8: 0.35, C9: 2, C12: 300, C13: 150, C14: 30, C15: 100, C16: 250,
        C30: 25.4, C31: 120, C32: 41, C42: 'SAE 1045', C43: 40, C44: 1, C50: 2, C51: 12.7, C52: 60, C53: 26, C58: 3000 };
      const v = App.estado('tenaz', pad);
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), c = App.crit(), mudou = () => { App.guardar('tenaz', v); desenhar(); };
        const mats = () => App.materiais().map(m => m.nome);
        const Bl = (id, titulo, fig, campos, res) => App.montarBloco(tela, id, { titulo, figura: fig, campos, calcular: () => res }, v, mudou);
        Bl('tzA', 'A) Entradas e B) geometria (a partir do pino central)', 'img/tenaz-1.png', [
          { id: 'C5', rotulo: 'Material dos braços (e elos)', tipo: 'lista', opcoes: mats }, { id: 'C6', rotulo: 'W – capacidade (peso da peça)', un: 'kg' },
          { id: 'C7', rotulo: 'Aplicar ψ nas verificações estruturais?', tipo: 'lista', opcoes: ['Sim', 'Não'] },
          { id: 'C8', rotulo: 'μ – atrito garra / peça (serrilhada 0,3–0,4)', un: '–' }, { id: 'C9', rotulo: 'S – fator de segurança ao escorregamento', un: '–' },
          { id: 'C12', rotulo: 'h1 – pino central até articulação superior', un: 'mm' }, { id: 'C13', rotulo: 'b1 – eixo até articulação superior', un: 'mm' },
          { id: 'C14', rotulo: 'α – ângulo do elo com a vertical', un: '°' }, { id: 'C15', rotulo: 'h2 – pino central até contato das garras', un: 'mm' },
          { id: 'C16', rotulo: 'b2 – eixo até a face da garra', un: 'mm' }], []);
        Bl('tzC', 'C) Esforços (equilíbrio de cada braço)', null, [], [
          { rotulo: 'Wc = kg · g' + (v.C7 === 'Sim' ? ' · ψ' : ''), valor: r.C19, un: 'N', casas: 0 },
          { rotulo: 'T – tração em cada elo = Wc / (2·cos α)', valor: r.C20, un: 'N', casas: 0 },
          { rotulo: 'Th = T · sen α', valor: r.C21, un: 'N', casas: 0 },
          { rotulo: 'N – aperto em cada garra = (Wc/2h2)·(b1 + b2 + h1·tg α)', valor: r.C22, un: 'N', casas: 0, formula: typeof r.C22 === 'number' ? '= ' + App.fmt(r.C22 / c.g, 0) + ' kgf por garra' : '' },
          { rotulo: 'Relação de aperto N / (Wc/2)', valor: r.C23, un: '–' },
          { rotulo: 'Fator real ao escorregamento = 2·μ·N / Wc', valor: r.C24, un: '–', formula: r.muMin !== '' ? 'μ mínimo para S = ' + App.fmt(r.muMin, 2) : '' },
          { rotulo: 'S exigido', valor: N(v.C9), un: '–', tipo: 'base' },
          { rotulo: 'Utilização S / fator real', valor: r.D25, tipo: 'util' }, { rotulo: 'Verificação de escorregamento (≥ S)', valor: r.C25, tipo: 'verif' },
          { rotulo: 'R – força no pino central = N + Th', valor: r.C26, un: 'N', casas: 0 },
          { rotulo: 'M – no braço, seção do pino = Wc/2·b1 + Th·h1', valor: r.C27, un: 'N·mm', casas: 0, formula: App.fmt(r.C27 / c.g / 1000, 1) + ' kgf·m · conferência N·h2 − Wc/2·b2 = ' + App.fmt(r.conf27 / c.g / 1000, 1) + ' kgf·m' }]);
        Bl('tzD', 'D) Braço (chapa) – seção no furo do pino', null, [
          { id: 'C30', rotulo: 't – espessura da chapa do braço', un: 'mm' }, { id: 'C31', rotulo: 'Hb – altura do braço no pino', un: 'mm' }, { id: 'C32', rotulo: 'dh – furo do pino central', un: 'mm' }], [
          { rotulo: 'Wn = t·(Hb³ − dh³) / (6·Hb)', valor: r.C33, un: 'mm³', casas: 0 }, { rotulo: 'σ = M / Wn', valor: r.C34, un: 'MPa' },
          { rotulo: 'σadm = σy / FS', valor: r.C35, un: 'MPa', tipo: 'base' }, { rotulo: 'Utilização', valor: r.uBraco, tipo: 'util' }, { rotulo: 'Verificação de flexão do braço', valor: r.C36, tipo: 'verif' },
          { rotulo: 'Hb mínimo (sem o furo)', valor: r.C37, un: 'mm', casas: 0 },
          { rotulo: 'σb – esmagamento no furo = R / (dh·t)', valor: r.C38, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D39, tipo: 'util', ref: { rotulo: 'σadm = σy / FS', valor: r.C35, un: 'MPa' } }, { rotulo: 'Verificação de esmagamento', valor: r.C39, tipo: 'verif' }]);
        Bl('tzE', 'E) Pino central', null, [
          { id: 'C42', rotulo: 'Material do pino', tipo: 'lista', opcoes: mats }, { id: 'C43', rotulo: 'd – diâmetro do pino', un: 'mm' }, { id: 'C44', rotulo: 'n – planos de corte', un: '–' }], [
          { rotulo: 'τ = R / (n·π·d²/4)', valor: r.C45, un: 'MPa', formula: r.dMin !== '' ? 'd mínimo = ' + App.fmt(r.dMin, 1) + ' mm' : '' },
          { rotulo: 'τadm do pino', valor: r.C46, un: 'MPa', tipo: 'base' }, { rotulo: 'Utilização', valor: r.D47, tipo: 'util' }, { rotulo: 'Verificação do pino', valor: r.C47, tipo: 'verif' }]);
        Bl('tzF', 'F) Elos superiores', null, [
          { id: 'C50', rotulo: 'Nº de chapas por elo', un: '–' }, { id: 'C51', rotulo: 'te – espessura de cada chapa', un: 'mm' },
          { id: 'C52', rotulo: 'we – largura no furo', un: 'mm' }, { id: 'C53', rotulo: 'de – furo do elo', un: 'mm' }], [
          { rotulo: 'σ = T / (nº·(we − de)·te)', valor: r.C54, un: 'MPa' }, { rotulo: 'Utilização', valor: r.D55, tipo: 'util', ref: { rotulo: 'σadm = σy / FS', valor: r.C35, un: 'MPa' } }, { rotulo: 'Verificação do elo', valor: r.C55, tipo: 'verif' },
          { tipo: 'nota', rotulo: 'Pinos e olhais dos elos: use a tela Cisalhamento do pino com a carga T.' }]);
        Bl('tzG', 'G) Garras (pressão de contato)', null, [{ id: 'C58', rotulo: 'Ac – área de contato de cada garra', un: 'mm²' }], [
          { rotulo: 'p = N / Ac', valor: r.C59, un: 'MPa', formula: 'compare com a pressão que a peça aceita sem marcar' },
          { tipo: 'titulo', rotulo: 'Verificação geral' },
          { rotulo: 'Resultado (escorregamento + braço + pino + elo)', valor: r.C62, tipo: 'verif' },
          { tipo: 'nota', rotulo: 'Base: ASME B30.20 (tenazes) e BTH-1. Não coberto: peso próprio, flexão fora do plano, fadiga, mola/trava, peça em cunha e variação de μ com óleo, tinta ou temperatura.' }]);
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
