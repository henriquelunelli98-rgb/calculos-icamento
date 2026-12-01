/* Forças: eslingas, alavancas, reações, decomposição, resultante e plano inclinado (blocos A a L).
   Chaves = endereços das células da aba "Calc Forças". */
'use strict';
(function () {
  const N = x => App.N(x), rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI;
  const sin = x => Math.sin(rad(x)), cos = x => Math.cos(rad(x)), tan = x => Math.tan(rad(x));

  function calcular(v) {
    const c = App.crit(), g = c.g, r = {};
    // A) eslinga com fator dinâmico
    r.C9 = N(v.C5) * g; r.C10 = N(v.C5) * g * c.psi;
    r.C11 = r.C10 / (N(v.C7) * sin(N(v.C6))); r.C12 = r.C10 / (N(v.C7) * tan(N(v.C6))); r.C13 = r.C10 / N(v.C7); r.C14 = r.C11 / 1000;
    // B) alavanca (N)
    r.C22 = N(v.C18) * N(v.C19) / 1000; r.C23 = N(v.C18) * N(v.C19) / N(v.C20); r.C24 = r.C23 / g; r.C25 = N(v.C19) / N(v.C20);
    // C) reações
    const P = N(v.C29), L = N(v.C30), x = N(v.C31);
    r.C33 = P * x / L; r.C34 = P - r.C33; r.C35 = x > L ? P * (x - L) : P * x * (L - x) / L;
    // D, E, F) alavancas em kgf
    const alav = (R, a, b, reac, mf) => {
      if (N(R) <= 0 || N(a) <= 0 || N(b) <= 0) return ['', '', '', '', ''];
      const F = R * b / a; return [F, reac(R, F), a / b, mf(R, F, a, b) * g, F * g];
    };
    [r.C42, r.C43, r.C44, r.C45, r.C46] = alav(v.C39, v.C40, v.C41, (R, F) => R + F, (R, F, a, b) => R * b);
    [r.C54, r.C55, r.C56, r.C57, r.C58] = alav(v.C51, v.C52, v.C53, (R, F) => R - F, (R, F, a, b) => F * Math.abs(a - b));
    [r.C66, r.C67, r.C68, r.C69, r.C70] = alav(v.C63, v.C64, v.C65, (R, F) => F - R, (R, F, a, b) => R * Math.abs(b - a));
    // G) força inclinada
    r.C78 = N(v.C75) * N(v.C76) * sin(N(v.C77)); r.C79 = N(v.C76) * sin(N(v.C77)); r.C80 = sin(N(v.C77)); r.C81 = r.C78 * g / 1000;
    // H) decomposição
    r.C88 = N(v.C86) * cos(N(v.C87)); r.C89 = N(v.C86) * sin(N(v.C87)); r.C90 = r.C88 * g; r.C91 = r.C89 * g;
    // I) resultante
    const fx = N(v.C96), fy = N(v.C97);
    r.C98 = Math.sqrt(fx * fx + fy * fy); r.C99 = (fx === 0 && fy === 0) ? '' : deg(Math.atan2(fy, fx)); r.C100 = r.C98 * g;
    // J) eslinga n pernas
    const F1 = N(v.C106), t1 = N(v.C107), n1 = N(v.C108);
    if (F1 <= 0 || t1 <= 0 || t1 > 90 || n1 <= 0) { r.C109 = 'Confira os dados'; r.C110 = r.C111 = r.C112 = r.C113 = ''; }
    else { r.C109 = F1 / (n1 * sin(t1)); r.C110 = r.C109 * cos(t1); r.C111 = F1 / n1; r.C112 = r.C109 * g; r.C113 = 1 / sin(t1); }
    // K) duas pernas diferentes
    const F2 = N(v.C118), a1 = N(v.C119), a2 = N(v.C120);
    if (F2 <= 0 || a1 <= 0 || a1 > 90 || a2 <= 0 || a2 > 90 || a1 + a2 >= 180) { r.C121 = r.C122 = 'Confira os dados'; r.C123 = r.C124 = r.C125 = r.C126 = ''; }
    else { r.C121 = F2 * cos(a2) / sin(a1 + a2); r.C122 = F2 * cos(a1) / sin(a1 + a2); r.C123 = r.C121 * cos(a1); r.C124 = r.C121 * g; r.C125 = r.C122 * g; r.C126 = r.C121 * sin(a1) + r.C122 * sin(a2); }
    // L) plano inclinado
    const Pp = N(v.C131), al = N(v.C132), mu = N(v.C133);
    r.C134 = Pp * sin(al); r.C135 = Pp * cos(al); r.C136 = r.C134 + mu * r.C135; r.C137 = Math.max(0, r.C134 - mu * r.C135); r.C138 = r.C134 * g;
    return r;
  }

  const BLOCOS = [
    { k: 'A', t: 'A) Carga e ângulo de eslinga / tirante (com ψ)', fig: 1, campos: [['C5', 'Carga vertical', 'kg'], ['C6', 'Ângulo θ a partir da horizontal', '°'], ['C7', 'Nº de pernas que dividem a carga', '–']],
      res: r => [['Peso (kg · g)', r.C9, 'N'], ['F = kg · g · ψ', r.C10, 'N'], ['T = F / (n · sen θ) – tração por perna', r.C11, 'N'], ['H = F / (n · tan θ) – horizontal por perna', r.C12, 'N'], ['V = F / n – vertical por perna', r.C13, 'N'], ['Tração em cada perna', r.C14, 'kN']] },
    { k: 'B', t: 'B) Alavanca (equilíbrio de momentos)', fig: 2, campos: [['C18', 'Força aplicada F', 'N'], ['C19', 'LA – braço da força', 'mm'], ['C20', 'LB – braço da reação', 'mm']],
      res: r => [['Momento M = F · LA', r.C22, 'N·m'], ['Reação R = F · LA / LB', r.C23, 'N'], ['Reação em kgf', r.C24, 'kgf'], ['Vantagem mecânica LA / LB', r.C25, '–']] },
    { k: 'C', t: 'C) Reações em viga com carga concentrada (inclui balanço)', fig: 3, campos: [['C29', 'Carga P', 'N'], ['C30', 'Distância entre apoios A e B', 'mm'], ['C31', 'Posição da carga a partir de A', 'mm']],
      res: r => [['RB = P · x / L', r.C33, 'N'], ['RA = P − RB', r.C34, 'N', 'negativo = A puxa para baixo (carga fora dos apoios)'], ['Momento máximo', r.C35, 'N·mm']] },
    { k: 'D', t: 'D) Alavanca interfixa (1ª classe): apoio entre a força e a carga', fig: 4, sempsi: 1, campos: [['C39', 'R – carga a vencer', 'kgf'], ['C40', 'a – braço da força', 'mm'], ['C41', 'b – braço da carga', 'mm']],
      res: r => [['F = R · b / a (força necessária)', r.C42, 'kgf'], ['Reação no apoio = R + F', r.C43, 'kgf'], ['Vantagem mecânica = a / b', r.C44, '×'], ['MF máximo na alavanca = R · b', r.C45, 'N·mm', 'no apoio · use para Wx = MF / σadm'], ['F em N', r.C46, 'N']] },
    { k: 'E', t: 'E) Alavanca inter-resistente (2ª classe): carga entre o apoio e a força', fig: 5, sempsi: 1, campos: [['C51', 'R – carga a vencer', 'kgf'], ['C52', 'a – braço da força', 'mm'], ['C53', 'b – braço da carga', 'mm']],
      res: r => [['F = R · b / a (força necessária)', r.C54, 'kgf'], ['Reação no apoio = R − F', r.C55, 'kgf'], ['Vantagem mecânica = a / b', r.C56, '×'], ['MF máximo = F · (a − b)', r.C57, 'N·mm', 'no ponto da carga'], ['F em N', r.C58, 'N']] },
    { k: 'F', t: 'F) Alavanca interpotente (3ª classe): força entre o apoio e a carga', fig: 6, sempsi: 1, campos: [['C63', 'R – carga a vencer', 'kgf'], ['C64', 'a – braço da força', 'mm'], ['C65', 'b – braço da carga', 'mm']],
      res: r => [['F = R · b / a (força necessária)', r.C66, 'kgf'], ['Reação no apoio = F − R', r.C67, 'kgf'], ['Vantagem mecânica = a / b', r.C68, '×'], ['MF máximo = R · (b − a)', r.C69, 'N·mm', 'no ponto da força F'], ['F em N', r.C70, 'N']] },
    { k: 'G', t: 'G) Força inclinada na alavanca: M = F · L · sen β', fig: 7, sempsi: 1, campos: [['C75', 'F – força aplicada', 'kgf'], ['C76', 'L – comprimento (apoio até a força)', 'mm'], ['C77', 'β – ângulo entre força e alavanca', '°']],
      res: r => [['M = F · L · sen β', r.C78, 'kgf·mm'], ['Braço efetivo = L · sen β', r.C79, 'mm'], ['Aproveitamento da força = sen β', r.C80, '–'], ['M em N·m', r.C81, 'N·m']] },
    { k: 'H', t: 'H) Decompor uma força: Fx = F·cos θ, Fy = F·sen θ', fig: 8, sempsi: 1, campos: [['C86', 'F – força', 'kgf'], ['C87', 'θ – ângulo com a horizontal', '°']],
      res: r => [['Fx = F · cos θ', r.C88, 'kgf'], ['Fy = F · sen θ', r.C89, 'kgf'], ['Fx em N', r.C90, 'N'], ['Fy em N', r.C91, 'N']] },
    { k: 'I', t: 'I) Resultante: R = √(Fx² + Fy²), θ = arctan(Fy/Fx)', fig: 9, sempsi: 1, campos: [['C96', 'Fx – força horizontal', 'kgf'], ['C97', 'Fy – força vertical', 'kgf']],
      res: r => [['R = √(Fx² + Fy²)', r.C98, 'kgf'], ['θ – ângulo da resultante', r.C99, '°'], ['R em N', r.C100, 'N']] },
    { k: 'J', t: 'J) Eslinga com n pernas iguais: T = F / (n · sen θ)', fig: 10, sempsi: 1, campos: [['C106', 'F – carga vertical total', 'kgf'], ['C107', 'θ – ângulo da perna com a horizontal', '°'], ['C108', 'n – nº de pernas', '–']],
      res: r => [['T – tração em cada perna', r.C109, 'kgf'], ['H = T · cos θ', r.C110, 'kgf'], ['V = F / n', r.C111, 'kgf'], ['T em N', r.C112, 'N'], ['Aumento da tração = 1 / sen θ', r.C113, '×', '60° = 1,15× · 45° = 1,41× · 30° = 2,00×']],
      nota: 'Quanto menor o ângulo com a horizontal, maior a tração. Abaixo de 30° a tração mais que dobra: evite. Com 4 pernas, considere só 2 carregando.' },
    { k: 'K', t: 'K) Duas pernas com ângulos diferentes', fig: 11, sempsi: 1, campos: [['C118', 'F – carga vertical total', 'kgf'], ['C119', 'θ1 – perna 1 com a horizontal', '°'], ['C120', 'θ2 – perna 2 com a horizontal', '°']],
      res: r => [['T1 = F · cos θ2 / sen(θ1 + θ2)', r.C121, 'kgf'], ['T2 = F · cos θ1 / sen(θ1 + θ2)', r.C122, 'kgf'], ['H = T1 · cos θ1 = T2 · cos θ2', r.C123, 'kgf'], ['T1 em N', r.C124, 'N'], ['T2 em N', r.C125, 'N'], ['Conferência T1·sen θ1 + T2·sen θ2', r.C126, 'kgf', 'deve ser igual a F']],
      nota: 'A perna mais em pé (ângulo maior) carrega mais: dimensione pela maior tração.' },
    { k: 'L', t: 'L) Plano inclinado: Fp = P · sen α, N = P · cos α', fig: 12, sempsi: 1, campos: [['C131', 'P – peso da carga', 'kgf'], ['C132', 'α – inclinação do plano', '°'], ['C133', 'μ – coeficiente de atrito (opcional)', '–']],
      res: r => [['Fp = P · sen α (paralela ao plano)', r.C134, 'kgf'], ['N = P · cos α (normal ao plano)', r.C135, 'kgf'], ['Força para puxar plano acima = Fp + μ·N', r.C136, 'kgf'], ['Força para segurar parada = Fp − μ·N', r.C137, 'kgf'], ['Fp em N', r.C138, 'N']] },
  ];

  App.forcasInterno = { calcular };
  App.modulos.push({
    id: 'forcas', titulo: 'Forças', desc: 'Eslingas, alavancas, reações, decomposição, resultante e plano inclinado',
    abrir(tela) {
      const pad = { C5: 1000, C6: 45, C7: 3, C18: 2500, C19: 432.47, C20: 374.46, C29: 2500, C30: 374, C31: 806, C39: 500, C40: 1000, C41: 100, C51: 200, C52: 1200, C53: 300,
        C63: 100, C64: 300, C65: 1200, C75: 100, C76: 500, C77: 60, C86: 1000, C87: 30, C96: 866, C97: 500, C106: 1000, C107: 60, C108: 2, C118: 1000, C119: 45, C120: 60, C131: 1000, C132: 20, C133: 0 };
      const v = App.estado('forcas', pad);
      let aba = localStorage.getItem('forcasAba') || 'A';
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), mudou = () => { App.guardar('forcas', v); desenhar(); };
        const abas = App.el('div', { class: 'abas' });
        BLOCOS.forEach(b => { const bt = App.el('button', b.k === aba ? { class: 'ativa' } : null, b.t.split(')')[0] + ') ' + b.t.split(')')[1].split(':')[0].trim()); bt.onclick = () => { aba = b.k; localStorage.setItem('forcasAba', b.k); desenhar(); }; abas.appendChild(bt); });
        tela.appendChild(abas);
        const b = BLOCOS.find(x => x.k === aba);
        App.montarBloco(tela, 'f' + b.k, { titulo: b.t, figura: 'img/forcas-' + b.fig + '.png', campos: b.campos.map(([id, rotulo, un]) => ({ id, rotulo, un })),
          calcular: () => [...b.res(r).map(([rotulo, valor, un, formula]) => ({ rotulo, valor, un, formula, tipo: typeof valor === 'string' && valor ? 'verif' : 'res' })),
            ...(b.nota ? [{ tipo: 'nota', rotulo: b.nota }] : []),
            ...(b.sempsi ? [{ tipo: 'nota', rotulo: 'Este bloco NÃO aplica o fator dinâmico ψ: se precisar, inclua na carga digitada.' }] : [])] }, v, mudou);
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
