// Gera os cursores SVG do site (src/img/cursor/) a partir de um molde único, para todos
// terem o mesmo visual: miolo escuro, contorno azul-claro com brilho, detalhe índigo e um
// ponto aceso no hotspot. Uso: node scripts/make-cursors.js
// Os hotspots ficam em src/styles.css (os dois números depois de cada url).
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "src", "img", "cursor");
const C = {
  fill: "#0b0d1a",
  line: "#a9b6ff",
  accent: "#7c8cff",
  dot: "#eef2ff",
  hotFill: "#3a46b8",
  hotLine: "#dbe2ff",
  danger: "#ff6b8b",
};

const svg = (body, { blur = 1.1, extra = 1 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${blur}" result="blur"/>
      <feMerge>${'<feMergeNode in="blur"/>'.repeat(extra)}<feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
${body}
</svg>
`;

// seta base (mesmo formato da seta do sistema), ponta em 4,3
const ARROW = "M4 3 L4 24.5 L9.6 19.2 L13.4 27.6 L17 26 L13.2 17.8 L21 17.8 Z";
const arrow = (fill, line, accent, dot) => `  <path d="${ARROW}" fill="${fill}" fill-opacity="0.92" stroke="${line}" stroke-width="1.4" stroke-linejoin="round" filter="url(#glow)"/>
  <path d="M6.3 8.5 L6.3 19" stroke="${accent}" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M9 9.6 L14.6 15.2" stroke="${accent}" stroke-width="1" stroke-linecap="round" stroke-opacity="0.7"/>
  <circle cx="4" cy="3" r="1.2" fill="${dot}"/>`;

// mão apontando (indicador para cima), mesmo desenho clássico do cursor de link
const HAND =
  "M11 4.6 C11 3.1 12 2.2 13.2 2.2 C14.4 2.2 15.4 3.1 15.4 4.6 L15.4 12.4 C15.8 11.8 16.5 11.5 17.3 11.5 " +
  "C18.5 11.5 19.4 12.3 19.5 13.4 C19.9 12.9 20.6 12.6 21.3 12.6 C22.5 12.6 23.4 13.5 23.5 14.6 " +
  "C23.9 14.2 24.5 14 25.1 14 C26.3 14 27.2 14.9 27.2 16.1 L27.2 21.6 C27.2 26 24.2 29.4 19.6 29.4 " +
  "L17.4 29.4 C14.6 29.4 12.6 28.3 11 26.4 L6.2 20.6 C5.4 19.6 5.5 18.2 6.5 17.4 " +
  "C7.4 16.7 8.7 16.8 9.5 17.6 L11 19.2 Z";

// traço "neon": contorno escuro por baixo (legível em fundo claro) + linha clara com brilho
const neon = (d, { width = 1.6, color = C.line } = {}) => `  <path d="${d}" fill="none" stroke="${C.fill}" stroke-width="${width + 2.6}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.9"/>
  <path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>`;

// selo no canto inferior direito da seta (bloqueado, ajuda, carregando)
const badge = (inner, ring = C.line) => `  <circle cx="23" cy="23" r="6.6" fill="${C.fill}" stroke="${ring}" stroke-width="1.3" filter="url(#glow)"/>
${inner}`;

const dotAt = (x, y, r = 1.3) => `  <circle cx="${x}" cy="${y}" r="${r}" fill="${C.dot}"/>`;

const cursors = {
  // seta padrão
  arrow: svg(arrow(C.fill, C.line, C.accent, C.dot)),
  // links e botões: mão apontando, ponta do indicador (hotspot) em 13,2
  pointer: svg(
    `  <path d="${HAND}" fill="${C.hotFill}" fill-opacity="0.95" stroke="${C.hotLine}" stroke-width="1.4" stroke-linejoin="round" filter="url(#glow)"/>
  <path d="M15.4 12.4 L15.4 17.2 M19.5 13.4 L19.5 17.6 M23.5 14.6 L23.5 18" stroke="${C.dot}" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.75"/>
  <path d="M13.2 5.5 L13.2 10" stroke="${C.dot}" stroke-width="1.3" stroke-linecap="round"/>
  <circle cx="13.2" cy="2.4" r="1.2" fill="#ffffff"/>`,
    { blur: 1.6, extra: 2 }
  ),
  // texto (I-beam), hotspot 16,16
  text: svg(
    neon("M12.5 6 Q16 6 16 9 L16 23 Q16 26 12.5 26 M19.5 6 Q16 6 16 9 M16 23 Q16 26 19.5 26 M13.5 16 L18.5 16") +
      "\n" +
      dotAt(16, 16, 1)
  ),
  // bloqueado / desabilitado
  "not-allowed": svg(
    arrow(C.fill, C.line, C.accent, C.dot) +
      "\n" +
      badge(`  <path d="M19.2 26.8 L26.8 19.2" stroke="${C.danger}" stroke-width="1.6" stroke-linecap="round"/>`, C.danger)
  ),
  // ajuda
  help: svg(
    arrow(C.fill, C.line, C.accent, C.dot) +
      "\n" +
      badge(`  <path d="M21 21.3 Q21 19.4 23 19.4 Q25 19.4 25 21.2 Q25 22.4 23.4 23 Q23 23.2 23 24" fill="none" stroke="${C.dot}" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="23" cy="26.2" r="0.9" fill="${C.dot}"/>`)
  ),
  // carregando em segundo plano (ainda dá para clicar)
  progress: svg(
    arrow(C.fill, C.line, C.accent, C.dot) +
      "\n" +
      badge(`  <path d="M23 19 A4 4 0 1 1 19 23" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="23" cy="19" r="1" fill="${C.dot}"/>`)
  ),
  // espera (anel de carregamento), hotspot 16,16
  wait: svg(
    neon("M16 6 A10 10 0 1 1 6 16", { width: 2 }) +
      "\n" +
      `  <path d="M6 16 A10 10 0 0 1 16 6" fill="none" stroke="${C.accent}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.35"/>` +
      "\n" +
      dotAt(16, 6, 1.6) +
      "\n" +
      dotAt(16, 16, 1.2)
  ),
  // pode arrastar: colchetes abertos, hotspot 16,16
  grab: svg(
    neon("M9 7 L6 7 L6 25 L9 25 M23 7 L26 7 L26 25 L23 25") +
      "\n" +
      neon("M12 16 L20 16 M16 12 L16 20", { width: 1.2, color: C.accent }) +
      "\n" +
      dotAt(16, 16, 1.2)
  ),
  // arrastando: colchetes fechados, hotspot 16,16
  grabbing: svg(
    neon("M13 10 L10 10 L10 22 L13 22 M19 10 L22 10 L22 22 L19 22", { color: C.hotLine }) +
      "\n" +
      dotAt(16, 16, 1.8),
    { blur: 1.6, extra: 2 }
  ),
  // mover: setas nas 4 direções, hotspot 16,16
  move: svg(
    neon("M16 4 L16 28 M4 16 L28 16 M12.5 7.5 L16 4 L19.5 7.5 M12.5 24.5 L16 28 L19.5 24.5 M7.5 12.5 L4 16 L7.5 19.5 M24.5 12.5 L28 16 L24.5 19.5") +
      "\n" +
      dotAt(16, 16, 1.4)
  ),
  // mira (estilo tático), hotspot 16,16
  crosshair: svg(
    neon("M16 4 L16 12 M16 20 L16 28 M4 16 L12 16 M20 16 L28 16", { width: 1.4 }) +
      "\n" +
      dotAt(16, 16, 1.4)
  ),
  // redimensionar na horizontal, hotspot 16,16
  "ew-resize": svg(
    neon("M4 16 L28 16 M8 12 L4 16 L8 20 M24 12 L28 16 L24 20") + "\n" + dotAt(16, 16, 1.3)
  ),
  // redimensionar na vertical, hotspot 16,16
  "ns-resize": svg(
    neon("M16 4 L16 28 M12 8 L16 4 L20 8 M12 24 L16 28 L20 24") + "\n" + dotAt(16, 16, 1.3)
  ),
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(cursors)) {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), content);
}
console.log(`${Object.keys(cursors).length} cursores salvos em src/img/cursor/`);
