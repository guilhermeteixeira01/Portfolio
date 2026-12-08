import { useEffect, useRef, useState } from "react";

// Foto do hero que se desintegra com o scroll. Os frames vêm do vídeo exportado por
// scripts/extract-frames.js em dois tamanhos: lg (desktop) e sm (celular, recorte vertical).
// Sem public/disintegrate/<set>/frames.json, não renderiza nada.
const BASE = `${process.env.PUBLIC_URL}/disintegrate`;
const MOBILE = "(max-width: 900px)";
// posição horizontal (0–1) do rosto em cada conjunto de frames, usada como centro do recorte
const FOCUS_X = { lg: 0.46, sm: 0.44 };
// quanto do caminho até o scroll a animação anda por frame da tela (menor = mais suave)
const EASE = 0.12;
// o vídeo termina com a desintegração ainda no meio: a partir desse ponto do progresso
// o canvas some em fade, para o hero acabar em preto antes da próxima seção
const FADE_START = 0.9;

// 0 → 1 conforme o usuário rola.
// Desktop: o hero inteiro fica preso (.hero-pin > .hero sticky) e o progresso acompanha o pin.
// Celular: só o vídeo fica preso, dentro do .hero__stage, abaixo do texto.
function scrollProgress(canvas) {
  const vh = window.innerHeight;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const pin = canvas.closest(".hero-pin");
  if (pin && getComputedStyle(pin.firstElementChild).position === "sticky") {
    const rect = pin.getBoundingClientRect();
    return clamp(-rect.top / Math.max(1, rect.height - vh));
  }
  const stage = canvas.closest(".hero__stage");
  const visual = canvas.parentElement;
  const rect = stage.getBoundingClientRect();
  const top = vh - visual.offsetHeight; // onde o vídeo fica preso (logo abaixo da navbar)
  return clamp((top - rect.top) / Math.max(1, rect.height - visual.offsetHeight));
}

// ordem de carregamento: primeiro 1 a cada 8 frames, depois preenche os buracos.
// Assim o efeito inteiro já funciona cedo, e vai ficando mais suave conforme baixa.
function loadOrder(count) {
  const seen = new Set();
  const order = [];
  for (const step of [8, 4, 2, 1]) {
    for (let i = 0; i < count; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  return order;
}

export default function Disintegrate({ alt }) {
  const canvasRef = useRef(null);
  const [source, setSource] = useState(null);

  useEffect(() => {
    let alive = true;
    const set = window.matchMedia(MOBILE).matches ? "sm" : "lg";
    fetch(`${BASE}/${set}/frames.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => alive && m?.count && setSource({ ...m, set }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!source) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const focusX = FOCUS_X[source.set];
    const frames = new Array(source.count);
    let shown = -1; // posição (em frames, fracionária) desenhada por último
    let pos = 0; // posição atual, que persegue o scroll com inércia
    let raf = 0;

    const loaded = (i) => frames[i]?.complete && frames[i].naturalWidth > 0;
    // frame carregado mais próximo (para trás) enquanto o resto ainda baixa
    const nearest = (i) => {
      while (i > 0 && !loaded(i)) i--;
      return loaded(i) ? frames[i] : null;
    };

    const paint = (img, w, h, alpha) => {
      // "cover": preenche o canvas inteiro, cortando as sobras em volta do rosto.
      // O esmaecimento das bordas fica no CSS (mask).
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const x = Math.min(0, Math.max(w - dw, w / 2 - dw * focusX));
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, x, (h - dh) / 2, dw, dh);
    };

    // desenha a posição fracionária p: mistura o frame atual com o próximo,
    // assim o vídeo não "pula" de frame em frame
    const draw = (p) => {
      const i = Math.floor(p);
      const t = p - i;
      const base = nearest(i);
      if (!base) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, w, h);
      paint(base, w, h, 1);
      if (t > 0.01 && loaded(i + 1)) paint(frames[i + 1], w, h, t);
      ctx.globalAlpha = 1;
      const progress = p / Math.max(1, source.count - 1);
      const fade = Math.min(1, Math.max(0, (progress - FADE_START) / (1 - FADE_START)));
      canvas.style.opacity = String(1 - fade * fade * (3 - 2 * fade)); // smoothstep
      shown = p;
    };

    const update = () => {
      raf = 0;
      const target = scrollProgress(canvas) * (source.count - 1);
      pos += (target - pos) * EASE;
      if (Math.abs(target - pos) < 0.01) pos = target;
      // a mistura entre frames só aparece em movimento; parado, mostra um frame inteiro (nítido)
      const p = pos === target ? Math.round(pos) : pos;
      if (Math.abs(p - shown) > 0.005) draw(p);
      if (pos !== target) raf = requestAnimationFrame(update);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const redraw = () => {
      shown = -1;
      schedule();
    };

    // começa já na posição do scroll (ex.: recarregou a página no meio do efeito)
    pos = scrollProgress(canvas) * (source.count - 1);

    // redesenha quando chega um frame perto do que está na tela (ele pode ser melhor que o atual)
    const onFrameLoad = (i) => () => {
      if (i === 0 || Math.abs(i - pos) < 8) redraw();
    };
    for (const i of loadOrder(source.count)) {
      const img = new Image();
      img.decoding = "async";
      img.src = `${BASE}/${source.set}/${String(i + 1).padStart(4, "0")}.${source.format}`;
      img.onload = onFrameLoad(i);
      frames[i] = img;
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", redraw);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", redraw);
      cancelAnimationFrame(raf);
      for (const img of frames) if (img) img.onload = null;
    };
  }, [source]);

  if (!source) return null;

  return (
    <div className="hero__stage">
      <div className="hero__visual">
        <canvas ref={canvasRef} className="hero__visual-canvas" role="img" aria-label={alt} />
      </div>
    </div>
  );
}
