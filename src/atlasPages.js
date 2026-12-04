import * as THREE from "three";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawChuCornerOrnament(ctx, x, y, sx, sy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = "rgba(96, 72, 44, 0.52)";
  ctx.lineWidth = 2.2;
  // Classic Chu-style geometric key-fret corner flourish
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.lineTo(0, 0);
  ctx.lineTo(38, 0);
  ctx.moveTo(10, 32);
  ctx.lineTo(10, 10);
  ctx.lineTo(32, 10);
  ctx.lineTo(32, 22);
  ctx.lineTo(20, 22);
  ctx.lineTo(20, 16);
  ctx.stroke();
  ctx.fillStyle = "rgba(138, 92, 46, 0.42)";
  ctx.beginPath();
  ctx.arc(10, 10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAtlasBase(ctx, w, h, side, seed) {
  const rand = mulberry32(seed);
  // Warm antique aged parchment base (#e7dcc2)
  ctx.fillStyle = "#e7dcc2";
  ctx.fillRect(0, 0, w, h);

  // Subtle aged tea-stained edge vignette (authentic antique folio warmth!)
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.85);
  vig.addColorStop(0, "rgba(255, 250, 238, 0.22)");
  vig.addColorStop(0.65, "rgba(182, 152, 106, 0.06)");
  vig.addColorStop(1, "rgba(128, 98, 58, 0.22)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Soft watercolor parchment age clouds (subtle aged mottling)
  for (let i = 0; i < 24; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = 65 + rand() * 140;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    cg.addColorStop(0, rand() > 0.5 ? "rgba(154, 122, 78, 0.045)" : "rgba(252, 246, 232, 0.05)");
    cg.addColorStop(1, "rgba(154, 122, 78, 0)");
    ctx.fillStyle = cg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Fine cold-pressed rag-paper fibers + delicate antique foxing specks
  for (let i = 0; i < 4200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? "rgba(86, 66, 42, 0.045)" : "rgba(255, 252, 242, 0.05)";
    ctx.fillRect(x, y, 2.4, 1.3);
  }
  for (let i = 0; i < 160; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.8 + rand() * 2.2;
    ctx.fillStyle = `rgba(136, 94, 48, ${0.05 + rand() * 0.09})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft center-spine gutter shadow (realistic curved antique open-book crease)
  const spineX = side === "left" ? w : 0;
  const g = ctx.createLinearGradient(spineX, 0, side === "left" ? w - 180 : 180, 0);
  g.addColorStop(0, "rgba(48, 36, 22, 0.30)");
  g.addColorStop(0.32, "rgba(56, 42, 26, 0.11)");
  g.addColorStop(1, "rgba(56, 42, 26, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Refined engraved double-rule antique folio frame
  const padOut = 28;
  const padIn = 40;
  ctx.strokeStyle = "rgba(88, 66, 40, 0.52)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(w, padOut); ctx.lineTo(padOut, padOut); ctx.lineTo(padOut, h - padOut); ctx.lineTo(w, h - padOut);
  } else {
    ctx.moveTo(0, padOut); ctx.lineTo(w - padOut, padOut); ctx.lineTo(w - padOut, h - padOut); ctx.lineTo(0, h - padOut);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(110, 84, 52, 0.32)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(w, padIn); ctx.lineTo(padIn, padIn); ctx.lineTo(padIn, h - padIn); ctx.lineTo(w, h - padIn);
  } else {
    ctx.moveTo(0, padIn); ctx.lineTo(w - padIn, padIn); ctx.lineTo(w - padIn, h - padIn); ctx.lineTo(0, h - padIn);
  }
  ctx.stroke();

  // Chu-style corner filigree ornaments on outer corners
  if (side === "left") {
    drawChuCornerOrnament(ctx, padIn + 6, padIn + 6, 1, 1);
    drawChuCornerOrnament(ctx, padIn + 6, h - padIn - 6, 1, -1);
  } else {
    drawChuCornerOrnament(ctx, w - padIn - 6, padIn + 6, -1, 1);
    drawChuCornerOrnament(ctx, w - padIn - 6, h - padIn - 6, -1, -1);
  }

  // Delicate antique running header & vermilion collector's seal
  ctx.fillStyle = "rgba(92, 70, 44, 0.58)";
  ctx.font = '500 18px "Georgia", "Noto Serif SC", serif';
  if (side === "left") {
    ctx.textAlign = "left";
    ctx.fillText("荆楚遗珍图志 · FOLIO ARCHIVE", 96, 74);
  } else {
    ctx.textAlign = "right";
    ctx.fillText("HUBEI PROVINCIAL MUSEUM", w - 122, 74);
    // Vermilion antique collector seal (湖博印)
    ctx.save();
    ctx.translate(w - 86, 68);
    ctx.strokeStyle = "rgba(168, 48, 36, 0.68)";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.fillStyle = "rgba(168, 48, 36, 0.72)";
    ctx.font = '700 13px "Noto Serif SC", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("湖博", 0, -6);
    ctx.fillText("珍藏", 0, 8);
    ctx.restore();
  }

  // Fine hand-sewn linen binding stitches along center spine crease
  ctx.strokeStyle = "rgba(74, 54, 34, 0.52)";
  ctx.lineWidth = 2.6;
  for (let y = 58; y < h - 52; y += 58) {
    ctx.beginPath();
    ctx.moveTo(spineX, y);
    ctx.lineTo(spineX + (side === "left" ? -14 : 14), y);
    ctx.stroke();
  }
}

export function createAtlasPage1Texture(side) {
  const w = 1024, h = 1120;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");

  drawAtlasBase(ctx, w, h, side, side === "left" ? 101 : 102);

  const spineX = side === "left" ? w : 0;
  const dir = side === "left" ? -1 : 1;

  // Raised cut-paper geometric ground island (exact Atlas low-poly paper island silhouette!)
  ctx.save();
  ctx.shadowColor = "rgba(44, 38, 28, 0.22)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#b5c97a"; // fresh sunlit Atlas meadow green!
  ctx.beginPath();
  ctx.moveTo(spineX, 118);
  ctx.lineTo(spineX + dir * 820, 132);
  ctx.lineTo(spineX + dir * 920, 310);
  ctx.lineTo(spineX + dir * 885, 650);
  ctx.lineTo(spineX + dir * 930, 860);
  ctx.lineTo(spineX + dir * 720, 965);
  ctx.lineTo(spineX + dir * 240, 955);
  ctx.lineTo(spineX, 980);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle East Lake blue-teal bay peeking at top outer corner
  ctx.fillStyle = "#76b0b3";
  ctx.beginPath();
  ctx.moveTo(spineX + dir * 480, 126);
  ctx.lineTo(spineX + dir * 820, 132);
  ctx.lineTo(spineX + dir * 900, 290);
  ctx.lineTo(spineX + dir * 610, 260);
  ctx.closePath();
  ctx.fill();

  // Pale sandstone axial museum plaza (South -> North -> Cross-Bridge Front Plaza!)
  ctx.fillStyle = "#e8dfc9";
  ctx.beginPath();
  ctx.moveTo(spineX, 148);
  ctx.lineTo(spineX + dir * 380, 148);
  ctx.lineTo(spineX + dir * 430, 620);
  ctx.lineTo(spineX + dir * 560, 645);
  ctx.lineTo(spineX + dir * 530, 895);
  ctx.lineTo(spineX + dir * 290, 945);
  ctx.lineTo(spineX, 945);
  ctx.closePath();
  ctx.fill();

  // Winding cream park footpath connecting outer trees to plaza
  ctx.strokeStyle = "#f2ead6";
  ctx.lineWidth = 44;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(spineX + dir * 520, 780);
  ctx.quadraticCurveTo(spineX + dir * 740, 690, spineX + dir * 720, 460);
  ctx.quadraticCurveTo(spineX + dir * 690, 300, spineX + dir * 370, 290);
  ctx.stroke();

  // Circular manicured green hedge ring around the front plaza water pool!
  ctx.fillStyle = "#7ea664";
  ctx.beginPath();
  ctx.arc(spineX, 795, 168, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ebe3d0";
  ctx.beginPath();
  ctx.arc(spineX, 795, 144, 0, Math.PI * 2);
  ctx.fill();

  // Vintage Atlas corner labels (exact 1:1 typography placement!)
  ctx.fillStyle = "rgba(74, 64, 48, 0.72)";
  ctx.font = '600 26px "Georgia", "Noto Serif SC", serif';
  if (side === "left") {
    ctx.textAlign = "left";
    ctx.fillText("HUBEI PROVINCIAL MUSEUM · 湖博四馆全景", 62, h - 58, 450);
  } else {
    ctx.textAlign = "right";
    ctx.fillText("01", w - 62, h - 58);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createAtlasPage2Texture(side) {
  const w = 1024, h = 1120;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");

  drawAtlasBase(ctx, w, h, side, side === "left" ? 201 : 202);

  const spineX = side === "left" ? w : 0;
  const dir = side === "left" ? -1 : 1;

  // Warm Chu-museum stepped gallery paper mat (ochre-parchment + jade-slate river strip)
  ctx.save();
  ctx.shadowColor = "rgba(44, 38, 28, 0.22)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = side === "left" ? "#d5c095" : "#c7b999";
  ctx.beginPath();
  ctx.moveTo(spineX, 126);
  ctx.lineTo(spineX + dir * 840, 140);
  ctx.lineTo(spineX + dir * 920, 360);
  ctx.lineTo(spineX + dir * 890, 860);
  ctx.lineTo(spineX + dir * 700, 960);
  ctx.lineTo(spineX, 975);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Decorative Chu lacquer & porcelain gallery carpets
  if (side === "left") {
    ctx.fillStyle = "#9e3b2e";
    ctx.fillRect(180, 290, 690, 520);
    ctx.strokeStyle = "#e3be6d";
    ctx.lineWidth = 6;
    ctx.strokeRect(202, 312, 646, 476);
  } else {
    ctx.fillStyle = "#76a7b0";
    ctx.beginPath();
    ctx.moveTo(0, 260); ctx.lineTo(840, 260); ctx.lineTo(880, 790); ctx.lineTo(0, 830);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e6ddca";
    ctx.fillRect(90, 640, 620, 210);
  }

  ctx.fillStyle = "rgba(74, 64, 48, 0.72)";
  ctx.font = '600 26px "Georgia", "Noto Serif SC", serif';
  if (side === "left") {
    ctx.textAlign = "left";
    ctx.fillText("CHU TREASURES · 镇馆之宝", 62, h - 58);
  } else {
    ctx.textAlign = "right";
    ctx.fillText("02", w - 62, h - 58);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const bellScroll = new Path2D(
  "M -31 8 C -15 8 -19 -16 -3 -16 C 12 -16 14 2 4 5 C -4 8 -9 1 -4 -3 " +
  "M -31 14 C -16 14 -12 6 -7 2 M -19 -6 Q -23 -14 -15 -14"
);

function printChimeRelief(ctx, w, paperHeight = 0) {
  ctx.strokeStyle = paperHeight ? "rgba(112, 87, 60, 0.095)" : "rgba(235, 192, 124, 0.22)";
  ctx.fillStyle = paperHeight ? "rgba(112, 87, 60, 0.065)" : "rgba(235, 192, 124, 0.16)";
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  for (let y = paperHeight ? 43 : 315, row = 0; y < (paperHeight || 830); y += 68, row++) {
    for (let x = (row % 2) * 34; x <= w + 34; x += 68) {
      ctx.save();
      ctx.translate(x, y);
      ctx.stroke(bellScroll);
      ctx.rotate(Math.PI);
      ctx.stroke(bellScroll);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(x + 34, y + 34, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 33, y + 33, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function printSwordLozenges(ctx, w, paperHeight = 0) {
  ctx.strokeStyle = paperHeight ? "rgba(87, 88, 77, 0.085)" : "rgba(20, 28, 28, 0.28)";
  ctx.fillStyle = paperHeight ? "rgba(87, 88, 77, 0.055)" : "rgba(176, 165, 128, 0.14)";
  ctx.lineWidth = 2.6;
  for (let y = paperHeight ? 28 : 280, row = 0; y <= (paperHeight || 814); y += 21, row++) {
    for (let x = (row % 2) * 27; x <= w + 27; x += 54) {
      ctx.beginPath();
      ctx.moveTo(x, y - 21);
      ctx.lineTo(x + 27, y);
      ctx.lineTo(x, y + 21);
      ctx.lineTo(x - 27, y);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 7, y);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 7, y);
      ctx.fill();
    }
  }
}

function printVaseFlorals(ctx, w, paperHeight = 0) {
  ctx.strokeStyle = paperHeight ? "rgba(66, 85, 109, 0.09)" : "rgba(39, 77, 125, 0.25)";
  ctx.fillStyle = paperHeight ? "rgba(66, 85, 109, 0.06)" : "rgba(39, 77, 125, 0.18)";
  ctx.lineWidth = 3;
  for (let y = paperHeight ? 104 : 360; y < (paperHeight || 813); y += 128) {
    ctx.beginPath();
    ctx.moveTo(-30, y);
    for (let x = -30; x <= w; x += 144) {
      ctx.bezierCurveTo(x + 34, y - 38, x + 36, y - 38, x + 72, y);
      ctx.bezierCurveTo(x + 105, y + 38, x + 108, y + 38, x + 144, y);
    }
    ctx.stroke();
    for (let x = 42; x < w + 35; x += 144) {
      for (const [dx, dy, angle] of [[-26, -25, -0.62], [24, 24, -0.62], [43, 19, 0.44]]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y + dy, 13, 4.5, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 9.5, y + Math.sin(a) * 9.5, 10, 4.6, a, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, 3.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const carpetPrints = { chimes: printChimeRelief, sword: printSwordLozenges, vase: printVaseFlorals };

// Clean architectural indoor gallery floor texture for Spreads 2, 3, 4 (NO trees/grass!)
export function createAtlasGalleryPageTexture(side, {
  plate = "02",
  label = "曾侯乙编钟厅",
  ornament,
  floorColor = "#dcd2bd",
  carpetColor = "#8d3429",
  accentLine = "#d9b366",
  seed = 301,
} = {}) {
  const w = 1024, h = 1120;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");

  drawAtlasBase(ctx, w, h, side, seed);

  const spineX = side === "left" ? w : 0;
  const dir = side === "left" ? -1 : 1;

  // Crisp indoor museum gallery floor mat
  ctx.save();
  ctx.shadowColor = "rgba(44, 38, 28, 0.18)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = floorColor;
  ctx.beginPath();
  ctx.moveTo(spineX, 130);
  ctx.lineTo(spineX + dir * 880, 130);
  ctx.lineTo(spineX + dir * 880, 960);
  ctx.lineTo(spineX, 960);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle architectural stone floor tile grid
  ctx.strokeStyle = "rgba(92, 78, 58, 0.12)";
  ctx.lineWidth = 2;
  for (let gx = 120; gx < 920; gx += 110) {
    ctx.beginPath();
    ctx.moveTo(gx, 136);
    ctx.lineTo(gx, 954);
    ctx.stroke();
  }
  for (let gy = 210; gy < 940; gy += 110) {
    ctx.beginPath();
    ctx.moveTo(side === "left" ? 146 : 0, gy);
    ctx.lineTo(side === "left" ? w : 878, gy);
    ctx.stroke();
  }

  // Exhibition hall runner carpet + brass trim line
  ctx.fillStyle = carpetColor;
  const carpetX = side === "left" ? 210 : 0;
  const carpetW = side === "left" ? w - 210 : 814;
  const carpetY = 280, carpetH = 530;
  ctx.fillRect(carpetX, carpetY, carpetW, carpetH);

  const printOrnament = carpetPrints[ornament];
  if (printOrnament) {
    ctx.save();
    ctx.beginPath();
    const trimX = side === "left" ? 235 : 0;
    ctx.rect(trimX, 305, side === "left" ? w - trimX : 783, 480);
    ctx.clip();
    ctx.translate(side === "left" ? 0 : -w, 0);
    printOrnament(ctx, w * 2);
    ctx.restore();
  }

  ctx.strokeStyle = accentLine;
  ctx.lineWidth = 5;
  ctx.strokeRect(
    side === "left" ? 232 : -6,
    302,
    side === "left" ? w - 224 : 792,
    486
  );

  // Subtle visitor walkway strip in front
  ctx.fillStyle = "rgba(246, 239, 224, 0.72)";
  ctx.fillRect(side === "left" ? 170 : 0, 825, side === "left" ? w - 170 : 854, 118);

  if (printOrnament) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(side === "left" ? 48 : 0, 100, w - 48, h - 184);
    ctx.rect(carpetX, carpetY, carpetW, carpetH);
    ctx.clip("evenodd");
    ctx.translate(side === "left" ? 0 : -w, 0);
    printOrnament(ctx, w * 2, h);
    ctx.restore();
  }

  // Vintage Atlas corner labels
  ctx.fillStyle = "rgba(74, 64, 48, 0.74)";
  ctx.font = '600 26px "Georgia", "Noto Serif SC", serif';
  if (side === "left") {
    ctx.textAlign = "left";
    ctx.fillText(label, 62, h - 58);
  } else {
    ctx.textAlign = "right";
    ctx.fillText(plate, w - 62, h - 58);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
