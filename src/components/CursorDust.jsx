import { useEffect, useRef } from "react";

// Rastro do mouse no mesmo estilo da desintegração do hero: dígitos de código (0, 1, / ;)
// brancos azulados com brilho azul que se soltam do cursor, derivam para a direita,
// piscam e somem. Só em dispositivos com mouse (pointer: fine); no celular não renderiza nada.
const GLYPHS = ["0", "0", "0", "1", "1", "1", "/", ";", ":"];
const MAX = 260;
// cores por tema: no escuro, como no vídeo (núcleo claro + brilho azul); no claro, índigo sem brilho
const THEME = {
  dark: { core: ["#eef2ff", "#dbe4ff", "#c7d4ff"], glow: "rgba(110, 140, 255, 0.9)", blur: 8 },
  light: { core: ["#4f5ee8", "#3c4ad6", "#6d7cff"], glow: "transparent", blur: 0 },
};

export default function CursorDust() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const particles = [];
    let last = null;
    let raf = 0;
    let prev = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };

    const spawn = (x, y) => {
      const glyph = Math.random() < 0.85;
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        // deriva para a direita e levemente para cima, como no vídeo
        vx: 25 + Math.random() * 75,
        vy: -22 + Math.random() * 30,
        size: glyph ? 9 + Math.random() * 9 : 2 + Math.random() * 2.5,
        life: 0.7 + Math.random() * 0.8,
        age: 0,
        shade: (Math.random() * 3) | 0,
        glyph: glyph ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : null,
        flicker: Math.random() * Math.PI * 2,
      });
      if (particles.length > MAX) particles.shift();
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
      prev = now;
      const theme = THEME[document.documentElement.dataset.theme === "light" ? "light" : "dark"];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = theme.glow;
      ctx.shadowBlur = theme.blur;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.age / p.life;
        // entra rápido, pisca de leve e some devagar
        const fadeIn = Math.min(1, p.age / 0.08);
        ctx.globalAlpha = fadeIn * k * (0.7 + 0.3 * Math.sin(p.flicker + p.age * 20));
        ctx.fillStyle = theme.core[p.shade];
        if (p.glyph) {
          ctx.font = `700 ${p.size}px "JetBrains Mono", ui-monospace, monospace`;
          ctx.fillText(p.glyph, p.x, p.y);
        } else {
          const s = p.size * (0.5 + 0.5 * k);
          ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      raf = particles.length ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e) => {
      const { clientX: x, clientY: y } = e;
      if (last) {
        // quantidade proporcional ao quanto o mouse andou, distribuída no caminho
        const dist = Math.hypot(x - last.x, y - last.y);
        const n = Math.min(5, Math.floor(dist / 12));
        for (let i = 1; i <= n; i++) {
          spawn(last.x + ((x - last.x) * i) / n, last.y + ((y - last.y) * i) / n);
        }
      }
      last = { x, y };
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      last = null;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-dust" aria-hidden="true" />;
}
