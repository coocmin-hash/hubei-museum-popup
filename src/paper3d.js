import * as THREE from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";

// =========================================================
// 1:1 "The Folded Atlas" Matte Cardstock Material System
// Crisp faceted 3D folded paper + subtle cold-pressed paper grain
// =========================================================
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

let _paperGrainBump = null;
export function getPaperGrainBump() {
  if (_paperGrainBump) return _paperGrainBump;
  const s = 256;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(s, s);
  const rand = mulberry32(1337);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 122 + Math.floor((rand() - 0.5) * 34);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  _paperGrainBump = tex;
  return tex;
}

const _matCache = new Map();
export function paperMat(hex, opts = {}) {
  const key = `${hex}_${opts.flat ?? 1}_${opts.double ?? 0}_${opts.emissive ?? 0}`;
  if (_matCache.has(key)) return _matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: opts.roughness ?? 0.92,
    metalness: opts.metalness ?? 0.0,
    flatShading: opts.flat !== false,
    bumpMap: getPaperGrainBump(),
    bumpScale: 0.014,
    side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
  });
  _matCache.set(key, m);
  return m;
}

function tagHotspot(obj, hotspot) {
  if (!hotspot) return;
  obj.userData.hotspotRoot = hotspot;
  obj.traverse((c) => {
    if (c.isMesh) {
      c.userData.hotspot = hotspot;
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

function enableShadows(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

// =========================================================
// Signature "The Folded Atlas" 3D Papercraft Props
// =========================================================

// Faceted 3D Pine Tree (2 stacked crisp paper cones + warm trunk)
export function createPaperPineTree(scale = 1, color = 0x2e5942) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06 * scale, 0.08 * scale, 0.42 * scale, 6),
    paperMat(0x7d4c32)
  );
  trunk.position.y = 0.21 * scale;
  g.add(trunk);

  const lower = new THREE.Mesh(
    new THREE.ConeGeometry(0.46 * scale, 0.98 * scale, 5),
    paperMat(color)
  );
  lower.position.y = 0.78 * scale;
  g.add(lower);

  const upper = new THREE.Mesh(
    new THREE.ConeGeometry(0.34 * scale, 0.8 * scale, 5),
    paperMat(color === 0x2e5942 ? 0x3a6b4f : color)
  );
  upper.position.y = 1.28 * scale;
  upper.rotation.y = 0.4;
  g.add(upper);

  enableShadows(g);
  return g;
}

// Faceted Origami Deciduous Tree (icosahedron paper crown — exact "The Folded Atlas" library tree!)
export function createPaperBroadleafTree(scale = 1, color = 0x7a9e48) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.085 * scale, 0.65 * scale, 6),
    paperMat(0x784b31)
  );
  trunk.position.y = 0.32 * scale;
  g.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.44 * scale, 0),
    paperMat(color)
  );
  crown.position.y = 0.92 * scale;
  crown.scale.set(1.06, 0.92, 1.0);
  g.add(crown);

  enableShadows(g);
  return g;
}

// Cut-paper Grass Tuft (crisp fanned paper blades — exact Atlas detail!)
export function createGrassTuft(scale = 1, color = 0x3b6e49) {
  const g = new THREE.Group();
  const bladeGeo = new THREE.ConeGeometry(0.05 * scale, 0.34 * scale, 3);
  [-0.45, -0.18, 0.14, 0.42].forEach((ang, i) => {
    const b = new THREE.Mesh(bladeGeo, paperMat(i % 2 === 0 ? color : 0x4d8255));
    b.position.set(Math.sin(ang) * 0.09 * scale, 0.15 * scale, (i - 1.5) * 0.02);
    b.rotation.z = -ang;
    g.add(b);
  });
  enableShadows(g);
  return g;
}

// Paper Wildflower Sprig (tiny cream petals + golden centers)
export function createWildflowerCluster(scale = 1) {
  const g = createGrassTuft(scale * 0.85, 0x477850);
  const offsets = [
    [-0.1, 0.34, 0.03],
    [0.08, 0.4, -0.02],
    [0.0, 0.28, 0.07],
  ];
  offsets.forEach(([x, y, z]) => {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, y * scale, 4),
      paperMat(0x477850)
    );
    stem.position.set(x * scale, (y * scale) / 2, z * scale);
    g.add(stem);
    const petal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075 * scale, 0.075 * scale, 0.025, 6),
      paperMat(0xf7efe0)
    );
    petal.rotation.x = Math.PI / 2;
    petal.position.set(x * scale, y * scale, z * scale);
    g.add(petal);
    const dot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03 * scale, 0.03 * scale, 0.032, 6),
      paperMat(0xe5a93c)
    );
    dot.rotation.x = Math.PI / 2;
    dot.position.set(x * scale, y * scale, z * scale + 0.005);
    g.add(dot);
  });
  return g;
}

// Floating Paper Sun with Radiating Cut-Paper Rays on a Thin Stick!
export function createPaperSunOnStick(height = 3.15) {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, height, 6),
    paperMat(0xb9b19d)
  );
  stick.position.y = height / 2;
  g.add(stick);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.05, 24),
    paperMat(0xe8a838, { emissive: 0x5c3608, emissiveIntensity: 0.25 })
  );
  disc.rotation.x = Math.PI / 2;
  disc.position.y = height;
  g.add(disc);

  // 14 radiating golden paper rays (exact signature from The Folded Atlas!)
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const ray = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.22, 0.03),
      paperMat(0xecc25c)
    );
    ray.position.set(Math.cos(ang) * 0.78, height + Math.sin(ang) * 0.78, 0);
    ray.rotation.z = ang - Math.PI / 2;
    g.add(ray);
  }
  return g;
}

// Floating Golden Crescent Moon + 4-Point Paper Stars on a Thin Stick (Spread 2!)
export function createPaperMoonOnStick(height = 3.2) {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, height, 6),
    paperMat(0x9ea59c)
  );
  stick.position.y = height / 2;
  g.add(stick);

  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.58, 0.45, Math.PI * 2 - 0.45, false);
  shape.absarc(0.24, 0.04, 0.44, Math.PI * 2 - 0.6, 0.6, true);
  const moonGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
  moonGeo.center();
  const moon = new THREE.Mesh(
    moonGeo,
    paperMat(0xf0cd76, { emissive: 0x6b4c14, emissiveIntensity: 0.28 })
  );
  moon.position.y = height;
  moon.rotation.z = 0.2;
  g.add(moon);

  [
    [0.62, 0.28, 0.12],
    [0.82, -0.08, 0.09],
    [-0.58, -0.22, 0.08],
  ].forEach(([sx, sy, sr]) => {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(sr, 0),
      paperMat(0xf4d88c, { emissive: 0x705018, emissiveIntensity: 0.3 })
    );
    star.position.set(sx, height + sy, 0);
    star.scale.set(1, 1, 0.3);
    g.add(star);
  });
  return g;
}

// Floating Cut-Paper Cloud on a Thin Stick!
export function createPaperCloudOnStick(height = 2.6, scale = 1) {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, height, 6),
    paperMat(0xb9b19d)
  );
  stick.position.y = height / 2;
  g.add(stick);

  const s = new THREE.Shape();
  s.moveTo(-0.52, -0.14);
  s.lineTo(0.52, -0.14);
  s.lineTo(0.56, 0.02);
  s.lineTo(0.32, 0.08);
  s.lineTo(0.14, 0.28);
  s.lineTo(-0.14, 0.26);
  s.lineTo(-0.28, 0.08);
  s.lineTo(-0.54, 0.02);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  geo.center();
  const cloud = new THREE.Mesh(geo, paperMat(0xf3ead8));
  cloud.scale.setScalar(scale);
  cloud.position.y = height;
  g.add(cloud);
  return g;
}

// Paper Bird / Chu Crane in Flight (exact folded-wing bird from Atlas!)
export function createPaperCrane(scale = 1, color = 0x5d8d87) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.09 * scale, 0.42 * scale, 4), paperMat(color));
  body.rotation.z = -Math.PI / 2;
  g.add(body);

  const wingGeo = new THREE.BoxGeometry(0.18 * scale, 0.025, 0.42 * scale);
  const wL = new THREE.Mesh(wingGeo, paperMat(0xf4ecdc));
  wL.position.set(0, 0.08 * scale, -0.18 * scale);
  wL.rotation.x = 0.52;
  g.add(wL);
  const wR = new THREE.Mesh(wingGeo, paperMat(0xe5dbc8));
  wR.position.set(0, 0.08 * scale, 0.18 * scale);
  wR.rotation.x = -0.52;
  g.add(wR);
  return g;
}

// Wooden Paper Signpost (exact bottom-right "Valley Post" / "Gull Point" signpost!)
export function createSignpost(label) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.08), paperMat(0x7c4f31));
  post.position.y = 0.36;
  g.add(post);

  const c = document.createElement("canvas");
  c.width = 256; c.height = 84;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#d9954b";
  ctx.fillRect(0, 0, 256, 84);
  ctx.strokeStyle = "#6e4220";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 78);
  ctx.fillStyle = "#3a2212";
  ctx.font = '700 32px "Noto Serif SC", "Noto Sans SC", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.28, 0.05),
    [
      paperMat(0xb87633),
      paperMat(0xb87633),
      paperMat(0xb87633),
      paperMat(0xb87633),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
      paperMat(0xb87633),
    ]
  );
  board.position.set(0.08, 0.56, 0.04);
  board.rotation.z = -0.05;
  g.add(board);

  enableShadows(g);
  return g;
}

// Folded Paper Mountain Ridge (background range, exact Atlas geometry!)
export function createPaperMountains(side = "left", color1 = 0x4c7c73, color2 = 0x679382) {
  const g = new THREE.Group();
  const peaks = side === "left"
    ? [
        [-3.4, 1.55, 1.35, color1],
        [-2.1, 2.05, 1.55, color2],
        [-0.95, 1.45, 1.25, color1],
      ]
    : [
        [0.95, 1.48, 1.25, color1],
        [2.15, 1.92, 1.5, color2],
        [3.45, 1.4, 1.3, color1],
      ];
  peaks.forEach(([x, h, r, col]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), paperMat(col));
    m.position.set(x, h / 2, 0);
    m.scale.set(1.15, 1, 0.42);
    m.rotation.y = Math.PI / 4;
    g.add(m);
    // Cream snow/mist paper cap accent
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, h * 0.26, 4), paperMat(0xf0e8d6));
    cap.position.set(x, h * 0.87, 0);
    cap.scale.set(1.15, 1, 0.42);
    cap.rotation.y = Math.PI / 4;
    g.add(cap);
  });
  enableShadows(g);
  return g;
}

// =========================================================
// HUBEI PROVINCIAL MUSEUM 3D FOLDED-PAPER ARCHITECTURE (SPREAD 1!)
// =========================================================

// Half of a hipped roof whose cut face sits flush on the spine (x = 0), so both halves join into ONE roof
function createHalfHipRoof(side, { bottomW, bottomD, topW, topD, height }, color) {
  const dir = side === "left" ? -1 : 1;
  const pts = [];
  [[bottomW, bottomD, 0], [topW, topD, height]].forEach(([w, d, y]) => {
    [0, w].forEach((x) => [-d / 2, d / 2].forEach((z) => pts.push(new THREE.Vector3(dir * x, y, z))));
  });
  return new THREE.Mesh(new ConvexGeometry(pts), paperMat(color));
}

// 1. NORTH PAVILION (北馆 · 一主两翼 楚式高台重檐庑殿顶 — True 3D Folded Paper!)
export function createNorthPavilion3D(side = "left") {
  const g = new THREE.Group();
  const dir = side === "left" ? -1 : 1;

  // Stepped Chu high-platform stone base (half-width 1.45 flush at x = 0)
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 1.52), paperMat(0xe6dcc8));
  base1.position.set(dir * 0.74, 0.12, 0);
  g.add(base1);

  // Grand central staircase on front (+Z)
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.075, 0.24 - s * 0.06), paperMat(0xf4ecdc));
    step.position.set(dir * 0.34, 0.04 + s * 0.075, 0.82 - s * 0.04);
    g.add(step);
  }

  // Main Hall sandstone wall + recessed dark glass & pale colonnade pillars
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.78, 1.24), paperMat(0xefe6d4));
  wall.position.set(dir * 0.68, 0.63, -0.02);
  g.add(wall);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 0.06), paperMat(0x2d3f4d));
  glass.position.set(dir * 0.62, 0.6, 0.6);
  g.add(glass);

  for (let i = 0; i < 4; i++) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.1), paperMat(0xf7f0e2));
    col.position.set(dir * (0.16 + i * 0.34), 0.62, 0.63);
    g.add(col);
  }

  // Lower Deep-Blue Glazed Chu Hipped Roof (trapezoidal frustum half!)
  const lowerEave = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 1.62), paperMat(0xf5ede0));
  lowerEave.position.set(dir * 0.81, 1.04, 0);
  g.add(lowerEave);

  const lowerRoof = createHalfHipRoof(side, { bottomW: 1.56, bottomD: 1.58, topW: 1.08, topD: 0.98, height: 0.42 }, 0x1f4f73);
  lowerRoof.position.y = 1.075;
  g.add(lowerRoof);

  // Upper Clerestory & Top Blue Hipped Roof (重檐庑殿顶!)
  const clerestory = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.84), paperMat(0xefe6d4));
  clerestory.position.set(dir * 0.53, 1.56, 0);
  g.add(clerestory);

  const upperEave = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 1.08), paperMat(0xf6efe2));
  upperEave.position.set(dir * 0.63, 1.72, 0);
  g.add(upperEave);

  const upperRoof = createHalfHipRoof(side, { bottomW: 1.22, bottomD: 1.06, topW: 0.66, topD: 0.1, height: 0.44 }, 0x184263);
  upperRoof.position.y = 1.745;
  g.add(upperRoof);

  // White stone ridge bar
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.08), paperMat(0xf5eee0));
  ridge.position.set(dir * 0.35, 2.2, 0);
  g.add(ridge);

  // Side Wing Pavilion (两翼!) extending outward
  const wingBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.92), paperMat(0xebe2cf));
  wingBase.position.set(dir * 1.88, 0.28, 0.05);
  g.add(wingBase);
  const wingGlass = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.34, 0.06), paperMat(0x2d3f4d));
  wingGlass.position.set(dir * 1.88, 0.32, 0.51);
  g.add(wingGlass);
  const wingRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 0.3, 4), paperMat(0x215478));
  wingRoof.rotation.y = Math.PI / 4;
  wingRoof.position.set(dir * 1.88, 0.71, 0.05);
  g.add(wingRoof);

  tagHotspot(g, "north");
  return g;
}

// 2. SOUTH PAVILION (南馆 · 三期现代楚韵悬挑主楼 — True 3D Folded Paper!)
export function createSouthPavilion3D(side = "left") {
  const g = new THREE.Group();
  const dir = side === "left" ? -1 : 1;

  // Lower stone plinth & glass hall
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.78, 1.18), paperMat(0xe5dcc8));
  lower.position.set(dir * 0.775, 0.39, 0);
  g.add(lower);

  const glassBand = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 0.06), paperMat(0x314957));
  glassBand.position.set(dir * 0.72, 0.44, 0.59);
  g.add(glassBand);

  // Signature wide modern cantilevered stone upper block!
  const cantilever = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.66, 1.38), paperMat(0xf4ecdc));
  cantilever.position.set(dir * 0.94, 1.1, 0.02);
  g.add(cantilever);

  // Dark bronze-slate vertical fins across facade
  for (let i = 0; i < 5; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.06), paperMat(0x524638));
    fin.position.set(dir * (0.22 + i * 0.36), 1.1, 0.72);
    g.add(fin);
  }

  // Deep-blue-slate stepped crown roof echoing North Pavilion
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 1.06), paperMat(0xefe6d4));
  crown.position.set(dir * 0.71, 1.55, 0);
  g.add(crown);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 1.44), paperMat(0xd9b366));
  trim.position.set(dir * 0.97, 1.44, 0.02);
  g.add(trim);

  tagHotspot(g, "south");
  return g;
}

// 3. EAST & WEST SIDE PAVILIONS (西馆·编钟馆 & 东馆·楚文化馆 — True 3D Folded Paper!)
export function createSidePavilion3D(side = "west") {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.52, 0.96), paperMat(0xeee5d2));
  base.position.y = 0.26;
  g.add(base);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.3, 0.06), paperMat(0x2d3f4d));
  glass.position.set(0, 0.28, 0.48);
  g.add(glass);

  for (let x = -0.58; x <= 0.6; x += 0.29) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.08), paperMat(0xf7f0e2));
    col.position.set(x, 0.28, 0.5);
    g.add(col);
  }

  const eave = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.07, 1.12), paperMat(0xf6efe2));
  eave.position.y = 0.55;
  g.add(eave);

  const roofPts = [];
  [[0.85, 0.54, 0], [0.4, 0.05, 0.46]].forEach(([hx, hz, y]) => {
    [-hx, hx].forEach((x) => [-hz, hz].forEach((z) => roofPts.push(new THREE.Vector3(x, y, z))));
  });
  const roof = new THREE.Mesh(new ConvexGeometry(roofPts), paperMat(0x1e4e72));
  roof.position.y = 0.585;
  g.add(roof);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.055, 0.08), paperMat(0xf5eee0));
  ridge.position.y = 1.05;
  g.add(ridge);

  tagHotspot(g, side);
  return g;
}

// 4. FRONT PLAZA CROSS-SHAPED WHITE STONE BRIDGE OVER CIRCULAR WATER POOL (十字小桥!)
export function createMuseumStele() {
  const g = new THREE.Group();
  const box = (w, h, d, material, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    g.add(mesh);
  };
  box(2.32, 0.06, 0.47, paperMat(0xc6bdab), 0, 0.03, 0);
  box(2.24, 0.07, 0.41, paperMat(0x624033), 0, 0.09, 0);

  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#30363a";
  ctx.fillRect(0, 0, 640, 112);
  ctx.fillStyle = "#dab472";
  ctx.font = '700 63px "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  [..."湖北省博物館"].forEach((character, i) => ctx.fillText(character, 86 + i * 93.6, 57));
  const print = new THREE.CanvasTexture(canvas);
  print.colorSpace = THREE.SRGBColorSpace;
  const stone = paperMat(0x30363a);
  box(1.88, 0.33, 0.13, [
    stone, stone, stone, stone,
    new THREE.MeshStandardMaterial({ map: print, roughness: 0.95 }),
    stone,
  ], 0, 0.29, 0);
  for (const x of [-1.015, 1.015]) {
    box(0.15, 0.33, 0.14, paperMat(0xb8ae9c), x, 0.29, 0);
  }
  for (let i = 0; i < 15; i++) {
    for (const z of [-0.145, 0.14]) {
      const shrub = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.087),
        paperMat([0x73503d, 0x815039, 0x6b4335][i % 3])
      );
      shrub.position.set((i - 7) * 0.144, 0.135, z);
      shrub.scale.set(1.12, z > 0 ? 0.54 : 1.06, 0.82);
      g.add(shrub);
    }
  }
  enableShadows(g);
  return g;
}

export function createCrossBridgeHalf3D(side = "left") {
  const g = new THREE.Group();
  const dir = side === "left" ? -1 : 1;

  // Raised circular paper pool half-disc (teal water + white stone rim!)
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.98, 0.06, 20, 1, false, side === "left" ? Math.PI : 0, Math.PI),
    paperMat(0xefe6d4)
  );
  rim.position.y = 0.03;
  g.add(rim);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.07, 20, 1, false, side === "left" ? Math.PI : 0, Math.PI),
    paperMat(0x479bb0, { roughness: 0.65 })
  );
  water.position.y = 0.035;
  g.add(water);

  // Horizontal bridge arm spanning outward from spine
  const hDeck = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.28), paperMat(0xf7efe0));
  hDeck.position.set(dir * 0.52, 0.16, 0);
  g.add(hDeck);
  [-0.12, 0.12].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.09, 0.035), paperMat(0xe8dec8));
    rail.position.set(dir * 0.51, 0.24, rz);
    g.add(rail);
  });

  // Front-to-back bridge arm (each half builds half its width flush at x = 0!)
  const vDeck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 1.98), paperMat(0xf7efe0));
  vDeck.position.set(dir * 0.08, 0.16, 0);
  g.add(vDeck);
  const vRail = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 1.94), paperMat(0xe8dec8));
  vRail.position.set(dir * 0.145, 0.24, 0);
  g.add(vRail);

  // Central crossing octagonal pier
  const pier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.44), paperMat(0xf2e9d8));
  pier.position.set(dir * 0.12, 0.12, 0);
  g.add(pier);

  g.scale.set(0.86, 0.9, 0.86);
  tagHotspot(g, "plaza");
  return g;
}

// =========================================================
// SPREAD 2: HUBEI MUSEUM NATIONAL TREASURES IN 3D FOLDED PAPER!
// =========================================================

// 1. 3D Folded-Paper L-Shaped 曾侯乙编钟 (Chime Bells that physically sway!)
export function createChimes3D() {
  const g = new THREE.Group();
  const bellSwingGroup = new THREE.Group();
  g.add(bellSwingGroup);

  // Crimson Chu-lacquer stepped stage platform
  const stage = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 2.2), paperMat(0x8e2c22));
  stage.position.set(0, 0.08, 0);
  g.add(stage);
  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.05, 2.28), paperMat(0xd9b05c));
  stageTrim.position.set(0, 0.17, 0);
  g.add(stageTrim);

  // Helper to build one rack arm (main front rack + angled left wing!)
  const buildArm = (len, numBells, pos, rotY) => {
    const arm = new THREE.Group();
    arm.position.copy(pos);
    arm.rotation.y = rotY;

    // 3 dark-bronze warrior pillars
    [-len * 0.45, 0, len * 0.45].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 1.72, 6), paperMat(0x40352a));
      pillar.position.set(px, 0.96, 0);
      arm.add(pillar);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 6), paperMat(0xd9b05c));
      collar.position.set(px, 1.76, 0);
      arm.add(collar);
    });

    // 3 horizontal crimson-and-gold lacquer beams + hanging faceted bronze bells!
    const tiers = [
      { y: 1.68, bellH: 0.24, bellR: 0.085, count: numBells + 2 },
      { y: 1.24, bellH: 0.34, bellR: 0.115, count: numBells },
      { y: 0.72, bellH: 0.44, bellR: 0.145, count: Math.max(3, numBells - 2) },
    ];
    tiers.forEach((tier, ti) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(len + 0.18, 0.09, 0.11), paperMat(0xa83226));
      beam.position.set(0, tier.y, 0);
      arm.add(beam);
      const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(len + 0.2, 0.03, 0.12), paperMat(0xe0b963));
      goldStrip.position.set(0, tier.y, 0);
      arm.add(goldStrip);

      for (let i = 0; i < tier.count; i++) {
        const bx = -len * 0.4 + (i / Math.max(1, tier.count - 1)) * (len * 0.8);
        const bell = new THREE.Mesh(
          new THREE.CylinderGeometry(tier.bellR * 0.62, tier.bellR, tier.bellH, 6),
          paperMat(ti === 2 ? 0x6f5a38 : 0x876f43, { roughness: 0.72, metalness: 0.18 })
        );
        bell.position.set(bx, tier.y - tier.bellH * 0.58, 0);
        arm.add(bell);
      }
    });

    g.add(arm);
    return arm;
  };

  const mainArm = buildArm(2.45, 7, new THREE.Vector3(0.22, 0, 0.22), -0.08);
  const wingArm = buildArm(1.48, 5, new THREE.Vector3(-1.12, 0, -0.35), 1.15);

  tagHotspot(g, "chimes");
  return { group: g, arms: [mainArm, wingArm] };
}

// 2. Die-Cut Standee with Clean White Paper Border (exact Atlas character/artifact standee!)
export function createDieCutStandee(tex, w, h, hotspot) {
  const g = new THREE.Group();
  // Thin cream paperboard backing + crisp cutout front
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.04, h * 1.04),
    new THREE.MeshStandardMaterial({
      map: tex,
      color: 0xf7efe0,
      transparent: true,
      alphaTest: 0.35,
      roughness: 0.94,
      emissive: new THREE.Color(0x6e5f48),
      emissiveIntensity: 0.28,
      side: THREE.DoubleSide,
    })
  );
  back.position.set(0, h / 2, -0.025);
  g.add(back);

  const front = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.35,
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  front.position.set(0, h / 2, 0.025);
  g.add(front);

  tagHotspot(g, hotspot);
  return g;
}

// 3. 3D Folded Sword Pedestal + 越王勾践剑 Standee!
export function createSwordDisplay3D(swordTex) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 0.72), paperMat(0x28201b));
  base.position.y = 0.1;
  g.add(base);
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.045, 0.78), paperMat(0xdcb460));
  goldTrim.position.y = 0.21;
  g.add(goldTrim);

  [-0.75, 0.75].forEach((rx) => {
    const rest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.24), paperMat(0x8e2c22));
    rest.position.set(rx, 0.38, 0);
    g.add(rest);
  });

  const sword = createDieCutStandee(swordTex, 2.75, 0.46, "sword");
  sword.position.set(0, 0.34, 0.05);
  g.add(sword);

  tagHotspot(g, "sword");
  return g;
}

// 4. 3D Folded Vase Altar + 元青花四爱图梅瓶 + 4-Panel Folding Photo Screen!
export function createVaseDisplay3D(vaseTex, textureLoader) {
  const g = new THREE.Group();
  // Octagonal Ming-blue & cream paper altar
  const altar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.28, 8), paperMat(0x264b75));
  altar.position.y = 0.14;
  g.add(altar);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 8), paperMat(0xf5ede0));
  top.position.y = 0.3;
  g.add(top);

  const vase = createDieCutStandee(vaseTex, 1.18, 1.92, "vase");
  vase.position.set(0, 0.32, 0);
  g.add(vase);

  // 4-panel folding museum photo screen curving behind the vase!
  const imgs = [
    "assets/img/vase_m1.jpg",
    "assets/img/vase_m2.jpg",
    "assets/img/vase_m3.jpg",
    "assets/img/vase_m4.jpg",
  ];
  const screenPos = [
    [-1.18, -0.78, 0.38],
    [-0.44, -1.04, 0.14],
    [0.44, -1.04, -0.14],
    [1.18, -0.78, -0.38],
  ];
  imgs.forEach((url, i) => {
    const [sx, sz, ry] = screenPos[i];
    const frame = new THREE.Group();
    frame.position.set(sx, 0, sz);
    frame.rotation.y = ry;
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.94, 0.05), paperMat(0xf5ede0));
    card.position.y = 0.48;
    frame.add(card);
    const pTex = textureLoader.load(url);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.78),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.85 })
    );
    photo.position.set(0, 0.49, 0.028);
    frame.add(photo);
    g.add(frame);
  });

  tagHotspot(g, "vase");
  return g;
}

// =========================================================
// MUSEUM GALLERY PROPS: FOLDED-PAPER VISITORS, DISPLAY CASES & EXHIBITION WALLS
// (Used on Spreads 2, 3, 4 instead of outdoor trees & grass!)
// =========================================================

// 1. Charming Low-Poly Folded-Paper Museum Visitor (游览的路人游客)
export function createPaperVisitor({
  coat = 0x3b6a7a,
  pants = 0x2d2a28,
  hair = 0x28211d,
  pose = "standing", // standing | camera | pointing | walking | child
  bag = false,
  scale = 1.0,
} = {}) {
  const g = new THREE.Group();
  const s = pose === "child" ? 0.68 * scale : scale;

  // Tiny paper stand tab
  const tab = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.17, 0.024, 6),
    paperMat(0xebe2ce)
  );
  tab.position.y = 0.012;
  g.add(tab);

  // Legs (two crisp paper prisms)
  const legSpread = pose === "walking" ? 0.075 : 0.045;
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.32, 0.072),
      paperMat(pants)
    );
    leg.position.set(side * 0.052, 0.18, pose === "walking" ? side * legSpread : 0);
    if (pose === "walking") leg.rotation.x = side * 0.24;
    g.add(leg);
  });

  // Faceted folded-paper coat / torso (tapered frustum)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.145, 0.36, 6),
    paperMat(coat)
  );
  torso.position.y = 0.5;
  g.add(torso);

  // Subtle cream collar / scarf accent
  const scarf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.105, 0.055, 6),
    paperMat(0xf4ead6)
  );
  scarf.position.y = 0.68;
  g.add(scarf);

  // Head + faceted hair cap
  const head = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.095, 0),
    paperMat(0xf1cfb0)
  );
  head.position.y = 0.79;
  g.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.104, 0.09, 6),
    paperMat(hair)
  );
  hairCap.position.set(0, 0.85, -0.015);
  g.add(hairCap);

  // Arms based on pose
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.055), paperMat(coat));
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.055), paperMat(coat));
  if (pose === "camera") {
    leftArm.position.set(-0.11, 0.62, 0.11);
    leftArm.rotation.x = -1.15;
    leftArm.rotation.z = -0.25;
    rightArm.position.set(0.11, 0.62, 0.11);
    rightArm.rotation.x = -1.15;
    rightArm.rotation.z = 0.25;
    // Tiny black folded camera/phone held up!
    const cam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.045), paperMat(0x232426));
    cam.position.set(0, 0.72, 0.19);
    g.add(cam);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 6), paperMat(0x8bb5c4));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.72, 0.22);
    g.add(lens);
  } else if (pose === "pointing") {
    leftArm.position.set(-0.14, 0.52, 0);
    leftArm.rotation.z = 0.16;
    rightArm.position.set(0.13, 0.62, 0.12);
    rightArm.rotation.x = -1.25;
    rightArm.rotation.z = -0.15;
  } else {
    leftArm.position.set(-0.14, 0.51, pose === "walking" ? -0.04 : 0);
    leftArm.rotation.z = 0.16;
    rightArm.position.set(0.14, 0.51, pose === "walking" ? 0.04 : 0);
    rightArm.rotation.z = -0.16;
  }
  g.add(leftArm, rightArm);

  if (bag) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.19, 0.08), paperMat(0xc98946));
    pack.position.set(0, 0.51, -0.13);
    g.add(pack);
  }

  g.scale.setScalar(s);
  return g;
}

// 2. Low-Poly Folded-Paper Museum Glass Display Case (展柜)
export function createDisplayCase3D({
  width = 0.88,
  depth = 0.64,
  baseH = 0.62,
  glassH = 0.66,
  baseColor = 0x3b312a,
  accentColor = 0xd6b064,
  artifact = "bronzeVessel", // bronzeVessel | scroll | jade | ceramic | bell
  hotspot = null,
} = {}) {
  const g = new THREE.Group();

  // Solid plinth base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width, baseH, depth),
    paperMat(baseColor)
  );
  base.position.y = baseH / 2;
  g.add(base);

  // Brass / cream trim lip
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.05, 0.045, depth + 0.05),
    paperMat(accentColor)
  );
  trim.position.y = baseH + 0.022;
  g.add(trim);

  // Velvet/linen interior deck
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, 0.03, depth - 0.06),
    paperMat(0xf0e6d2)
  );
  deck.position.y = baseH + 0.05;
  g.add(deck);

  // Translucent museum glass vitrine hood
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdff2f2,
    transparent: true,
    opacity: 0.26,
    roughness: 0.18,
    metalness: 0.08,
    depthWrite: false,
  });
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.03, glassH, depth - 0.03),
    glassMat
  );
  glass.position.y = baseH + 0.04 + glassH / 2;
  g.add(glass);

  // 4 thin brass corner struts + top cap frame
  const strutMat = paperMat(accentColor);
  const hw = (width - 0.03) / 2;
  const hd = (depth - 0.03) / 2;
  [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([sx, sz]) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.024, glassH, 0.024), strutMat);
    strut.position.set(sx, baseH + 0.04 + glassH / 2, sz);
    g.add(strut);
  });
  const topFrame = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.032, depth),
    paperMat(baseColor)
  );
  topFrame.position.y = baseH + 0.04 + glassH + 0.015;
  g.add(topFrame);

  // Miniature folded-paper artifact inside the vitrine!
  const itemY = baseH + 0.07;
  if (artifact === "bronzeVessel") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 6), paperMat(0x527568));
    body.position.y = itemY + 0.16;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.06, 6), paperMat(0x7c9e8f));
    rim.position.y = itemY + 0.29;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.08, 6), paperMat(0x3f5e53));
    foot.position.y = itemY + 0.04;
    g.add(body, rim, foot);
  } else if (artifact === "scroll") {
    const scroll = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.05, 0.24), paperMat(0xd4b67f));
    scroll.position.y = itemY + 0.08;
    scroll.rotation.x = 0.28;
    g.add(scroll);
    [-width * 0.31, width * 0.31].forEach((rx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.28, 6), paperMat(0x7a3426));
      rod.rotation.x = Math.PI / 2;
      rod.position.set(rx, itemY + 0.09, 0);
      g.add(rod);
    });
  } else if (artifact === "jade") {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.12), paperMat(0x4a3122));
    stand.position.y = itemY + 0.03;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.035, 8), paperMat(0x8cc2ab));
    disc.rotation.x = Math.PI / 2;
    disc.position.y = itemY + 0.22;
    g.add(stand, disc);
  } else if (artifact === "ceramic") {
    const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.085, 0.32, 8), paperMat(0xeef1f5));
    belly.position.y = itemY + 0.16;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.115, 0.11, 8), paperMat(0x28548c));
    band.position.y = itemY + 0.2;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.08, 8), paperMat(0x28548c));
    neck.position.y = itemY + 0.35;
    g.add(belly, band, neck);
  } else if (artifact === "bell") {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.06), paperMat(0x9a2f24));
    rack.position.y = itemY + 0.38;
    [-0.14, 0.14].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 0.04), paperMat(0x40332a));
      p.position.set(px, itemY + 0.19, 0);
      g.add(p);
    });
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.1, 0.24, 6), paperMat(0x8a7042));
    bell.position.y = itemY + 0.22;
    g.add(rack, bell);
  }

  // Tiny front angled museum label plaque
  const label = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.025), paperMat(0xf4ecd8));
  label.position.set(0, baseH * 0.72, depth / 2 + 0.02);
  label.rotation.x = -0.35;
  g.add(label);

  if (hotspot) tagHotspot(g, hotspot);
  return g;
}

// 3. Folded-Paper Exhibition Hall Backdrop Wall + Track Spotlights (展厅展墙)
export function createGalleryWall3D({
  width = 3.8,
  height = 2.4,
  wallColor = 0xe9e1ce,
  trimColor = 0x3b3028,
  accentColor = 0xc99c52,
  photoUrl = null,
  textureLoader = null,
  hotspot = null,
} = {}) {
  const g = new THREE.Group();

  // Main folded cardstock exhibition partition wall
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.14),
    paperMat(wallColor)
  );
  wall.position.y = height / 2;
  g.add(wall);

  // Dark plinth & top cornice
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 0.18, 0.2),
    paperMat(trimColor)
  );
  plinth.position.y = 0.09;
  g.add(plinth);

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.1, 0.12, 0.22),
    paperMat(trimColor)
  );
  cornice.position.y = height + 0.04;
  g.add(cornice);

  // Gold horizontal museum frieze stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.18, 0.045, 0.16),
    paperMat(accentColor)
  );
  stripe.position.y = height - 0.22;
  g.add(stripe);

  // Optional mounted museum exhibition photo panel
  if (photoUrl && textureLoader) {
    const frameW = Math.min(width * 0.56, 1.85);
    const frameH = frameW * 0.62;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(frameW + 0.12, frameH + 0.12, 0.06),
      paperMat(trimColor)
    );
    frame.position.set(0, height * 0.54, 0.08);
    g.add(frame);

    const pTex = textureLoader.load(photoUrl);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW, frameH),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.85 })
    );
    photo.position.set(0, height * 0.54, 0.115);
    g.add(photo);
  }

  // Overhead track spotlights on thin brass stems (Atlas stick aesthetic!)
  [-width * 0.3, 0, width * 0.3].forEach((lx) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 5), paperMat(accentColor));
    stem.position.set(lx, height + 0.2, 0.18);
    stem.rotation.x = 0.55;
    g.add(stem);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.065, 0.12, 6), paperMat(0x282420));
    lamp.position.set(lx, height + 0.24, 0.28);
    lamp.rotation.x = 0.65;
    g.add(lamp);
  });

  if (hotspot) tagHotspot(g, hotspot);
  return g;
}

// 4. Museum Viewing Bench (展厅长椅)
export function createGalleryBench3D() {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.38), paperMat(0x7c5838));
  seat.position.y = 0.28;
  g.add(seat);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.32), paperMat(0xdfd3bc));
  cushion.position.y = 0.34;
  g.add(cushion);
  [-0.44, 0.44].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.32), paperMat(0x3a2c22));
    leg.position.set(lx, 0.13, 0);
    g.add(leg);
  });
  return g;
}

// 5. Brass Museum Velvet-Rope Stanchion Barrier (一米线隔离栏)
export function createStanchionRope3D(len = 1.4, ropeColor = 0x8e2c22) {
  const g = new THREE.Group();
  [-len / 2, len / 2].forEach((px) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.035, 6), paperMat(0xd6b064));
    base.position.set(px, 0.018, 0);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.42, 6), paperMat(0xd6b064));
    post.position.set(px, 0.22, 0);
    const knob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), paperMat(0xe3c278));
    knob.position.set(px, 0.45, 0);
    g.add(base, post, knob);
  });
  // Segmented sagging paper cord
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const x0 = -len / 2 + t0 * len;
    const x1 = -len / 2 + t1 * len;
    const y0 = 0.41 - Math.sin(t0 * Math.PI) * 0.12;
    const y1 = 0.41 - Math.sin(t1 * Math.PI) * 0.12;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const segLen = Math.hypot(dx, dy);
    const cord = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.026, 0.026), paperMat(ropeColor));
    cord.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    cord.rotation.z = Math.atan2(dy, dx);
    g.add(cord);
  }
  return g;
}

// 6. Angled Museum Exhibit Info Lectern (展品说明牌)
export function createInfoStand3D(title, hotspot = null) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.24), paperMat(0x3a2e25));
  base.position.y = 0.02;
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.055), paperMat(0x4a3b30));
  stem.position.y = 0.3;
  g.add(base, stem);

  const c = document.createElement("canvas");
  c.width = 256; c.height = 140;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f4ecd8";
  ctx.fillRect(0, 0, 256, 140);
  ctx.strokeStyle = "#8a6838";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 124);
  ctx.fillStyle = "#2b1c12";
  const fontSize = title.length > 5 ? 24 : 30;
  ctx.font = `700 ${fontSize}px "Noto Serif SC", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 128, 56);
  ctx.fillStyle = "#7a5b3c";
  ctx.font = '500 18px "Noto Sans SC", sans-serif';
  ctx.fillText("湖北省博物馆 · 展品说明", 128, 102);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.34, 0.04),
    [
      paperMat(0x4a3b30), paperMat(0x4a3b30), paperMat(0x4a3b30), paperMat(0x4a3b30),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
      paperMat(0x4a3b30),
    ]
  );
  board.position.set(0, 0.6, 0.04);
  board.rotation.x = -0.42;
  g.add(board);

  if (hotspot) tagHotspot(g, hotspot);
  return g;
}

// =========================================================
// 1:1 REAL EXHIBITION HALL & PURE FOLDED-PAPER ARTIFACT BUILDERS
// (Matching 曾侯乙编钟展厅.jpg, 越王勾践剑展厅.jpg, 元青花四爱图梅瓶展厅.jpg
//  in 100% pure "The Folded Atlas" faceted folded-paper style!)
// =========================================================

let _chuBeamTex = null;
function getChuBeamTexture() {
  if (_chuBeamTex) return _chuBeamTex;
  const c = document.createElement("canvas");
  c.width = 512; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#221612";
  ctx.fillRect(0, 0, 512, 64);
  for (let x = 0; x < 512; x += 48) {
    ctx.fillStyle = "#b82e1e";
    ctx.fillRect(x + 3, 6, 42, 52);
    ctx.fillStyle = "#221612";
    ctx.fillRect(x + 8, 12, 32, 40);
    ctx.fillStyle = "#e8a538";
    ctx.beginPath();
    ctx.moveTo(x + 24, 14);
    ctx.lineTo(x + 36, 32);
    ctx.lineTo(x + 24, 50);
    ctx.lineTo(x + 12, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c93824";
    ctx.fillRect(x + 20, 28, 8, 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  _chuBeamTex = tex;
  return tex;
}

function createBronzeWarriorPillar(height = 2.05) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.22, 8), paperMat(0x7c6c52));
  base.position.y = 0.11;
  g.add(base);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.56, 6), paperMat(0x8a785c));
  skirt.position.y = 0.5;
  g.add(skirt);
  const head1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 0), paperMat(0x968366));
  head1.position.y = 0.86;
  g.add(head1);
  [-0.14, 0.14].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), paperMat(0x8a785c));
    arm.position.set(ax, 0.84, 0);
    arm.rotation.z = ax < 0 ? 0.35 : -0.35;
    g.add(arm);
  });
  const upperBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.46, 6), paperMat(0x8a785c));
  upperBody.position.y = 1.38;
  g.add(upperBody);
  const head2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), paperMat(0x968366));
  head2.position.y = 1.68;
  g.add(head2);
  const topCol = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, height - 1.5, 6), paperMat(0x5d503d));
  topCol.position.y = 1.5 + (height - 1.5) / 2;
  g.add(topCol);
  return g;
}

// 1. FULL-SPREAD L-SHAPED 曾侯乙编钟 (Split cleanly across Left + Right pages!)
export function createFullSpreadChimesHalf3D(side = "left") {
  const g = new THREE.Group();
  const beamTex = getChuBeamTexture();
  const beamMat = new THREE.MeshStandardMaterial({
    map: beamTex,
    roughness: 0.84,
    bumpMap: getPaperGrainBump(),
    bumpScale: 0.015,
  });

  const stageW = 4.65;
  const stageD = 3.95;
  const dir = side === "left" ? -1 : 1;
  const stage = new THREE.Mesh(
    new THREE.BoxGeometry(stageW, 0.12, stageD),
    paperMat(0x8f2222)
  );
  stage.position.set(dir * (stageW / 2), 0.06, -0.05);
  g.add(stage);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(stageW + 0.04, 0.05, 0.08),
    paperMat(0x28211d)
  );
  trim.position.set(dir * (stageW / 2), 0.12, stageD / 2 - 0.05);
  g.add(trim);

  const arm = new THREE.Group();
  const len = side === "left" ? 3.55 : 4.2;
  if (side === "left") {
    arm.position.set(-1.95, 0.12, -0.22);
    arm.rotation.y = 0.42;
  } else {
    arm.position.set(2.15, 0.12, -0.45);
    arm.rotation.y = -0.14;
  }

  const pillarXs = side === "left" ? [-len * 0.46, len * 0.44] : [-len * 0.44, 0.05, len * 0.46];
  pillarXs.forEach((px) => {
    const p = createBronzeWarriorPillar(2.35);
    p.position.set(px, 0, 0);
    arm.add(p);
  });

  const tiers = [
    { y: 2.38, bellH: 0.28, bellR: 0.09, count: side === "left" ? 7 : 10, beamW: len * 0.72 },
    { y: 1.78, bellH: 0.42, bellR: 0.125, count: side === "left" ? 9 : 12, beamW: len + 0.22 },
    { y: 1.04, bellH: 0.62, bellR: 0.185, count: side === "left" ? 5 : 7, beamW: len + 0.28 },
  ];

  tiers.forEach((tier, ti) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(tier.beamW, 0.14, 0.14), beamMat);
    beam.position.set(0, tier.y, 0);
    arm.add(beam);

    [-tier.beamW / 2 - 0.14, tier.beamW / 2 + 0.14].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.18), paperMat(0x70634d));
      cap.position.set(ex, tier.y, 0);
      arm.add(cap);
    });

    for (let i = 0; i < tier.count; i++) {
      const u = i / Math.max(1, tier.count - 1);
      const bx = -tier.beamW * 0.43 + u * (tier.beamW * 0.86);
      const sizeScale = 0.84 + u * 0.3;
      const isBoBell = side === "right" && ti === 2 && i === 2;
      const bell = new THREE.Mesh(
        new THREE.CylinderGeometry(
          isBoBell ? tier.bellR * 0.92 : tier.bellR * 0.6 * sizeScale,
          isBoBell ? tier.bellR * 1.02 : tier.bellR * sizeScale,
          isBoBell ? tier.bellH * 1.15 : tier.bellH * sizeScale,
          6
        ),
        paperMat(isBoBell ? 0x998766 : ti === 2 ? 0x7b6d52 : 0x8d7d5f, {
          roughness: 0.74,
          metalness: 0.16,
        })
      );
      bell.position.set(bx, tier.y - (tier.bellH * sizeScale) * 0.56 - 0.05, 0);
      if (ti === 2 && !isBoBell) bell.rotation.x = 0.08;
      arm.add(bell);
    }
  });

  g.add(arm);

  // Dark architectural overhead gallery track beam on thin brass stems
  const track = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.09, 0.12), paperMat(0x23201d));
  track.position.set(dir * 2.25, 2.86, -1.65);
  g.add(track);
  [dir * 0.85, dir * 3.65].forEach((sx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.86, 6), paperMat(0x3a322a));
    col.position.set(sx, 1.43, -1.65);
    g.add(col);
  });

  tagHotspot(g, "chimes");
  return { group: g, arm };
}

// 2. PURE 3D FOLDED-PAPER 越王勾践剑 (Left Page Hero — 100% Folded Atlas Paper Craft!)
export function createPaperSwordHero3D() {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.24, 1.18), paperMat(0x282624));
  base.position.y = 0.12;
  g.add(base);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.045, 1.24), paperMat(0xdcb45c));
  trim.position.y = 0.25;
  g.add(trim);

  [-1.08, 0.96].forEach((rx) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.28), paperMat(0x8e2c22));
    bracket.position.set(rx, 0.54, 0);
    g.add(bracket);
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.32), paperMat(0xdcb45c));
    notch.position.set(rx, 0.82, 0);
    g.add(notch);
  });

  const sword = new THREE.Group();
  sword.position.set(0.05, 0.96, 0.02);
  sword.rotation.z = 0.04;

  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.08, 8), paperMat(0xcfa64e));
  pommel.rotation.z = Math.PI / 2;
  pommel.position.x = -1.66;
  sword.add(pommel);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.56, 6), paperMat(0x524634));
  grip.rotation.z = Math.PI / 2;
  grip.position.x = -1.34;
  sword.add(grip);
  [-1.44, -1.24].forEach((gx) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.04, 6), paperMat(0xdcb45c));
    ring.rotation.z = Math.PI / 2;
    ring.position.x = gx;
    sword.add(ring);
  });

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.14), paperMat(0xc49c46));
  guard.position.x = -1.02;
  sword.add(guard);
  [-0.08, 0.08].forEach((gy) => {
    const gem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.165), paperMat(gy > 0 ? 0x3a9eb0 : 0x265b9c));
    gem.position.set(-1.02, gy, 0);
    sword.add(gem);
  });

  const bladeLen = 2.45;
  const bladeBody = new THREE.Mesh(
    new THREE.BoxGeometry(bladeLen, 0.25, 0.055),
    paperMat(0xc69f54, { roughness: 0.72, metalness: 0.18 })
  );
  bladeBody.position.x = 0.26;
  sword.add(bladeBody);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(bladeLen + 0.08, 0.055, 0.095), paperMat(0xe2be6b));
  ridge.position.x = 0.26;
  sword.add(ridge);

  for (let i = 0; i < 11; i++) {
    const dx = -0.78 + i * 0.2;
    const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.068), paperMat(0x403526));
    diamond.position.set(dx, 0, 0);
    diamond.rotation.z = Math.PI / 4;
    sword.add(diamond);
  }

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.135, 0.44, 4),
    paperMat(0xd4ad5c, { roughness: 0.7, metalness: 0.2 })
  );
  tip.rotation.z = -Math.PI / 2;
  tip.rotation.x = Math.PI / 4;
  tip.scale.set(1, 1, 0.35);
  tip.position.x = 1.68;
  sword.add(tip);

  g.add(sword);
  tagHotspot(g, "sword");
  return g;
}

// 3. MINIATURE 3D FOLDED-PAPER 越王勾践剑 EXHIBITION HALL
export function createSwordHallMiniature3D() {
  const root = new THREE.Group();
  const g = new THREE.Group();
  const scale = 0.84;
  root.position.set(2.69, 0, -0.93);
  root.scale.setScalar(scale);
  root.add(g);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.08, 0.06, 20),
    paperMat(0x363432)
  );
  floor.position.y = 0.03;
  g.add(floor);

  const wallSegs = 9;
  const radius = 1.92;
  const wallH = 1.95;
  const wallHinges = [];
  function mountWall(ang, ...parts) {
    const hingeBase = new THREE.Group();
    hingeBase.position.set(Math.cos(ang) * radius, 0.06, Math.sin(ang) * radius);
    hingeBase.rotation.y = -ang + Math.PI / 2;
    const hinge = new THREE.Group();
    hingeBase.add(hinge);
    g.add(hingeBase);
    for (const part of parts) hinge.attach(part);
    wallHinges.push(hinge);
  }

  for (let i = 0; i < wallSegs; i++) {
    if (i === 7) continue;
    const ang = -Math.PI * 0.92 + (i / (wallSegs - 1)) * Math.PI * 0.84;
    const isWoodWall = i <= 2;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, wallH, 0.1),
      paperMat(isWoodWall ? 0x9c6d42 : 0x5c6264)
    );
    seg.position.set(Math.cos(ang) * radius, wallH / 2 + 0.05, Math.sin(ang) * radius);
    seg.rotation.y = -ang + Math.PI / 2;
    g.add(seg);
    const wallParts = [seg];

    if (i === 1) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.62, 0.04), paperMat(0x232220));
      board.position.set(Math.cos(ang) * (radius - 0.08), 1.05, Math.sin(ang) * (radius - 0.08));
      board.rotation.y = -ang + Math.PI / 2;
      g.add(board);
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.045, 0.05), paperMat(0xeadcc0));
      line.position.set(Math.cos(ang) * (radius - 0.1), 1.08, Math.sin(ang) * (radius - 0.1));
      line.rotation.y = -ang + Math.PI / 2;
      g.add(line);
      wallParts.push(board, line);
    }
    if (i === 6) {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 384;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#373e40";
      ctx.fillRect(0, 0, 256, 384);
      ctx.strokeStyle = "#565b59";
      for (let y = 0; y <= 392; y += 10) {
        for (let x = (y % 20) - 10; x <= 256; x += 20) {
          ctx.beginPath();
          ctx.moveTo(x - 10, y);
          ctx.lineTo(x, y - 10);
          ctx.lineTo(x + 10, y);
          ctx.lineTo(x, y + 10);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.fillStyle = "#e4c58b";
      ctx.font = '700 38px "Noto Serif SC", serif';
      ctx.textAlign = "center";
      ctx.fillText("越王勾践剑", 128, 188);
      const print = new THREE.CanvasTexture(canvas);
      print.colorSpace = THREE.SRGBColorSpace;
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.64, 1.52),
        new THREE.MeshStandardMaterial({ map: print, roughness: 0.92 })
      );
      panel.rotation.y = Math.PI;
      panel.position.z = -0.051;
      seg.add(panel);
    }
    mountWall(ang, ...wallParts);
  }

  const doorAng = -Math.PI * 0.92 + (7 / (wallSegs - 1)) * Math.PI * 0.84;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.34, 0.12), paperMat(0x5c6264));
  lintel.position.set(Math.cos(doorAng) * radius, wallH - 0.12, Math.sin(doorAng) * radius);
  lintel.rotation.y = -doorAng + Math.PI / 2;
  g.add(lintel);
  mountWall(doorAng, lintel);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.025, 6, 20),
    paperMat(0xd6c8ac)
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 2.02;
  g.add(ring);

  const tower = new THREE.Group();
  tower.position.set(0, 0.06, 0.1);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.68), paperMat(0x242628));
  plinth.position.y = 0.22;
  tower.add(plinth);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 1.24, 0.66),
    new THREE.MeshStandardMaterial({
      color: 0xdff0f2,
      transparent: true,
      opacity: 0.26,
      roughness: 0.18,
      depthWrite: false,
    })
  );
  glass.position.y = 0.44 + 0.62;
  tower.add(glass);
  [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]].forEach(([sx, sz]) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.24, 0.022), paperMat(0x222426));
    strut.position.set(sx, 0.44 + 0.62, sz);
    tower.add(strut);
  });
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 0.7), paperMat(0x242628));
  cap.position.y = 1.71;
  tower.add(cap);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), paperMat(0x282828));
  stem.position.y = 0.58;
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.24), paperMat(0x282828));
  tray.position.y = 0.72;
  const miniSword = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.032, 0.045), paperMat(0xe5c062));
  miniSword.position.y = 0.76;
  tower.add(stem, tray, miniSword);
  g.add(tower);

  const visitors = [
    { x: -0.95, z: 0.85, ry: Math.PI * 0.72, coat: 0x3b6a7a, pose: "camera", bag: true },
    { x: 0.88, z: 0.78, ry: -Math.PI * 0.74, coat: 0xc46b45, pose: "pointing" },
    { x: 0.42, z: 1.18, ry: Math.PI * 1.06, coat: 0x62805e, pose: "child" },
    { x: -1.15, z: -0.35, ry: Math.PI * 0.45, coat: 0x564d75, pose: "standing" },
  ];
  const visitorHinges = visitors.map((v) => {
    const p = createPaperVisitor({ coat: v.coat, pose: v.pose, bag: Boolean(v.bag), scale: 0.82 });
    p.position.set(v.x, 0.06, v.z);
    p.rotation.y = v.ry;
    g.add(p);
    return p;
  });

  function setOpen(amount) {
    const rise = THREE.MathUtils.smoothstep(amount, 0, 1);
    for (const [i, hinge] of wallHinges.entries()) {
      hinge.rotation.x = -(1 - rise) * Math.PI / 2;
      hinge.position.y = (1 - rise) * i * 0.008;
    }
    ring.position.y = THREE.MathUtils.lerp(0.19, 2.02, rise);
    tower.scale.y = THREE.MathUtils.lerp(0.055, 1, rise);
    for (const visitor of visitorHinges) {
      visitor.rotation.order = "YXZ";
      visitor.rotation.x = (1 - rise) * Math.PI * 0.42;
      visitor.scale.y = THREE.MathUtils.lerp(0.4, 1, rise);
    }
  }

  tagHotspot(g, "sword");
  return { root, setOpen };
}

// 4. PURE 3D FOLDED-PAPER 元青花四爱图梅瓶 (Left Page Hero — 100% Folded Atlas Paper Craft!)
export function createPaperMeipingVaseHero3D() {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.26, 8), paperMat(0xcac4b8));
  base.position.y = 0.13;
  g.add(base);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.07, 8), paperMat(0xfaf5ea));
  top.position.y = 0.29;
  g.add(top);

  const whiteMat = paperMat(0xf4f2ec, { roughness: 0.82 });
  const cobaltMat = paperMat(0x224c8a, { roughness: 0.84 });
  const deepBlueMat = paperMat(0x1b3b6e, { roughness: 0.86 });

  const segs = 10;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.44, segs), cobaltMat);
  foot.position.y = 0.54;
  g.add(foot);
  const lowerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.42, 0.48, segs), whiteMat);
  lowerBody.position.y = 1.0;
  g.add(lowerBody);
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 0.62, segs), whiteMat);
  belly.position.y = 1.55;
  g.add(belly);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.05), cobaltMat);
    panel.position.set(Math.sin(a) * 0.61, 1.55, Math.cos(a) * 0.61);
    panel.rotation.y = a;
    g.add(panel);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.06), whiteMat);
    inner.position.set(Math.sin(a) * 0.615, 1.55, Math.cos(a) * 0.615);
    inner.rotation.y = a;
    g.add(inner);
    const motif = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), deepBlueMat);
    motif.position.set(Math.sin(a) * 0.64, 1.55, Math.cos(a) * 0.64);
    motif.scale.set(1, 1.2, 0.45);
    motif.rotation.y = a;
    g.add(motif);
  }
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.68, 0.38, segs), cobaltMat);
  shoulder.position.y = 2.05;
  g.add(shoulder);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.18, segs), whiteMat);
  neck.position.y = 2.32;
  g.add(neck);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.07, segs), deepBlueMat);
  lip.position.y = 2.43;
  g.add(lip);

  tagHotspot(g, "vase");
  return g;
}

// 5. MINIATURE 3D FOLDED-PAPER 元青花四爱图梅瓶 EXHIBITION HALL (Right Page — 1:1 to 元青花四爱图梅瓶展厅.jpg!)
export function createVaseHallMiniature3D() {
  const g = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.06, 3.65), paperMat(0x9a9791));
  floor.position.set(0, 0.03, 0.05);
  g.add(floor);

  const cLeft = document.createElement("canvas");
  cLeft.width = 512; cLeft.height = 256;
  const ctxL = cLeft.getContext("2d");
  ctxL.fillStyle = "#f2efe6";
  ctxL.fillRect(0, 0, 512, 256);
  ctxL.fillStyle = "#2b2a28";
  ctxL.font = '700 26px "Noto Serif SC", serif';
  ctxL.textAlign = "center";
  ctxL.fillText("元青花四爱图梅瓶", 256, 72);
  ctxL.fillStyle = "#6e6b64";
  ctxL.font = '400 11px "Georgia", serif';
  ctxL.fillText("Blue-and-white Prunus Vase with Pattern of Four Loves", 256, 94);
  const titles = ["王羲之爱兰", "陶渊明爱菊", "周敦颐爱莲", "林和靖爱梅鹤"];
  for (let i = 0; i < 4; i++) {
    const cx = 104 + i * 102;
    ctxL.fillStyle = "#224c8a";
    ctxL.beginPath();
    ctxL.arc(cx, 152, 32, 0, Math.PI * 2);
    ctxL.fill();
    ctxL.fillStyle = "#eef2f6";
    ctxL.beginPath();
    ctxL.arc(cx, 152, 23, 0, Math.PI * 2);
    ctxL.fill();
    ctxL.fillStyle = "#224c8a";
    ctxL.beginPath();
    ctxL.arc(cx, 152, 11, 0, Math.PI * 2);
    ctxL.fill();
    ctxL.fillStyle = "#4d4a44";
    ctxL.font = '500 12px "Noto Sans SC", sans-serif';
    ctxL.fillText(titles[i], cx, 202);
  }
  const leftWallTex = new THREE.CanvasTexture(cLeft);
  leftWallTex.colorSpace = THREE.SRGBColorSpace;

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 2.0, 0.1),
    [
      paperMat(0xf0ece2), paperMat(0xf0ece2), paperMat(0xf0ece2), paperMat(0xf0ece2),
      new THREE.MeshStandardMaterial({ map: leftWallTex, roughness: 0.92 }),
      paperMat(0xf0ece2),
    ]
  );
  leftWall.position.set(-0.72, 1.06, -1.62);
  leftWall.rotation.y = 0.22;
  g.add(leftWall);

  const cRight = document.createElement("canvas");
  cRight.width = 256; cRight.height = 256;
  const ctxR = cRight.getContext("2d");
  ctxR.fillStyle = "#f2efe6";
  ctxR.fillRect(0, 0, 256, 256);
  ctxR.fillStyle = "rgba(150, 146, 136, 0.55)";
  ctxR.font = '700 44px "Noto Serif SC", serif';
  ctxR.textAlign = "center";
  ctxR.fillText("元", 128, 86);
  ctxR.fillText("青", 128, 142);
  ctxR.fillText("花", 128, 198);
  const rightWallTex = new THREE.CanvasTexture(cRight);
  rightWallTex.colorSpace = THREE.SRGBColorSpace;

  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 2.0, 0.1),
    [
      paperMat(0xf0ece2), paperMat(0xf0ece2), paperMat(0xf0ece2), paperMat(0xf0ece2),
      new THREE.MeshStandardMaterial({ map: rightWallTex, roughness: 0.92 }),
      paperMat(0xf0ece2),
    ]
  );
  rightWall.position.set(1.22, 1.06, -1.02);
  rightWall.rotation.y = -0.62;
  g.add(rightWall);

  const tower = new THREE.Group();
  tower.position.set(0.05, 0.06, 0.08);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.72), paperMat(0xc8c5be));
  plinth.position.y = 0.21;
  tower.add(plinth);
  const lowerGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.36, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xe6f2f5, transparent: true, opacity: 0.24, roughness: 0.18, depthWrite: false })
  );
  lowerGlass.position.y = 0.6;
  tower.add(lowerGlass);
  const litShelf = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.055, 0.7),
    paperMat(0xfaf8f2, { emissive: 0xffffff, emissiveIntensity: 0.22 })
  );
  litShelf.position.y = 0.8;
  tower.add(litShelf);
  const upperGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 1.02, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xe6f2f5, transparent: true, opacity: 0.24, roughness: 0.18, depthWrite: false })
  );
  upperGlass.position.y = 1.34;
  tower.add(upperGlass);
  [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([sx, sz]) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.42, 0.02), paperMat(0x8c8a84));
    strut.position.set(sx, 1.13, sz);
    tower.add(strut);
  });
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.72), paperMat(0xb8b5ae));
  topCap.position.y = 1.86;
  tower.add(topCap);

  const miniFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.12, 8), paperMat(0x224c8a));
  miniFoot.position.y = 0.89;
  const miniBelly = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.085, 0.18, 8), paperMat(0xf4f4f0));
  miniBelly.position.y = 1.04;
  const miniBand = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.1, 0.08, 8), paperMat(0x224c8a));
  miniBand.position.y = 1.07;
  const miniNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.06, 8), paperMat(0x224c8a));
  miniNeck.position.y = 1.16;
  tower.add(miniFoot, miniBelly, miniBand, miniNeck);
  g.add(tower);

  const visitors = [
    { x: -0.92, z: 0.85, ry: Math.PI * 0.74, coat: 0x2c4b70, pose: "camera" },
    { x: 0.96, z: 0.82, ry: -Math.PI * 0.75, coat: 0xd49b46, pose: "standing", bag: true },
    { x: 1.28, z: 0.72, ry: -Math.PI * 0.82, coat: 0xa34852, pose: "child" },
    { x: -1.18, z: -0.58, ry: Math.PI * 0.94, coat: 0x5c7a59, pose: "pointing" },
  ];
  visitors.forEach((v) => {
    const p = createPaperVisitor({ coat: v.coat, pose: v.pose, bag: Boolean(v.bag), scale: 0.82 });
    p.position.set(v.x, 0.06, v.z);
    p.rotation.y = v.ry;
    g.add(p);
  });

  tagHotspot(g, "vase");
  return g;
}
