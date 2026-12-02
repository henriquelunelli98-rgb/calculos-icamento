/* Calc perfis (Seções): 8 geometrias + força sobre área + flexão e flecha (6 casos de carga).
   Fórmulas idênticas às da aba "Calc perfis" da planilha DESENVOLVIMENTO. */
'use strict';
(function () {
  const PI = Math.PI, R3 = Math.sqrt(3);
  const CASOS = ['1 – Bi-apoiada, central', '2 – Bi-apoiada, em "a"', '3 – Bi-apoiada, distribuída', '4 – Balanço, na ponta', '5 – Balanço, distribuída', '6 – 2 cargas em "a"'];

  // geometria: entradas e propriedades (mm, mm², mm³, mm⁴)
  const SECOES = [
    { id: 'br', nome: 'Barra redonda', img: 'img/secao1.png', ent: [['D', 'D – diâmetro', 20]], prop: v => { const D = v.D; return { A: PI * D * D / 4, Ix: PI * D ** 4 / 64, Wx: PI * D ** 3 / 32, rx: D / 4, fA: 'π·D²/4', fI: 'π·D⁴/64', fW: 'π·D³/32', fr: 'D/4' }; } },
    { id: 'tr', nome: 'Tubo redondo', img: 'img/secao2.png', ent: [['D', 'D – diâmetro externo', 60], ['e', 'e – espessura da parede', 4.75]], prop: v => { const D = v.D, d = D - 2 * v.e, A = PI * (D * D - d * d) / 4, I = PI * (D ** 4 - d ** 4) / 64; return { d, A, Ix: I, Wx: PI * (D ** 4 - d ** 4) / (32 * D), rx: Math.sqrt(I / A), verif: v.e * 2 >= D ? 'ESPESSURA INVÁLIDA' : 'OK', fA: 'π·(D² − d²)/4', fI: 'π·(D⁴ − d⁴)/64', fW: 'π·(D⁴ − d⁴)/(32·D)', fr: '√(I/A)' }; } },
    { id: 'bq', nome: 'Barra quadrada', img: 'img/secao3.png', ent: [['a', 'a – lado', 50]], prop: v => { const a = v.a; return { A: a * a, Ix: a ** 4 / 12, Wx: a ** 3 / 6, rx: a / Math.sqrt(12), fA: 'a²', fI: 'a⁴/12', fW: 'a³/6', fr: 'a/√12' }; } },
    { id: 'tq', nome: 'Tubo quadrado', img: 'img/secao4.png', ent: [['a', 'a – lado externo', 80], ['e', 'e – espessura da parede', 6.35]], prop: v => { const a = v.a, a2 = a - 2 * v.e, A = a * a - a2 * a2, I = (a ** 4 - a2 ** 4) / 12; return { d: a2, A, Ix: I, Wx: (a ** 4 - a2 ** 4) / (6 * a), rx: Math.sqrt(I / A), verif: v.e * 2 >= a ? 'ESPESSURA INVÁLIDA' : 'OK', fA: 'a² − a₂²', fI: '(a⁴ − a₂⁴)/12', fW: '(a⁴ − a₂⁴)/(6·a)', fr: '√(I/A)' }; } },
    { id: 'brt', nome: 'Barra retangular', img: 'img/secao5.png', ent: [['b', 'b – base (largura)', 15.88], ['h', 'h – altura (na direção da carga)', 30]], prop: v => { const b = v.b, h = v.h; return { A: b * h, Ix: b * h ** 3 / 12, Wx: b * h * h / 6, rx: h / Math.sqrt(12), Iy: h * b ** 3 / 12, Wy: h * b * b / 6, ry: b / Math.sqrt(12), fA: 'b·h', fI: 'b·h³/12', fW: 'b·h²/6', fr: 'h/√12' }; } },
    { id: 'trt', nome: 'Tubo retangular', img: 'img/secao6.png', ent: [['B', 'B – base externa', 100], ['H', 'H – altura externa (na direção da carga)', 150], ['e', 'e – espessura da parede', 8]], prop: v => { const B = v.B, H = v.H, b = B - 2 * v.e, h = H - 2 * v.e, A = B * H - b * h, Ix = (B * H ** 3 - b * h ** 3) / 12, Iy = (H * B ** 3 - h * b ** 3) / 12; return { A, Ix, Wx: (B * H ** 3 - b * h ** 3) / (6 * H), rx: Math.sqrt(Ix / A), Iy, Wy: (H * B ** 3 - h * b ** 3) / (6 * B), ry: Math.sqrt(Iy / A), verif: (v.e * 2 >= B || v.e * 2 >= H) ? 'ESPESSURA INVÁLIDA' : 'OK', fA: 'B·H − b·h', fI: '(B·H³ − b·h³)/12', fW: '(B·H³ − b·h³)/(6·H)', fr: '√(Ix/A)' }; } },
    { id: 'tri', nome: 'Triângulo', img: 'img/secao7.png', ent: [['b', 'b – base', 100], ['h', 'h – altura', 150]], prop: v => { const b = v.b, h = v.h, I = b * h ** 3 / 36; return { A: b * h / 2, Ix: I, Wx: I / (2 * h / 3), rx: h / Math.sqrt(18), fA: 'b·h/2', fI: 'b·h³/36 (centroidal)', fW: 'Ix / (2·h/3)', fr: 'h/√18' }; } },
    { id: 'hex', nome: 'Hexágono', img: 'img/secao8.png', ent: [['a', 'a – lado', 30]], prop: v => { const a = v.a, A = 3 * R3 * a * a / 2, I = 5 * R3 * a ** 4 / 16; return { A, Ix: I, Wx: I / (a * R3 / 2), rx: Math.sqrt(I / A), fA: '3·√3·a²/2', fI: '5·√3·a⁴/16', fW: 'Ix / (a·√3/2)', fr: '√(I/A)' }; } },
  ];

  // MF e flecha dos 6 casos (F em N, L e a em mm) — igual à planilha
  function momento(caso, F, L, a) { return [F * L / 4, F * a * (L - a) / L, F * L / 8, F * L, F * L / 2, F * a][caso - 1]; }
  function flecha(caso, F, L, a, E, I) {
    if ((caso === 2 || caso === 6) && (a <= 0 || a >= L || (caso === 6 && a > L / 2))) return 'Confira a';
    const m = Math.min(a, L - a);
    return [F * L ** 3 / (48 * E * I), F * m * (L * L - m * m) ** 1.5 / (9 * R3 * E * I * L), 5 * F * L ** 3 / (384 * E * I), F * L ** 3 / (3 * E * I), F * L ** 3 / (8 * E * I), F * a * (3 * L * L - 4 * a * a) / (24 * E * I)][caso - 1];
  }
  App.calcFlexao = { CASOS, momento, flecha };

  // Calcula tudo e devolve as linhas separadas em 3 grupos (geometria, força sobre área, flexão/flecha)
  function blocosCalculo(s, v) {
    const grupos = [[], [], []]; let out = grupos[0];
    const tudo = () => {
        const c = App.crit(), p = s.prop(v), m = App.material(v.mat);
        const R = (rotulo, valor, un, tipo, formula, casas) => out.push({ rotulo, valor, un, tipo: tipo || 'res', formula, casas });
        R('Área (A)', p.A, 'mm²', 'res', p.fA);
        R('Momento de inércia Ix', p.Ix, 'mm⁴', 'res', p.fI);
        R('Módulo resistente Wx', p.Wx, 'mm³', 'res', p.fW);
        R('Raio de giração rx', p.rx, 'mm', 'res', p.fr);
        if (p.Iy !== undefined) { R('Inércia em y (Iy)', p.Iy, 'mm⁴'); R('Módulo resistente em y (Wy)', p.Wy, 'mm³'); R('Raio de giração em y (ry)', p.ry, 'mm'); }
        if (p.verif) R('Verificação da espessura', p.verif, '', 'verif');
        out.push({ tipo: 'nota', rotulo: `Em cm: A = ${App.fmt(p.A / 100)} cm² · Ix = ${App.fmt(p.Ix / 1e4)} cm⁴ · Wx = ${App.fmt(p.Wx / 1e3)} cm³ · rx = ${App.fmt(p.rx / 10)} cm` });

        out = grupos[1];
        R('σy – escoamento', m.sy, 'MPa');
        R('σadm = σy / FS', m.sadm, 'MPa', 'base');
        R('τadm = ' + App.fmt(c.razaoTau, 3) + ' · σadm', m.tadm, 'MPa', 'base');
        const FN = v.F > 0 ? v.F * c.g : '';
        R('F em N = F · g', FN, 'N');
        const sig = (FN !== '' && p.A > 0) ? FN / p.A : '';
        R('σ = F / A', sig, 'MPa');
        R('σ = F / A (kgf/mm²)', sig === '' ? '' : v.F / p.A, 'kgf/mm²', 'res', null, 3);
        out.push({ rotulo: 'Utilização σ / σadm', valor: sig === '' ? '' : sig / m.sadm, tipo: 'util', de: 'σ = F / A', ref: { rotulo: 'σadm = σy / FS', valor: m.sadm, un: 'MPa' } });
        R('Verificação (σ ≤ σadm)', sig === '' ? 'Informe F' : (sig <= m.sadm ? 'OK' : 'NÃO PASSA'), '', 'verif');
        R('Área mínima = F / σadm', FN === '' ? '' : FN / m.sadm, 'mm²');

        out = grupos[2];
        const nc = CASOS.indexOf(v.caso) + 1 || 1;
        const Fc = v.kg > 0 ? v.kg * c.g * (v.psi === 'Sim' ? c.psi : 1) : '';
        R('F = kg · g' + (v.psi === 'Sim' ? ' · ψ' : ''), Fc, 'N');
        const MFc = (v.L > 0 && Fc !== '') ? momento(nc, Fc, v.L, v.a || 0) : '';
        R('MF do caso ' + nc, MFc, 'N·mm');
        const MF = v.MFm > 0 ? v.MFm : MFc;
        if (v.MFm > 0) R('MF usado (manual)', MF, 'N·mm');
        R('σadm do material', m.sadm, 'MPa', 'base');
        const sf = MF > 0 ? MF / p.Wx : '';
        R('σ = MF / Wx', sf, 'MPa');
        R('Wx necessário = MF / σadm', MF > 0 ? MF / m.sadm / 1000 : '', 'cm³');
        R('Utilização da flexão', sf === '' ? '' : sf / m.sadm, '', 'util');
        R('Verificação da flexão (σ ≤ σadm)', !(MF > 0) ? 'Informe carga e L' : (sf <= m.sadm ? 'OK' : 'NÃO PASSA'), '', 'verif');
        const d = (v.L > 0 && p.Ix > 0 && Fc !== '') ? flecha(nc, Fc, v.L, v.a || 0, c.E, p.Ix) : '';
        const dadm = v.L > 0 ? v.L / c.nFlecha : '';
        R('δ – flecha máxima', d, 'mm');
        R('δadm = L / ' + c.nFlecha, dadm, 'mm', 'base');
        const dn = typeof d === 'number';
        R('Utilização da flecha', dn ? d / dadm : '', '', 'util');
        R('Verificação da flecha (δ ≤ δadm)', dn ? (d <= dadm ? 'OK' : 'NÃO PASSA') : (d === '' ? 'Informe carga e L' : d), '', 'verif');
        R('Ix necessário para δadm', dn ? p.Ix * d / dadm / 1e4 : '', 'cm⁴');
        out.push({ tipo: 'html', html: dn ? App.desenhoFlecha({ caso: nc, a: (v.a || 0) / v.L, d, dadm, L: v.L }) : '' });
    };
    tudo();
    const nc = CASOS.indexOf(v.caso) + 1 || 1;
    return [
      { titulo: s.nome + ' – geometria', figura: s.img, campos: s.ent.map(([id, rot]) => ({ id, rotulo: rot, un: 'mm' })), calcular: () => grupos[0] },
      { titulo: 'Material e força sobre área: σ = F / A', campos: [
        { id: 'mat', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) },
        { id: 'F', rotulo: 'F – força de tração ou compressão', un: 'kgf' }], calcular: () => grupos[1] },
      { titulo: 'Flexão e flecha (caso de carga)', figura: 'img/caso' + nc + '.png', campos: [
        { id: 'caso', rotulo: 'Caso de carga', tipo: 'lista', opcoes: CASOS },
        { id: 'kg', rotulo: 'Carga (3/5: total; 6: cada)', un: 'kg' },
        { id: 'psi', rotulo: 'Aplicar fator dinâmico ψ?', tipo: 'lista', opcoes: ['Sim', 'Não'] },
        { id: 'L', rotulo: 'L – comprimento / vão', un: 'mm' },
        { id: 'a', rotulo: 'a – carga até o apoio (casos 2 e 6)', un: 'mm', mostrar: x => /^[26]/.test(x.caso) },
        { id: 'MFm', rotulo: 'MF manual – Ftool (opcional)', un: 'N·mm' }], calcular: () => grupos[2] },
    ];
  }

  App.secoesInterno = { SECOES, blocosCalculo };   // usado na validação contra a planilha
  App.modulos.push({
    id: 'secoes', titulo: 'Seções', desc: '8 geometrias: A, I, W, r · σ = F/A · flexão e flecha (6 casos)',
    abrir(tela) {
      let ativa = App.aba('secaoAtiva', 'br');
      const abas = App.el('div', { class: 'abas' }); tela.appendChild(abas);
      const corpo = App.el('div'); tela.appendChild(corpo);
      const desenhar = () => {
        abas.innerHTML = '';
        SECOES.forEach(s => { const b = App.el('button', s.id === ativa ? { class: 'ativa' } : null, s.nome); b.onclick = () => { ativa = s.id; App.setAba('secaoAtiva', ativa); desenhar(); }; abas.appendChild(b); });
        const s = SECOES.find(x => x.id === ativa);
        const pad = { mat: 'SAE 1045', F: 1000, caso: CASOS[0], kg: 1000, psi: 'Sim', L: 1000, a: 0, MFm: '' };
        s.ent.forEach(([id, , val]) => pad[id] = val);
        const v = App.estado('sec-' + s.id, pad);
        const y = window.scrollY;
        corpo.innerHTML = '';
        blocosCalculo(s, v).forEach((def, i) => App.montarBloco(corpo, s.id + i, def, v, () => { App.guardar('sec-' + s.id, v); desenhar(); }));
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
