/* Resistência dos Materiais (parte B da planilha): abas RM-01 a RM-06.
   Chaves = células das abas "RM-0x ..." da planilha DESENVOLVIMENTO (validação por ferramentas/cenarios.ps1). */
'use strict';
(function () {
  const PI = Math.PI, N = x => App.N(x);
  const num = x => typeof x === 'number' && isFinite(x);
  const V = x => num(x) ? x : NaN;                       // valor de célula usado em conta (texto → erro)
  const IE = (f, alt) => { let x; try { x = f(); } catch (e) { x = NaN; } return num(x) ? x : alt; };   // SEERRO
  const ER = f => IE(f, 'ERRO');                         // conta sem SEERRO na planilha
  const ver = (o, r) => (num(o) && num(r)) ? (Math.abs(o) <= r ? 'OK' : 'NÃO PASSA') : 'REVISAR DADOS';
  const uti = (o, r) => IE(() => Math.abs(V(o)) / V(r), '');
  const MIN = (...a) => { const n = a.filter(num); return n.length ? Math.min(...n) : 0; };   // MÍNIMO ignora texto
  const MAX = (...a) => { const n = a.filter(num); return n.length ? Math.max(...n) : 0; };
  const geral = (vs) => vs.includes('REVISAR DADOS') ? 'REVISAR DADOS' : (vs.every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
  const psiF = s => s === 'Sim' ? App.crit().psi : 1;

  // ---------- bloco de seção + material (igual ao "A) SEÇÃO E MATERIAL" das abas RM) ----------
  const TIPOS = ['Barra redonda', 'Barra quadrada', 'Barra retangular / chapa', 'Tubo redondo', 'Tubo quadrado', 'Tubo retangular', 'Perfil do banco (B_DD)'];
  const banco = () => App.dados.perfis.filter(p => p.linha >= 13 && p.linha <= 167).sort((x, y) => x.linha - y.linha);
  const matTab = nome => App.materiais().find(x => x.nome === nome);

  function secao(v, r0, r) {
    const c = k => 'C' + (r0 + k);
    const ii = TIPOS.indexOf(v[c(1)]) + 1, dd = N(v[c(2)]), hh = N(v[c(3)]), tt = N(v[c(4)]);
    const p = banco().find(x => x.nome === v[c(5)]);
    const bd = k => { if (!p) throw 0; return N(p[k]); };
    const ch = arr => IE(() => { if (!ii) throw 0; return arr[ii - 1](); }, 'Confira');
    const s = {};
    s.A = r[c(7)] = ch([() => PI * dd ** 2 / 4, () => dd ** 2, () => dd * hh, () => PI * (dd ** 2 - (dd - 2 * tt) ** 2) / 4, () => dd ** 2 - (dd - 2 * tt) ** 2, () => dd * hh - (dd - 2 * tt) * (hh - 2 * tt), () => bd('A') * 100]);
    s.Ix = r[c(8)] = ch([() => PI * dd ** 4 / 64, () => dd ** 4 / 12, () => dd * hh ** 3 / 12, () => PI * (dd ** 4 - (dd - 2 * tt) ** 4) / 64, () => (dd ** 4 - (dd - 2 * tt) ** 4) / 12, () => (dd * hh ** 3 - (dd - 2 * tt) * (hh - 2 * tt) ** 3) / 12, () => bd('Ix') * 10000]);
    s.Wx = r[c(9)] = ch([() => PI * dd ** 3 / 32, () => dd ** 3 / 6, () => dd * hh ** 2 / 6, () => V(s.Ix) / (dd / 2), () => V(s.Ix) / (dd / 2), () => V(s.Ix) / (hh / 2), () => bd('Wx') * 1000]);
    s.Iy = r[c(10)] = ch([() => s.Ix, () => s.Ix, () => hh * dd ** 3 / 12, () => s.Ix, () => s.Ix, () => (hh * dd ** 3 - (hh - 2 * tt) * (dd - 2 * tt) ** 3) / 12, () => bd('Iy') * 10000]);
    if (!num(s.Iy) && typeof s.Iy !== 'string') s.Iy = r[c(10)] = 'Confira';
    s.Wy = r[c(11)] = ch([() => s.Wx, () => s.Wx, () => hh * dd ** 2 / 6, () => s.Wx, () => s.Wx, () => V(s.Iy) / (dd / 2), () => bd('Wy') * 1000]);
    s.r = r[c(12)] = IE(() => Math.sqrt(MIN(s.Ix, s.Iy) / V(s.A)), 'Confira');
    const a = Math.max(dd, hh), b = Math.min(dd, hh);
    s.J = r[c(13)] = ch([() => PI * dd ** 4 / 32, () => 0.1406 * dd ** 4, () => a * b ** 3 * (1 / 3 - 0.21 * b / a * (1 - b ** 4 / (12 * a ** 4))), () => PI * (dd ** 4 - (dd - 2 * tt) ** 4) / 32, () => (dd - tt) ** 3 * tt, () => 4 * ((dd - tt) * (hh - tt)) ** 2 * tt / (2 * ((dd - tt) + (hh - tt))), () => (2 * bd('b') * bd('tf') ** 3 + (bd('h') - 2 * bd('tf')) * bd('tw') ** 3) / 3]);
    s.Wt = r[c(14)] = ch([() => PI * dd ** 3 / 16, () => 0.208 * dd ** 3, () => a ** 2 * b ** 2 / (3 * a + 1.8 * b), () => V(s.J) / (dd / 2), () => 2 * (dd - tt) ** 2 * tt, () => 2 * (dd - tt) * (hh - tt) * tt, () => V(s.J) / Math.max(bd('tw'), bd('tf'))]);
    s.k = r[c(15)] = ch([() => 4 / (3 * V(s.A)), () => 1.5 / V(s.A), () => 1.5 / V(s.A), () => 2 / V(s.A), () => (dd ** 3 - (dd - 2 * tt) ** 3) / 8 / (V(s.Ix) * 2 * tt), () => (dd * hh ** 2 - (dd - 2 * tt) * (hh - 2 * tt) ** 2) / 8 / (V(s.Ix) * 2 * tt), () => 1 / (bd('h') * bd('tw'))]);
    s.massa = r[c(16)] = IE(() => { if (!ii) throw 0; return ii === 7 ? bd('massa') : V(s.A) * 0.00785; }, 'Confira');
    const m = matTab(v[c(6)]), cr = App.crit();
    s.fy = r[c(17)] = m ? m.escoamento : 'Confira';
    s.fu = r[c(18)] = m ? (num(m.ruptura) ? m.ruptura : '–') : 'Confira';
    s.sa = r[c(19)] = m ? m.escoamento / cr.FS : 'Confira';
    s.ta = r[c(20)] = m ? m.escoamento / cr.FS * cr.razaoTau : 'Confira';
    s.ii = ii;
    return s;
  }
  const mats = () => App.materiais().map(m => m.nome);
  function camposSecao(r0) {
    const c = k => 'C' + (r0 + k);
    const t = v => TIPOS.indexOf(v[c(1)]) + 1;
    return [
      { id: c(1), rotulo: 'Tipo de seção', tipo: 'lista', opcoes: TIPOS },
      { id: c(2), rotulo: 'D (redondos) ou B – largura', un: 'mm', mostrar: v => t(v) !== 7 },
      { id: c(3), rotulo: 'H – altura (na direção da carga)', un: 'mm', mostrar: v => t(v) === 3 || t(v) === 6 },
      { id: c(4), rotulo: 't – espessura da parede', un: 'mm', mostrar: v => t(v) >= 4 && t(v) <= 6 },
      { id: c(5), rotulo: 'Perfil do banco', tipo: 'lista', opcoes: () => banco().map(p => p.nome), mostrar: v => t(v) === 7 },
      { id: c(6), rotulo: 'Material', tipo: 'lista', opcoes: mats }];
  }
  function linhasSecao(s) {
    const f = (x, d) => num(x) ? App.fmt(x / d, 1) : '';
    return [
      { rotulo: 'A – área', valor: s.A, un: 'mm²', casas: 1, formula: num(s.A) ? '= ' + App.fmt(s.A / 100, 2) + ' cm²' : 'Confira as medidas da seção escolhida.' },
      { rotulo: 'Ix – momento de inércia', valor: s.Ix, un: 'mm⁴', casas: 0, formula: num(s.Ix) ? '= ' + f(s.Ix, 1e4) + ' cm⁴' : '' },
      { rotulo: 'Wx – módulo resistente (σ = M / Wx)', valor: s.Wx, un: 'mm³', casas: 0, formula: num(s.Wx) ? '= ' + f(s.Wx, 1e3) + ' cm³' : '' },
      { rotulo: 'Iy', valor: s.Iy, un: 'mm⁴', casas: 0 }, { rotulo: 'Wy', valor: s.Wy, un: 'mm³', casas: 0 },
      { rotulo: 'r mín = √(I mín / A)', valor: s.r, un: 'mm', casas: 1 },
      { rotulo: 'J – constante de torção', valor: s.J, un: 'mm⁴', casas: 0 }, { rotulo: 'Wt – módulo de torção (τ = T / Wt)', valor: s.Wt, un: 'mm³', casas: 0 },
      { rotulo: 'kτ – τ máx na flexão = V · kτ', valor: num(s.k) ? s.k : s.k, un: '1/mm²', casas: 6 },
      { rotulo: 'Massa linear', valor: s.massa, un: 'kg/m' },
      { rotulo: 'σy (escoamento)', valor: s.fy, un: 'MPa', casas: 0 }, { rotulo: 'σr (ruptura)', valor: s.fu, un: 'MPa', casas: 0 },
      { rotulo: 'σadm = σy / FS', valor: s.sa, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'τadm = razão × σadm', valor: s.ta, un: 'MPa', tipo: 'base', casas: 1 }];
  }

  // monta uma tela: blocos [id, titulo, figura, campos, linhas]
  function tela(chave, pad, calcular, blocos) {
    return function (cont) {
      const v = App.estado(chave, pad);
      const desenhar = () => {
        const y = window.scrollY; cont.innerHTML = '';
        const r = calcular(v), mudou = () => { App.guardar(chave, v); desenhar(); };
        blocos(v, r).forEach(([id, titulo, fig, campos, linhas]) => App.montarBloco(cont, chave + id, { titulo, figura: fig, campos, calcular: () => linhas }, v, mudou));
        window.scrollTo(0, y);
      };
      desenhar();
    };
  }
  const kgf = x => num(x) ? '= ' + App.fmt(x / App.crit().g, 0) + ' kgf' : '';
  const reg = m => { App.modulosRM.push(m); };
  App.modulosRM = App.modulosRM || [];

  // =================== RM-01 Tração e compressão ===================
  function calc01(v) {
    const r = {}, cr = App.crit(), g = cr.g, E = cr.E, s = secao(v, 4, r), tr = v.C27 === 'Tração';
    r.C38 = N(v.C28) * g * psiF(v.C29);
    r.C39 = s.sa;
    r.C40 = IE(() => r.C38 / V(s.A), 'Confira'); r.C41 = ver(r.C40, r.C39); r.D41 = uti(r.C40, r.C39);
    r.C42 = IE(() => r.C38 / V(r.C39), '');
    r.C45 = IE(() => V(r.C40) / E * 1e6, '');
    r.C46 = IE(() => r.C38 * N(v.C30) / (E * V(s.A)), '');
    r.C47 = N(v.C35) * N(v.C34) * N(v.C30);
    r.C48 = IE(() => (tr ? 1 : -1) * V(r.C46) + r.C47, '');
    r.C49 = IE(() => E * V(s.A) / N(v.C30), '');
    r.C52 = IE(() => N(v.C31) * N(v.C30) / V(s.r), '');
    r.C53 = v.C27 === 'Compressão' ? 200 : 300; r.C54 = ver(r.C52, r.C53); r.D54 = uti(r.C52, r.C53);
    r.C55 = IE(() => PI ** 2 * E * MIN(s.Ix, s.Iy) / (N(v.C31) * N(v.C30)) ** 2, '');
    r.C56 = IE(() => Math.sqrt(V(s.A) * V(s.fy) / V(r.C55)), '');
    r.C57 = IE(() => num(r.C56) ? (r.C56 <= 1.5 ? 0.658 ** (r.C56 ** 2) : 0.877 / r.C56 ** 2) : NaN, '');
    r.C58 = tr ? s.sa : IE(() => V(r.C57) * V(s.fy) / cr.FS, '');
    r.C59 = r.C40; r.C60 = ver(r.C59, r.C58); r.D60 = uti(r.C59, r.C58);
    r.C63 = N(v.C33) * r.C38;
    r.C64 = IE(() => tr ? (num(s.fu) ? Math.min(V(s.A) * V(s.fy) / 1.1, N(v.C32) * V(s.A) * s.fu / 1.35) : V(s.A) * V(s.fy) / 1.1) : V(r.C57) * V(s.A) * V(s.fy) / 1.1, '');
    r.C65 = r.C63; r.C66 = ver(r.C65, r.C64); r.D66 = uti(r.C65, r.C64);
    r.C69 = geral([r.C41, r.C54, r.C60, r.C66]);
    r._s = s;
    return r;
  }
  const pad01 = { C5: 'Tubo redondo', C6: 60.3, C7: 0, C8: 3.91, C9: 'W 200 x 26,6', C10: 'A36', C27: 'Compressão', C28: 2000, C29: 'Sim', C30: 1500, C31: 1, C32: 1, C33: 1.4, C34: 0, C35: 0.000012 };
  reg({ id: 'rm01', titulo: 'RM-01 Tração e compressão', desc: 'σ = N/A, alongamento, dilatação, esbeltez, flambagem e NBR 8800',
    abrir: tela('rm01', pad01, calc01, (v, r) => { const s = r._s, g = App.crit().g; return [
      ['A', 'A) Seção e material', 'img/rm1-3.png', camposSecao(4), linhasSecao(s)],
      ['B', 'B) Carga e comprimento', 'img/rm1-1.png', [
        { id: 'C27', rotulo: 'Tipo de esforço', tipo: 'lista', opcoes: ['Tração', 'Compressão'] }, { id: 'C28', rotulo: 'N – força axial', un: 'kgf' },
        { id: 'C29', rotulo: 'Aplicar o fator dinâmico ψ?', tipo: 'lista', opcoes: ['Sim', 'Não'] }, { id: 'C30', rotulo: 'L – comprimento (entre travamentos)', un: 'mm' },
        { id: 'C31', rotulo: 'K – flambagem (1,0 biarticulada · 2,1 balanço · 0,8 engastada-articulada · 0,65 biengastada)', un: '–' },
        { id: 'C32', rotulo: 'Ct – área líquida efetiva (só tração; sem furo = 1)', un: '–' }, { id: 'C33', rotulo: 'γf – ponderação das ações (NBR 8800)', un: '–' },
        { id: 'C34', rotulo: 'ΔT – variação de temperatura', un: '°C' }, { id: 'C35', rotulo: 'α – dilatação térmica (1,2·10⁻⁵)', un: '1/°C' }], []],
      ['C', 'C) Tensão normal: σ = N / A', null, [], [
        { rotulo: 'Nd = N · g' + (v.C29 === 'Sim' ? ' · ψ' : ''), valor: r.C38, un: 'N', casas: 0, formula: kgf(r.C38) },
        { rotulo: 'σadm = σy / FS', valor: r.C39, un: 'MPa', tipo: 'base', casas: 1 },
        { rotulo: 'σ = Nd / A', valor: r.C40, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D41, tipo: 'util' }, { rotulo: 'Verificação σ ≤ σadm', valor: r.C41, tipo: 'verif' },
        { rotulo: 'A mínima = Nd / σadm', valor: r.C42, un: 'mm²', casas: 0 }]],
      ['D', 'D) Deformação: δ = N·L / (E·A)', null, [], [
        { rotulo: 'ε = σ / E', valor: r.C45, un: 'µm/m', casas: 0 }, { rotulo: 'δN – elástico', valor: r.C46, un: 'mm', casas: 3, formula: v.C27 === 'Tração' ? 'alonga' : 'encurta' },
        { rotulo: 'δT = α · ΔT · L', valor: r.C47, un: 'mm', casas: 3 }, { rotulo: 'δ total (+ alonga, − encurta)', valor: r.C48, un: 'mm', casas: 3 },
        { rotulo: 'k – rigidez axial = E·A / L', valor: r.C49, un: 'N/mm', casas: 0 }]],
      ['E', 'E) Flambagem: Euler + curva χ da NBR 8800 sobre σy / FS', 'img/rm1-2.png', [], [
        { rotulo: 'KL / r – esbeltez', valor: r.C52, un: '–', casas: 1 }, { rotulo: 'Esbeltez máxima (NBR 8800)', valor: r.C53, un: '–', tipo: 'base', casas: 0 },
        { rotulo: 'Utilização', valor: r.D54, tipo: 'util', de: 'KL / r – esbeltez' }, { rotulo: 'Verificação de esbeltez', valor: r.C54, tipo: 'verif' },
        { rotulo: 'Ne = π²·E·I mín / (K·L)²', valor: r.C55, un: 'N', casas: 0, formula: kgf(r.C55) },
        { rotulo: 'λ0 = √(A·σy / Ne)', valor: r.C56, un: '–', casas: 3 }, { rotulo: 'χ = 0,658^λ0² ou 0,877 / λ0²', valor: r.C57, un: '–', casas: 3 },
        { rotulo: 'σadm,flamb = χ · σy / FS', valor: r.C58, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σ = Nd / A', valor: r.C59, un: 'MPa', casas: 1 },
        { rotulo: 'Utilização', valor: r.D60, tipo: 'util' }, { rotulo: 'Verificação à flambagem', valor: r.C60, tipo: 'verif' }]],
      ['F', 'F) NBR 8800 (estados-limite) – comparação', null, [], [
        { rotulo: v.C27 === 'Tração' ? 'Nt,Rd = mín(A·fy/1,10 ; Ae·fu/1,35)' : 'Nc,Rd = χ·A·fy / 1,10', valor: r.C64, un: 'N', tipo: 'base', casas: 0, formula: kgf(r.C64) },
        { rotulo: 'Nsd = γf · Nd', valor: r.C65, un: 'N', casas: 0, formula: kgf(r.C65) }, { rotulo: 'Utilização', valor: r.D66, tipo: 'util' }, { rotulo: 'Verificação Nsd ≤ NRd', valor: r.C66, tipo: 'verif' },
        { tipo: 'titulo', rotulo: 'Verificação geral' }, { rotulo: 'Resultado (σ, esbeltez, flambagem e NBR 8800)', valor: r.C69, tipo: 'verif' },
        { tipo: 'nota', rotulo: 'Base: ABNT NBR 8800:2008 (5.2 e 5.3), AISC 360 cap. D e E. Não coberto: flambagem local (Q < 1), flexo-compressão (RM-05), furos em série, fadiga, peso próprio.' }]]]; }) });

  // =================== RM-02 Flexão ===================
  const CASOS = ['1 – Biapoiada, P no centro', '2 – Biapoiada, P na posição a', '3 – Biapoiada, carga distribuída w', '4 – Balanço, P na ponta', '5 – Balanço, carga distribuída w', '6 – Biengastada, P no centro', '7 – Biengastada, carga distribuída w', '8 – Engastada-apoiada, carga distribuída w', '9 – Engastada-apoiada, P no centro'];
  function calc02(v) {
    const r = {}, cr = App.crit(), g = cr.g, E = cr.E, s = secao(v, 4, r);
    const ii = CASOS.indexOf(v.C27) + 1;
    r.C37 = N(v.C28) * g * psiF(v.C32); r.C38 = N(v.C29) * g / 1000 * psiF(v.C32);
    r.C39 = v.C33 === 'Sim' ? IE(() => V(s.massa) * g / 1000, 0) : 0;
    const pp = r.C37, ww = r.C38, wp = r.C39, ll = N(v.C30), aa = N(v.C31), K = (...a) => a[ii - 1];
    const F = f => IE(() => { if (!ii) throw 0; return f(); }, 'Confira');
    r.C40 = F(() => K(pp * ll / 4, pp * aa * (ll - aa) / ll, ww * ll ** 2 / 8, pp * ll, ww * ll ** 2 / 2, pp * ll / 8, ww * ll ** 2 / 12, ww * ll ** 2 / 8, 3 * pp * ll / 16) + wp * ll ** 2 / K(8, 8, 8, 2, 2, 12, 12, 8, 8));
    const fpp = K(0.5, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.625, 0.625);
    r.C41 = F(() => K(pp / 2, pp * Math.max(aa, ll - aa) / ll, ww * ll / 2, pp, ww * ll, pp / 2, ww * ll / 2, 5 * ww * ll / 8, 11 * pp / 16) + wp * ll * fpp);
    r.C42 = F(() => K(pp / 2, pp * (ll - aa) / ll, ww * ll / 2, pp, ww * ll, pp / 2, ww * ll / 2, 5 * ww * ll / 8, 11 * pp / 16) + wp * ll * fpp);
    r.C43 = F(() => K(pp / 2, pp * aa / ll, ww * ll / 2, 0, 0, pp / 2, ww * ll / 2, 3 * ww * ll / 8, 5 * pp / 16) + wp * ll * K(0.5, 0.5, 0.5, 0, 0, 0.5, 0.5, 0.375, 0.375));
    r.C44 = r.C40;
    r.C47 = s.sa;
    r.C48 = IE(() => V(r.C40) / V(s.Wx), ''); r.C49 = IE(() => N(v.C34) * g * 1000 / V(s.Wy), '');
    r.C50 = IE(() => V(r.C48) + V(r.C49), ''); r.C51 = ver(r.C50, r.C47); r.D51 = uti(r.C50, r.C47);
    r.C52 = s.ta; r.C53 = IE(() => V(r.C41) * V(s.k), ''); r.C54 = ver(r.C53, r.C52); r.D54 = uti(r.C53, r.C52);
    r.C55 = IE(() => Math.sqrt(V(r.C50) ** 2 + 3 * V(r.C53) ** 2), ''); r.C56 = ver(r.C55, r.C47); r.D56 = uti(r.C55, r.C47);
    r.C59 = IE(() => N(v.C30) / cr.nFlecha, '');
    const bb = Math.min(aa, ll - aa);
    r.C60 = F(() => (K(pp * ll ** 3 / 48, pp * bb * (ll ** 2 - bb ** 2) ** 1.5 / (9 * Math.sqrt(3) * ll), 5 * ww * ll ** 4 / 384, pp * ll ** 3 / 3, ww * ll ** 4 / 8, pp * ll ** 3 / 192, ww * ll ** 4 / 384, ww * ll ** 4 / 185, pp * ll ** 3 / (48 * Math.sqrt(5))) + wp * ll ** 4 * K(5 / 384, 5 / 384, 5 / 384, 1 / 8, 1 / 8, 1 / 384, 1 / 384, 1 / 185, 1 / 185)) / (E * V(s.Ix)));
    r.C61 = ver(r.C60, r.C59); r.D61 = uti(r.C60, r.C59);
    r.C62 = IE(() => V(r.C40) / V(r.C47), ''); r.C63 = IE(() => V(s.Ix) * V(r.C60) / V(r.C59), '');
    r.C66 = geral([r.C51, r.C54, r.C56, r.C61]);
    r._s = s; return r;
  }
  const pad02 = { C5: 'Perfil do banco (B_DD)', C6: 100, C7: 200, C8: 6, C9: 'W 200 x 26,6', C10: 'A36', C27: CASOS[0], C28: 1000, C29: 0, C30: 3000, C31: 1000, C32: 'Sim', C33: 'Sim', C34: 0 };
  reg({ id: 'rm02', titulo: 'RM-02 Flexão', desc: '9 casos de viga: momento, cortante, von Mises, flecha, Wx e Ix necessários',
    abrir: tela('rm02', pad02, calc02, (v, r) => { const s = r._s, g = App.crit().g; return [
      ['A', 'A) Seção e material', 'img/rm2-2.png', camposSecao(4), linhasSecao(s)],
      ['B', 'B) Vinculação e carga', 'img/rm2-1.png', [
        { id: 'C27', rotulo: 'Caso de carga', tipo: 'lista', opcoes: CASOS }, { id: 'C28', rotulo: 'P – carga concentrada (casos 1, 2, 4, 6, 9)', un: 'kgf' },
        { id: 'C29', rotulo: 'w – carga distribuída (casos 3, 5, 7, 8)', un: 'kgf/m' }, { id: 'C30', rotulo: 'L – vão', un: 'mm' }, { id: 'C31', rotulo: 'a – posição de P (só caso 2)', un: 'mm' },
        { id: 'C32', rotulo: 'Aplicar o fator dinâmico ψ?', tipo: 'lista', opcoes: ['Sim', 'Não'] }, { id: 'C33', rotulo: 'Somar o peso próprio?', tipo: 'lista', opcoes: ['Sim', 'Não'] },
        { id: 'C34', rotulo: 'My – momento em torno de y (opcional)', un: 'kgf·m' }], []],
      ['C', 'C) Esforços', null, [], [
        { rotulo: 'Pd = P · g (· ψ)', valor: r.C37, un: 'N', casas: 0 }, { rotulo: 'wd = w · g / 1000 (· ψ)', valor: r.C38, un: 'N/mm', casas: 3 }, { rotulo: 'wpp – peso próprio', valor: r.C39, un: 'N/mm', casas: 3 },
        { rotulo: 'Mmáx – momento fletor máximo', valor: r.C40, un: 'N·mm', casas: 0, formula: num(r.C40) ? '= ' + App.fmt(r.C40 / g / 1000, 1) + ' kgf·m' : '' },
        { rotulo: 'Vmáx – cortante máximo', valor: r.C41, un: 'N', casas: 0, formula: kgf(r.C41) },
        { rotulo: 'RA – reação esquerda (engaste nos casos 4, 5, 8, 9)', valor: r.C42, un: 'N', casas: 0, formula: kgf(r.C42) }, { rotulo: 'RB – reação direita', valor: r.C43, un: 'N', casas: 0, formula: kgf(r.C43) }]],
      ['D', 'D) Tensões: σ = M/W · τ = V·kτ · von Mises', null, [], [
        { rotulo: 'σadm = σy / FS', valor: r.C47, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σx = Mmáx / Wx', valor: r.C48, un: 'MPa', casas: 1 }, { rotulo: 'σy = My / Wy', valor: r.C49, un: 'MPa', casas: 1 },
        { rotulo: 'σ = σx + σy', valor: r.C50, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D51, tipo: 'util' }, { rotulo: 'Verificação σ ≤ σadm', valor: r.C51, tipo: 'verif' },
        { rotulo: 'τadm', valor: r.C52, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'τ = Vmáx · kτ', valor: r.C53, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D54, tipo: 'util' }, { rotulo: 'Verificação τ ≤ τadm', valor: r.C54, tipo: 'verif' },
        { rotulo: 'σvm = √(σ² + 3τ²)', valor: r.C55, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D56, tipo: 'util', ref: { rotulo: 'σadm = σy / FS', valor: r.C47, un: 'MPa', casas: 1 } }, { rotulo: 'Verificação σvm ≤ σadm', valor: r.C56, tipo: 'verif' }]],
      ['E', 'E) Flecha e dimensionamento', null, [], [
        { rotulo: 'δadm = L / n', valor: r.C59, un: 'mm', tipo: 'base' }, { rotulo: 'δmáx – flecha máxima', valor: r.C60, un: 'mm' }, { rotulo: 'Utilização', valor: r.D61, tipo: 'util' }, { rotulo: 'Verificação δ ≤ δadm', valor: r.C61, tipo: 'verif' },
        { rotulo: 'Wx necessário = Mmáx / σadm', valor: r.C62, un: 'mm³', casas: 0, formula: num(r.C62) ? '= ' + App.fmt(r.C62 / 1000, 1) + ' cm³' : '' },
        { rotulo: 'Ix necessário (flecha)', valor: r.C63, un: 'mm⁴', casas: 0, formula: num(r.C63) ? '= ' + App.fmt(r.C63 / 1e4, 1) + ' cm⁴' : '' },
        { tipo: 'titulo', rotulo: 'Verificação geral' }, { rotulo: 'Resultado (σ, τ, von Mises e flecha)', valor: r.C66, tipo: 'verif' },
        { tipo: 'nota', rotulo: 'Base: Roark tab. 8.1 e Gere. Peso próprio somado no mesmo esquema de apoio. Não coberto: flambagem lateral com torção (NBR 8800 anexo G), flambagem local, vigas contínuas, furos.' }]]]; }) });

  // =================== RM-03 Chapas ===================
  const XS = [0, 0.5, 0.5556, 0.625, 0.7143, 0.8333, 1];
  const TAB = { 31: [1, 0.958, 0.927, 0.875, 0.789, 0.65, 0.435], 32: [0.1851, 0.1805, 0.177, 0.1715, 0.1621, 0.1478, 0.1267], 33: [0.067, 0.067, 0.068, 0.053, 0.011, -0.078, -0.238],
    34: [0.0791, 0.0788, 0.0786, 0.0777, 0.0754, 0.0706, 0.0611], 35: [1.008, 1.004, 1, 0.9906, 0.9624, 0.894, 0.7542], 36: [0.75, 0.6102, 0.5688, 0.5172, 0.453, 0.3762, 0.2874],
    37: [0.1421, 0.111, 0.1017, 0.0906, 0.077, 0.0616, 0.0444], 38: [0.5, 0.4974, 0.4872, 0.468, 0.4356, 0.3834, 0.3078], 39: [0.0284, 0.0277, 0.0267, 0.0251, 0.0226, 0.0188, 0.0138] };
  function itp(row, ab) {
    const sx = 1 / ab, ys = TAB[row]; if (!num(sx)) return NaN;
    let k = 0; for (let i = 0; i < XS.length; i++) if (XS[i] <= sx) k = i + 1;
    if (k === 0) return NaN; k = Math.min(k, 6);
    const xa = XS[k - 1], xb = XS[k], ya = ys[k - 1], yb = ys[k];
    return ya + (yb - ya) * (sx - xa) / (xb - xa);
  }
  // Navier: carga P distribuída num quadrado cc × cc centrado em (xi, et); devolve função das somas
  function navier(lx, ly, xi, et, cc, P, nt) {
    const ms = [], ns = [];
    for (let m = 1; m <= nt; m++) ms.push({ m, sx: Math.sin(m * PI * xi / lx), su: Math.sin(m * PI * cc / (2 * lx)), a2: m * m / (lx * lx) });
    for (let n = 1; n <= nt; n++) ns.push({ n, sy: Math.sin(n * PI * et / ly), sv: Math.sin(n * PI * cc / (2 * ly)), b2: n * n / (ly * ly) });
    return { ms, ns, q: (A, B) => 16 * P / (PI * PI * A.m * B.n * cc * cc) * A.sx * B.sy * A.su * B.sv };
  }
  function calc03(v) {
    const r = {}, cr = App.crit(), g = cr.g, E = cr.E;
    const lx = N(v.C5), ly = N(v.C6), t = N(v.C7), nu = N(v.C10), SS = v.C9 === 'Simplesmente apoiada (4 bordas)';
    const m = matTab(v.C8);
    r.C11 = E; r.C12 = E * t ** 3 / (12 * (1 - nu ** 2));
    r.C13 = m ? m.escoamento : 'Confira'; r.C14 = m ? m.escoamento / cr.FS : 'Confira';
    r.C22 = N(v.C17) * g * psiF(v.C18);
    const d0 = N(v.C19), xi = N(v.C20), et = N(v.C21), P = r.C22;
    r.C25 = Math.min(lx, ly); r.C26 = ER(() => Math.max(lx, ly) / Math.min(lx, ly));
    r.C27 = ER(() => d0 / 2 < 0.5 * t ? Math.sqrt(1.6 * (d0 / 2) ** 2 + t ** 2) - 0.675 * t : d0 / 2);
    r.C28 = ER(() => itp(SS ? 31 : 33, V(r.C26))); r.C29 = ER(() => itp(SS ? 32 : 34, V(r.C26)));
    r.C30 = SS ? '–' : ER(() => itp(35, V(r.C26)));
    r.C31 = ER(() => 3 * P / (2 * PI * t ** 2) * ((1 + nu) * Math.log(2 * r.C25 / (PI * V(r.C27))) + V(r.C28)));
    r.C32 = num(r.C30) ? ER(() => r.C30 * P / t ** 2) : '–';
    r.C33 = r.C14; r.C34 = ER(() => Math.max(V(r.C31), N(r.C32)));
    r.C35 = ver(r.C34, r.C33); r.D35 = uti(r.C34, r.C33);
    r.C36 = ER(() => r.C25 / cr.nFlecha);
    r.C37 = ER(() => V(r.C29) * P * r.C25 ** 2 / (r.C11 * t ** 3));
    r.C38 = ver(r.C37, r.C36); r.D38 = uti(r.C37, r.C36);
    r.C39 = ver(r.C37, t / 2); r.D39 = uti(r.C37, t / 2);
    r.C42 = d0 * Math.sqrt(PI) / 2;
    const cc = r.C42, nt = Math.floor(N(v.C43));
    if (SS) {
      let w = 0, mx = 0, my = 0;
      if (nt >= 1) {
        const nv = navier(lx, ly, xi, et, cc, P, nt);
        for (const A of nv.ms) for (const B of nv.ns) {
          const q = nv.q(A, B), kd = (A.a2 + B.b2) ** 2, sxy = A.sx * B.sy;
          w += q * sxy / kd; mx += q * (A.a2 + nu * B.b2) / kd * sxy; my += q * (nu * A.a2 + B.b2) / kd * sxy;
        }
      }
      r.C44 = nt >= 1 ? IE(() => w / (PI ** 4 * r.C12), 'Confira') : 'Confira';
      r.C45 = nt >= 1 ? IE(() => mx / PI ** 2, 'Confira') : 'Confira';
      r.C46 = nt >= 1 ? IE(() => my / PI ** 2, 'Confira') : 'Confira';
    } else { r.C44 = 'Só borda apoiada'; r.C45 = '–'; r.C46 = '–'; }
    r.C47 = IE(() => 6 * V(r.C45) / t ** 2, '–'); r.C48 = IE(() => 6 * V(r.C46) / t ** 2, '–');
    r.C49 = r.C14; r.C50 = IE(() => Math.sqrt(V(r.C47) ** 2 - V(r.C47) * V(r.C48) + V(r.C48) ** 2), '–');
    r.C51 = ver(r.C50, r.C49); r.D51 = uti(r.C50, r.C49);
    // mapa 11 × 11 (40 × 40 termos)
    const mapa = []; let mmax = [];
    for (let j = 0; j <= 10; j++) { r[String.fromCharCode(72 + j) + '42'] = lx * j / 10; r['G' + (43 + j)] = ly * (10 - j) / 10; }
    if (SS) {
      const nv = navier(lx, ly, xi, et, cc, P, 40);
      for (let i = 0; i <= 10; i++) { const yy = ly * (10 - i) / 10, lin = [];
        for (let j = 0; j <= 10; j++) { const xx = lx * j / 10; let w = 0;
          const sxs = nv.ms.map(A => Math.sin(A.m * PI * xx / lx)), sys = nv.ns.map(B => Math.sin(B.n * PI * yy / ly));
          nv.ms.forEach((A, a) => nv.ns.forEach((B, b) => { w += nv.q(A, B) * sxs[a] * sys[b] / (A.a2 + B.b2) ** 2; }));
          const val = IE(() => w / (PI ** 4 * r.C12), ''); lin.push(val); r[String.fromCharCode(72 + j) + (43 + i)] = val; if (num(val)) mmax.push(val); }
        mapa.push(lin); }
    } else for (let i = 0; i <= 10; i++) { const lin = []; for (let j = 0; j <= 10; j++) { lin.push(''); r[String.fromCharCode(72 + j) + (43 + i)] = ''; } mapa.push(lin); }
    r.C52 = r.C36; r.C53 = MAX(r.C44, ...mmax);
    r.C54 = ver(r.C53, r.C52); r.D54 = uti(r.C53, r.C52); r.C55 = ver(r.C53, t / 2); r.D55 = uti(r.C53, t / 2);
    r.C56 = IE(() => P / V(r.C44), '–');
    r.C60 = N(v.C59) * g / 1e6;
    r.C61 = ER(() => itp(SS ? 36 : 38, V(r.C26)) * r.C60 * r.C25 ** 2 / t ** 2);
    r.C62 = ER(() => itp(SS ? 37 : 39, V(r.C26)) * r.C60 * r.C25 ** 4 / (r.C11 * t ** 3));
    r.C63 = ver(r.C61, r.C14); r.D63 = uti(r.C61, r.C14);
    const centr = Math.abs(xi - lx / 2) < 1 && Math.abs(et - ly / 2) < 1;
    r.C66 = SS ? ((r.C51 === 'REVISAR DADOS' || r.C54 === 'REVISAR DADOS') ? 'REVISAR DADOS' : (r.C51 === 'OK' && r.C54 === 'OK' ? 'APROVADO' : 'REPROVADO'))
      : (centr ? (r.C35 === 'OK' && r.C38 === 'OK' ? 'APROVADO' : 'REPROVADO') : 'REVISAR DADOS');
    r.C67 = SS ? r.C55 : r.C39;
    r._mapa = mapa; r._centr = centr; r._SS = SS; r._t = t;
    return r;
  }
  App.rm03 = calc03;
  const pad03 = { C5: 1000, C6: 800, C7: 15.9, C8: 'A36', C9: 'Simplesmente apoiada (4 bordas)', C10: 0.3, C17: 300, C18: 'Sim', C19: 50, C20: 300, C21: 250, C43: 100, C59: 0 };
  function htmlMapa(r, v) {
    const vals = r._mapa.flat().filter(num); if (!vals.length) return '';
    const mx = Math.max(...vals) || 1;
    const cor = x => { if (!num(x)) return ''; const f = x / mx; const h = 220 - 220 * f; return `background:hsl(${h},85%,${f > 0.5 ? 62 : 80}%);color:#000`; };
    let h = '<div class="rolagem"><table class="tabela mapa"><thead><tr><th>y \\ x</th>';
    for (let j = 0; j <= 10; j++) h += `<th>${App.fmt(N(v.C5) * j / 10, 0)}</th>`;
    h += '</tr></thead><tbody>';
    r._mapa.forEach((lin, i) => { h += `<tr><th>${App.fmt(N(v.C6) * (10 - i) / 10, 0)}</th>` + lin.map(x => `<td style="${cor(x)}">${num(x) ? App.fmt(x, 2) : ''}</td>`).join('') + '</tr>'; });
    return h + '</tbody></table></div><p class="nota">Deslocamento w (mm). Azul = pouco, vermelho = maior. Bordas = 0 (apoiadas).</p>';
  }
  reg({ id: 'rm03', titulo: 'RM-03 Chapas', desc: 'Carga no centro (Roark), em qualquer ponto (Navier) com mapa, e pressão uniforme',
    abrir: tela('rm03', pad03, calc03, (v, r) => [
      ['A', 'A) Chapa, bordas e material', 'img/rm3-1.png', [
        { id: 'C5', rotulo: 'Lx – lado em x', un: 'mm' }, { id: 'C6', rotulo: 'Ly – lado em y', un: 'mm' }, { id: 'C7', rotulo: 't – espessura', un: 'mm' },
        { id: 'C8', rotulo: 'Material', tipo: 'lista', opcoes: mats }, { id: 'C9', rotulo: 'Bordas', tipo: 'lista', opcoes: ['Simplesmente apoiada (4 bordas)', 'Engastada (4 bordas)'] },
        { id: 'C10', rotulo: 'ν – Poisson (aço 0,3)', un: '–' }], [
        { rotulo: 'D = E·t³ / [12·(1 − ν²)]', valor: r.C12, un: 'N·mm', casas: 0 }, { rotulo: 'σy', valor: r.C13, un: 'MPa', casas: 0 }, { rotulo: 'σadm = σy / FS', valor: r.C14, un: 'MPa', tipo: 'base', casas: 1 }]],
      ['B', 'B) Carga concentrada e posição (origem no canto inferior esquerdo)', null, [
        { id: 'C17', rotulo: 'P – carga concentrada', un: 'kgf' }, { id: 'C18', rotulo: 'Aplicar o fator dinâmico ψ?', tipo: 'lista', opcoes: ['Sim', 'Não'] },
        { id: 'C19', rotulo: 'd0 – diâmetro da área de contato', un: 'mm' }, { id: 'C20', rotulo: 'ξ – posição x da carga', un: 'mm' }, { id: 'C21', rotulo: 'η – posição y da carga', un: 'mm' }], [
        { rotulo: 'Pd = P · g (· ψ)', valor: r.C22, un: 'N', casas: 0, formula: r._centr ? 'Carga no centro.' : 'Carga deslocada do centro (' + App.fmt(N(v.C5) / 2, 0) + ' ; ' + App.fmt(N(v.C6) / 2, 0) + ').' }]],
      ['C', 'C) Carga no centro – Roark', null, [], [
        { rotulo: 'a / b (maior / menor)', valor: r.C26, un: '–' }, { rotulo: "r'o – raio equivalente do contato", valor: r.C27, un: 'mm', casas: 1 },
        { rotulo: r._SS ? 'β' : 'β1 (centro)', valor: r.C28, un: '–', casas: 4 }, { rotulo: 'α', valor: r.C29, un: '–', casas: 4 }, { rotulo: 'β2 (borda, engastada)', valor: r.C30, un: '–', casas: 4 },
        { rotulo: "σ centro = 3W/(2πt²)·[(1+ν)·ln(2b/πr'o) + β]", valor: r.C31, un: 'MPa', casas: 1 }, { rotulo: 'σ borda = β2·W/t²', valor: r.C32, un: 'MPa', casas: 1 },
        { rotulo: 'σadm = σy / FS', valor: r.C33, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σmáx (carga no centro)', valor: r.C34, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D35, tipo: 'util' },
        { rotulo: 'Verificação σmáx ≤ σadm' + (r._centr ? '' : ' (carga fora do centro: só referência)'), valor: r.C35, tipo: 'verif' },
        { rotulo: 'δadm = b / n', valor: r.C36, un: 'mm', tipo: 'base' }, { rotulo: 'ymáx = α·W·b² / (E·t³)', valor: r.C37, un: 'mm' }, { rotulo: 'Utilização', valor: r.D38, tipo: 'util' }, { rotulo: 'Verificação ymáx ≤ δadm', valor: r.C38, tipo: 'verif' },
        { rotulo: 'Utilização ymáx / (t/2)', valor: r.D39, tipo: 'util', solta: true }, { rotulo: 'Validade da teoria linear (ymáx ≤ t/2)', valor: r.C39, tipo: 'verif' }]],
      ['D', 'D) Carga em qualquer ponto – Navier (só bordas apoiadas)', null, [{ id: 'C43', rotulo: 'Termos da série (N × N)', un: '–' }], [
        { rotulo: 'c – lado do quadrado de contato = d0·√π/2', valor: r.C42, un: 'mm', casas: 1 },
        { rotulo: 'w – deslocamento sob a carga', valor: r.C44, un: 'mm' }, { rotulo: 'Mx sob a carga', valor: r.C45, un: 'N·mm/mm', casas: 1 }, { rotulo: 'My sob a carga', valor: r.C46, un: 'N·mm/mm', casas: 1 },
        { rotulo: 'σx = 6·Mx / t²', valor: r.C47, un: 'MPa', casas: 1 }, { rotulo: 'σy = 6·My / t²', valor: r.C48, un: 'MPa', casas: 1 },
        { rotulo: 'σadm = σy / FS', valor: r.C49, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σvm = √(σx² − σx·σy + σy²)', valor: r.C50, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D51, tipo: 'util' }, { rotulo: 'Verificação σvm ≤ σadm', valor: r.C51, tipo: 'verif' },
        { rotulo: 'δadm = b / n', valor: r.C52, un: 'mm', tipo: 'base' }, { rotulo: 'w máx na chapa', valor: r.C53, un: 'mm' }, { rotulo: 'Utilização', valor: r.D54, tipo: 'util' }, { rotulo: 'Verificação w ≤ δadm', valor: r.C54, tipo: 'verif' },
        { rotulo: 'Validade da teoria linear (w ≤ t/2)', valor: r.C55, tipo: 'verif' },
        { rotulo: 'k – rigidez no ponto da carga = Pd / w', valor: r.C56, un: 'N/mm', casas: 0, formula: 'usada no Impacto (RM-04)' },
        { tipo: 'titulo', rotulo: 'Mapa de deslocamentos' }, { tipo: 'html', html: htmlMapa(r, v) }]],
      ['E', 'E) Pressão uniforme – Roark (opcional)', null, [{ id: 'C59', rotulo: 'q – pressão uniforme (1 m de água = 1.000)', un: 'kgf/m²' }], [
        { rotulo: 'q = q · g / 10⁶', valor: r.C60, un: 'MPa', casas: 6 }, { rotulo: 'σadm = σy / FS', valor: r.C14, un: 'MPa', tipo: 'base', casas: 1 },
        { rotulo: 'σmáx = β·q·b² / t²', valor: r.C61, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D63, tipo: 'util' }, { rotulo: 'Verificação (pressão)', valor: r.C63, tipo: 'verif' },
        { rotulo: 'ymáx = α·q·b⁴ / (E·t³)', valor: r.C62, un: 'mm' },
        { tipo: 'titulo', rotulo: 'Verificação geral (carga concentrada)' }, { rotulo: r._SS ? 'Resultado (Navier)' : 'Resultado (Roark, carga no centro)', valor: r.C66, tipo: 'verif' },
        { rotulo: 'Linear? (w ≤ t/2)', valor: r.C67, tipo: 'verif' },
        { tipo: 'nota', rotulo: 'Base: Roark cap. 11 (tab. 11.4, ν = 0,3), Timoshenko (Theory of Plates, solução de Navier), EN 1993-1-7. Não coberto: engastada com carga fora do centro, bordas mistas, chapa enrijecida, grandes deslocamentos, punção local (RM-06).' }]]]) });

  // =================== RM-04 Impacto ===================
  const TIPOS_IMP = ['1 – Chapa (dados da aba RM-03)', '2 – Viga biapoiada, impacto no centro', '3 – Viga em balanço, impacto na ponta', '4 – Barra, impacto axial', '5 – Rigidez k informada'];
  const CRIT_IMP = ['σy (ação excepcional, sem FS)', 'σadm = σy / FS'];
  function calc04(v, r3) {
    const r = {}, cr = App.crit(), g = cr.g, E = cr.E, s = secao(v, 20, r);
    if (!r3) r3 = calc03(App.estado('rm03', pad03));
    const i = TIPOS_IMP.indexOf(v.C13) + 1, L = N(v.C14), SS3 = r3._SS;
    r.C9 = v.C6 === 'Altura de queda h' ? N(v.C7) : N(v.C8) ** 2 / (2 * g) * 1000;
    r.C10 = ER(() => Math.sqrt(2 * g * r.C9 / 1000));
    r.C43 = N(v.C5) * g;
    const CH = (...f) => IE(() => { if (!i) throw 0; return f[i - 1](); }, 'Confira');
    r.C44 = CH(() => r3.C22 / V(SS3 ? r3.C44 : r3.C37), () => 48 * E * V(s.Ix) / L ** 3, () => 3 * E * V(s.Ix) / L ** 3, () => E * V(s.A) / L, () => N(v.C15));
    r.C45 = IE(() => r.C43 / V(r.C44), 'Confira');
    r.C46 = CH(() => V(SS3 ? r3.C50 : r3.C34) * r.C43 / r3.C22, () => r.C43 * L / 4 / V(s.Wx), () => r.C43 * L / V(s.Wx), () => r.C43 / V(s.A), () => N(v.C16));
    r.C49 = (v.C17 === 'Sim' && i >= 2 && i <= 4) ? IE(() => [0, 17 / 35, 33 / 140, 1 / 3, 0][i - 1] * V(s.massa) * L / 1000, 0) : 0;
    r.C50 = ER(() => r.C9 / (1 + r.C49 / N(v.C5)));
    r.C51 = IE(() => 1 + Math.sqrt(1 + 2 * V(r.C50) / V(r.C45)), 'Confira');
    r.C52 = IE(() => V(r.C51) * V(r.C45), 'Confira'); r.C53 = IE(() => V(r.C44) * V(r.C52), 'Confira');
    r.C54 = IE(() => V(r.C10) * Math.sqrt(V(r.C44) * 1000 * N(v.C5)), '');
    r.C55 = IE(() => N(v.C5) * g * (V(r.C50) + V(r.C52)) / 1000, '');
    const adm = v.C18 === 'σadm = σy / FS';
    r.C56 = !i ? 'Confira' : (i === 1 ? (adm ? r3.C14 : r3.C13) : (adm ? s.sa : s.fy));
    r.C57 = IE(() => V(r.C51) * V(r.C46), 'Confira'); r.C58 = ver(r.C57, r.C56); r.D58 = uti(r.C57, r.C56);
    const refT = i === 1 ? r3._t / 2 : 1e99;
    r.C59 = ver(r.C52, refT); r.D59 = uti(r.C52, refT);
    r.C60 = IE(() => { const nl = V(r.C56) / V(r.C46); return ((nl - 1) ** 2 - 1) * V(r.C45) / 2 * (1 + r.C49 / N(v.C5)); }, '');
    r.C63 = (r.C58 === 'REVISAR DADOS' || r.C59 === 'REVISAR DADOS') ? 'REVISAR DADOS' : (r.C58 === 'OK' ? 'APROVADO' : 'REPROVADO');
    r._s = s; r._i = i; return r;
  }
  App.rm04 = calc04;
  const pad04 = { C5: 20, C6: 'Altura de queda h', C7: 100, C8: 2, C13: TIPOS_IMP[0], C14: 1500, C15: 5000, C16: 10, C17: 'Não', C18: CRIT_IMP[0],
    C21: 'Tubo quadrado', C22: 100, C23: 0, C24: 4, C25: 'W 200 x 26,6', C26: 'A36' };
  reg({ id: 'rm04', titulo: 'RM-04 Impacto', desc: 'Queda ou colisão de objeto: fator de impacto, força, deslocamento e tensão',
    abrir: tela('rm04', pad04, calc04, (v, r) => { const s = r._s, g = App.crit().g, i = r._i; const out = [
      ['A', 'A) Objeto e queda', 'img/rm4-1.png', [
        { id: 'C5', rotulo: 'm – massa do objeto (rígido)', un: 'kg' }, { id: 'C6', rotulo: 'Dado de entrada', tipo: 'lista', opcoes: ['Altura de queda h', 'Velocidade de impacto v'] },
        { id: 'C7', rotulo: 'h – altura de queda', un: 'mm', mostrar: x => x.C6 === 'Altura de queda h' }, { id: 'C8', rotulo: 'v – velocidade no impacto', un: 'm/s', mostrar: x => x.C6 !== 'Altura de queda h' }], [
        { rotulo: 'h usada', valor: r.C9, un: 'mm', casas: 1 }, { rotulo: 'v = √(2·g·h)', valor: r.C10, un: 'm/s', formula: num(r.C10) ? App.fmt(r.C10 * 3.6, 1) + ' km/h' : '' }]],
      ['B', 'B) Estrutura atingida', null, [
        { id: 'C13', rotulo: 'Tipo', tipo: 'lista', opcoes: TIPOS_IMP }, { id: 'C14', rotulo: 'L – vão / comprimento (tipos 2 a 4)', un: 'mm', mostrar: x => [2, 3, 4].includes(TIPOS_IMP.indexOf(x.C13) + 1) },
        { id: 'C15', rotulo: 'k informada (tipo 5)', un: 'N/mm', mostrar: x => x.C13 === TIPOS_IMP[4] }, { id: 'C16', rotulo: 'σ estática sob m·g (tipo 5)', un: 'MPa', mostrar: x => x.C13 === TIPOS_IMP[4] },
        { id: 'C17', rotulo: 'Considerar a massa da estrutura? (2 a 4)', tipo: 'lista', opcoes: ['Sim', 'Não'], mostrar: x => [2, 3, 4].includes(TIPOS_IMP.indexOf(x.C13) + 1) },
        { id: 'C18', rotulo: 'Critério de tensão', tipo: 'lista', opcoes: CRIT_IMP }], i === 1 ? [{ tipo: 'nota', rotulo: 'Chapa: usa dimensões, bordas, material, d0 e posição (ξ, η) salvos na tela RM-03 Chapas.' }] : []]];
    if ([2, 3, 4].includes(i)) out.push(['C', 'C) Seção e material da viga / barra', 'img/rm4-2.png', camposSecao(20), linhasSecao(s)]);
    out.push(['D', 'D) Resposta estática e E) impacto: m·g·(h + δ) = ½·k·δ²', null, [], [
      { rotulo: 'Pst = m · g', valor: r.C43, un: 'N', casas: 0 }, { rotulo: 'k – rigidez no ponto de impacto', valor: r.C44, un: 'N/mm', casas: 0, formula: ['Chapa: Pd / w da RM-03', '48·E·I / L³', '3·E·I / L³', 'E·A / L', 'informada'][i - 1] || '' },
      { rotulo: 'δst = Pst / k', valor: r.C45, un: 'mm', casas: 4 }, { rotulo: 'σst – tensão estática sob Pst', valor: r.C46, un: 'MPa' },
      { rotulo: 'Massa da estrutura participante (β·ms)', valor: r.C49, un: 'kg' }, { rotulo: 'h efetiva = h / (1 + β·ms/m)', valor: r.C50, un: 'mm', casas: 1 },
      { rotulo: 'n – fator de impacto = 1 + √(1 + 2h/δst)', valor: r.C51, un: '–' }, { rotulo: 'δd = n · δst', valor: r.C52, un: 'mm' },
      { rotulo: 'Fd = k · δd', valor: r.C53, un: 'N', casas: 0, formula: num(r.C53) ? kgf(r.C53) + ' (≈ ' + App.fmt(r.C51, 0) + ' × o peso)' : '' },
      { rotulo: 'F pela EN 1991-1-7 = v·√(k·m)', valor: r.C54, un: 'N', casas: 0 }, { rotulo: 'Energia = m·g·(h + δd)', valor: r.C55, un: 'J', casas: 1 },
      { rotulo: 'σ limite (critério escolhido)', valor: r.C56, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σd = n · σst', valor: r.C57, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D58, tipo: 'util' }, { rotulo: 'Verificação σd ≤ σ limite', valor: r.C58, tipo: 'verif' },
      { rotulo: 'Validade (chapa: δd ≤ t/2)', valor: r.C59, tipo: 'verif' }, { rotulo: 'h máxima para σd = σ limite', valor: r.C60, un: 'mm', casas: 0 },
      { tipo: 'titulo', rotulo: 'Verificação geral' }, { rotulo: 'Resultado', valor: r.C63, tipo: 'verif' },
      { tipo: 'nota', rotulo: 'Base: método da energia (Timoshenko, Gere, Roark cap. 16); EN 1991-1-7 anexo C; DNV-RP-C204. Hipóteses: objeto rígido, sem quique, regime elástico, massa da chapa desprezada. Não coberto: plastificação, punção local (RM-06), impacto mole, fadiga.' }]]);
    return out; }) });

  // =================== RM-05 Cisalhamento, torção e combinadas ===================
  function calc05(v) {
    const r = {}, cr = App.crit(), g = cr.g, E = cr.E, s = secao(v, 4, r), ps = psiF(v.C27);
    r.C30 = N(v.C28) * g * ps; r.C31 = s.ta;
    r.C32 = IE(() => r.C30 / (N(v.C29) * V(s.A)), 'Confira'); r.C33 = ver(r.C32, r.C31); r.D33 = uti(r.C32, r.C31);
    r.C34 = IE(() => r.C30 / (N(v.C29) * V(r.C31)), '');
    r.C40 = E / (2 * 1.3); r.C41 = N(v.C37) * g * 1000 * ps; r.C42 = r.C31;
    r.C43 = IE(() => r.C41 / V(s.Wt), 'Confira'); r.C44 = ver(r.C43, r.C42); r.D44 = uti(r.C43, r.C42);
    r.C45 = N(v.C39) * N(v.C38) / 1000;
    r.C46 = IE(() => r.C41 * N(v.C38) / (r.C40 * V(s.J)) * 180 / PI, 'Confira'); r.C47 = ver(r.C46, r.C45); r.D47 = uti(r.C46, r.C45);
    r.C48 = IE(() => r.C41 / V(r.C42), ''); r.C49 = IE(() => r.C41 / 1000 * 2 * PI * N(v.C50) / 60 / 1000, '');
    const Mx = N(v.C54), My = N(v.C55);
    r.C56 = IE(() => N(v.C53) * g * ps / V(s.A), '');
    r.C57 = IE(() => g * 1000 * ps * ((s.ii === 1 || s.ii === 4) ? Math.sqrt(Mx ** 2 + My ** 2) / V(s.Wx) : Math.abs(Mx) / V(s.Wx) + Math.abs(My) / V(s.Wy)), '');
    r.C58 = IE(() => Math.abs(V(r.C56)) + V(r.C57), '');
    r.C59 = IE(() => N(r.C43) + r.C30 * V(s.k), '');
    r.C60 = s.sa; r.C61 = IE(() => Math.sqrt(V(r.C58) ** 2 + 3 * V(r.C59) ** 2), ''); r.C62 = ver(r.C61, r.C60); r.D62 = uti(r.C61, r.C60);
    r.C63 = IE(() => Math.sqrt(V(r.C58) ** 2 + 4 * V(r.C59) ** 2), '');
    r.C64 = IE(() => (32 / (PI * V(r.C60)) * Math.sqrt((g * 1000 * ps * Math.sqrt(Mx ** 2 + My ** 2)) ** 2 + 0.75 * r.C41 ** 2)) ** (1 / 3), '');
    r.C67 = geral([r.C33, r.C44, r.C47, r.C62]);
    r._s = s; return r;
  }
  const pad05 = { C5: 'Barra redonda', C6: 60, C7: 0, C8: 0, C9: 'W 200 x 26,6', C10: 'SAE 1045', C27: 'Sim', C28: 2000, C29: 2, C37: 30, C38: 1000, C39: 0.25, C50: 0, C53: 0, C54: 100, C55: 0 };
  reg({ id: 'rm05', titulo: 'RM-05 Cisalhamento e torção', desc: 'Corte simples/duplo, torção (tensão e giro), esforços combinados por von Mises e Tresca',
    abrir: tela('rm05', pad05, calc05, (v, r) => { const s = r._s; return [
      ['A', 'A) Seção e material', 'img/rm5-3.png', camposSecao(4).concat([{ id: 'C27', rotulo: 'Aplicar o fator dinâmico ψ (todos os blocos)?', tipo: 'lista', opcoes: ['Sim', 'Não'] }]), linhasSecao(s)],
      ['B', 'B) Cisalhamento direto: τ = V / (n · A)', 'img/rm5-1.png', [{ id: 'C28', rotulo: 'V – força cortante', un: 'kgf' }, { id: 'C29', rotulo: 'n – planos de corte (1 simples, 2 duplo)', un: '–' }], [
        { rotulo: 'Vd = V · g (· ψ)', valor: r.C30, un: 'N', casas: 0 }, { rotulo: 'τadm', valor: r.C31, un: 'MPa', tipo: 'base', casas: 1 },
        { rotulo: 'τ média = Vd / (n·A)', valor: r.C32, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D33, tipo: 'util' }, { rotulo: 'Verificação τ ≤ τadm', valor: r.C33, tipo: 'verif' },
        { rotulo: 'A mínima = Vd / (n·τadm)', valor: r.C34, un: 'mm²', casas: 0, formula: num(r.C34) ? 'barra redonda: d mín = ' + App.fmt(Math.sqrt(4 * r.C34 / PI), 1) + ' mm' : '' }]],
      ['C', 'C) Torção: τ = T / Wt · θ = T·L / (G·J)', 'img/rm5-2.png', [
        { id: 'C37', rotulo: 'T – momento de torção', un: 'kgf·m' }, { id: 'C38', rotulo: 'L – comprimento sob torção', un: 'mm' }, { id: 'C39', rotulo: 'θadm por metro (eixos 0,25)', un: '°/m' }, { id: 'C50', rotulo: 'n – rotação (opcional, p/ potência)', un: 'rpm' }], [
        { rotulo: 'G = E / [2·(1 + ν)]', valor: r.C40, un: 'MPa', casas: 0 }, { rotulo: 'Td = T · g · 1000 (· ψ)', valor: r.C41, un: 'N·mm', casas: 0 },
        { rotulo: 'τadm', valor: r.C42, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'τ = Td / Wt', valor: r.C43, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D44, tipo: 'util' }, { rotulo: 'Verificação τ ≤ τadm', valor: r.C44, tipo: 'verif' },
        { rotulo: 'θadm no comprimento', valor: r.C45, un: '°', tipo: 'base', casas: 3 }, { rotulo: 'θ = Td·L / (G·J)', valor: r.C46, un: '°', casas: 3 }, { rotulo: 'Utilização', valor: r.D47, tipo: 'util' }, { rotulo: 'Verificação θ ≤ θadm', valor: r.C47, tipo: 'verif' },
        { rotulo: 'Wt necessário = Td / τadm', valor: r.C48, un: 'mm³', casas: 0, formula: num(r.C48) ? 'barra redonda: d mín = ' + App.fmt((16 * r.C48 / PI) ** (1 / 3), 1) + ' mm' : '' },
        { rotulo: 'Potência equivalente', valor: r.C49, un: 'kW' }]],
      ['D', 'D) Esforços combinados: N + Mx + My + V + T', null, [
        { id: 'C53', rotulo: 'N – força axial (+ tração, − compressão)', un: 'kgf' }, { id: 'C54', rotulo: 'Mx – momento fletor em x', un: 'kgf·m' }, { id: 'C55', rotulo: 'My – momento fletor em y', un: 'kgf·m' }], [
        { rotulo: 'σN = N·g / A', valor: r.C56, un: 'MPa', casas: 1 }, { rotulo: 'σM – flexão', valor: r.C57, un: 'MPa', casas: 1 }, { rotulo: 'σ = |σN| + σM', valor: r.C58, un: 'MPa', casas: 1 },
        { rotulo: 'τ = τ torção + τ cortante', valor: r.C59, un: 'MPa', casas: 1 },
        { rotulo: 'σadm = σy / FS', valor: r.C60, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σvm = √(σ² + 3τ²)', valor: r.C61, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D62, tipo: 'util' }, { rotulo: 'Verificação σvm ≤ σadm', valor: r.C62, tipo: 'verif' },
        { rotulo: 'σ Tresca = √(σ² + 4τ²)', valor: r.C63, un: 'MPa', casas: 1 }, { rotulo: 'Eixo maciço: d mín (só M e T)', valor: r.C64, un: 'mm', casas: 1 },
        { tipo: 'titulo', rotulo: 'Verificação geral' }, { rotulo: 'Resultado (corte, torção, giro e combinado)', valor: r.C67, tipo: 'verif' },
        { tipo: 'nota', rotulo: 'Base: Roark cap. 10, Bredt (tubos fechados), Shigley, NBR 8800 5.5, AISC 360 H3. Não coberto: empenamento de perfis abertos, Kt de chavetas e ressaltos (RM-06), fadiga, flambagem (RM-01).' }]]]; }) });

  // =================== RM-06 Contato (Hertz) e Kt ===================
  function calc06(v) {
    const r = {}, cr = App.crit(), g = cr.g, ps = psiF(v.C13), m = matTab(v.C9);
    r.C10 = m ? m.escoamento : 'Confira';
    r.C11 = ER(() => 1 / ((1 - N(v.C6) ** 2) / N(v.C5) + (1 - N(v.C8) ** 2) / N(v.C7)));
    r.C19 = N(v.C16) * g * ps;
    r.C20 = IE(() => 1 / (1 / N(v.C17) + (N(v.C18) === 0 ? 0 : 1 / N(v.C18))), 'Confira');
    r.C21 = IE(() => { const b = 3 * r.C19 * V(r.C20) / (4 * V(r.C11)); if (b < 0) throw 0; return b ** (1 / 3); }, 'Confira');
    r.C22 = IE(() => V(r.C21) ** 2 / V(r.C20), ''); r.C23 = IE(() => 1.6 * V(r.C10) / N(v.C12), 'Confira');
    r.C24 = IE(() => 3 * r.C19 / (2 * PI * V(r.C21) ** 2), 'Confira'); r.C25 = ver(r.C24, r.C23); r.D25 = uti(r.C24, r.C23); r.C26 = IE(() => 0.31 * V(r.C24), '');
    r.C33 = N(v.C29) * g * ps;
    r.C34 = IE(() => 1 / (1 / N(v.C30) + (N(v.C31) === 0 ? 0 : 1 / N(v.C31))), 'Confira');
    r.C35 = IE(() => Math.sqrt(4 * r.C33 * V(r.C34) / (PI * N(v.C32) * V(r.C11))), 'Confira');
    r.C36 = IE(() => 1.67 * V(r.C10) / N(v.C12), 'Confira'); r.C37 = IE(() => 2 * r.C33 / (PI * V(r.C35) * N(v.C32)), 'Confira');
    r.C38 = ver(r.C37, r.C36); r.D38 = uti(r.C37, r.C36); r.C39 = IE(() => 0.3 * V(r.C37), '');
    r.C46 = N(v.C42) * g * ps; r.C47 = IE(() => r.C46 / ((N(v.C43) - N(v.C44)) * N(v.C45)), 'Confira');
    r.C48 = IE(() => { const x = N(v.C44) / N(v.C43); return 3 - 3.13 * x + 3.66 * x ** 2 - 1.53 * x ** 3; }, '');
    r.C49 = m ? m.escoamento / cr.FS : 'Confira'; r.C50 = r.C47; r.C51 = ver(r.C50, r.C49); r.D51 = uti(r.C50, r.C49);
    r.C52 = IE(() => V(r.C48) * V(r.C47), ''); const sy = m ? m.escoamento : NaN; r.C53 = ver(r.C52, sy); r.D53 = uti(r.C52, sy);
    r.C58 = IE(() => 1 + 2 * N(v.C56) / N(v.C57), ''); r.C61 = r.C10;
    r.C62 = IE(() => (N(v.C59) > 0 ? N(v.C59) : V(r.C58)) * N(v.C60), ''); r.C63 = ver(r.C62, r.C61); r.D63 = uti(r.C62, r.C61);
    r.C66 = (r.C25 === 'REVISAR DADOS' || r.C38 === 'REVISAR DADOS' || r.C51 === 'REVISAR DADOS') ? 'REVISAR DADOS' : ([r.C25, r.C38, r.C51].every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO');
    return r;
  }
  const pad06 = { C5: 205000, C6: 0.3, C7: 205000, C8: 0.3, C9: 'SAE 1045 temperado', C12: 1, C13: 'Sim', C16: 10, C17: 25, C18: 0, C29: 2000, C30: 40, C31: 0, C32: 50,
    C42: 5000, C43: 100, C44: 30, C45: 12.7, C56: 10, C57: 5, C59: 0, C60: 50 };
  reg({ id: 'rm06', titulo: 'RM-06 Contato e Kt', desc: 'Pressão de Hertz (esfera, cilindro, pino em furo) e concentração de tensões em furos',
    abrir: tela('rm06', pad06, calc06, (v, r) => [
      ['A', 'A) Materiais dos dois corpos', null, [
        { id: 'C5', rotulo: 'E1 – corpo 1', un: 'MPa' }, { id: 'C6', rotulo: 'ν1', un: '–' }, { id: 'C7', rotulo: 'E2 – corpo 2', un: 'MPa' }, { id: 'C8', rotulo: 'ν2', un: '–' },
        { id: 'C9', rotulo: 'Material do corpo mais fraco', tipo: 'lista', opcoes: mats }, { id: 'C12', rotulo: 'FS ao contato (1,0 = início do escoamento)', un: '–' },
        { id: 'C13', rotulo: 'Aplicar o fator dinâmico ψ?', tipo: 'lista', opcoes: ['Sim', 'Não'] }], [
        { rotulo: 'σy do corpo mais fraco', valor: r.C10, un: 'MPa', casas: 0 }, { rotulo: 'E* = 1 / [(1−ν1²)/E1 + (1−ν2²)/E2]', valor: r.C11, un: 'MPa', casas: 0 }]],
      ['B', 'B) Esfera × plano (ou × esfera / sede côncava)', 'img/rm6-1.png', [
        { id: 'C16', rotulo: 'F – força de contato', un: 'kgf' }, { id: 'C17', rotulo: 'R1 – raio da esfera', un: 'mm' }, { id: 'C18', rotulo: 'R2 – outro corpo (0 plano; negativo côncavo)', un: 'mm' }], [
        { rotulo: 'Fd', valor: r.C19, un: 'N', casas: 0 }, { rotulo: 'R equivalente', valor: r.C20, un: 'mm' }, { rotulo: 'a = (3·F·R / 4E*)^⅓', valor: r.C21, un: 'mm', casas: 3 }, { rotulo: 'δ = a² / R', valor: r.C22, un: 'mm', casas: 4 },
        { rotulo: 'p limite = 1,60 · σy / FS', valor: r.C23, un: 'MPa', tipo: 'base', casas: 0 }, { rotulo: 'pmáx = 3F / (2π a²)', valor: r.C24, un: 'MPa', casas: 0 }, { rotulo: 'Utilização', valor: r.D25, tipo: 'util' }, { rotulo: 'Verificação pmáx ≤ p limite', valor: r.C25, tipo: 'verif' },
        { rotulo: 'τmáx = 0,31·pmáx (a 0,48·a de profundidade)', valor: r.C26, un: 'MPa', casas: 0 }]],
      ['C', 'C) Cilindro × plano (rolete, roda, pino em furo)', null, [
        { id: 'C29', rotulo: 'F – força de contato', un: 'kgf' }, { id: 'C30', rotulo: 'R1 – raio do cilindro', un: 'mm' }, { id: 'C31', rotulo: 'R2 – outro corpo (0 plano; negativo furo)', un: 'mm' }, { id: 'C32', rotulo: 'L – comprimento de contato', un: 'mm' }], [
        { rotulo: 'Fd', valor: r.C33, un: 'N', casas: 0 }, { rotulo: 'R equivalente', valor: r.C34, un: 'mm' }, { rotulo: 'b = √(4·F·R / (π·L·E*))', valor: r.C35, un: 'mm', casas: 3, formula: num(r.C35) && num(r.C34) && r.C35 > 0.2 * Math.abs(r.C34) ? 'b > 0,2·R: fora da hipótese de Hertz.' : '' },
        { rotulo: 'p limite = 1,67 · σy / FS', valor: r.C36, un: 'MPa', tipo: 'base', casas: 0 }, { rotulo: 'pmáx = 2F / (π·b·L)', valor: r.C37, un: 'MPa', casas: 0 }, { rotulo: 'Utilização', valor: r.D38, tipo: 'util' }, { rotulo: 'Verificação pmáx ≤ p limite', valor: r.C38, tipo: 'verif' },
        { rotulo: 'τmáx = 0,30·pmáx (a 0,78·b)', valor: r.C39, un: 'MPa', casas: 0 }]],
      ['D', 'D) Chapa com furo central em tração – Kt de Peterson', 'img/rm6-2.png', [
        { id: 'C42', rotulo: 'P – força de tração', un: 'kgf' }, { id: 'C43', rotulo: 'W – largura da chapa', un: 'mm' }, { id: 'C44', rotulo: 'd – diâmetro do furo', un: 'mm' }, { id: 'C45', rotulo: 't – espessura', un: 'mm' }], [
        { rotulo: 'Pd', valor: r.C46, un: 'N', casas: 0 }, { rotulo: 'Kt = 3 − 3,13·(d/W) + 3,66·(d/W)² − 1,53·(d/W)³', valor: r.C48, un: '–' },
        { rotulo: 'σadm = σy / FS', valor: r.C49, un: 'MPa', tipo: 'base', casas: 1 }, { rotulo: 'σnom = Pd / [(W − d)·t]', valor: r.C50, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D51, tipo: 'util' }, { rotulo: 'Verificação σnom ≤ σadm', valor: r.C51, tipo: 'verif' },
        { rotulo: 'σy', valor: r.C10, un: 'MPa', tipo: 'base', casas: 0 }, { rotulo: 'σmáx = Kt · σnom (pico na borda)', valor: r.C52, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D53, tipo: 'util' }, { rotulo: 'Verificação σmáx ≤ σy (pico elástico)', valor: r.C53, tipo: 'verif' }]],
      ['E', 'E) Furo elíptico / entalhe – Kt de Inglis ou informado', null, [
        { id: 'C56', rotulo: 'a – semieixo perpendicular à tração', un: 'mm' }, { id: 'C57', rotulo: 'b – semieixo paralelo à tração', un: 'mm' },
        { id: 'C59', rotulo: 'Kt informado (Peterson; 0 = Inglis)', un: '–' }, { id: 'C60', rotulo: 'σnom – tensão nominal no local', un: 'MPa' }], [
        { rotulo: 'Kt (Inglis) = 1 + 2·a/b', valor: r.C58, un: '–' }, { rotulo: 'σy', valor: r.C61, un: 'MPa', tipo: 'base', casas: 0 }, { rotulo: 'σmáx = Kt · σnom', valor: r.C62, un: 'MPa', casas: 1 }, { rotulo: 'Utilização', valor: r.D63, tipo: 'util' }, { rotulo: 'Verificação σmáx ≤ σy', valor: r.C63, tipo: 'verif' },
        { tipo: 'titulo', rotulo: 'Verificação geral' }, { rotulo: 'Resultado (contatos e seção líquida)', valor: r.C66, tipo: 'verif' },
        { tipo: 'nota', rotulo: 'Base: Hertz (Johnson, Contact Mechanics; Roark cap. 14), Peterson (gráfico 4.1), Inglis. Não coberto: atrito, desalinhamento, rodas em trilho (NBR 8400), fadiga de contato, entalhe em fadiga.' }]]]) });

  App.rmInterno = { calc01, calc02, calc03, calc04, calc05, calc06, pad01, pad02, pad03, pad04, pad05, pad06 };
})();
