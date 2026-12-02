/* Desenho de fundo da tela inicial: balancim cruzado (em X) amarelo com olhal central, 4 correntes, ganchos e chapa.
   Desenho próprio (sem marca de fabricante). */
'use strict';
(function () {
  // corrente: elos alternados ao longo do segmento (x1,y1)-(x2,y2)
  function corrente(x1, y1, x2, y2) {
    const n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / 7)), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    let s = '';
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      s += i % 2 ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.2" ry="1.4" transform="rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="#6b7178" stroke-width="1.6"/>`
        : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.2" ry="2.4" transform="rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="#8a9097" stroke-width="1.6"/>`;
    }
    return s;
  }
  const gancho = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0v6" stroke="#7a2019" stroke-width="3"/><path d="M0 6c-1 3-1 9 4 11 5 2 9-2 8-7" fill="none" stroke="#B3261E" stroke-width="4.5" stroke-linecap="round"/><path d="M12 10l-3-3" stroke="#B3261E" stroke-width="3" stroke-linecap="round"/></g>`;

  App.fundoSVG = function () {
    const c = '#5c4300';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" aria-hidden="true">
      <g stroke="${c}" stroke-width="1.3" stroke-linejoin="round">
        <!-- viga de trás (da esquerda-baixo para a direita-cima) -->
        <path d="M58 98l184-52 14 8L72 106z" fill="#F7D04A"/>
        <path d="M72 106v11l184-52V54z" fill="#D9A419"/>
        <path d="M58 98v11l14 8v-11z" fill="#B88710"/>
        <!-- viga da frente (da esquerda-cima para a direita-baixo) -->
        <path d="M70 48l186 54-14 8L54 56z" fill="#FBDD6A"/>
        <path d="M54 56v11l188 54v-11z" fill="#E8B21C"/>
        <path d="M242 110v11l14-8v-11z" fill="#B88710"/>
        <!-- chapas das pontas com furo -->
        <path d="M60 62h10v12H60z M240 116h10v12h-10z M70 108h10v12H70z M244 58h10v12h-10z" fill="#E8B21C"/>
        <!-- olhal central -->
        <path d="M148 64l4-26h16l4 26z" fill="#FBDD6A"/>
        <path d="M152 38c0-12 16-12 16 0" fill="#FBDD6A"/>
        <circle cx="160" cy="42" r="5" fill="#2b2f33"/>
        <!-- faixas de destaque -->
        <path d="M120 66l14 4M186 84l14 4M110 92l14-4M200 62l14-4" stroke="#fff3c4" stroke-width="2" opacity=".7"/>
      </g>
      <!-- manilha no olhal -->
      <path d="M152 30c0-14 16-14 16 0" fill="none" stroke="#8a9097" stroke-width="3"/>
      <path d="M160 2v18" stroke="#8a9097" stroke-width="2.2"/>
      ${corrente(65, 74, 74, 170)}${corrente(245, 128, 238, 172)}${corrente(75, 120, 92, 172)}${corrente(249, 70, 246, 168)}
      ${gancho(74, 170)}${gancho(238, 172)}${gancho(92, 172)}${gancho(246, 168)}
      <!-- chapa (carga) -->
      <path d="M40 204l44-14h178l-34 14z" fill="#a9b0b7" stroke="#4a4f55" stroke-width="1.3"/>
      <path d="M40 204h188v11H40z" fill="#868d94" stroke="#4a4f55" stroke-width="1.3"/>
      <path d="M228 204l34-14v11l-34 14z" fill="#6f767d" stroke="#4a4f55" stroke-width="1.3"/>
    </svg>`;
  };
})();
