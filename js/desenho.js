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
    const W = 320, H = 150, x0 = 30, x1 = 290, y0 = 52, amp = 40;   // amp = deslocamento desenhado para δ = δadm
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
    const yAdm = y0 + amp;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:420px;display:block;margin:.3rem auto;color:var(--texto)" xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.2"/></pattern></defs>
      <text x="${W / 2}" y="12" text-anchor="middle" font-size="10" fill="currentColor">${p.titulo || 'Deformação (escala exagerada)'}</text>
      ${cargas}
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3" opacity=".6"/>
      ${balanco ? engaste : apoio(x0) + apoio(x1)}
      <line x1="${x0}" y1="${yAdm}" x2="${x1}" y2="${yAdm}" stroke="#d4a000" stroke-width="1.2" stroke-dasharray="6 3"/>
      <text x="${x1}" y="${yAdm - 3}" text-anchor="end" font-size="9" fill="#b38600">δadm = ${App.fmt(p.dadm, 2)} mm</text>
      <polyline points="${pts}" fill="none" stroke="${cor}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="${Xm}" y1="${y0}" x2="${Xm}" y2="${y0 + desl}" stroke="${cor}" stroke-width="1"/>
      <text x="${Math.min(Math.max(Xm, 60), 260)}" y="${Math.min(y0 + desl + 14, H - 22)}" text-anchor="middle" font-size="10" font-weight="700" fill="${cor}">δ = ${App.fmt(p.d, 2)} mm</text>
      <rect x="${x0}" y="${H - 14}" width="${x1 - x0}" height="8" rx="4" fill="currentColor" opacity=".12"/>
      <rect x="${x0}" y="${H - 14}" width="${(x1 - x0) * Math.min(razao, 1)}" height="8" rx="4" fill="${cor}"/>
      <text x="${x0}" y="${H - 17}" font-size="9" fill="currentColor">Flecha usada: ${App.pct(razao)} do admissível${p.L ? ' · L = ' + App.fmt(p.L, 0) + ' mm' : ''}</text>
    </svg>`;
  };
})();
