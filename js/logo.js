/* Logotipo HL – Henrique Lunelli Engenharia: H | L com engrenagem ao fundo e "ENGENHARIA" embaixo. */
'use strict';
(function () {
  // contorno de engrenagem (dentes trapezoidais) com furo central, regra evenodd
  function engrenagem(cx, cy, rExt, rInt, dentes, rFuro) {
    const pts = [], passo = 2 * Math.PI / dentes, f = [0, 0.18, 0.5, 0.68];   // frações do passo: base, topo, topo, base
    for (let i = 0; i < dentes; i++) {
      const a0 = i * passo - Math.PI / 2;
      [[rInt, f[0]], [rExt, f[1]], [rExt, f[2]], [rInt, f[3]]].forEach(([r, fr]) => {
        const a = a0 + fr * passo; pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2));
      });
    }
    const furo = `M${cx + rFuro},${cy} A${rFuro},${rFuro} 0 1,0 ${cx - rFuro},${cy} A${rFuro},${rFuro} 0 1,0 ${cx + rFuro},${cy} Z`;
    return 'M' + pts.join(' L') + ' Z ' + furo;
  }

  // opts: { cor (letras), cor2 (engrenagem), fundo (opcional), texto: true/false, largura }
  App.logoSVG = function (opts) {
    const o = Object.assign({ cor: '#1f4e79', cor2: '#c9d3de', fundo: '', texto: true, largura: 220 }, opts || {});
    const alt = o.texto ? 170 : 140;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 ${alt}" width="${o.largura}" role="img" aria-label="HL Engenharia">` +
      (o.fundo ? `<rect width="300" height="${alt}" rx="18" fill="${o.fundo}"/>` : '') +
      `<path d="${engrenagem(150, 70, 58, 47, 12, 17)}" fill="${o.cor2}" fill-rule="evenodd"/>` +
      `<circle cx="150" cy="70" r="30" fill="none" stroke="${o.cor2}" stroke-width="3" opacity=".9"/>` +
      `<text x="96" y="98" text-anchor="middle" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-weight="800" font-size="84" fill="${o.cor}">H</text>` +
      `<rect x="146" y="22" width="8" height="96" rx="2" fill="${o.cor}" transform="rotate(12 150 70)"/>` +
      `<text x="206" y="98" text-anchor="middle" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-weight="800" font-size="84" fill="${o.cor}">L</text>` +
      (o.texto ? `<line x1="40" y1="134" x2="260" y2="134" stroke="${o.cor}" stroke-width="2"/>` +
        `<text x="150" y="160" text-anchor="middle" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-weight="600" font-size="20" letter-spacing="9" fill="${o.cor}">ENGENHARIA</text>` : '') +
      `</svg>`;
  };
})();
