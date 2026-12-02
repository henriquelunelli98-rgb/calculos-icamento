/* Desenho da deformação (linha elástica) de vigas – escala exagerada, só para visualizar.
   A forma vem das equações da linha elástica de cada caso; a amplitude mostra δ em relação a δadm. */
'use strict';
(function () {
  // forma v(x) normalizada (x de 0 a 1) para cada caso; casos 4 e 5 = balanço engastado em x = 0
  function forma(caso, al) {
    const a = Math.min(Math.max(al || 0.5, 0.01), 0.99), b = 1 - a;
    return {
      1: x => { const u = x <= 0.5 ? x : 1 - x; return u * (3 - 4 * u * u); },
      2: x => x <= a ? b * x * (1 - b * b - x * x) : a * (1 - x) * (1 - a * a - (1 - x) * (1 - x)),
      3: x => x * (1 - 2 * x * x + x * x * x),
      4: x => x * x * (3 - x),
      5: x => x * x * (6 - 4 * x + x * x),
      6: x => { const u = x <= 0.5 ? x : 1 - x, aa = Math.min(a, 0.5); return u <= aa ? u * (3 * aa - 3 * aa * aa - u * u) : aa * (3 * u - 3 * u * u - aa * aa); },
    }[caso] || (x => x * (1 - x));
  }

  // p: { caso: 1..6, a: a/L (casos 2 e 6), d: flecha (mm), dadm: flecha admissível (mm), L (mm), titulo }
  App.desenhoFlecha = function (p) {
    if (!(typeof p.d === 'number' && isFinite(p.d) && p.d >= 0 && p.dadm > 0)) return '';
    const W = 320, x0 = 30, x1 = 290, y0 = 52, amp = 40;   // amp = deslocamento desenhado para δ = δadm
    const f = forma(p.caso, p.a), n = 60;
    let maxf = 0; for (let i = 0; i <= n; i++) maxf = Math.max(maxf, f(i / n));
    const razao = p.d / p.dadm, desl = Math.min(razao, 2.2) * amp;
    const ok = razao <= 1, cor = ok ? '#1e8e3e' : '#c62828';
    let pts = '';
    for (let i = 0; i <= n; i++) { const x = i / n; pts += (x0 + x * (x1 - x0)).toFixed(1) + ',' + (y0 + (maxf ? f(x) / maxf : 0) * desl).toFixed(1) + ' '; }
    const balanco = p.caso === 4 || p.caso === 5;
    // posição da flecha máxima
    let xm = 0, vm = 0; for (let i = 0; i <= n; i++) { const v = f(i / n); if (v > vm) { vm = v; xm = i / n; } }
    const Xm = x0 + xm * (x1 - x0);
    const apoio = x => `<path d="M${x},${y0 + 2} l-8,12 h16 z" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    const engaste = `<rect x="${x0 - 10}" y="${y0 - 22}" width="10" height="44" fill="url(#hach)" stroke="currentColor"/>`;
    const seta = x => `<path d="M${x},${y0 - 30} v22 m-5,-7 l5,7 l5,-7" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    let cargas = '';
    const a = Math.min(Math.max(p.a || 0.5, 0), 1);
    if (p.caso === 1) cargas = seta((x0 + x1) / 2);
    else if (p.caso === 2) cargas = seta(x0 + a * (x1 - x0));
    else if (p.caso === 4) cargas = seta(x1);
    else if (p.caso === 6) cargas = seta(x0 + Math.min(a, 0.5) * (x1 - x0)) + seta(x1 - Math.min(a, 0.5) * (x1 - x0));
    else { for (let i = 0; i <= 8; i++) cargas += `<path d="M${x0 + i * (x1 - x0) / 8},${y0 - 22} v14" stroke="currentColor" stroke-width="1"/>`; cargas += `<path d="M${x0},${y0 - 22} H${x1}" stroke="currentColor" stroke-width="1"/>`; }
    const yAdm = y0 + amp, yLeg = y0 + 2.2 * amp + 22;   // legenda sempre abaixo da maior curva possível
    const Hs = yLeg + 46, amarelo = '#c99700';
    // cotas: δ (obtido) à esquerda da flecha máxima, δadm à direita – fora da curva, sem texto em cima do desenho
    const xd = Math.max(Xm - 14, x0 + 6), xa = Math.min(Xm + 14, x1 - 6);
    const cota = (x, yA, yB, c) => `<line x1="${x}" y1="${yA}" x2="${x}" y2="${yB}" stroke="${c}" stroke-width="1.4"/><path d="M${x - 3},${yA + 4} l3,-4 l3,4 M${x - 3},${yB - 4} l3,4 l3,-4" fill="none" stroke="${c}" stroke-width="1.4"/>`;
    return `<svg viewBox="0 0 ${W} ${Hs}" width="100%" style="max-width:440px;display:block;margin:.3rem auto;color:var(--texto)" xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.2"/></pattern></defs>
      <text x="${W / 2}" y="12" text-anchor="middle" font-size="10" fill="currentColor">${p.titulo || 'Deformação (escala exagerada)'}</text>
      ${cargas}
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3" opacity=".5"/>
      ${balanco ? engaste : apoio(x0) + apoio(x1)}
      <line x1="${x0}" y1="${yAdm}" x2="${x1}" y2="${yAdm}" stroke="${amarelo}" stroke-width="1.6" stroke-dasharray="7 4"/>
      <polyline points="${pts}" fill="none" stroke="${cor}" stroke-width="3.2" stroke-linejoin="round"/>
      ${desl > 6 ? cota(xd, y0, y0 + desl, cor) : ''}
      ${cota(xa, y0, yAdm, amarelo)}
      <line x1="${x0}" y1="${yLeg - 4}" x2="${x0 + 22}" y2="${yLeg - 4}" stroke="${cor}" stroke-width="3.2"/>
      <text x="${x0 + 28}" y="${yLeg}" font-size="11" font-weight="700" fill="${cor}">δ obtido = ${App.fmt(p.d, 2)} mm</text>
      <line x1="${x0 + 150}" y1="${yLeg - 4}" x2="${x0 + 172}" y2="${yLeg - 4}" stroke="${amarelo}" stroke-width="1.6" stroke-dasharray="7 4"/>
      <text x="${x0 + 178}" y="${yLeg}" font-size="11" font-weight="700" fill="${amarelo}">δadm = ${App.fmt(p.dadm, 2)} mm</text>
      <text x="${x0}" y="${yLeg + 18}" font-size="10" fill="currentColor">Flecha usada: <tspan font-weight="700" fill="${cor}">${App.pct(razao)}</tspan> do admissível${p.L ? ' · L = ' + App.fmt(p.L, 0) + ' mm' : ''}</text>
      <rect x="${x0}" y="${yLeg + 26}" width="${x1 - x0}" height="9" rx="4.5" fill="currentColor" opacity=".12"/>
      <rect x="${x0}" y="${yLeg + 26}" width="${(x1 - x0) * Math.min(razao, 1)}" height="9" rx="4.5" fill="${cor}"/>
      <line x1="${x1}" y1="${yLeg + 23}" x2="${x1}" y2="${yLeg + 38}" stroke="${amarelo}" stroke-width="2"/>
    </svg>`;
  };
})();
