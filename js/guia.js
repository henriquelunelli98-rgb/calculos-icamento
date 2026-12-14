/* Guia técnico: como usar o app, critérios, normas, fórmulas de cada tela e o que avaliar. */
'use strict';
(function () {
  const f = s => `<div class="g-form">${s}</div>`;
  const ul = a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>';

  const SECOES = [
    { t: 'Como usar o app', h: () => `
      <p>A tela inicial tem duas partes de cálculo: <b>Instrumentos de carga</b> (içamento) e <b>Cálculos gerais</b> (Resistência dos Materiais, abas RM-01 a RM-06 da planilha).</p>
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
      <dt>Roark's Formulas for Stress and Strain (Young & Budynas)</dt><dd>Vigas (tab. 8.1), torção de seções (cap. 10), chapas retangulares (tab. 11.4: apoiada e engastada, carga central e pressão uniforme), contato (cap. 14) e impacto (cap. 16). Usado nas telas RM-02, RM-03, RM-04, RM-05 e RM-06.</dd>
      <dt>Timoshenko — Theory of Plates and Shells</dt><dd>Solução de Navier (série dupla de senos) para chapa apoiada com carga em qualquer ponto. Usada na RM-03 e no mapa de deslocamentos.</dd>
      <dt>EN 1993-1-7 — Chapas com carga fora do plano</dt><dd>Verificação de chapas por tensão e limite de deslocamento; base para a RM-03.</dd>
      <dt>EN 1991-1-7 — Ações acidentais (impacto)</dt><dd>Anexo C: força de impacto F = v·√(k·m) para impacto duro. Comparação na RM-04, junto com o método da energia.</dd>
      <dt>DNV-RP-C204 — Objetos em queda</dt><dd>Energia de impacto e resposta de chapas e vigas a objetos que caem. Referência da RM-04.</dd>
      <dt>Peterson's Stress Concentration Factors</dt><dd>Fatores Kt de furos, entalhes e ressaltos (furo central em chapa tracionada, gráfico 4.1). Usado na RM-06.</dd>
      <dt>Johnson — Contact Mechanics (Hertz)</dt><dd>Pressão e área de contato de esfera e cilindro; início do escoamento em pmáx ≈ 1,60·σy (esfera) e 1,67·σy (cilindro). Usado na RM-06.</dd>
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
    { t: 'Cálculos gerais – como funcionam', h: () => `<p>As telas RM repetem as abas RM-01 a RM-06 da planilha. Todas começam pelo bloco <b>Seção e material</b>, com 7 tipos: barra redonda, quadrada, retangular/chapa, tubo redondo, quadrado, retangular e perfil do banco (B_DD).</p>
      ${f('A, Ix, Wx, Iy, Wy, r = √(I mín / A), J, Wt, kτ')}
      ${ul(['<b>J e Wt</b>: barra redonda π·d⁴/32 e π·d³/16; retângulo pela fórmula de Roark; tubos fechados por Bredt (J = 4·Am²·t / perímetro médio); perfis abertos Σ b·t³/3.',
        '<b>kτ</b> (τ máx = V · kτ): 4/(3A) barra redonda, 1,5/A quadrada e retangular, 2/A tubo redondo, Q/(I·2t) tubos retangulares, 1/(h·tw) perfil.',
        'Critério de segurança igual ao da planilha: <b>σadm = σy / FS</b> da Calc Critérios. A NBR 8800 aparece só como comparação (RM-01).',
        'Impacto acidental (RM-04): limite padrão é σy, sem FS; pode-se escolher σadm.'])}` },
    { t: 'RM-01 Tração e compressão', h: () => `${f('σ = Nd / A ≤ σadm     Nd = N · g · ψ')}${f('δ = N·L / (E·A)     δT = α · ΔT · L     k = E·A / L')}
      ${f('KL / r ≤ 200 (compressão) ou 300 (tração)')}${f('Ne = π²·E·I mín / (K·L)²     λ0 = √(A·σy / Ne)')}
      ${f('χ = 0,658^λ0²  (λ0 ≤ 1,5)     χ = 0,877 / λ0²  (λ0 > 1,5)')}${f('σadm,flamb = χ · σy / FS')}
      ${f('NBR 8800: Nt,Rd = mín(A·fy / 1,10 ; Ct·A·fu / 1,35)     Nc,Rd = χ·A·fy / 1,10     Nsd = γf · Nd ≤ NRd')}
      <p>K: 1,0 biarticulada · 2,0 balanço · 0,8 engastada-articulada · 0,65 biengastada (a NBR 8800 recomenda 2,1 no balanço e 0,80 e 0,65 nos casos engastados). Não cobre flambagem local (Q &lt; 1) nem flexo-compressão (use a RM-05).</p>` },
    { t: 'RM-02 Flexão', h: () => `<p>9 casos de viga: biapoiada (P no centro, P na posição a, carga distribuída), balanço (P na ponta, distribuída), biengastada (P, distribuída) e engastada-apoiada (distribuída, P no centro). O peso próprio pode ser somado no mesmo esquema de apoio.</p>
      ${f('Exemplos: biapoiada M = P·L/4, δ = P·L³/(48·E·I);  w: M = w·L²/8, δ = 5·w·L⁴/(384·E·I)')}${f('Balanço: M = P·L, δ = P·L³/(3·E·I);  w: M = w·L²/2, δ = w·L⁴/(8·E·I)')}
      ${f('σ = M / Wx + My / Wy     τ = V · kτ     σvm = √(σ² + 3τ²)')}${f('Wx nec = M / σadm     Ix nec = Ix · δ / δadm')}
      <p>Não cobre flambagem lateral com torção (NBR 8800 anexo G): em perfil I longo e sem travamento, verifique à parte.</p>` },
    { t: 'RM-03 Chapas', h: () => `<p>Chapa retangular com carga concentrada (área de contato de diâmetro d0) ou pressão uniforme. Bordas apoiadas ou engastadas.</p>
      ${f('D = E·t³ / [12·(1 − ν²)]')}${f("Roark, carga no centro: σ = 3W/(2π·t²)·[(1+ν)·ln(2b/(π·r'o)) + β]     y = α·W·b² / (E·t³)")}
      ${f("r'o = √(1,6·ro² + t²) − 0,675·t  (se ro < 0,5·t)")}${f('Engastada: σ borda = β2·W / t²')}
      ${f('Navier: w(x,y) = Σ Σ qmn · sen(mπx/a)·sen(nπy/b) / [π⁴·D·(m²/a² + n²/b²)²]')}${f('qmn = 16P/(π²·m·n·c²) · sen(mπξ/a)·sen(nπη/b)·sen(mπc/2a)·sen(nπc/2b),  c = d0·√π / 2')}
      ${f('σx = 6·Mx / t²   σy = 6·My / t²   σvm = √(σx² − σx·σy + σy²)')}${f('Pressão: σ = β·q·b² / t²   y = α·q·b⁴ / (E·t³)')}
      <p>Coeficientes β e α da tab. 11.4 do Roark (ν = 0,3), interpolados em b/a. Navier e Roark dão o mesmo resultado com a carga no centro. Validade: deslocamento ≤ t/2; acima disso entra o efeito de membrana (a chapa fica mais rígida e o cálculo fica conservador). Carga fora do centro em chapa engastada: use elementos finitos.</p>` },
    { t: 'RM-04 Impacto', h: () => `<p>Objeto rígido caindo de uma altura h (ou com velocidade v) sobre a chapa da RM-03, uma viga, uma barra ou uma estrutura de rigidez k conhecida. Método da energia:</p>
      ${f('m·g·(h + δ) = ½·k·δ²')}${f('n = 1 + √(1 + 2h / δst)     δd = n·δst     Fd = k·δd     σd = n·σst')}
      ${f('k: chapa = Pd / w (RM-03);  biapoiada 48EI/L³;  balanço 3EI/L³;  axial EA/L')}${f('Massa da estrutura: h efetiva = h / (1 + β·ms/m),  β = 17/35, 33/140 ou 1/3')}
      ${f('EN 1991-1-7: F = v · √(k·m)')}${f('h máx = [(σlim/σst − 1)² − 1] · δst / 2')}
      <p>O fator n cresce rápido com h: uma queda de 100 mm pode multiplicar o peso por mais de 100. Vale só enquanto σd ≤ σy (regime elástico). Objeto pontiagudo exige verificar punção e contato (RM-06).</p>` },
    { t: 'RM-05 Cisalhamento, torção e combinados', h: () => `${f('τ = V / (n·A)   (n = 1 corte simples, 2 corte duplo)')}${f('τ = T / Wt     θ = T·L / (G·J)     G = E / [2·(1 + ν)]')}
      ${f('P(kW) = T · 2π·n / 60')}${f('σ = |N/A| + M/W     τ = T/Wt + V·kτ')}${f('von Mises: σvm = √(σ² + 3τ²)     Tresca: √(σ² + 4τ²)')}
      ${f('Eixo maciço: d = [32/(π·σadm) · √(M² + 0,75·T²)]^⅓')}
      <p>θadm típico de eixos: 0,25 °/m. Perfis abertos (I, U) são pouco resistentes à torção e empenam; evite torção neles.</p>` },
    { t: 'RM-06 Contato (Hertz) e Kt', h: () => `${f('E* = 1 / [(1 − ν1²)/E1 + (1 − ν2²)/E2]     1/R = 1/R1 + 1/R2  (côncavo: R negativo)')}
      ${f('Esfera: a = (3F·R / 4E*)^⅓   pmáx = 3F / (2π·a²) ≤ 1,60·σy / FS')}${f('Cilindro: b = √(4F·R / (π·L·E*))   pmáx = 2F / (π·b·L) ≤ 1,67·σy / FS')}
      ${f('Furo central (Peterson): Kt = 3 − 3,13x + 3,66x² − 1,53x³,  x = d/W')}${f('σnom = P / [(W − d)·t]     σmáx = Kt · σnom')}${f('Furo elíptico (Inglis): Kt = 1 + 2a/b')}
      <p>A tensão máxima de cisalhamento do contato fica abaixo da superfície (0,48·a na esfera, 0,78·b no cilindro): é lá que o escoamento começa. Em carga estática, o pico Kt·σnom pode plastificar localmente sem romper; em fadiga ele é decisivo.</p>` },
    { t: 'Siglas', h: () => `<dl class="g-siglas">
      <dt>σy, fy</dt><dd>tensão de escoamento</dd><dt>σr, Rm</dt><dd>tensão de ruptura</dd><dt>σadm, τadm</dt><dd>tensões admissíveis</dd>
      <dt>FS</dt><dd>fator de segurança</dd><dt>ψ</dt><dd>fator dinâmico</dd><dt>Nd</dt><dd>fator de projeto da BTH-1</dd>
      <dt>A, I, W, r</dt><dd>área, inércia, módulo resistente, raio de giração</dd><dt>MF, M</dt><dd>momento fletor</dd><dt>V</dt><dd>esforço cortante</dd>
      <dt>δ, δadm</dt><dd>flecha e flecha admissível</dd><dt>λ</dt><dd>esbeltez</dd><dt>K</dt><dd>coeficiente de flambagem</dd>
      <dt>As</dt><dd>área resistente do parafuso</dd><dt>WLL</dt><dd>carga de trabalho (manilha, corrente, eslinga)</dd>
      <dt>J, Wt</dt><dd>constante e módulo de torção</dd><dt>kτ</dt><dd>fator do cisalhamento máximo (τ = V·kτ)</dd><dt>D</dt><dd>rigidez de flexão da chapa</dd>
      <dt>ν</dt><dd>coeficiente de Poisson</dd><dt>χ, λ0</dt><dd>fator de redução e índice de esbeltez da NBR 8800</dd><dt>n</dt><dd>fator de impacto</dd>
      <dt>E*</dt><dd>módulo de contato</dd><dt>Kt</dt><dd>fator de concentração de tensões</dd></dl>` },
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
