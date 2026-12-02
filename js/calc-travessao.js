/* Travessão (viga): momento, reações, tensão, flecha, cisalhamento e von Mises.
   Fórmulas idênticas às da aba "Calc Travessão". */
'use strict';
(function () {
  const CASOS = ['1 – Bi-apoiada, carga central', "2 – Bi-apoiada, carga a 'a' do apoio A", '3 – Bi-apoiada, carga distribuída', '4 – Em balanço, carga na ponta', '5 – Em balanço, carga distribuída', "6 – Bi-apoiada, 2 cargas iguais a 'a' dos apoios"];
  const ROT_CARGA = ['P: carga central', 'P: carga aplicada', 'W: carga TOTAL distribuída (q·L)', 'P: carga na ponta', 'W: carga TOTAL distribuída (q·L)', 'P: valor de CADA carga'];
  const TIPOS = ['Perfil laminado (lista)', 'Tubo quadrado', 'Tubo retangular', 'Tubo redondo', 'Barra redonda maciça', 'Barra retangular maciça', 'Manual (Ix e Wx)'];
  const IMG = [null, 'img/secao4.png', 'img/secao6.png', 'img/secao2.png', 'img/secao1.png', 'img/secao5.png', null];
  const ROT1 = ['', 'a – lado externo', 'B – base externa', 'D – diâmetro externo', 'D – diâmetro', 'b – base', ''];
  const ROT2 = ['', '', 'H – altura externa (na direção da carga)', '', '', 'h – altura (na direção da carga)', ''];
  const ROT3 = ['', 'e – espessura da parede', 'e – espessura da parede', 'e – espessura da parede', '', '', ''];
  const K = [1, 1, 1, 2, 4 / 3, 1.5, 1];
  const PI = Math.PI;
  const num = x => (x === '' || x === undefined || x === null) ? 0 : +x;   // N() do Excel
  const banco = () => App.dados.perfis.filter(p => p.linha >= 13 && p.linha <= 167).sort((x, y) => x.linha - y.linha);

  function calcular(v) {
    const c = App.crit(), r = {};
    const n = CASOS.indexOf(v.caso) + 1 || 1, t = TIPOS.indexOf(v.tipo) + 1 || 1;
    const L = num(v.L), a = num(v.a), d1 = num(v.d1), d2 = num(v.d2), e = num(v.d3);
    r.n = n; r.t = t;
    const p = banco().find(x => x.nome === v.perfil);
    // conferências
    if (t === 1) r.confSec = v.perfil ? 'OK' : 'Selecione o perfil laminado.';
    else if (t === 7) r.confSec = (v.Ixm === '' || v.Wxm === '') ? 'Preencha Ix e Wx manuais.' : 'OK';
    else if (d1 <= 0 || ((t === 3 || t === 6) && d2 <= 0)) r.confSec = 'Preencha as dimensões.';
    else if (t <= 4 && e <= 0) r.confSec = 'Informe a espessura.';
    else if ((t === 2 && 2 * e >= d1) || (t === 3 && (2 * e >= d1 || 2 * e >= d2)) || (t === 4 && 2 * e >= d1)) r.confSec = 'ESPESSURA INVÁLIDA';
    else r.confSec = 'OK';
    r.confCarga = ((n === 2 || n === 6) && (a <= 0 || a >= L)) ? 'a deve estar entre 0 e L.' : ((n === 6 && a > L / 2) ? 'Caso 6: a deve ser menor ou igual a L/2.' : 'OK');
    // propriedades (cm², kg/m, cm⁴, cm³)
    const i1 = d1 - 2 * e, i2 = d2 - 2 * e;
    r.A = [p ? p.A : NaN, (d1 ** 2 - i1 ** 2) / 100, (d1 * d2 - i1 * i2) / 100, PI / 4 * (d1 ** 2 - i1 ** 2) / 100, PI * d1 ** 2 / 4 / 100, d1 * d2 / 100, ''][t - 1];
    r.peso = t === 1 ? (p ? p.massa : NaN) : (t === 7 ? '' : r.A * 0.785);
    r.Ix = [p ? p.Ix : NaN, (d1 ** 4 - i1 ** 4) / 12 / 1e4, (d1 * d2 ** 3 - i1 * i2 ** 3) / 12 / 1e4, PI / 64 * (d1 ** 4 - i1 ** 4) / 1e4, PI * d1 ** 4 / 64 / 1e4, d1 * d2 ** 3 / 12 / 1e4, num(v.Ixm)][t - 1];
    r.Wx = [p ? p.Wx : NaN, (d1 ** 4 - i1 ** 4) / (6 * d1) / 1e3, (d1 * d2 ** 3 - i1 * i2 ** 3) / (6 * d2) / 1e3, PI * (d1 ** 4 - i1 ** 4) / (32 * d1) / 1e3, PI * d1 ** 3 / 32 / 1e3, d1 * d2 ** 2 / 6 / 1e3, num(v.Wxm)][t - 1];
    // esforços (ψ sempre aplicado, como na planilha)
    const F = r.F = num(v.kg) * c.g * c.psi;
    r.M = [F * L / 4, F * a * (L - a) / L, F * L / 8, F * L, F * L / 2, F * a][n - 1];
    r.Mnm = r.M / 1000;
    r.V = [F / 2, Math.max(F * (L - a) / L, F * a / L), F / 2, F, F, F][n - 1];
    r.RA = [F / 2, F * (L - a) / L, F / 2, F, F, F][n - 1];
    r.RB = [F / 2, F * a / L, F / 2, 0, 0, F][n - 1];
    // tensão
    const m = App.material(v.mat);
    r.sy = m.sy; r.sadm = m.sadm; r.tadm = m.tadm;
    r.smax = r.M / (r.Wx * 1000);
    r.util = r.smax / r.sadm;
    r.verS = r.util <= 1 ? 'OK' : 'NÃO PASSA';
    r.WxNec = r.M / r.sadm / 1000;
    r.FSreal = r.sy / r.smax; r.FSmin = r.sy / r.sadm;
    // flecha
    const EI = c.E * r.Ix * 1e4, mm = Math.min(a, L - a);
    r.d = [F * L ** 3 / (48 * EI), F * mm * (L * L - mm * mm) ** 1.5 / (9 * Math.sqrt(3) * EI * L), 5 * F * L ** 3 / (384 * EI), F * L ** 3 / (3 * EI), F * L ** 3 / (8 * EI), F * a * (3 * L * L - 4 * a * a) / (24 * EI)][n - 1];
    r.dadm = L / c.nFlecha;
    r.verD = r.d <= r.dadm ? 'OK' : 'NÃO PASSA';
    r.utilD = r.d / r.dadm;
    r.IxNec = r.Ix * r.d / r.dadm;
    // cisalhamento e von Mises
    if (t === 1) r.Av = (p && typeof p.h === 'number' && typeof p.tw === 'number') ? p.h * p.tw / 100 : num(v.Avm);
    else r.Av = [0, 2 * e * d1 / 100, 2 * e * d2 / 100, r.A, r.A, r.A, num(v.Avm)][t - 1];
    r.k = K[t - 1];
    r.tau = !(r.Av > 0) ? 'Informe Av' : r.k * r.V / (r.Av * 100);
    const tn = typeof r.tau === 'number';
    r.utilT = tn ? r.tau / r.tadm : '';
    r.verT = tn ? (r.utilT <= 1 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS';
    r.seq = tn ? Math.sqrt(r.smax ** 2 + 3 * r.tau ** 2) : '';
    r.utilEq = tn ? r.seq / r.sadm : '';
    r.verEq = tn ? (r.utilEq <= 1 ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS';
    r.geral = (r.confSec !== 'OK' || r.confCarga !== 'OK' || !tn) ? 'REVISAR DADOS' : ((r.verS === 'OK' && r.verD === 'OK' && r.verT === 'OK' && r.verEq === 'OK') ? 'APROVADO' : 'REPROVADO');
    r.semAv = t === 7 || (t === 1 && !(p && typeof p.h === 'number' && typeof p.tw === 'number'));
    return r;
  }

  App.travessaoInterno = { CASOS, TIPOS, calcular };
  App.modulos.push({
    id: 'travessao', titulo: 'Travessão', desc: 'Momento, reações, tensão, flecha, cisalhamento e von Mises',
    abrir(tela) {
      const pad = { mat: 'A36', caso: CASOS[0], kg: 1000, L: 4000, a: 0, tipo: TIPOS[0], perfil: 'W 200 x 22,5', d1: 70, d2: 150, d3: 5, Ixm: '', Wxm: '', Avm: '' };
      const v = App.estado('travessao', pad);
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), c = App.crit(), mudou = () => { App.guardar('travessao', v); desenhar(); };
        const t = r.t;
        App.montarBloco(tela, 'tvA', { titulo: 'Entradas', figura: 'img/caso' + r.n + '.png', campos: [
          { id: 'mat', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) },
          { id: 'caso', rotulo: 'Caso de carga', tipo: 'lista', opcoes: CASOS },
          { id: 'kg', rotulo: 'Carga – ' + ROT_CARGA[r.n - 1], un: 'kg' },
          { id: 'L', rotulo: 'Vão L', un: 'mm' },
          { id: 'a', rotulo: 'Distância a (ao apoio A)', un: 'mm', mostrar: x => /^[26]/.test(x.caso) }],
          calcular: () => [{ rotulo: 'Conferência do carregamento', valor: r.confCarga, tipo: 'verif' }] }, v, mudou);
        App.montarBloco(tela, 'tvB', { titulo: 'Seção', figura: IMG[t - 1], campos: [
          { id: 'tipo', rotulo: 'Tipo de seção', tipo: 'lista', opcoes: TIPOS },
          { id: 'perfil', rotulo: 'Perfil laminado', tipo: 'lista', opcoes: () => banco().map(p => p.nome), mostrar: () => t === 1 },
          { id: 'd1', rotulo: ROT1[t - 1], un: 'mm', mostrar: () => !!ROT1[t - 1] },
          { id: 'd2', rotulo: ROT2[t - 1], un: 'mm', mostrar: () => !!ROT2[t - 1] },
          { id: 'd3', rotulo: ROT3[t - 1], un: 'mm', mostrar: () => !!ROT3[t - 1] },
          { id: 'Ixm', rotulo: 'Ix manual', un: 'cm⁴', mostrar: () => t === 7 },
          { id: 'Wxm', rotulo: 'Wx manual (fibra mais afastada)', un: 'cm³', mostrar: () => t === 7 },
          { id: 'Avm', rotulo: 'Área de cisalhamento Av manual', un: 'cm²', mostrar: () => r.semAv }],
          calcular: () => [
            { rotulo: 'Conferência da seção', valor: r.confSec, tipo: 'verif' },
            { rotulo: 'Área da seção A', valor: r.A, un: 'cm²' },
            { rotulo: 'Peso linear', valor: r.peso, un: 'kg/m', formula: t === 1 ? 'massa do catálogo' : (t === 7 ? '' : 'aço 7.850 kg/m³') },
            { rotulo: 'Momento de inércia Ix', valor: r.Ix, un: 'cm⁴' },
            { rotulo: 'Módulo resistente Wx', valor: r.Wx, un: 'cm³' }] }, v, mudou);
        App.montarBloco(tela, 'tvC', { titulo: 'Esforços', campos: [], calcular: () => [
          { rotulo: 'Força de cálculo F = kg · g · ψ', valor: r.F, un: 'N', formula: 'ψ = ' + App.fmt(c.psi, 2) },
          { rotulo: 'Momento fletor máximo', valor: r.M, un: 'N·mm' },
          { rotulo: 'Momento fletor máximo', valor: r.Mnm, un: 'N·m' },
          { rotulo: 'Esforço cortante máximo V', valor: r.V, un: 'N' },
          { rotulo: 'Reação em A' + (r.n >= 4 && r.n <= 5 ? ' (engaste)' : ''), valor: r.RA, un: 'N' },
          { rotulo: 'Reação em B', valor: r.RB, un: 'N' }] }, v, mudou);
        App.montarBloco(tela, 'tvD', { titulo: 'Tensão de flexão', campos: [], calcular: () => [
          { rotulo: 'σy – escoamento', valor: r.sy, un: 'MPa' },
          { rotulo: 'σmáx = Mmáx / Wx', valor: r.smax, un: 'MPa' },
          { rotulo: 'σadm = σy / FS', valor: r.sadm, un: 'MPa', tipo: 'base' },
          { rotulo: 'Utilização σmáx / σadm', valor: r.util, tipo: 'util', formula: 'FS real = ' + App.fmt(r.FSreal, 2) + ' · FS mínimo = ' + App.fmt(r.FSmin, 2) },
          { rotulo: 'Verificação de tensão', valor: r.verS, tipo: 'verif' },
          { rotulo: 'Wx necessário', valor: r.WxNec, un: 'cm³' }] }, v, mudou);
        App.montarBloco(tela, 'tvE', { titulo: 'Flecha', campos: [], calcular: () => [
          { rotulo: 'Flecha máxima δ', valor: r.d, un: 'mm', formula: r.n === 2 ? 'máxima da viga' : (r.n === 6 ? 'no centro' : '') },
          { rotulo: 'Flecha admissível L / ' + c.nFlecha, valor: r.dadm, un: 'mm', tipo: 'base' },
          { rotulo: 'Utilização δ / δadm', valor: r.utilD, tipo: 'util' },
          { rotulo: 'Verificação de flecha', valor: r.verD, tipo: 'verif' },
          { rotulo: 'Ix necessário para a flecha admissível', valor: r.IxNec, un: 'cm⁴' },
          { tipo: 'html', html: App.desenhoFlecha({ caso: r.n, a: App.N(v.a) / App.N(v.L), d: r.d, dadm: r.dadm, L: App.N(v.L) }) }] }, v, mudou);
        App.montarBloco(tela, 'tvF', { titulo: 'Cisalhamento e von Mises', campos: [], calcular: () => [
          { rotulo: 'Área de cisalhamento Av', valor: r.Av, un: 'cm²', formula: t === 1 ? 'Av = h·tw (alma)' : (t <= 3 ? 'Av = 2·e·H' : (t === 7 ? 'manual' : 'Av = A')) },
          { rotulo: 'Fator de forma k (τ = k·V/Av)', valor: r.k, un: '–' },
          { rotulo: 'τmáx', valor: r.tau, un: 'MPa' },
          { rotulo: 'τadm = ' + App.fmt(c.razaoTau, 3) + ' · σadm', valor: r.tadm, un: 'MPa', tipo: 'base' },
          { rotulo: 'Utilização τmáx / τadm', valor: r.utilT, tipo: 'util' },
          { rotulo: 'Verificação de cisalhamento', valor: r.verT, tipo: 'verif' },
          { rotulo: 'σeq = √(σmáx² + 3·τmáx²)', valor: r.seq, un: 'MPa' },
          { rotulo: 'Utilização σeq / σadm', valor: r.utilEq, tipo: 'util', ref: { rotulo: 'σadm = σy / FS', valor: r.sadm, un: 'MPa' } },
          { rotulo: 'Verificação von Mises', valor: r.verEq, tipo: 'verif' }] }, v, mudou);
        App.montarBloco(tela, 'tvG', { titulo: 'Verificação geral', campos: [], calcular: () => [
          { rotulo: 'Resultado', valor: r.geral, tipo: 'verif' },
          { tipo: 'nota', rotulo: 'Peso próprio da viga não incluído. Tensão, flecha, cisalhamento e von Mises devem passar.' }] }, v, mudou);
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
