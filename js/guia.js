/* Guia técnico: como usar o app, critérios, normas, fórmulas de cada tela e o que avaliar. */
'use strict';
(function () {
  const f = s => `<div class="g-form">${s}</div>`;
  const ul = a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>';

  const SECOES = [
    { t: 'Como usar o app', h: () => `
      ${ul([
        '<b>Verificação rápida</b>: abra a tela do cálculo, digite os dados e veja o resultado. Os últimos valores ficam salvos no aparelho.',
        '<b>Projetos</b>: crie o projeto pelo código, adicione cada cálculo como uma etapa (ex.: “Viga principal”, “Pino do olhal”) e toque em <b>Salvar etapa</b>. As etapas podem ser reabertas e editadas.',
        '<b>Relatórios</b>: gere a prévia ou emita uma revisão (Rev. 0, 1…) do memorial de cálculo e salve em PDF. Faça backup dos projetos em .json.'])}
      <p><b>Cores dos resultados</b></p>
      ${ul(['<span class="g-amarelo">Amarelo</span> = referência que não pode ser excedida (σadm, τadm, δadm, carga admissível, limite).',
        '<span class="g-verde">Verde</span> = valor obtido no cálculo, sempre logo abaixo da sua referência.',
        'Ao lado do obtido, a <b>% de utilização</b> = obtido ÷ referência: verde até 100 %, vermelho acima.',
        '<b>OK</b> / <b>NÃO PASSA</b> / <b>APROVADO</b> / <b>REPROVADO</b> resumem cada verificação.'])}` },

    { t: 'Critérios gerais (Configurações ⚙)', h: () => { const c = App.crit(); return `
      ${f('F = m · g · ψ')}<p>Carga de cálculo: massa (kg) × g (${App.fmt(c.g, 2)} m/s²) × fator dinâmico ψ (${App.fmt(c.psi, 2)}). Algumas telas dizem quando <b>não</b> aplicam ψ (alavancas, decomposição, torque, flambagem — que usa o fator da própria norma).</p>
      ${f('σadm = σy / FS     τadm = ' + App.fmt(c.razaoTau, 3) + ' · σadm')}<p>Tensão admissível pelo <b>escoamento</b> do material, com FS = ${App.fmt(c.FS, 2)}. O fator 0,577 = 1/√3 vem do critério de von Mises (o mesmo da ASME BTH-1 para cisalhamento).</p>
      ${f('σeq = √(σ² + 3·τ²) ≤ σadm')}<p>Tensão equivalente de von Mises quando há flexão e cisalhamento juntos (combinação conservadora: máximos no mesmo ponto).</p>
      ${f('δ ≤ δadm = L / ' + App.fmt(c.nFlecha, 0))}<p>Flecha admissível. Em balanço usa-se o vão equivalente 2·L. E = ${App.fmt(c.E, 0)} MPa.</p>
      <p>Esses valores podem ser alterados em Configurações; o botão “Restaurar valores da planilha” volta aos da Calc Critérios.</p>` } },

    { t: 'Normas de referência', h: () => `
      <dl class="g-normas">
      <dt>ASME B30.20 — Below-the-Hook Lifting Devices</dt><dd>Segurança de dispositivos abaixo do gancho (travessões, tenazes, ganchos C, pega-chapas): marcação da capacidade e do peso próprio, teste de carga (normalmente 125 % da capacidade), inspeções inicial, frequente e periódica, uso e manutenção.</dd>
      <dt>ASME BTH-1 — Design of Below-the-Hook Lifting Devices</dt><dd>Critérios de projeto dos dispositivos da B30.20. Categoria de projeto <b>A</b> (Nd = 2,0: cargas e condições bem conhecidas) ou <b>B</b> (Nd = 3,0: uso geral/severo) e classes de serviço (fadiga). No app: tensão admissível de compressão Fa na Flambagem e resistência da solda Fv = 0,6·FEXX/(1,2·Nd) no Travessão X.</dd>
      <dt>ABNT NBR 8800 — Estruturas de aço</dt><dd>Estados-limites. No app: curva de flambagem χ e resistência Nc,Rd = χ·Q·A·fy / 1,10, comparada com a carga majorada γf·P.</dd>
      <dt>AISC 360 — Specification for Structural Steel Buildings</dt><dd>Mesma curva de flambagem (ASD: Pa = χ·A·fy / 1,67) e limites de esbeltez de paredes (tabela B4.1): b/t ≤ 1,12·√(E/fy) em tubos quadrados/retangulares e D/t ≤ 0,07·E/fy em tubos redondos; aba livre ≤ 0,56·√(E/fy).</dd>
      <dt>EN 1993-1-1 (Eurocódigo 3)</dt><dd>Flambagem por curvas a0, a, b, c e d (fator de imperfeição α) e Nb,Rd = χ·A·fy / γM1.</dd>
      <dt>ISO 898-1 — Parafusos de aço</dt><dd>Classes 8.8, 10.9 e 12.9: Rm (ruptura), Rp0,2 (escoamento), Sp (tensão de prova), dureza e alongamento. Área resistente As = π/4·(d − 0,9382·P)².</dd>
      <dt>ASME B30.9 / EN 13414 — Eslingas</dt><dd>Tração nas pernas em função do ângulo e consideração de só 3 pernas efetivas numa linga de 4 pernas (ou 2, se a peça for rígida ou o CG incerto).</dd>
      </dl>
      <p class="nota">As fórmulas foram transcritas das normas citadas. Antes de usar em projeto, confira com a edição vigente de cada norma.</p>` },

    { t: 'O que avaliar em todo projeto (checklist)', h: () => ul([
      'Carga correta: peso máximo da peça + peso do próprio dispositivo e acessórios.',
      'Fator dinâmico ψ e categoria de projeto (BTH-1 A ou B) adequados ao uso.',
      'Número de pontos/pernas que realmente dividem a carga (4 pernas → considerar 3).',
      'Ângulo das eslingas: abaixo de 30° com a horizontal a tração mais que dobra.',
      'Tensões: σ (flexão/tração), τ (cisalhamento) e σeq (von Mises) ≤ admissíveis.',
      'Flecha dentro de L/n e coerente com a operação (encaixe, folga da peça).',
      'Barras comprimidas: flambagem global (λ ≤ 120 na BTH-1) e local das paredes.',
      'Ligações: pinos, olhais (4 modos de falha), soldas e parafusos.',
      'Centro de gravidade: olhal na vertical do CG para o dispositivo pendurar nivelado.',
      'Não coberto pelo app: fadiga (classe de serviço), concentração de tensões, torção e flambagem lateral de perfis abertos — avaliar à parte quando aplicável.',
      'Fabricação e uso: marcação da capacidade, teste de carga e inspeções (ASME B30.20).']) },

    { t: 'Seções', h: () => `<p>Propriedades de 8 geometrias e verificação de tração/compressão, flexão e flecha.</p>
      ${f('A, I, W = I / c, r = √(I/A)')}${f('σ = F / A')}${f('MF: P·L/4 · P·a·(L−a)/L · W·L/8 · P·L · W·L/2 · P·a')}
      ${f('σ = MF / Wx     Wx nec = MF / σadm')}${f('δ: P·L³/48EI · 5W·L³/384EI · P·L³/3EI · W·L³/8EI …')}
      <p>Use para conferir uma barra, tubo ou chapa isolada. O desenho mostra a linha elástica (exagerada) com δ e δadm.</p>` },
    { t: 'MF – Pré-dimensionamento', h: () => `<p>Calcula o momento do caso de carga e procura, no banco de perfis, o mais leve e o de menor altura de cada família que atendem tensão e flecha.</p>
      ${f('Wx nec = MF / σadm')}${f('Ix nec = F · Kd / (E · δadm)')}
      <p>Peso próprio não incluído. Depois leve o perfil escolhido para a tela Travessão para a verificação completa (cisalhamento, von Mises).</p>` },
    { t: 'Travessão', h: () => `<p>Viga com 6 casos de carga e 7 tipos de seção (perfil laminado, tubos, barras ou manual).</p>
      ${f('σmáx = Mmáx / Wx')}${f('τ = k · V / Av   (k = 1 alma/paredes · 2 tubo redondo · 4/3 barra redonda · 1,5 barra retangular)')}
      ${f('σeq = √(σ² + 3·τ²)')}${f('δ conforme o caso, com E e Ix')}
      <p>APROVADO só quando tensão, flecha, cisalhamento e von Mises passam. Peso próprio da viga não incluído.</p>` },
    { t: 'Cisalhamento do pino', h: () => `<p><b>A) Seção</b>: cisalhamento puro τ = F / (n · A). <b>B) Pino e olhal</b> — os 4 modos de falha:</p>
      ${f('1) Pino: τ = F / (n · π·d²/4)')}${f('2) Esmagamento: σb = F / (d · t)')}${f('3) Tração na seção líquida: σ = F / ((w − d) · t)')}${f('4) Rasgamento: τ = F / (2 · t · (e − d/2))')}
      <p><b>C) Parafusos ISO 898-1</b>:</p>${f('σ = Ft / As   τ = Fv / (planos · A)   σeq = √(σ² + 3τ²)')}${f('σadm = Rp0,2 / FS   Carga de prova Fp = Sp · As')}
      <p>Plano de corte na rosca: use As (conservador). Pré-carga, fadiga e efeito alavanca (prying) não estão incluídos.</p>` },
    { t: 'Gancho', h: () => `<p><b>Gancho curvo</b> como viga curva (Winkler-Bach): a tensão na borda interna é maior que a da viga reta.</p>
      ${f('rn = h / ln(ro/ri)  (retangular)   e = rc − rn')}${f('σi = F/A + M·(rn − ri) / (A·e·ri)     M = F · rc')}
      <p><b>Gancho C / Z</b>: coluna em tração + flexão, braços em balanço, cantos como viga curva, deformação e espessura mínima da chapa.</p>
      ${f('Coluna: σ = F/A + M/W, M = F · d')}${f('Braço: σ = F·a / W, τ = k·F/A')}
      <p>Mantenha o olhal na vertical da carga (ds = di) para o gancho pendurar nivelado.</p>` },
    { t: 'Forças', h: () => `${f('Eslinga: T = F / (n · sen θ)   H = T · cos θ')}${f('Alavanca: F · a = R · b')}${f('Reações: RB = P·x/L, RA = P − RB')}
      ${f('Decomposição: Fx = F·cos θ, Fy = F·sen θ   Resultante R = √(Fx² + Fy²)')}${f('Pernas desiguais: T1 = F·cos θ2 / sen(θ1 + θ2)')}${f('Plano inclinado: Fp = P·sen α, N = P·cos α')}
      <p>Use para obter as forças que entram nas outras telas (olhais, pinos, vigas).</p>` },
    { t: 'Flambagem', h: () => `${f('λ = K · L / r   (use o MENOR raio de giração)')}${f('Euler: σcr = π²·E / λ²')}
      ${f('BTH-1: Cc = √(2π²E/fy); Fa conforme λ ≤ Cc ou λ > Cc; Pa = Fa·A')}${f('NBR 8800/AISC: λ0 = (λ/π)·√(Q·fy/E); χ = 0,658^λ0² ou 0,877/λ0²')}
      ${f('EN 1993: Φ = 0,5·[1 + α(λ̄ − 0,2) + λ̄²]; χ = 1/(Φ + √(Φ² − λ̄²))')}
      <p>Para dispositivos de içamento, a referência é a <b>BTH-1</b> (bloco C). NBR 8800/AISC e EN 1993 são para estruturas.</p>` },
    { t: 'Torque', h: () => `${f('T = F · d')}${f('T = 9.550 · P(kW) / n(rpm);  T saída = T · i · η')}${f('Eixo: τ = T / Wt,  θ = T·L / (G·J)')}${f('Aperto: T = K · d · Fi,  Fi = % · Sp · As')}
      <p>O torque de aperto real varia cerca de ±25 % com o atrito; para junta crítica use a tabela do fabricante ou a VDI 2230.</p>` },
    { t: 'Travessão X passante', h: () => `<p>Uma viga atravessa inteira e a outra é cortada em 2 meios-braços soldados na lateral dela, com mesas superior e inferior no cruzamento.</p>
      ${f('Lb = √((A/2)² + (B/2)²)   P = F / nº de pontos')}${f('Tubo na ponta da mesa: M1 = P·Lc + q·Lc²/2')}${f('Seção composta: Ic = Ix + 2·[bp·tp³/12 + bp·tp·((H+tp)/2)²]')}
      ${f('Mesas: T = M3 / (H + tp);  solda fw = T / (comprimento · 0,707 · zp)')}` },
    { t: 'Travessão retangular', h: () => `<p>Duas longarinas apoiadas numa viga central com olhal único; cada trecho trabalha como balanço.</p>
      ${f('Longarina: M = (P + Pcab)·La + q·La²/2')}${f('Viga central: R = 2·(P + Pcab) + qL·A,  M = R·Lb + q·Lb²/2')}
      <p>O bloco final dá as cargas para olhais, manilhas e ligações.</p>` },
    { t: 'Tenaz', h: () => `<p>Tenaz tipo tesoura: a força de aperto cresce com o peso da peça.</p>
      ${f('N = (Wc / 2·h2) · (b1 + b2 + h1·tg α)')}${f('Escorregamento: 2·μ·N / Wc ≥ S')}${f('Pino central: R = N + Th;  elo: σ = T / (nº·(we − de)·te)')}
      <p>Confira μ com o fabricante (serrilhado endurecido ≈ 0,3 a 0,4; aço liso 0,15 a 0,20) e a pressão de contato na peça.</p>` },
    { t: 'Siglas', h: () => `<dl class="g-siglas">
      <dt>σy, fy</dt><dd>tensão de escoamento</dd><dt>σr, Rm</dt><dd>tensão de ruptura</dd><dt>σadm, τadm</dt><dd>tensões admissíveis</dd>
      <dt>FS</dt><dd>fator de segurança</dd><dt>ψ</dt><dd>fator dinâmico</dd><dt>Nd</dt><dd>fator de projeto da BTH-1</dd>
      <dt>A, I, W, r</dt><dd>área, inércia, módulo resistente, raio de giração</dd><dt>MF, M</dt><dd>momento fletor</dd><dt>V</dt><dd>esforço cortante</dd>
      <dt>δ, δadm</dt><dd>flecha e flecha admissível</dd><dt>λ</dt><dd>esbeltez</dd><dt>K</dt><dd>coeficiente de flambagem</dd>
      <dt>As</dt><dd>área resistente do parafuso</dd><dt>WLL</dt><dd>carga de trabalho (manilha, corrente, eslinga)</dd></dl>` },
  ];

  App.telaGuia = function (tela) {
    tela.appendChild(App.el('p', { class: 'nota' }, 'Toque num assunto para abrir. As fórmulas seguem a planilha DESENVOLVIMENTO e as normas citadas.'));
    SECOES.forEach((s, i) => {
      const d = App.el('details', { class: 'cartao guia' }); if (i === 0) d.open = true;
      d.innerHTML = `<summary>${s.t}</summary><div class="g-corpo">${s.h()}</div>`;
      tela.appendChild(d);
    });
  };
})();
