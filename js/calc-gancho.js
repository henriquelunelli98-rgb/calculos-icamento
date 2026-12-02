/* Gancho: B) gancho curvo (Winkler-Bach) e C) gancho tipo C / Z com geometria editável.
   Chaves = endereços das células da aba "Calc Gancho". */
'use strict';
(function () {
  const SEC = ['Retangular (chapa)', 'Circular (barra)'];
  const CHAPAS = [[4.75, '3/16"'], [6.35, '1/4"'], [7.94, '5/16"'], [9.53, '3/8"'], [12.7, '1/2"'], [15.88, '5/8"'], [19.05, '3/4"'], [22.23, '7/8"'], [25.4, '1"'], [31.75, '1.1/4"'], [38.1, '1.1/2"'], [44.45, '1.3/4"'], [50.8, '2"'], [63.5, '2.1/2"'], [76.2, '3"'], [101.6, '4"']];
  const PI = Math.PI, N = x => App.N(x);
  const deg = x => x * 180 / PI;

  function calcular(v) {
    const c = App.crit(), r = {};
    // A) comuns
    r.C7 = N(v.C6) * c.g * c.psi; const F = r.C7;
    const m = App.material(v.C5); r.C8 = m.sy; r.C9 = m.sadm; r.C10 = m.tadm;
    // B) gancho curvo
    const s = SEC.indexOf(v.C13) + 1 || 1; r.C14 = s;
    const ri = N(v.C15), t = N(v.C16), h = N(v.C17), d = N(v.C18);
    r.C19 = s === 1 ? h * t : PI * d * d / 4;
    r.C20 = s === 1 ? h : d;
    r.C21 = ri + r.C20; r.C22 = ri + r.C20 / 2;
    r.C23 = s === 1 ? r.C20 / Math.log(r.C21 / ri) : (r.C22 + Math.sqrt(r.C22 ** 2 - (r.C20 / 2) ** 2)) / 2;
    r.C24 = r.C22 - r.C23;
    r.C25 = F * r.C22;
    r.C26 = F / r.C19 + r.C25 * (r.C23 - ri) / (r.C19 * r.C24 * ri);
    r.C27 = F / r.C19 - r.C25 * (r.C21 - r.C23) / (r.C19 * r.C24 * r.C21);
    r.C28 = F / r.C19 + r.C25 * (r.C20 / 2) / (s === 1 ? t * h ** 3 / 12 : PI * d ** 4 / 64);
    r.Ki = (r.C26 - F / r.C19) / (r.C28 - F / r.C19);
    r.C29 = App.ok(r.C26, r.C9); r.utilI = r.C26 / r.C9; r.fsI = r.C8 / r.C26;
    r.C30 = App.ok(Math.abs(r.C27), r.C9); r.D30 = Math.abs(r.C27) / r.C9;
    r.C31 = (s === 1 ? 1.5 : 4 / 3) * F / r.C19;
    r.C32 = App.ok(r.C31, r.C10); r.D32 = r.C31 / r.C10;
    const hs0 = N(v.C33);
    r.C34 = F / (s === 1 ? hs0 * t : PI * hs0 ** 2 / 4);
    r.C35 = App.ok(r.C34, r.C9); r.D35 = r.C34 / r.C9;
    r.C36 = [r.C29, r.C30, r.C32, r.C35].every(x => x === 'OK') ? 'APROVADO' : 'REPROVADO';
    // C) gancho C / Z
    const z = SEC.indexOf(v.C39) + 1 || 1; r.C40 = z;
    const tc = N(v.C41), Hc = N(v.C42), Ls = N(v.C43), ds = N(v.C44), Li = N(v.C45), di = N(v.C46), hc = N(v.C47), hs = N(v.C48), hi = N(v.C49), rs = N(v.C50), rii = N(v.C51);
    const mc = App.material(v.C52); r.C53 = mc.sy; r.C54 = mc.sadm; r.C55 = mc.tadm;
    const sa = r.C54, ta = r.C55, E = c.E;
    const Ar = hh => z === 1 ? tc * hh : PI * hh ** 2 / 4;
    const Wr = hh => z === 1 ? tc * hh ** 2 / 6 : PI * hh ** 3 / 32;
    const Ir = hh => z === 1 ? tc * hh ** 3 / 12 : PI * hh ** 4 / 64;
    const k = z === 1 ? 1.5 : 4 / 3;
    r.C58 = Hc + (hs + hi) / 2;
    r.C59 = ds - di;
    r.nivel = Math.abs(r.C59) < 1 ? 'Olhal na vertical da carga: gancho nivelado.' : 'O gancho vai inclinar até o CG ficar sob o olhal.';
    r.C60 = deg(Math.atan(r.C59 / (Hc + hs / 2)));
    r.C61 = (ds <= hc / 2 || di <= hc / 2) ? 'Olhal / carga dentro da coluna' : (ds > Ls ? 'Olhal além da ponta do braço superior' : (di > Li ? 'Carga além da ponta do braço inferior' : ((rs < 0 || rii < 0 || Hc <= 0) ? 'Confira os dados' : 'OK')));
    r.C62 = Math.max(ds, di);
    r.C63 = (z === 1 ? tc * (hc * (Hc + hs + hi) + hs * (Ls - hc / 2) + hi * (Li - hc / 2)) : PI / 4 * (hc ** 2 * (Hc + hs + hi) + hs ** 2 * (Ls - hc / 2) + hi ** 2 * (Li - hc / 2))) * 7.85 / 1e6;
    // coluna
    r.C66 = Ar(hc); r.C67 = Wr(hc); r.C68 = F * r.C62;
    r.C69 = F / r.C66 + r.C68 / r.C67; r.C70 = App.ok(r.C69, sa); r.uCol = r.C69 / sa;
    r.C71 = z === 1 ? (F + Math.sqrt(F * F + 24 * sa * tc * r.C68)) / (2 * sa * tc) : 'só chapa';
    // braço inferior
    r.C74 = Math.max(0, di - hc / 2); r.C75 = Ar(hi); r.C76 = Wr(hi); r.C77 = F * r.C74;
    r.C78 = r.C77 / r.C76; r.C79 = k * F / r.C75;
    r.C80 = (r.C78 <= sa && r.C79 <= ta) ? 'OK' : 'NÃO PASSA'; r.uInf = Math.max(r.C78 / sa, r.C79 / ta);
    r.C81 = z === 1 ? Math.sqrt(6 * r.C77 / (tc * sa)) : 'só chapa';
    // braço superior
    r.C84 = Math.max(0, ds - hc / 2); r.C85 = Ar(hs); r.C86 = Wr(hs); r.C87 = F * r.C84;
    r.C88 = r.C87 / r.C86; r.C89 = k * F / r.C85;
    r.C90 = (r.C88 <= sa && r.C89 <= ta) ? 'OK' : 'NÃO PASSA'; r.uSup = Math.max(r.C88 / sa, r.C89 / ta);
    r.C91 = z === 1 ? Math.sqrt(6 * r.C87 / (tc * sa)) : 'só chapa';
    // cantos (viga curva)
    const canto = (hh, rr, dist) => {
      const rn = rr <= 0 ? '' : (z === 1 ? hh / Math.log((rr + hh) / rr) : ((rr + hh / 2) + Math.sqrt((rr + hh / 2) ** 2 - (hh / 2) ** 2)) / 2);
      const e = rn === '' ? '' : (rr + hh / 2) - rn;
      const si = rn === '' ? 'canto vivo' : F / Ar(hh) + F * dist * (rn - rr) / (Ar(hh) * e * rr);
      return [rn, e, si];
    };
    r.C94 = Math.min(hc, hi); [r.C95, r.C96, r.C97] = canto(r.C94, rii, di);
    r.C98 = typeof r.C97 === 'number' ? (r.C97 <= sa ? 'OK' : 'NÃO PASSA') : 'VERIFICAR';
    r.C99 = Math.min(hc, hs); [r.C100, r.C101, r.C102] = canto(r.C99, rs, ds);
    r.C103 = typeof r.C102 === 'number' ? (r.C102 <= sa ? 'OK' : 'NÃO PASSA') : 'VERIFICAR';
    // deformação
    r.C106 = F * r.C74 ** 3 / (3 * E * Ir(hi));
    r.C107 = F * r.C84 ** 3 / (3 * E * Ir(hs));
    r.C108 = r.C68 * r.C58 / (E * Ir(hc)) * r.C62;
    r.C109 = r.C106 + r.C107 + r.C108;
    // espessura mínima da chapa
    if (z === 1) {
      r.C112 = (F / hc + 6 * r.C68 / hc ** 2) / sa;
      r.C113 = Math.max(6 * r.C77 / (sa * hi ** 2), 1.5 * F / (hi * ta));
      r.C114 = Math.max(6 * r.C87 / (sa * hs ** 2), 1.5 * F / (hs * ta));
      r.C115 = (typeof r.C97 === 'number' && typeof r.C102 === 'number') ? tc * Math.max(r.C97, r.C102) / sa : '–';
      r.C116 = Math.max(...[r.C112, r.C113, r.C114, r.C115].filter(x => typeof x === 'number'));
      const ch = CHAPAS.find(x => x[0] >= r.C116);
      r.C117 = ch ? ch[0] : 'acima de 3"'; r.bitola = ch ? ch[1] : '';
      r.C118 = tc >= r.C116 ? 'OK' : 'NÃO PASSA'; r.D118 = r.C116 / tc;
    } else { r.C112 = r.C113 = r.C114 = r.C116 = 'só chapa'; r.C115 = '–'; r.C117 = '–'; r.C118 = '–'; r.D118 = ''; }
    const vs = [r.C70, r.C80, r.C90, r.C98, r.C103];
    r.C120 = r.C61 !== 'OK' ? 'REVISAR DADOS' : (vs.every(x => x === 'OK') ? 'APROVADO' : (vs.includes('NÃO PASSA') ? 'REPROVADO' : 'REVISAR DADOS'));
    return r;
  }

  App.ganchoInterno = { calcular };
  App.modulos.push({
    id: 'gancho', titulo: 'Gancho', desc: 'Gancho curvo (Winkler-Bach) e gancho C / Z editável com chapa',
    abrir(tela) {
      const pad = { C5: 'SAE 1045', C6: 2000, C13: SEC[0], C15: 35, C16: 25.4, C17: 90, C18: 25.4, C33: 50,
        C39: SEC[0], C41: 25.4, C42: 400, C43: 320, C44: 250, C45: 380, C46: 250, C47: 150, C48: 150, C49: 150, C50: 60, C51: 60, C52: 'SAE 1045' };
      const v = App.estado('gancho', pad);
      let aba = App.aba('ganchoAba', 'B');
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), mudou = () => { App.guardar('gancho', v); desenhar(); };
        const mats = () => App.materiais().map(m => m.nome);
        App.montarBloco(tela, 'gA', { titulo: 'A) Entradas comuns', campos: [
          { id: 'C5', rotulo: 'Material do gancho curvo', tipo: 'lista', opcoes: mats },
          { id: 'C6', rotulo: 'Carga de trabalho', un: 'kg' }], calcular: () => [
          { rotulo: 'F = kg · g · ψ', valor: r.C7, un: 'N', casas: 0 },
          { rotulo: 'σy', valor: r.C8, un: 'MPa' },
          { rotulo: 'σadm = σy / FS', valor: r.C9, un: 'MPa', tipo: 'base' },
          { rotulo: 'τadm', valor: r.C10, un: 'MPa', tipo: 'base' }] }, v, mudou);
        const abas = App.el('div', { class: 'abas' });
        [['B', 'B) Gancho curvo'], ['C', 'C) Gancho C / Z']].forEach(([k, t]) => { const b = App.el('button', k === aba ? { class: 'ativa' } : null, t); b.onclick = () => { aba = k; App.setAba('ganchoAba', k); desenhar(); }; abas.appendChild(b); });
        tela.appendChild(abas);
        if (aba === 'B') {
          const ch = r.C14 === 1;
          App.montarBloco(tela, 'gB', { titulo: 'B) Gancho curvo – chapa ou barra (viga curva, Winkler-Bach)', figura: 'img/gancho-1.png', campos: [
            { id: 'C13', rotulo: 'Seção do gancho', tipo: 'lista', opcoes: SEC },
            { id: 'C15', rotulo: 'ri – raio interno na seção crítica', un: 'mm' },
            { id: 'C16', rotulo: 't – espessura da chapa', un: 'mm', mostrar: () => ch },
            { id: 'C17', rotulo: 'h – altura radial da seção crítica', un: 'mm', mostrar: () => ch },
            { id: 'C18', rotulo: 'd – diâmetro da barra', un: 'mm', mostrar: () => !ch },
            { id: 'C33', rotulo: 'Haste: ' + (ch ? 'largura da chapa' : 'Ø da barra'), un: 'mm' }],
            calcular: () => [
              { rotulo: 'A – área da seção crítica', valor: r.C19, un: 'mm²' },
              { rotulo: 'ro = ri + h', valor: r.C21, un: 'mm' },
              { rotulo: 'rc = ri + h/2', valor: r.C22, un: 'mm' },
              { rotulo: 'rn – raio da linha neutra', valor: r.C23, un: 'mm', formula: ch ? 'h / ln(ro/ri)' : '[rc + √(rc² − c²)] / 2' },
              { rotulo: 'e = rc − rn', valor: r.C24, un: 'mm' },
              { rotulo: 'M = F · rc', valor: r.C25, un: 'N·mm', casas: 0 },
              { rotulo: 'σi – borda interna (tração)', valor: r.C26, un: 'MPa', formula: 'F/A + M·(rn − ri)/(A·e·ri) · FS real = ' + App.fmt(r.fsI, 2) },
              { rotulo: 'σo – borda externa (compressão)', valor: r.C27, un: 'MPa' },
              { rotulo: 'σ viga reta (comparação)', valor: r.C28, un: 'MPa', formula: 'Fator de curvatura Ki = ' + App.fmt(r.Ki, 2) },
              { rotulo: 'σadm', valor: r.C9, un: 'MPa', tipo: 'base' },
              { rotulo: 'Utilização borda interna', valor: r.utilI, tipo: 'util', de: 'σi – borda interna (tração)', ref: { rotulo: 'σadm', valor: r.C9, un: 'MPa' } },
              { rotulo: 'Verificação borda interna', valor: r.C29, tipo: 'verif' },
              { rotulo: 'Utilização borda externa', valor: r.D30, tipo: 'util', de: 'σo – borda externa (compressão)', ref: { rotulo: 'σadm', valor: r.C9, un: 'MPa' } },
              { rotulo: 'Verificação borda externa', valor: r.C30, tipo: 'verif' },
              { rotulo: 'τ no fundo da curva = k·F/A', valor: r.C31, un: 'MPa', formula: 'k = ' + (ch ? '1,5' : '4/3') },
              { rotulo: 'Utilização do fundo', valor: r.D32, tipo: 'util', ref: { rotulo: 'τadm', valor: r.C10, un: 'MPa' } },
              { rotulo: 'Verificação do fundo', valor: r.C32, tipo: 'verif' },
              { rotulo: 'σ na haste = F / A haste', valor: r.C34, un: 'MPa' },
              { rotulo: 'Utilização da haste', valor: r.D35, tipo: 'util', ref: { rotulo: 'σadm', valor: r.C9, un: 'MPa' } },
              { rotulo: 'Verificação da haste', valor: r.C35, tipo: 'verif' },
              { rotulo: 'RESULTADO GANCHO CURVO', valor: r.C36, tipo: 'verif' },
              { tipo: 'nota', rotulo: 'O furo do olhal da haste: verificar na tela Cisalhamento do pino (bloco B).' }] }, v, mudou);
        } else {
          const ch = r.C40 === 1;
          App.montarBloco(tela, 'gC', { titulo: 'C) Gancho tipo C / Z – geometria', figura: 'img/gancho-3.png', campos: [
            { id: 'C39', rotulo: 'Seção dos trechos', tipo: 'lista', opcoes: SEC },
            { id: 'C41', rotulo: 't – espessura da chapa', un: 'mm', mostrar: () => ch },
            { id: 'C42', rotulo: 'Hc – abertura livre entre os braços', un: 'mm' },
            { id: 'C43', rotulo: 'Ls – braço superior (eixo da coluna à ponta)', un: 'mm' },
            { id: 'C44', rotulo: 'ds – posição do olhal', un: 'mm' },
            { id: 'C45', rotulo: 'Li – braço inferior (eixo da coluna à ponta)', un: 'mm' },
            { id: 'C46', rotulo: 'di – posição da carga (CG da peça)', un: 'mm' },
            { id: 'C47', rotulo: 'hc – altura da seção da coluna', un: 'mm' },
            { id: 'C48', rotulo: 'hs – altura do braço superior', un: 'mm' },
            { id: 'C49', rotulo: 'hi – altura do braço inferior', un: 'mm' },
            { id: 'C50', rotulo: 'ri,s – raio interno do canto superior', un: 'mm' },
            { id: 'C51', rotulo: 'ri,i – raio interno do canto inferior', un: 'mm' },
            { id: 'C52', rotulo: 'Material da chapa / barra do gancho C', tipo: 'lista', opcoes: mats }],
            calcular: () => [
              { rotulo: 'σy', valor: r.C53, un: 'MPa' },
              { rotulo: 'σadm = σy / FS', valor: r.C54, un: 'MPa', tipo: 'base' },
              { rotulo: 'τadm', valor: r.C55, un: 'MPa', tipo: 'base' },
              { tipo: 'titulo', rotulo: 'Geometria e conferências' },
              { rotulo: 'Hcol = Hc + (hs + hi)/2', valor: r.C58, un: 'mm', casas: 0 },
              { rotulo: 'Δ = ds − di', valor: r.C59, un: 'mm', casas: 0, formula: r.nivel },
              { rotulo: 'φ – inclinação aproximada', valor: r.C60, un: '°', casas: 1 },
              { rotulo: 'Conferência das posições', valor: r.C61, tipo: 'verif' },
              { rotulo: 'd = maior entre ds e di', valor: r.C62, un: 'mm', casas: 0 },
              { rotulo: 'Massa aproximada do gancho', valor: r.C63, un: 'kg', casas: 1 }] }, v, mudou);
          App.montarBloco(tela, 'gC2', { titulo: 'Coluna (tração + flexão)', campos: [], calcular: () => [
            { rotulo: 'A – área', valor: r.C66, un: 'mm²' }, { rotulo: 'W – módulo resistente', valor: r.C67, un: 'mm³' },
            { rotulo: 'M = F · d', valor: r.C68, un: 'N·mm', casas: 0 },
            { rotulo: 'σ = F/A + M/W', valor: r.C69, un: 'MPa' },
            { rotulo: 'Utilização', valor: r.uCol, tipo: 'util', ref: { rotulo: 'σadm', valor: r.C54, un: 'MPa' } }, { rotulo: 'Verificação da coluna', valor: r.C70, tipo: 'verif' },
            { rotulo: 'hc mínimo (chapa)', valor: r.C71, un: 'mm', casas: 0 }] }, v, mudou);
          App.montarBloco(tela, 'gC3', { titulo: 'Braço inferior (carrega a peça)', campos: [], calcular: () => [
            { rotulo: 'ai = di − hc/2', valor: r.C74, un: 'mm', casas: 0 },
            { rotulo: 'A', valor: r.C75, un: 'mm²' }, { rotulo: 'W', valor: r.C76, un: 'mm³' },
            { rotulo: 'M = F · ai', valor: r.C77, un: 'N·mm', casas: 0 },
            { rotulo: 'σ = M / W', valor: r.C78, un: 'MPa' }, { rotulo: 'τ = k · F / A', valor: r.C79, un: 'MPa' },
            { rotulo: 'Utilização', valor: r.uInf, tipo: 'util', de: 'σ = M / W', formula: 'utilização = maior entre σ/σadm e τ/τadm', ref: { rotulo: 'σadm', valor: r.C54, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C80, tipo: 'verif' },
            { rotulo: 'hi mínimo (chapa)', valor: r.C81, un: 'mm', casas: 0 }] }, v, mudou);
          App.montarBloco(tela, 'gC4', { titulo: 'Braço superior (olhal de içamento)', campos: [], calcular: () => [
            { rotulo: 'as = ds − hc/2', valor: r.C84, un: 'mm', casas: 0 },
            { rotulo: 'A', valor: r.C85, un: 'mm²' }, { rotulo: 'W', valor: r.C86, un: 'mm³' },
            { rotulo: 'M = F · as', valor: r.C87, un: 'N·mm', casas: 0 },
            { rotulo: 'σ = M / W', valor: r.C88, un: 'MPa' }, { rotulo: 'τ = k · F / A', valor: r.C89, un: 'MPa' },
            { rotulo: 'Utilização', valor: r.uSup, tipo: 'util', de: 'σ = M / W', formula: 'utilização = maior entre σ/σadm e τ/τadm', ref: { rotulo: 'σadm', valor: r.C54, un: 'MPa' } }, { rotulo: 'Verificação', valor: r.C90, tipo: 'verif' },
            { rotulo: 'hs mínimo (chapa)', valor: r.C91, un: 'mm', casas: 0 }] }, v, mudou);
          App.montarBloco(tela, 'gC5', { titulo: 'Cantos (viga curva, Winkler-Bach)', campos: [], calcular: () => [
            { rotulo: 'Canto inferior – altura usada', valor: r.C94, un: 'mm', casas: 0 },
            { rotulo: 'Canto inferior – rn', valor: r.C95, un: 'mm' }, { rotulo: 'Canto inferior – e', valor: r.C96, un: 'mm', casas: 3 },
            { rotulo: 'Canto inferior – σi (M = F·di)', valor: r.C97, un: 'MPa' },
            { rotulo: 'Utilização', valor: typeof r.C97 === 'number' ? r.C97 / r.C54 : '', tipo: 'util', ref: { rotulo: 'σadm', valor: r.C54, un: 'MPa' } },
            { rotulo: 'Verificação do canto inferior', valor: r.C98, tipo: 'verif' },
            { rotulo: 'Canto superior – altura usada', valor: r.C99, un: 'mm', casas: 0 },
            { rotulo: 'Canto superior – rn', valor: r.C100, un: 'mm' }, { rotulo: 'Canto superior – e', valor: r.C101, un: 'mm', casas: 3 },
            { rotulo: 'Canto superior – σi (M = F·ds)', valor: r.C102, un: 'MPa' },
            { rotulo: 'Utilização', valor: typeof r.C102 === 'number' ? r.C102 / r.C54 : '', tipo: 'util', ref: { rotulo: 'σadm', valor: r.C54, un: 'MPa' } },
            { rotulo: 'Verificação do canto superior', valor: r.C103, tipo: 'verif' }] }, v, mudou);
          App.montarBloco(tela, 'gC6', { titulo: 'Deformação (descida da carga em relação ao olhal)', campos: [], calcular: () => [
            { rotulo: 'δ braço inferior = F·ai³/(3·E·I)', valor: r.C106, un: 'mm' },
            { rotulo: 'δ braço superior = F·as³/(3·E·I)', valor: r.C107, un: 'mm' },
            { rotulo: 'δ rotação da coluna', valor: r.C108, un: 'mm' },
            { rotulo: 'δ total', valor: r.C109, un: 'mm' }] }, v, mudou);
          App.montarBloco(tela, 'gC7', { titulo: 'Dimensionamento da chapa: t mínimo', campos: [], calcular: () => [
            { rotulo: 't mín. coluna', valor: r.C112, un: 'mm', casas: 1 },
            { rotulo: 't mín. braço inferior', valor: r.C113, un: 'mm', casas: 1 },
            { rotulo: 't mín. braço superior', valor: r.C114, un: 'mm', casas: 1 },
            { rotulo: 't mín. cantos', valor: r.C115, un: 'mm', casas: 1 },
            { rotulo: 't mínimo necessário', valor: r.C116, un: 'mm', casas: 1 },
            { rotulo: 'Espessura comercial sugerida', valor: r.C117, un: 'mm', tipo: 'base', formula: r.bitola ? '= ' + r.bitola + ' · ponha esta espessura em t e confira de novo' : '' },
            { rotulo: 'Utilização t mín / t usado', valor: r.D118, tipo: 'util', de: 't mínimo necessário', ref: { rotulo: 't usado (espessura da chapa)', valor: App.N(v.C41), un: 'mm', casas: 2 } },
            { rotulo: 'Verificação: t usado ≥ t mínimo', valor: r.C118, tipo: 'verif' },
            { tipo: 'titulo', rotulo: 'Resultado gancho C / Z' },
            { rotulo: 'Resultado', valor: r.C120, tipo: 'verif' },
            { tipo: 'nota', rotulo: 'Ajuste hc, hs, hi, t, comprimentos e raios até APROVADO com folga. Mantenha ds = di para o gancho pendurar nivelado. Não coberto: seção trapezoidal, ganchos forjados DIN 15401 (selecionar por catálogo), fadiga, trava, flambagem lateral de chapa fina.' }] }, v, mudou);
        }
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
