/* Torque: força × braço, potência, torção de eixo, aperto de parafuso e giro de carga excêntrica.
   Chaves = endereços das células da aba "Calc Torque". */
'use strict';
(function () {
  const PI = Math.PI, N = x => App.N(x);

  function calcular(v) {
    const c = App.crit(), g = c.g, r = {};
    // A
    r.C7 = N(v.C5) * N(v.C6) / 1000; r.C8 = r.C7 * g; r.C9 = r.C7 * 100;
    // B
    r.C18 = N(v.C14) * 0.7355;
    r.C19 = N(v.C15) <= 0 ? '' : 9550 * r.C18 / N(v.C15);
    r.C20 = N(v.C16) <= 0 ? '' : N(v.C15) / N(v.C16);
    r.C21 = (r.C19 === '' || N(v.C16) <= 0) ? '' : r.C19 * N(v.C16) * N(v.C17);
    r.C22 = r.C21 === '' ? '' : r.C21 / g;
    // C
    const D = N(v.C29), d = N(v.C30), T = N(v.C28), L = N(v.C31), G = N(v.C32);
    r.C33 = PI * (D ** 4 - d ** 4) / 32;
    r.C34 = D <= 0 ? '' : r.C33 / (D / 2);
    r.C35 = r.C34 === '' ? '' : T * 1000 / r.C34;
    r.C36 = App.material(v.C27).tadm;
    r.C37 = r.C35 === '' ? '' : r.C35 / r.C36;
    r.C38 = r.C35 === '' ? '' : (r.C35 <= r.C36 ? 'OK' : 'NÃO PASSA');
    r.C39 = (r.C33 <= 0 || G <= 0) ? '' : T * 1000 * L / (G * r.C33) * 180 / PI;
    r.C40 = (r.C39 === '' || L <= 0) ? '' : r.C39 / (L / 1000);
    r.C41 = T <= 0 ? '' : Math.cbrt(16 * T * 1000 / (PI * r.C36));
    // D
    const b = App.dados.parafusos.bitolas.find(x => x.bitola === v.C47) || App.dados.parafusos.bitolas[0];
    const k = App.dados.parafusos.classes.find(x => x.classe === v.C46) || App.dados.parafusos.classes[0];
    r.C50 = b.d; r.C51 = PI / 4 * (b.d - 0.9382 * b.passo) ** 2; r.C52 = k.Sp;
    r.C53 = r.C52 * r.C51; r.C54 = N(v.C49) / 100 * r.C53; r.C55 = r.C54 / g;
    r.C56 = N(v.C48) * r.C50 * r.C54 / 1000; r.C57 = r.C56 / g;
    // E
    r.C65 = N(v.C62) * N(v.C63) / 1000; r.C66 = r.C65 * g; r.C67 = r.C66 * N(v.C64);
    return r;
  }

  App.torqueInterno = { calcular };
  App.modulos.push({
    id: 'torque', titulo: 'Torque', desc: 'Força × braço, motorredutor, torção de eixo, aperto de parafuso e giro',
    abrir(tela) {
      const pad = { C5: 20, C6: 300, C14: 2, C15: 1750, C16: 40, C17: 0.9, C27: 'SAE 1045', C28: 500, C29: 50, C30: 0, C31: 1000, C32: 80000, C46: '8.8', C47: 'M16', C48: 0.2, C49: 75, C62: 2000, C63: 50, C64: 1.5 };
      const v = App.estado('torque', pad);
      let aba = localStorage.getItem('torqueAba') || 'A';
      const desenhar = () => {
        const y = window.scrollY; tela.innerHTML = '';
        const r = calcular(v), mudou = () => { App.guardar('torque', v); desenhar(); };
        const abas = App.el('div', { class: 'abas' });
        [['A', 'A) F × braço'], ['B', 'B) Motorredutor'], ['C', 'C) Torção de eixo'], ['D', 'D) Aperto de parafuso'], ['E', 'E) Giro de carga']].forEach(([k, t]) => { const b = App.el('button', k === aba ? { class: 'ativa' } : null, t); b.onclick = () => { aba = k; localStorage.setItem('torqueAba', k); desenhar(); }; abas.appendChild(b); });
        tela.appendChild(abas);
        const B = (k, titulo, fig, campos, res) => App.montarBloco(tela, 'tq' + k, { titulo, figura: 'img/torque-' + fig + '.png', campos, calcular: () => res }, v, mudou);
        if (aba === 'A') B('A', 'A) Torque = força × braço: T = F · d', 1, [{ id: 'C5', rotulo: 'F – força perpendicular ao braço', un: 'kgf' }, { id: 'C6', rotulo: 'd – braço até o eixo', un: 'mm' }], [
          { rotulo: 'T = F · d', valor: r.C7, un: 'kgf·m' }, { rotulo: 'T em N·m', valor: r.C8, un: 'N·m', casas: 1 }, { rotulo: 'T em kgf·cm', valor: r.C9, un: 'kgf·cm', casas: 0 },
          { tipo: 'nota', rotulo: 'Força inclinada: use a tela Forças, bloco G. Esta tela não aplica o fator dinâmico ψ.' }]);
        if (aba === 'B') B('B', 'B) Torque, potência e rotação: T = 9.550 · P / n', 2, [
          { id: 'C14', rotulo: 'P – potência do motor', un: 'cv' }, { id: 'C15', rotulo: 'n – rotação do motor', un: 'rpm' },
          { id: 'C16', rotulo: 'i – redução do redutor (1 = sem)', un: ': 1' }, { id: 'C17', rotulo: 'η – rendimento do redutor', un: '–' }], [
          { rotulo: 'P em kW', valor: r.C18, un: 'kW' }, { rotulo: 'T motor = 9.550 · P / n', valor: r.C19, un: 'N·m' },
          { rotulo: 'n saída = n / i', valor: r.C20, un: 'rpm', casas: 1 }, { rotulo: 'T saída = T motor · i · η', valor: r.C21, un: 'N·m', casas: 1 },
          { rotulo: 'T saída em kgf·m', valor: r.C22, un: 'kgf·m', casas: 1 },
          { tipo: 'nota', rotulo: 'Compare o T de saída com o torque necessário do bloco E. Helicoidal: η 0,94–0,97. Coroa e sem-fim: 0,5–0,9.' }]);
        if (aba === 'C') B('C', 'C) Torção de eixo: τ = T / Wt, θ = T·L / (G·J)', 3, [
          { id: 'C27', rotulo: 'Material', tipo: 'lista', opcoes: () => App.materiais().map(m => m.nome) },
          { id: 'C28', rotulo: 'T – torque no eixo', un: 'N·m' }, { id: 'C29', rotulo: 'D – diâmetro externo', un: 'mm' },
          { id: 'C30', rotulo: 'd – diâmetro interno (0 = maciço)', un: 'mm' }, { id: 'C31', rotulo: 'L – comprimento torcido', un: 'mm' },
          { id: 'C32', rotulo: 'G – módulo de cisalhamento', un: 'MPa' }], [
          { rotulo: 'J = π·(D⁴ − d⁴)/32', valor: r.C33, un: 'mm⁴', casas: 0 }, { rotulo: 'Wt = J / (D/2)', valor: r.C34, un: 'mm³', casas: 0 },
          { rotulo: 'τ = T / Wt', valor: r.C35, un: 'MPa' }, { rotulo: 'τadm do material', valor: r.C36, un: 'MPa', tipo: 'base' },
          { rotulo: 'Utilização τ / τadm', valor: r.C37, tipo: 'util' }, { rotulo: 'Verificação (τ ≤ τadm)', valor: r.C38, tipo: 'verif' },
          { rotulo: 'θ – ângulo de torção', valor: r.C39, un: '°', casas: 3 }, { rotulo: 'θ por metro', valor: r.C40, un: '°/m', casas: 3, formula: 'referência: 0,25 a 1 °/m' },
          { rotulo: 'D mínimo de eixo maciço', valor: r.C41, un: 'mm', casas: 1, formula: 'D = ∛(16·T / (π·τadm))' },
          { tipo: 'nota', rotulo: 'Não considera concentração de tensão (chaveta, rebaixo, furo), fadiga nem flexão combinada. Com chaveta, reduza a resistência cerca de 25%.' }]);
        if (aba === 'D') B('D', 'D) Torque de aperto: T = K · d · Fi', 4, [
          { id: 'C46', rotulo: 'Classe de resistência', tipo: 'lista', opcoes: () => App.dados.parafusos.classes.map(x => x.classe) },
          { id: 'C47', rotulo: 'Bitola (rosca grossa)', tipo: 'lista', opcoes: () => App.dados.parafusos.bitolas.map(x => x.bitola) },
          { id: 'C48', rotulo: 'K – fator de torque (0,20 seco)', un: '–' }, { id: 'C49', rotulo: 'Pré-carga (% da carga de prova)', un: '%' }], [
          { rotulo: 'd – diâmetro nominal', valor: r.C50, un: 'mm', casas: 1 }, { rotulo: 'As – área resistente', valor: r.C51, un: 'mm²', casas: 1 },
          { rotulo: 'Sp – tensão de prova', valor: r.C52, un: 'MPa', casas: 0 }, { rotulo: 'Fp = Sp · As', valor: r.C53, un: 'N', casas: 0 },
          { rotulo: 'Fi = % · Fp (pré-carga)', valor: r.C54, un: 'N', casas: 0 }, { rotulo: 'Fi em kgf', valor: r.C55, un: 'kgf', casas: 0 },
          { rotulo: 'T = K · d · Fi', valor: r.C56, un: 'N·m', casas: 1 }, { rotulo: 'T em kgf·m', valor: r.C57, un: 'kgf·m' },
          { tipo: 'nota', rotulo: 'Fórmula simplificada (Shigley). A pré-carga com torquímetro varia cerca de ±25%. Junta crítica: tabela do fabricante ou VDI 2230.' }]);
        if (aba === 'E') B('E', 'E) Giro de carga com CG fora do eixo: T = P · e', 5, [
          { id: 'C62', rotulo: 'P – peso da carga (com partes que giram)', un: 'kgf' }, { id: 'C63', rotulo: 'e – excentricidade do CG', un: 'mm' },
          { id: 'C64', rotulo: 'Fator de serviço', un: '–' }], [
          { rotulo: 'T = P · e', valor: r.C65, un: 'kgf·m', casas: 1 }, { rotulo: 'T em N·m', valor: r.C66, un: 'N·m', casas: 1 },
          { rotulo: 'T de projeto = T × fator de serviço', valor: r.C67, un: 'N·m', casas: 1, tipo: 'base' },
          { tipo: 'nota', rotulo: 'Compare com o T de saída do motorredutor (bloco B) e verifique o eixo (bloco C).' }]);
        window.scrollTo(0, y);
      };
      desenhar();
    }
  });
})();
