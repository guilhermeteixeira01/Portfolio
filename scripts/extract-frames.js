// Extrai os frames do vídeo de desintegração para public/disintegrate/<out>/.
// Uso: node scripts/extract-frames.js <video.mp4> [opções]
//   --out lg|sm         subpasta de saída (padrão: lg). O site usa lg no desktop e sm no celular.
//   --fps 24            frames por segundo extraídos do vídeo
//   --interp 48         cria frames intermediários (minterpolate) até essa taxa: animação mais suave
//   --crop w:h[:x:y]    filtro crop do ffmpeg, aplicado antes do resize
//   --width 1280        largura final (lanczos)
//   --quality 76        qualidade do webp (0–100)
//   --sharpen           unsharp leve depois do resize
//   --black 0.04        leva ao preto puro tudo abaixo desse nível (0–1): tira o "quadrado" que o
//                       preto acinzentado/ruidoso do vídeo forma contra o fundo #000 do site
// No lugar do vídeo pode vir uma pasta de PNGs 0001.png, 0002.png… (ex.: saída de um upscaler);
// aí --fps é a taxa desses frames e nenhum frame é descartado.
// Usa o ffmpeg do pacote ffmpeg-static (npm i -D ffmpeg-static) ou o ffmpeg do PATH.
//
// Comandos usados no site:
//   npm run frames -- src/img/Ioperador.mp4 --out lg --interp 48 --crop 1440:1080:240:0 --width 1280 --quality 76 --black 0.04
//   npm run frames -- src/img/Ioperador.mp4 --out sm --fps 24 --crop 900:1080:500:0 --width 600 --quality 62 --black 0.04
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const args = process.argv.slice(2);
const input = args[0];
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

if (!input || input.startsWith("--") || !fs.existsSync(input)) {
  console.error("Informe o caminho do vídeo: node scripts/extract-frames.js src/img/video.mp4 --out lg");
  process.exit(1);
}

let ffmpeg = "ffmpeg";
try {
  ffmpeg = require("ffmpeg-static");
} catch {
  // sem ffmpeg-static: tenta o ffmpeg do sistema
}

const out = opt("out", "lg");
const fps = Number(opt("fps", 24));
const interp = opt("interp", null);
const crop = opt("crop", null);
const width = Number(opt("width", 1280));
const quality = opt("quality", "76");
const sharpen = args.includes("--sharpen");
const black = opt("black", null);
const format = "webp";
const outDir = path.join(__dirname, "..", "public", "disintegrate", out);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const fromDir = fs.statSync(input).isDirectory();
const inputArgs = fromDir ? ["-framerate", String(fps), "-i", path.join(input, "%04d.png")] : ["-i", input];
const filters = [
  !fromDir && !interp && `fps=${fps}`,
  crop && `crop=${crop}`,
  interp && `minterpolate=fps=${interp}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`,
  black && `format=gbrp,colorlevels=rimin=${black}:gimin=${black}:bimin=${black}`,
  `scale=${width}:-2:flags=lanczos`,
  sharpen && "unsharp=5:5:0.6:5:5:0",
].filter(Boolean);

const result = spawnSync(
  ffmpeg,
  [
    "-y", "-hide_banner", "-loglevel", "error", "-stats",
    ...inputArgs,
    "-vf", filters.join(","),
    "-an", "-c:v", "libwebp", "-quality", quality, "-compression_level", "6",
    path.join(outDir, `%04d.${format}`),
  ],
  { stdio: "inherit" }
);

if (result.error || result.status !== 0) {
  console.error("Falha ao rodar o ffmpeg. Instale com: npm i -D ffmpeg-static");
  process.exit(1);
}

const count = fs.readdirSync(outDir).filter((f) => f.endsWith(`.${format}`)).length;
fs.writeFileSync(path.join(outDir, "frames.json"), JSON.stringify({ count, format }, null, 2));
console.log(`\n${count} frames salvos em public/disintegrate/${out}/`);
