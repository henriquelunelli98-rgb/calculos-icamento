/* Flambagem de barras comprimidas: Euler, ASME BTH-1, NBR 8800 / AISC 360 e EN 1993-1-1.
   Chaves = endereços das células da aba "Calc Flambagem". */
'use strict';
(function () {
  const APOIOS = [['a) Engastada – engastada', 0.5, 0.65], ['b) Engastada – rotulada', 0.7, 0.8], ['c) Engastada – topo desloca sem girar', 1, 1.2], ['d) Rotulada – rotulada', 1, 1], ['e) Engastada – livre (balanço)', 2, 2.1], ['f) Rotulada – topo desloca sem girar', 2, 2]];
  const CAT = [['A', 2], ['B', 3]];
  const CURVAS = [['a0', 0.13], ['a', 0.21], ['b', 0.34], ['c', 0.49], ['d', 0.76]];
  const PI = Math.PI, N = x => App.N(x);

  function calcular(v) {
    const c = App.crit(), r = {};
    const A = N(v.C9), L = N(v.C8), rg = N(v.C10);
    r.C12 = App.material(v.C5).sy; r.C13 = c.E;
    const ap = APOIOS.find(x => x[0] === v.C6) || APOIOS[0];
    r.C14 = N(v.C7) > 0 ? N(v.C7) : ap[2]; r.Kteo = ap[1];
    r.C15 = rg <= 0 ? '' : r.C14 * L / (rg * 10);
    r.C16 = N(v.C11) * c.g;
    const lam = r.C15, fy = r.C12, E = r.C13, tem = lam !== '';
    // Euler
    r.C21 = (!tem || N(lam) <= 0) ? '' : PI ** 2 * E / lam ** 2;
    r.C22 = r.C21 === '' ? '' : r.C21 * A * 100;
    r.C23 = r.C22 === '' ? '' : r.C22 / c.g;
    r.C24 = r.C21 === '' ? '' : (r.C21 <= 0.5 * fy ? 'Sim' : 'Não');
    // BTH-1
    r.C30 = (CAT.find(x => x[0] === v.C29) || CAT[1])[1];
    r.C31 = Math.sqrt(2 * PI ** 2 * E / fy);
    const Cc = r.C31, Nd = r.C30;
    r.C32 = !tem ? '' : (lam <= Cc ? 'Inelástico (λ ≤ Cc)' : 'Elástico (λ > Cc)');
    r.C33 = !tem ? '' : (lam <= Cc ? (1 - lam ** 2 / (2 * Cc ** 2)) * fy / (Nd * (1 + 9 * lam / (40 * Cc) - 3 * lam ** 3 / (40 * Cc ** 3))) : PI ** 2 * E / (1.15 * Nd * lam ** 2));
    r.C34 = r.C33 === '' ? '' : r.C33 * A * 100;
    r.C35 = r.C34 === '' ? '' : r.C34 / c.g;
    r.C36 = r.C34 === '' ? '' : r.C16 / r.C34;
    r.C37 = !tem ? '' : (lam <= 120 ? 'OK' : 'NÃO PASSA');
    r.C38 = r.C34 === '' ? '' : (r.C16 <= r.C34 ? 'OK' : 'NÃO PASSA');
    // NBR 8800 / AISC 360
    const gf = N(v.C43), Q = N(v.C44);
    r.C45 = !tem ? '' : lam / PI * Math.sqrt(Q * fy / E);
    r.C46 = r.C45 === '' ? '' : (r.C45 <= 1.5 ? Math.pow(0.658, r.C45 ** 2) : 0.877 / r.C45 ** 2);
    r.C47 = r.C46 === '' ? '' : r.C46 * Q * A * 100 * fy / 1.1;
    r.C48 = r.C47 === '' ? '' : r.C47 / c.g;
    r.C49 = gf * r.C16;
    r.C50 = r.C47 === '' ? '' : r.C49 / r.C47;
    r.C51 = !tem ? '' : (lam <= 200 ? 'OK' : 'NÃO PASSA');
    r.C52 = r.C47 === '' ? '' : (r.C49 <= r.C47 ? 'OK' : 'NÃO PASSA');
    r.C53 = r.C46 === '' ? '' : r.C46 * Q * A * 100 * fy / 1.67 / c.g;
    // EN 1993-1-1
    r.C59 = (CURVAS.find(x => x[0] === String(v.C58)) || CURVAS[3])[1];
    r.C60 = !tem ? '' : lam / PI * Math.sqrt(fy / E);
    r.C61 = r.C60 === '' ? '' : 0.5 * (1 + r.C59 * (r.C60 - 0.2) + r.C60 ** 2);
    r.C62 = r.C61 === '' ? '' : Math.min(1, 1 / (r.C61 + Math.sqrt(r.C61 ** 2 - r.C60 ** 2)));
    r.C63 = r.C62 === '' ? '' : r.C62 * A * 100 * fy / 1;
    r.C64 = r.C63 === '' ? '' : r.C63 / c.g;
    r.C65 = r.C63 === '' ? '' : r.C49 / r.C63;
    r.C66 = r.C63 === '' ? '' : (r.C49 <= r.C63 ? 'OK' : 'NÃO PASSA');
    return r;
  }

  App.flambagemInterno = { calcular };
  App.modulos.push({
    id: 'flambagem', titulo: 'Flambagem', desc: 'Euler, ASME BTH-1, NBR 8800 / AISC 360 e EN 1993-1-1',
    abrir(tela) {
      const pad = { C5: 'A36', C6: APOIOS[0][0], C7: '', C8: 2000, C9: 15, C10: 3.07, C11: 5000, C29: 'B', C43: 1.4, C44: 1, C58: 'c' };
      const v = App.estado('flambagem', pad);
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), mudou = () => { App.guardar('flambagem', v); desenhar(); };
        App.montarBloco(tela, 'flA', { titulo: 'A) Dados da barra comprimida', figura: 'img/flamb-1.png', campos: [
          { id: 'C5', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) },
          { id: 'C6', rotulo: 'Condição de apoio (ver figura)', tipo: 'lista', opcoes: APOIOS.map(x => x[0]) },
          { id: 'C7', rotulo: 'K manual (opcional)', un: '–' },
          { id: 'C8', rotulo: 'L – comprimento destravado', un: 'mm' },
          { id: 'C9', rotulo: 'A – área da seção', un: 'cm²' },
          { id: 'C10', rotulo: 'r – MENOR raio de giração', un: 'cm' },
          { id: 'C11', rotulo: 'Carga de compressão (sem majorar)', un: 'kg' }], calcular: () => [
          { rotulo: 'fy – escoamento', valor: r.C12, un: 'MPa', casas: 0 },
          { rotulo: 'E – módulo de elasticidade', valor: r.C13, un: 'MPa', casas: 0 },
          { rotulo: 'K usado', valor: r.C14, un: '–', formula: 'K teórico = ' + App.fmt(r.Kteo, 2) + ' · o recomendado cobre engastes imperfeitos' },
          { rotulo: 'λ = K · L / r', valor: r.C15, un: '–', casas: 1 },
          { rotulo: 'P = kg · g (sem ψ)', valor: r.C16, un: 'N', casas: 0 }] }, v, mudou);
        App.montarBloco(tela, 'flB', { titulo: 'B) Euler: Pcr = π²·E·A / λ²', campos: [], calcular: () => [
          { rotulo: 'σcr = π²·E / λ²', valor: r.C21, un: 'MPa', casas: 1 },
          { rotulo: 'Pcr = σcr · A', valor: r.C22, un: 'N', casas: 0 },
          { rotulo: 'Pcr em kgf (sem fator de segurança)', valor: r.C23, un: 'kgf', casas: 0 },
          { rotulo: 'Euler vale para esta barra?', valor: r.C24, tipo: 'verif', formula: 'Sim = esbelta (σcr ≤ 0,5·fy). Não = curta/média: use C, D ou E' }] }, v, mudou);
        App.montarBloco(tela, 'flC', { titulo: 'C) ASME BTH-1 (dispositivos abaixo do gancho)', campos: [
          { id: 'C29', rotulo: 'Categoria de projeto (A: Nd 2,0 · B: Nd 3,0)', tipo: 'lista', opcoes: CAT.map(x => x[0]) }], calcular: () => [
          { rotulo: 'Nd – fator de projeto', valor: r.C30, un: '–' },
          { rotulo: 'Cc = √(2·π²·E / fy)', valor: r.C31, un: '–', casas: 1 },
          { rotulo: 'Regime', valor: r.C32, tipo: 'res' },
          { rotulo: 'Fa – tensão admissível de compressão', valor: r.C33, un: 'MPa', tipo: 'base' },
          { rotulo: 'Pa = Fa · A', valor: r.C34, un: 'N', casas: 0 },
          { rotulo: 'Pa em kgf', valor: r.C35, un: 'kgf', casas: 0, tipo: 'base' },
          { rotulo: 'P – força de compressão (sem majorar)', valor: r.C16, un: 'N', casas: 0 },
          { rotulo: 'Utilização P / Pa', valor: r.C36, tipo: 'util', ref: { rotulo: 'Pa – carga admissível', valor: r.C34, un: 'N', casas: 0 } },
          { rotulo: 'Esbeltez (λ ≤ 120)', valor: r.C37, tipo: 'verif' },
          { rotulo: 'Verificação (P ≤ Pa)', valor: r.C38, tipo: 'verif' }] }, v, mudou);
        App.montarBloco(tela, 'flD', { titulo: 'D) ABNT NBR 8800 / AISC 360 (estruturas)', campos: [
          { id: 'C43', rotulo: 'γf – majoração da carga', un: '–' },
          { id: 'C44', rotulo: 'Q – flambagem local', un: '–' }], calcular: () => [
          { rotulo: 'λ0 = (λ/π)·√(Q·fy/E)', valor: r.C45, un: '–', casas: 3 },
          { rotulo: 'χ – fator de redução', valor: r.C46, un: '–', casas: 3 },
          { rotulo: 'Nc,Rd = χ·Q·A·fy / 1,10', valor: r.C47, un: 'N', casas: 0 },
          { rotulo: 'Nc,Rd em kgf', valor: r.C48, un: 'kgf', casas: 0, tipo: 'base' },
          { rotulo: 'Nsd = γf · P', valor: r.C49, un: 'N', casas: 0 },
          { rotulo: 'Utilização Nsd / Nc,Rd', valor: r.C50, tipo: 'util', ref: { rotulo: 'Nc,Rd – resistência de cálculo', valor: r.C47, un: 'N', casas: 0 } },
          { rotulo: 'Esbeltez (λ ≤ 200)', valor: r.C51, tipo: 'verif' },
          { rotulo: 'Verificação (Nsd ≤ Nc,Rd)', valor: r.C52, tipo: 'verif' },
          { rotulo: 'AISC 360 (ASD): Pa = χ·A·fy / 1,67', valor: r.C53, un: 'kgf', casas: 0, formula: 'compare com a carga SEM majorar' }] }, v, mudou);
        App.montarBloco(tela, 'flE', { titulo: 'E) BS EN 1993-1-1 (Eurocódigo 3)', campos: [
          { id: 'C58', rotulo: 'Curva de flambagem', tipo: 'lista', opcoes: CURVAS.map(x => x[0]) }], calcular: () => [
          { rotulo: 'α – fator de imperfeição', valor: r.C59, un: '–' },
          { rotulo: 'λ̄ = (λ/π)·√(fy/E)', valor: r.C60, un: '–', casas: 3 },
          { rotulo: 'Φ = 0,5·[1 + α·(λ̄ − 0,2) + λ̄²]', valor: r.C61, un: '–', casas: 3 },
          { rotulo: 'χ = 1 / (Φ + √(Φ² − λ̄²)) ≤ 1', valor: r.C62, un: '–', casas: 3 },
          { rotulo: 'Nb,Rd = χ·A·fy / γM1', valor: r.C63, un: 'N', casas: 0 },
          { rotulo: 'Nb,Rd em kgf', valor: r.C64, un: 'kgf', casas: 0, tipo: 'base' },
          { rotulo: 'Nsd = γf · P', valor: r.C49, un: 'N', casas: 0 },
          { rotulo: 'Utilização γf·P / Nb,Rd', valor: r.C65, tipo: 'util', ref: { rotulo: 'Nb,Rd – resistência de cálculo', valor: r.C63, un: 'N', casas: 0 } },
          { rotulo: 'Verificação (γf·P ≤ Nb,Rd)', valor: r.C66, tipo: 'verif' },
          { tipo: 'nota', rotulo: 'a: tubo laminado a quente · c: tubo formado a frio e barra maciça · b: cantoneira · perfil I: a/b (eixo forte), b/c (eixo fraco). Não coberto: flambagem lateral com torção, flambagem local de chapas, flexo-compressão e torção de seções abertas.' }] }, v, mudou);
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
