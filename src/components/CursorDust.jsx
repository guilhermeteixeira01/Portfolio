import { useEffect, useRef } from "react";

// Rastro do mouse no mesmo estilo da desintegração do hero: pixels e símbolos de código
// em tons de índigo que se soltam do cursor, vão para a direita e somem.
// Só em dispositivos com mouse (pointer: fine); no celular não renderiza nada.
const COLORS = ["#7c8cff", "#97a3ff", "#a78bfa", "#c4b5fd", "#6d7cff"];
const GLYPHS = ["0", "1", "<", ">", "/", "{", "}", ";"];
const MAX = 420;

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
      const glyph = Math.random() < 0.14;
      particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        // deriva para a direita e levemente para cima, como a poeira do vídeo
        vx: 20 + Math.random() * 70,
        vy: -18 + Math.random() * 30,
        size: glyph ? 10 + Math.random() * 4 : 2.5 + Math.random() * 3.5,
        life: 0.55 + Math.random() * 0.7,
        age: 0,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        glyph: glyph ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : null,
        flicker: Math.random() * Math.PI * 2,
      });
      if (particles.length > MAX) particles.shift();
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
      prev = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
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
        // brilho piscando de leve, como os pixels do vídeo
        ctx.globalAlpha = k * (0.75 + 0.25 * Math.sin(p.flicker + p.age * 18));
        ctx.fillStyle = p.color;
        if (p.glyph) {
          ctx.font = `500 ${p.size}px "JetBrains Mono", monospace`;
          ctx.fillText(p.glyph, p.x, p.y);
        } else {
          const s = p.size * (0.4 + 0.6 * k);
          ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      raf = particles.length ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e) => {
      const { clientX: x, clientY: y } = e;
      if (last) {
        // quantidade proporcional ao quanto o mouse andou, distribuída no caminho
        const dist = Math.hypot(x - last.x, y - last.y);
        const n = Math.min(10, Math.floor(dist / 5));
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
