/* Seção de viga compartilhada (Travessão X passante e Travessão retangular): 7 tipos, mesmas fórmulas das abas. */
'use strict';
(function () {
  const TIPOS = ['Perfil laminado (lista)', 'Tubo quadrado', 'Tubo retangular', 'Tubo redondo', 'Barra redonda maciça', 'Barra retangular maciça', 'Manual (Ix e Wx)'];
  const R1 = ['B – largura (só p/ solda, se o perfil não tiver bf)', 'a – lado externo', 'B – base externa', 'D – diâmetro externo', 'D – diâmetro', 'b – base', 'B – largura (só p/ solda)'];
  const R2 = ['H – altura (só p/ solda, se o perfil não tiver h)', '', 'H – altura externa (direção da carga)', '', '', 'h – altura (direção da carga)', 'H – altura (só p/ solda)'];
  const R3 = ['', 'e – espessura da parede', 'e – espessura da parede', 'e – espessura da parede', '', '', ''];
  const PI = Math.PI, N = x => App.N(x);
  const banco = () => App.dados.perfis.filter(p => p.linha >= 13 && p.linha <= 167).sort((x, y) => x.linha - y.linha);

  // s = { tipo, perfil, d1, d2, e, Ixm, Wxm, Avm, pesom }
  function calc(s, E, fy) {
    const t = TIPOS.indexOf(s.tipo) + 1 || 1, r = { t };
    const p = banco().find(x => x.nome === s.perfil);
    const d1 = N(s.d1), d2 = N(s.d2), e = N(s.e), i1 = d1 - 2 * e, i2 = d2 - 2 * e;
    if (t === 1) r.conf = p ? 'OK' : 'Selecione o perfil laminado.';
    else if (t === 7) r.conf = (s.Ixm === '' || s.Ixm === undefined || s.Wxm === '' || s.Wxm === undefined) ? 'Preencha Ix e Wx manuais.' : 'OK';
    else if (d1 <= 0 || ((t === 3 || t === 6) && d2 <= 0)) r.conf = 'Preencha as dimensões.';
    else if (t <= 4 && e <= 0) r.conf = 'Informe a espessura.';
    else if ((t === 2 && 2 * e >= d1) || (t === 3 && (2 * e >= d1 || 2 * e >= d2)) || (t === 4 && 2 * e >= d1)) r.conf = 'ESPESSURA INVÁLIDA';
    else r.conf = 'OK';
    const pv = k => p ? p[k] : NaN;
    r.A = [pv('A'), (d1 ** 2 - i1 ** 2) / 100, (d1 * d2 - i1 * i2) / 100, PI / 4 * (d1 ** 2 - i1 ** 2) / 100, PI * d1 ** 2 / 4 / 100, d1 * d2 / 100, ''][t - 1];
    r.peso = t === 1 ? pv('massa') : (t === 7 ? N(s.pesom) : r.A * 0.785);
    r.Ix = [pv('Ix'), (d1 ** 4 - i1 ** 4) / 12 / 1e4, (d1 * d2 ** 3 - i1 * i2 ** 3) / 12 / 1e4, PI / 64 * (d1 ** 4 - i1 ** 4) / 1e4, PI * d1 ** 4 / 64 / 1e4, d1 * d2 ** 3 / 12 / 1e4, N(s.Ixm)][t - 1];
    r.Wx = [pv('Wx'), (d1 ** 4 - i1 ** 4) / (6 * d1) / 1e3, (d1 * d2 ** 3 - i1 * i2 ** 3) / (6 * d2) / 1e3, PI * (d1 ** 4 - i1 ** 4) / (32 * d1) / 1e3, PI * d1 ** 3 / 32 / 1e3, d1 * d2 ** 2 / 6 / 1e3, N(s.Wxm)][t - 1];
    if (t === 1) r.Av = (p && typeof p.h === 'number' && typeof p.tw === 'number') ? p.h * p.tw / 100 : N(s.Avm);
    else r.Av = [0, 2 * e * d1 / 100, 2 * e * d2 / 100, r.A, r.A, r.A, N(s.Avm)][t - 1];
    r.k = [1, 1, 1, 2, 4 / 3, 1.5, 1][t - 1];
    r.H = t === 1 ? (N(pv('h')) > 0 ? p.h : d2) : [0, d1, d2, d1, d1, d2, d2][t - 1];
    r.B = t === 1 ? (N(pv('b')) > 0 ? p.b : d1) : d1;
    r.tref = t === 1 ? (N(pv('tw')) > 0 ? Math.min(p.tw, N(pv('tf')) > 0 ? p.tf : 9 ** 9) : '') : (t <= 4 ? e : '');
    // esbeltez da parede (AISC 360)
    r.esb = [null, (d1 - 3 * e) / e, (Math.max(d1, d2) - 3 * e) / e, d1 / e, null, null, null][t - 1];
    if (r.esb === null) r.esb = 'não se aplica';
    const limRet = 1.12 * Math.sqrt(E / fy), limRed = 0.07 * E / fy;
    r.lim = t === 4 ? limRed : limRet;
    r.esbTxt = (t === 2 || t === 3) ? 'b/t ≤ 1,12·√(E/fy) = ' + App.fmt(limRet, 1) + ' (AISC 360)' : (t === 4 ? 'D/t ≤ 0,07·E/fy = ' + App.fmt(limRed, 1) + ' (AISC 360)' : (t === 1 ? 'Perfil aberto: flambagem lateral com torção não coberta.' : ''));
    r.verEsb = typeof r.esb !== 'number' ? 'OK' : (r.esb <= r.lim ? 'OK' : 'NÃO PASSA');
    r.uEsb = typeof r.esb === 'number' ? r.esb / r.lim : '';   // b/t ÷ 1,12·√(E/fy) (tubo quadrado/retangular) ou D/t ÷ 0,07·E/fy (redondo)
    r.limTxt = t === 4 ? 'Limite D/t = 0,07·E/fy' : 'Limite b/t = 1,12·√(E/fy)';
    r.semAv = t === 7 || (t === 1 && !(p && typeof p.h === 'number' && typeof p.tw === 'number'));
    return r;
  }

  // campos de entrada de uma seção; ids = endereços das células [tipo, perfil, d1, d2, e, Ixm, Wxm, Avm, pesom]
  function campos(ids, v, sec) {
    const t = sec.t;
    return [
      { id: ids[0], rotulo: 'Tipo de seção', tipo: 'lista', opcoes: TIPOS },
      { id: ids[1], rotulo: 'Perfil laminado', tipo: 'lista', opcoes: () => banco().map(p => p.nome), mostrar: () => t === 1 },
      { id: ids[2], rotulo: R1[t - 1], un: 'mm', mostrar: () => !!R1[t - 1] },
      { id: ids[3], rotulo: R2[t - 1], un: 'mm', mostrar: () => !!R2[t - 1] },
      { id: ids[4], rotulo: R3[t - 1], un: 'mm', mostrar: () => !!R3[t - 1] },
      { id: ids[5], rotulo: 'Ix manual', un: 'cm⁴', mostrar: () => t === 7 },
      { id: ids[6], rotulo: 'Wx manual (fibra mais afastada)', un: 'cm³', mostrar: () => t === 7 },
      { id: ids[7], rotulo: 'Av manual', un: 'cm²', mostrar: () => sec.semAv },
      { id: ids[8], rotulo: 'Peso linear manual (0 = ignora)', un: 'kg/m', mostrar: () => t === 7 },
    ];
  }
  function linhas(sec) {
    return [
      { rotulo: 'Conferência da seção', valor: sec.conf, tipo: 'verif' },
      { rotulo: 'Área A', valor: sec.A, un: 'cm²' }, { rotulo: 'Peso linear', valor: sec.peso, un: 'kg/m' },
      { rotulo: 'Ix', valor: sec.Ix, un: 'cm⁴' }, { rotulo: 'Wx', valor: sec.Wx, un: 'cm³' },
      { rotulo: 'Av – área de cisalhamento', valor: sec.Av, un: 'cm²' }, { rotulo: 'k (τ = k·V/Av)', valor: sec.k, un: '–' },
      { rotulo: 'H – altura (direção da carga)', valor: sec.H, un: 'mm', casas: 1 }, { rotulo: 'B – largura', valor: sec.B, un: 'mm', casas: 1 },
      { rotulo: 'Espessura de referência (parede / alma)', valor: sec.tref, un: 'mm' }];
  }
  App.secaoViga = { TIPOS, calc, campos, linhas, banco };
})();
