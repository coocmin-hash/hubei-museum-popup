import * as THREE from "three";
import { getPaperGrainBump } from "./paper3d.js";

// =========================================================
// PAPER THEATRE THICK DIE-CUT CARDSTOCK + INDEPENDENT FOLD HINGES
// (Inspired by 13440673138367101.mp4 — zero chunky 3D modeling!)
// =========================================================

export function hingeFoldCurve(t) {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  if (c === 0 || c === 1) return c;
  // Proportional smoothstep so hinges visibly fold half-way at t=0.5 (never stuck upright!)
  return c * c * (3 - 2 * c);
}

// Create a thick, multi-layered die-cut cardstock standee with cream cut edges,
// ivory paper back, and a flat folded glue-tab along the bottom hinge!
export function createThickCardstock(tex, w, h, {
  hotspot = null,
  thickness = 0.036,
  tabWidth = null,
  edgeColor = 0xf2e8d4,
  backColor = 0xede2cc,
  alphaTest = 0.32,
  borderScale = 1.03,
  alignBackPrint = false,
} = {}) {
  const g = new THREE.Group();
  const bump = getPaperGrainBump();

  // 1. Subtle cream cardstock cut-edge stack (3 thin offset slices so side thickness reads as real paperboard!)
  const slices = 3;
  for (let i = 0; i < slices; i++) {
    const zOff = -thickness * 0.5 + (i / (slices - 1)) * thickness * 0.72;
    const edgeMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: edgeColor,
      emissive: new THREE.Color(edgeColor),
      emissiveIntensity: 0.24,
      transparent: true,
      alphaTest,
      roughness: 0.96,
      bumpMap: bump,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
    });
    const edgeMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w * borderScale, h * borderScale),
      edgeMat
    );
    edgeMesh.position.set(0, h / 2, zOff);
    edgeMesh.castShadow = i === 1;
    edgeMesh.receiveShadow = true;
    g.add(edgeMesh);
  }

  // 2. Crisp printed/illustrated front cardstock face
  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest,
    roughness: 0.9,
    metalness: 0.0,
    bumpMap: bump,
    bumpScale: 0.014,
  });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat);
  front.position.set(0, h / 2, thickness * 0.5 + 0.003);
  front.castShadow = true;
  front.receiveShadow = true;
  g.add(front);

  // 3. Warm ivory cotton-paper back face (clean paper feel during mid-turn & 360° orbit!)
  const backMat = new THREE.MeshStandardMaterial({
    map: tex,
    color: backColor,
    emissive: new THREE.Color(0x524534),
    emissiveIntensity: 0.12,
    transparent: true,
    alphaTest,
    roughness: 0.95,
    bumpMap: bump,
    bumpScale: 0.016,
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat);
  if (alignBackPrint) {
    const uv = back.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  }
  back.rotation.y = Math.PI;
  back.position.set(0, h / 2, -thickness * 0.5 - 0.003);
  back.receiveShadow = true;
  g.add(back);

  // 4. Tiny folded cardstock glue-tab at bottom hinge line
  const tw = tabWidth ?? Math.min(w * 0.52, 0.72);
  const tab = new THREE.Mesh(
    new THREE.BoxGeometry(tw, 0.01, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xe6dac2, roughness: 0.95 })
  );
  tab.position.set(0, 0.005, -0.06);
  g.add(tab);

  if (hotspot) {
    g.userData.hotspotRoot = `${hotspot}:${g.uuid}`;
    g.traverse((o) => {
      if (o.isMesh) o.userData.hotspot = hotspot;
    });
  }
  return g;
}

// Helper: Mount a cardstock piece on its OWN independent bottom fold-hinge!
// Folds completely flat (-PI/2) flush onto the page when closed, springs upright (0) when open.
export function createHingeManager() {
  const hinges = [];

  function mount(parent, cardObj, {
    x = 0,
    z = 0,
    rotY = 0,
    phase = 0,
    stackIdx = 0, // tiny Y offset so flat-folded cards never z-fight!
    foldBackward = true, // true: folds flat toward -Z (back); false: folds toward +Z (front)
    wander = 1, // tourist stroll radius multiplier
    grounded = false,
  } = {}) {
    const anchor = new THREE.Group();
    anchor.position.set(x, 0.006 + stackIdx * 0.005, z);
    anchor.rotation.y = rotY;

    const hinge = new THREE.Group();
    hinge.add(cardObj);
    anchor.add(hinge);
    parent.add(anchor);

    const isTourist = Boolean(cardObj.userData.isTourist);
    const inward = Math.abs(z) > 1.1 ? z > 0 : foldBackward || isTourist;
    const flatAngle = inward ? -Math.PI / 2 + 0.015 : Math.PI / 2 - 0.015;
    const openHeight = anchor.position.y;
    hinges.push({ anchor, hinge, isTourist, grounded, openHeight, phase, flatAngle });
    if (cardObj.userData.isTourist) {
      walkers.push({
        anchor, card: cardObj, baseX: x, baseZ: z, baseRotY: rotY,
        x: 0, z: 0, tx: 0, tz: 0, yaw: 0, bob: 0, roll: 0, step: Math.random() * 6,
        pause: 0.4 + Math.random() * 2.2, seed: Math.random() * 10,
        speed: (0.11 + Math.random() * 0.07) * Math.max(0.5, wander), wander, grounded,
      });
    }
    return { anchor, hinge };
  }

  // Tourists stroll within a small radius of their spot, pausing to look at the exhibit
  const walkers = [];
  const WANDER_X = 0.26;
  const WANDER_Z = 0.16;
  let lastTime = performance.now();
  let clock = 0;

  function updateWalkers(t) {
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    clock += dt;
    const u = THREE.MathUtils.clamp((t - 0.9) / 0.1, 0, 1);
    const walkAmt = u * u * (3 - 2 * u);
    const k = 1 - Math.exp(-dt * 6);

    for (const w of walkers) {
      let yawGoal = 0;
      let bobGoal = 0;
      let rollGoal = 0;
      if (walkAmt > 0.01) {
        if (w.pause > 0) {
          w.pause -= dt;
          yawGoal = Math.sin(clock * 0.7 + w.seed) * 0.16;
          if (w.pause <= 0) {
            w.tx = (Math.random() * 2 - 1) * WANDER_X * w.wander;
            w.tz = (Math.random() * 2 - 1) * WANDER_Z * w.wander;
          }
        } else {
          const dx = w.tx - w.x;
          const dz = w.tz - w.z;
          const dist = Math.hypot(dx, dz);
          const stepLen = w.speed * dt;
          if (dist <= stepLen) {
            w.x = w.tx;
            w.z = w.tz;
            w.pause = 1.4 + Math.random() * 3.2;
          } else {
            w.x += (dx / dist) * stepLen;
            w.z += (dz / dist) * stepLen;
            w.step += dt * 11;
            yawGoal = (dx / dist) * 0.32;
            bobGoal = Math.abs(Math.sin(w.step)) * 0.028 * Math.max(0.5, w.wander);
            rollGoal = Math.sin(w.step) * 0.07;
          }
        }
      }
      w.yaw += (yawGoal - w.yaw) * k;
      w.bob += (bobGoal - w.bob) * Math.min(1, k * 2.5);
      w.roll += (rollGoal - w.roll) * Math.min(1, k * 2.5);
      w.anchor.position.x = w.baseX + w.x * walkAmt;
      w.anchor.position.z = w.baseZ + w.z * walkAmt;
      w.anchor.rotation.y = w.baseRotY + w.yaw * walkAmt;
      w.card.position.y = w.grounded ? 0 : w.bob * walkAmt;
      w.card.rotation.z = w.roll * walkAmt;
    }
  }

  function update(openAmount, pack = THREE.MathUtils.smoothstep(openAmount, 0, 0.22)) {
    const t = THREE.MathUtils.clamp(openAmount, 0, 1);
    if (walkers.length) updateWalkers(t);
    for (const h of hinges) {
      // Stagger slightly per element so hinges ripple open/closed independently without interfering
      const start = h.phase * 0.28;
      const localT = THREE.MathUtils.clamp((t - start) / (1 - start), 0, 1);
      const lift = hingeFoldCurve(localT);
      h.hinge.rotation.x = THREE.MathUtils.lerp(h.flatAngle, 0, lift);
      h.hinge.scale.setScalar(pack);
      if (h.grounded) h.anchor.position.y = 0.006 * pack;
      else if (h.isTourist) h.anchor.position.y = THREE.MathUtils.lerp(0.016 + h.openHeight * 0.15, h.openHeight, lift);
    }
  }

  return { mount, update };
}

function makeCanvasTex(w, h, drawFn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Helper: Draw a subtle cream die-cut cardstock outline around a custom path
function fillWithCreamBorder(ctx, drawShape, fillFn, borderW = 14) {
  ctx.save();
  drawShape();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "#f4ecdc";
  ctx.lineWidth = borderW;
  ctx.stroke();
  ctx.fillStyle = "#f4ecdc";
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawShape();
  ctx.clip();
  fillFn();
  ctx.restore();
}

// =========================================================
// 1. HAND-ILLUSTRATED FLAT DIE-CUT MUSEUM TOURIST CARD (纸艺小人游客)
// =========================================================
export function createPaperTouristCard({
  coat = "#3b6a7a",
  accent = "#e8d5b0",
  pants = "#332e2a",
  pose = "standing", // standing | camera | pointing | child
  scale = 1.0,
} = {}) {
  const isChild = pose === "child";
  const tex = makeCanvasTex(220, 340, (ctx, w, h) => {
    const cx = w / 2;
    const drawSilhouette = () => {
      ctx.beginPath();
      // Head
      ctx.arc(cx, 72, 27, 0, Math.PI * 2);
      // Shoulders + flared paper coat
      ctx.moveTo(cx - 34, 112);
      ctx.lineTo(cx + 34, 112);
      ctx.lineTo(cx + 46, 232);
      ctx.lineTo(cx - 46, 232);
      ctx.closePath();
      // Legs
      ctx.rect(cx - 28, 228, 22, 92);
      ctx.rect(cx + 6, 228, 22, 92);
      if (pose === "camera") {
        ctx.rect(cx - 46, 108, 22, 48);
        ctx.rect(cx + 24, 108, 22, 48);
      } else if (pose === "pointing") {
        ctx.moveTo(cx + 30, 118);
        ctx.lineTo(cx + 82, 86);
        ctx.lineTo(cx + 88, 104);
        ctx.lineTo(cx + 34, 140);
        ctx.closePath();
      }
    };

    fillWithCreamBorder(ctx, drawSilhouette, () => {
      // Legs & shoes
      ctx.fillStyle = pants;
      ctx.fillRect(cx - 28, 228, 22, 82);
      ctx.fillRect(cx + 6, 228, 22, 82);
      ctx.fillStyle = "#221c18";
      ctx.fillRect(cx - 30, 304, 26, 16);
      ctx.fillRect(cx + 4, 304, 26, 16);

      // Coat body with painterly cardstock shading
      const grad = ctx.createLinearGradient(cx - 44, 110, cx + 44, 230);
      grad.addColorStop(0, coat);
      grad.addColorStop(1, "#262220");
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(cx - 34, 112);
      ctx.lineTo(cx + 34, 112);
      ctx.lineTo(cx + 46, 232);
      ctx.lineTo(cx - 46, 232);
      ctx.closePath();
      ctx.fill();

      // Subtle paper fold center crease on coat
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.beginPath();
      ctx.moveTo(cx, 112);
      ctx.lineTo(cx + 34, 112);
      ctx.lineTo(cx + 46, 232);
      ctx.lineTo(cx, 232);
      ctx.closePath();
      ctx.fill();

      // Collar / scarf
      ctx.fillStyle = accent;
      ctx.fillRect(cx - 22, 108, 44, 16);

      // Backpack strap or tote detail
      ctx.strokeStyle = "#c88948";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 24, 112);
      ctx.lineTo(cx + 22, 202);
      ctx.stroke();

      // Pointing arm
      if (pose === "pointing") {
        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.moveTo(cx + 30, 118);
        ctx.lineTo(cx + 82, 86);
        ctx.lineTo(cx + 88, 104);
        ctx.lineTo(cx + 34, 140);
        ctx.closePath();
        ctx.fill();
      }

      // Head + dark hair bob (back/three-quarter view facing the exhibit!)
      ctx.fillStyle = "#f2cfb0";
      ctx.beginPath();
      ctx.arc(cx, 74, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2b211c";
      ctx.beginPath();
      ctx.arc(cx, 68, 26, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(cx + 24, 84);
      ctx.lineTo(cx - 24, 84);
      ctx.closePath();
      ctx.fill();

      // Camera held up
      if (pose === "camera") {
        ctx.fillStyle = "#222428";
        ctx.fillRect(cx - 20, 72, 40, 24);
        ctx.fillStyle = "#7baab8";
        ctx.beginPath();
        ctx.arc(cx, 84, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 18);

    // Fine ink outline for handcrafted storybook finish
    ctx.strokeStyle = "rgba(42, 30, 22, 0.35)";
    ctx.lineWidth = 2.5;
    drawSilhouette();
    ctx.stroke();
  });

  const w = (isChild ? 0.44 : 0.6) * scale;
  const h = (isChild ? 0.68 : 0.94) * scale;
  const card = createThickCardstock(tex, w, h, { thickness: 0.026, tabWidth: 0.24, borderScale: 1.02 });
  card.userData.isTourist = true;
  return card;
}

// =========================================================
// 2. FLAT DIE-CUT VELVET-ROPE STANCHION & NAMEPLATE CARDS
// =========================================================
export function createStanchionCard(width = 2.4, ropeColor = "#8e2c22") {
  const tex = makeCanvasTex(512, 128, (ctx, w, h) => {
    const drawPosts = () => {
      ctx.beginPath();
      ctx.rect(24, 24, 22, 98);
      ctx.rect(w - 46, 24, 22, 98);
      ctx.rect(12, 108, 46, 14);
      ctx.rect(w - 58, 108, 46, 14);
      ctx.moveTo(35, 36);
      ctx.quadraticCurveTo(w / 2, 92, w - 35, 36);
      ctx.lineTo(w - 35, 52);
      ctx.quadraticCurveTo(w / 2, 108, 35, 52);
      ctx.closePath();
    };
    fillWithCreamBorder(ctx, drawPosts, () => {
      ctx.fillStyle = "#d4ad58";
      ctx.fillRect(24, 24, 22, 98);
      ctx.fillRect(w - 46, 24, 22, 98);
      ctx.fillRect(12, 108, 46, 14);
      ctx.fillRect(w - 58, 108, 46, 14);
      ctx.fillStyle = ropeColor;
      ctx.beginPath();
      ctx.moveTo(35, 36);
      ctx.quadraticCurveTo(w / 2, 92, w - 35, 36);
      ctx.lineTo(w - 35, 52);
      ctx.quadraticCurveTo(w / 2, 108, 35, 52);
      ctx.closePath();
      ctx.fill();
    }, 10);
  });
  return createThickCardstock(tex, width, 0.48, { thickness: 0.022, borderScale: 1.01 });
}

export function createNameplateCard(title, subtitle = "湖北省博物馆 · 镇馆之宝", hotspot = null) {
  const tex = makeCanvasTex(420, 200, (ctx, w, h) => {
    const drawShape = () => {
      ctx.beginPath();
      ctx.roundRect(18, 16, w - 36, 124, 10);
      ctx.rect(w / 2 - 14, 138, 28, 52);
      ctx.rect(w / 2 - 54, 178, 108, 14);
    };
    fillWithCreamBorder(ctx, drawShape, () => {
      ctx.fillStyle = "#47372a";
      ctx.fillRect(w / 2 - 14, 138, 28, 52);
      ctx.fillRect(w / 2 - 54, 178, 108, 14);
      ctx.fillStyle = "#f7efe0";
      ctx.fillRect(18, 16, w - 36, 124);
      ctx.strokeStyle = "#9e773e";
      ctx.lineWidth = 6;
      ctx.strokeRect(28, 26, w - 56, 104);
      ctx.fillStyle = "#2b1b10";
      const fs = title.length > 5 ? 34 : 42;
      ctx.font = `700 ${fs}px "Noto Serif SC", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, w / 2, 66);
      ctx.fillStyle = "#7a5b3c";
      ctx.font = '500 20px "Noto Sans SC", sans-serif';
      ctx.fillText(subtitle, w / 2, 108);
    }, 12);
  });
  return createThickCardstock(tex, 1.15, 0.56, { hotspot, thickness: 0.026, tabWidth: 0.36 });
}

// =========================================================
// 3. SPREAD 2: CHIMES HALL ARCHITECTURAL BACKDROP CARD
// =========================================================
export function createChimesBackdropCard(side = "left") {
  const tex = makeCanvasTex(760, 440, (ctx, w, h) => {
    const drawShape = () => {
      ctx.beginPath();
      ctx.moveTo(16, h - 10);
      ctx.lineTo(16, 46);
      ctx.lineTo(w - 16, 46);
      ctx.lineTo(w - 16, h - 10);
      ctx.closePath();
    };
    fillWithCreamBorder(ctx, drawShape, () => {
      // Dark architectural hall ceiling + warm timber paneling (from 曾侯乙编钟展厅.jpg!)
      const bg = ctx.createLinearGradient(0, 46, 0, h);
      bg.addColorStop(0, "#241d17");
      bg.addColorStop(0.45, "#3a2e22");
      bg.addColorStop(1, "#5c201e");
      ctx.fillStyle = bg;
      ctx.fillRect(16, 46, w - 32, h - 56);

      // Architectural timber slats + overhead spotlight track
      ctx.fillStyle = "#1c1815";
      ctx.fillRect(16, 78, w - 32, 26);
      for (let x = 52; x < w - 50; x += 68) {
        ctx.fillStyle = "#f2dfaa";
        ctx.beginPath();
        ctx.arc(x, 108, 7, 0, Math.PI * 2);
        ctx.fill();
        const cone = ctx.createRadialGradient(x, 114, 4, x, 240, 130);
        cone.addColorStop(0, "rgba(255, 232, 175, 0.22)");
        cone.addColorStop(1, "rgba(255, 232, 175, 0)");
        ctx.fillStyle = cone;
        ctx.fillRect(x - 110, 108, 220, 260);
      }

      // Subtle museum wall graphics on outer edge
      ctx.fillStyle = "rgba(235, 224, 200, 0.16)";
      if (side === "left") {
        ctx.fillRect(54, 190, 140, 110);
      } else {
        ctx.fillRect(w - 194, 190, 140, 110);
      }
    }, 14);
  });
  return createThickCardstock(tex, 4.4, 2.55, { hotspot: "chimes", thickness: 0.036 });
}

// =========================================================
// 4. SPREAD 3: SWORD PEDESTAL CARD + REAL SWORD HALL PAPER THEATRE CARDS
// =========================================================
export function createSwordCradleCard() {
  const tex = makeCanvasTex(760, 240, (ctx, w, h) => {
    const drawShape = () => {
      ctx.beginPath();
      ctx.roundRect(18, 128, w - 36, 98, 8);
      ctx.rect(162, 28, 34, 104);
      ctx.rect(w - 196, 28, 34, 104);
    };
    fillWithCreamBorder(ctx, drawShape, () => {
      ctx.fillStyle = "#8e2c22";
      ctx.fillRect(162, 28, 34, 104);
      ctx.fillRect(w - 196, 28, 34, 104);
      ctx.fillStyle = "#dfb860";
      ctx.fillRect(156, 26, 46, 14);
      ctx.fillRect(w - 202, 26, 46, 14);
      ctx.fillStyle = "#2b2724";
      ctx.fillRect(18, 128, w - 36, 98);
      ctx.fillStyle = "#d9b25d";
      ctx.fillRect(18, 128, w - 36, 14);
      ctx.strokeStyle = "rgba(220, 184, 104, 0.45)";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 152, w - 72, 58);
    }, 14);
  });
  return createThickCardstock(tex, 3.65, 1.12, { hotspot: "sword", thickness: 0.034 });
}

// =========================================================
// 5. SPREAD 4: VASE PLINTH CARD + REAL VASE HALL PAPER THEATRE CARDS
// =========================================================
export function createVasePlinthCard() {
  const tex = makeCanvasTex(480, 200, (ctx, w, h) => {
    const drawShape = () => {
      ctx.beginPath();
      ctx.moveTo(46, 32);
      ctx.lineTo(w - 46, 32);
      ctx.lineTo(w - 18, 84);
      ctx.lineTo(w - 18, h - 16);
      ctx.lineTo(18, h - 16);
      ctx.lineTo(18, 84);
      ctx.closePath();
    };
    fillWithCreamBorder(ctx, drawShape, () => {
      ctx.fillStyle = "#224c8a";
      ctx.fillRect(18, 84, w - 36, h - 100);
      ctx.fillStyle = "#f4efe4";
      ctx.beginPath();
      ctx.moveTo(46, 32);
      ctx.lineTo(w - 46, 32);
      ctx.lineTo(w - 18, 84);
      ctx.lineTo(18, 84);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d9b86c";
      ctx.fillRect(18, 84, w - 36, 12);
    }, 12);
  });
  return createThickCardstock(tex, 1.95, 0.72, { hotspot: "vase", thickness: 0.032 });
}

// 1:1 Paper Theatre layered backdrop of 元青花四爱图梅瓶展厅.jpg!
export function createVaseHallBackCard() {
  const tex = makeCanvasTex(820, 520, (ctx, w, h) => {
    const drawShape = () => {
      ctx.beginPath();
      ctx.roundRect(20, 24, w - 40, h - 38, 10);
    };
    fillWithCreamBorder(ctx, drawShape, () => {
      // Minimalist warm-white L-shaped gallery corner walls
      ctx.fillStyle = "#f3f0e8";
      ctx.fillRect(20, 24, 490, 420);
      ctx.fillStyle = "#e8e4da";
      ctx.fillRect(510, 24, 290, 420);
      // Soft architectural corner seam
      ctx.strokeStyle = "rgba(120, 114, 104, 0.25)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(510, 24);
      ctx.lineTo(510, 444);
      ctx.stroke();

      // Overhead track light strip
      ctx.fillStyle = "#dcd7cc";
      ctx.fillRect(20, 24, w - 40, 34);
      for (let lx = 80; lx < w - 60; lx += 86) {
        ctx.fillStyle = "#b8b3a8";
        ctx.fillRect(lx, 36, 22, 14);
      }

      // Left wall: "元青花四爱图梅瓶" + 4 cobalt-blue Four-Loves round medallions!
      ctx.fillStyle = "#2b2a28";
      ctx.font = '700 28px "Noto Serif SC", serif';
      ctx.textAlign = "center";
      ctx.fillText("元青花四爱图梅瓶", 265, 146);
      ctx.fillStyle = "#7a756c";
      ctx.font = '400 12px "Georgia", serif';
      ctx.fillText("Blue-and-white Prunus Vase with Pattern of Four Loves", 265, 170);

      const titles = ["王羲之爱兰", "陶渊明爱菊", "周敦颐爱莲", "林和靖爱梅鹤"];
      for (let i = 0; i < 4; i++) {
        const cx = 104 + i * 108;
        ctx.fillStyle = "#224c8a";
        ctx.beginPath();
        ctx.arc(cx, 246, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#eef2f6";
        ctx.beginPath();
        ctx.arc(cx, 246, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#224c8a";
        ctx.beginPath();
        ctx.arc(cx, 246, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4d4a44";
        ctx.font = '500 14px "Noto Sans SC", sans-serif';
        ctx.fillText(titles[i], cx, 304);
      }

      // Right wall: subtle vertical relief "元青花"!
      ctx.fillStyle = "rgba(135, 130, 120, 0.56)";
      ctx.font = '700 46px "Noto Serif SC", serif';
      ctx.fillText("元", 655, 186);
      ctx.fillText("青", 655, 252);
      ctx.fillText("花", 655, 318);

      // Minimalist grey gallery stone floor strip
      ctx.fillStyle = "#96938c";
      ctx.fillRect(20, 444, w - 40, 64);
    }, 16);
  });
  const card = createThickCardstock(tex, 4.15, 2.55, { hotspot: "vase", thickness: 0.036 });
  const layers = card.children.filter((mesh) => mesh.geometry.type === "PlaneGeometry").map((mesh) => {
    const { width, height } = mesh.geometry.parameters;
    const facing = mesh.rotation.y === 0 ? 1 : -1;
    mesh.geometry.dispose();
    mesh.geometry = new THREE.PlaneGeometry(width, height, 2);
    const positions = mesh.geometry.attributes.position;
    const uv = mesh.geometry.attributes.uv;
    const crease = (510 / 820 - 0.5) * width;
    for (let i = 1; i < positions.count; i += 3) {
      positions.setX(i, crease * facing);
      uv.setX(i, 0.5 + crease * facing / width);
    }
    mesh.geometry.computeBoundingBox();
    return { mesh, positions, facing, crease, width };
  });
  let lastAngle = -1;
  function setCrease(open) {
    const angle = THREE.MathUtils.smoothstep(open, 0.56, 1) * 0.26;
    if (Math.abs(angle - lastAngle) < 0.0001) return;
    lastAngle = angle;
    for (const { mesh, positions, facing, crease, width } of layers) {
      const reach = width / 2 - crease;
      for (const i of facing > 0 ? [2, 5] : [0, 3]) {
        positions.setX(i, (crease + reach * Math.cos(angle)) * facing);
        positions.setZ(i, reach * Math.sin(angle) * facing);
      }
      positions.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
    }
  }
  return { card, setCrease };
}

// Hollow die-cut glass tower vitrine: only frame, shelf & plinth are paper, the glass is see-through!
export function createVaseTowerCard() {
  const W = 320, H = 540;
  const L = 44, T = 18, R = W - 44, B = H - 14;
  const SHELF_Y = 312;
  const drawCase = (ctx, vaseImg = null) => {
    ctx.clearRect(0, 0, W, H);
    const plinthTop = H - 120;

    // Real cutout vase standing on the shelf (or a simple painted placeholder until it loads)
    const vx = W / 2;
    if (vaseImg) {
      const vh = 196;
      const vw = vh * (vaseImg.width / vaseImg.height);
      ctx.drawImage(vaseImg, vx - vw / 2, SHELF_Y - vh + 4, vw, vh);
    } else {
      ctx.fillStyle = "#f1f2f4";
      ctx.beginPath();
      ctx.moveTo(vx - 14, 160);
      ctx.lineTo(vx + 14, 160);
      ctx.quadraticCurveTo(vx + 52, 182, vx + 42, 236);
      ctx.lineTo(vx + 26, SHELF_Y);
      ctx.lineTo(vx - 26, SHELF_Y);
      ctx.lineTo(vx - 42, 236);
      ctx.quadraticCurveTo(vx - 52, 182, vx - 14, 160);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#224c8a";
      ctx.fillRect(vx - 40, 180, 80, 20);
      ctx.fillRect(vx - 26, SHELF_Y - 22, 52, 20);
    }

    // Illuminated white shelf + light-grey plinth (solid paper)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(L, SHELF_Y, R - L, 18);
    ctx.fillStyle = "#e3e1db";
    ctx.fillRect(L, SHELF_Y + 18, R - L, 6);
    ctx.fillStyle = "#bebbb4";
    ctx.fillRect(L, plinthTop, R - L, B - plinthTop);
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    ctx.fillRect(L, plinthTop, R - L, 8);

    // Cream die-cut border + slim grey metal frame around the hollow glass
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#f4ecdc";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.roundRect(L, T, R - L, B - T, 6);
    ctx.stroke();
    ctx.strokeStyle = "#8a8882";
    ctx.lineWidth = 7;
    ctx.strokeRect(L + 4, T + 4, R - L - 8, B - T - 8);
    // Glass seam
    ctx.strokeStyle = "rgba(138, 136, 130, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(L + 4, plinthTop);
    ctx.lineTo(R - 4, plinthTop);
    ctx.stroke();
    ctx.strokeStyle = "rgba(42, 30, 22, 0.35)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(L - 11, T - 11, R - L + 22, B - T + 22, 10);
    ctx.stroke();
  };

  const tex = makeCanvasTex(W, H, (ctx) => drawCase(ctx));
  const img = new Image();
  img.onload = () => {
    drawCase(tex.image.getContext("2d"), img);
    tex.needsUpdate = true;
  };
  img.src = "assets/cutouts/vase_cutout.png";

  const cardW = 1.12, cardH = 1.98;
  const card = createThickCardstock(tex, cardW, cardH, { hotspot: "vase", thickness: 0.032 });

  // Faint glass panes with a soft diagonal reflection streak (front + back)
  const glassTex = makeCanvasTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = "rgba(220, 236, 240, 0.16)";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h * 0.6);
    g.addColorStop(0.18, "rgba(255,255,255,0)");
    g.addColorStop(0.3, "rgba(255,255,255,0.55)");
    g.addColorStop(0.38, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    g.addColorStop(0.55, "rgba(255,255,255,0.3)");
    g.addColorStop(0.6, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const glassMat = new THREE.MeshStandardMaterial({
    map: glassTex,
    transparent: true,
    depthWrite: false,
    roughness: 0.08,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const gw = cardW * ((R - L - 14) / W);
  const gTop = cardH * (1 - (T + 7) / H);
  const gBottom = cardH * (1 - (H - 120) / H);
  const glassGeo = new THREE.PlaneGeometry(gw, gTop - gBottom);
  [0.06, -0.05].forEach((z) => {
    const pane = new THREE.Mesh(glassGeo, glassMat);
    pane.position.set(0, (gTop + gBottom) / 2, z);
    pane.renderOrder = 2;
    pane.userData.hotspot = "vase";
    card.add(pane);
  });
  return card;
}

// =========================================================
// 6. INTRICATE HAND-CUT PAPERCRAFT ZENG HOUYI CHIMES MODEL (纯纸艺编钟模型)
//    Silhouette die-cut layered cardstock faithful to 曾侯乙编钟展厅.jpg!
// =========================================================
function drawChuLacquerBeam(ctx, x, y, w, h) {
  // Deep Chu black-lacquer beam with vermilion borders & gold diamond-cloud motifs
  ctx.fillStyle = "#211612";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#a3281d";
  ctx.fillRect(x, y + 3, w, 4);
  ctx.fillRect(x, y + h - 7, w, 4);

  const step = Math.max(18, h * 0.92);
  for (let bx = x + 16; bx < x + w - 16; bx += step) {
    ctx.fillStyle = "#d9a94e";
    ctx.beginPath();
    ctx.moveTo(bx, y + 7);
    ctx.lineTo(bx + 7, y + h / 2);
    ctx.lineTo(bx, y + h - 7);
    ctx.lineTo(bx - 7, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8a1e16";
    ctx.beginPath();
    ctx.arc(bx, y + h / 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bronze dragon-head end caps (铜套)
  ctx.fillStyle = "#7a6640";
  ctx.fillRect(x - 16, y - 3, 22, h + 6);
  ctx.fillRect(x + w - 6, y - 3, 22, h + 6);
  ctx.strokeStyle = "#d6b25e";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 16, y - 3, 22, h + 6);
  ctx.strokeRect(x + w - 6, y - 3, 22, h + 6);
}

function drawPaintedBronzeBell(ctx, cx, topY, bw, bh, isBo = false) {
  // Hanging hook
  ctx.strokeStyle = "#4d3e28";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, topY - 12);
  ctx.lineTo(cx, topY + 6);
  ctx.stroke();

  // Patinated bronze body gradient (antique verdigris-bronze + warm gold sheen)
  const g = ctx.createLinearGradient(cx - bw / 2, topY, cx + bw / 2, topY + bh);
  g.addColorStop(0, isBo ? "#8a7545" : "#6d6647");
  g.addColorStop(0.38, isBo ? "#b89b58" : "#8b7f56");
  g.addColorStop(0.75, "#4e4d3a");
  g.addColorStop(1, "#353629");
  ctx.fillStyle = g;

  ctx.beginPath();
  if (isBo) {
    // Cylindrical Bo bell (镈钟) with flat mouth & ornate flanged crest
    ctx.moveTo(cx - bw * 0.44, topY + 4);
    ctx.lineTo(cx + bw * 0.44, topY + 4);
    ctx.lineTo(cx + bw * 0.5, topY + bh);
    ctx.lineTo(cx - bw * 0.5, topY + bh);
    ctx.closePath();
  } else {
    // Classic Yongzhong / Niuzhong almond-profile bell with concave arched mouth!
    ctx.moveTo(cx - bw * 0.34, topY + 4);
    ctx.lineTo(cx + bw * 0.34, topY + 4);
    ctx.lineTo(cx + bw * 0.52, topY + bh);
    ctx.quadraticCurveTo(cx, topY + bh - bh * 0.14, cx - bw * 0.52, topY + bh);
    ctx.closePath();
  }
  ctx.fill();

  // Fine mei (枚) bronze nipple-studs & gold Chu inscription band
  ctx.fillStyle = "rgba(222, 192, 118, 0.72)";
  for (let row = 0; row < 3; row++) {
    const sy = topY + bh * (0.24 + row * 0.14);
    ctx.fillRect(cx - bw * 0.3, sy, bw * 0.22, 3);
    ctx.fillRect(cx + bw * 0.08, sy, bw * 0.22, 3);
  }
  ctx.fillStyle = "rgba(235, 206, 134, 0.55)";
  ctx.fillRect(cx - bw * 0.12, topY + bh * 0.68, bw * 0.24, bh * 0.14);
  ctx.strokeStyle = "rgba(38, 30, 18, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function drawBronzeWarriorPillar(ctx, cx, topY, bottomY) {
  const h = bottomY - topY;
  // Wide coiled-dragon bronze plinth base
  ctx.fillStyle = "#5c4d33";
  ctx.beginPath();
  ctx.moveTo(cx - 42, bottomY);
  ctx.lineTo(cx - 28, bottomY - 34);
  ctx.lineTo(cx + 28, bottomY - 34);
  ctx.lineTo(cx + 42, bottomY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#c9a658";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Lower standing warrior figure (佩剑铜人) in flared Chu robe + raised arms
  const midY = bottomY - h * 0.44;
  ctx.fillStyle = "#7a6741";
  ctx.beginPath();
  ctx.moveTo(cx - 24, bottomY - 32);
  ctx.lineTo(cx - 14, midY + 26);
  ctx.lineTo(cx + 14, midY + 26);
  ctx.lineTo(cx + 24, bottomY - 32);
  ctx.closePath();
  ctx.fill();
  // Head + cap
  ctx.fillStyle = "#917a4d";
  ctx.beginPath();
  ctx.arc(cx, midY + 10, 13, 0, Math.PI * 2);
  ctx.fill();
  // Raised arms supporting the middle beam
  ctx.strokeStyle = "#8a7346";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 14, midY + 28);
  ctx.lineTo(cx - 26, midY - 12);
  ctx.moveTo(cx + 14, midY + 28);
  ctx.lineTo(cx + 26, midY - 12);
  ctx.stroke();

  // Upper bronze warrior + slender top timber column
  ctx.fillStyle = "#6e5c3b";
  ctx.fillRect(cx - 10, topY + 24, 20, midY - topY - 24);
  ctx.fillStyle = "#917a4d";
  ctx.beginPath();
  ctx.arc(cx, topY + 82, 11, 0, Math.PI * 2);
  ctx.fill();
  // Gold sash & belt detail
  ctx.fillStyle = "#d9b562";
  ctx.fillRect(cx - 16, bottomY - 68, 32, 6);
}

function performerInk(ctx) {
  const cream = "#efe1c4";
  const gold = "#d6ab64";
  const skin = "#d4a273";
  ctx.lineJoin = ctx.lineCap = "round";
  const paint = (shape, fill, edge, width = 4) => {
    const path = new Path2D(shape);
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
  };
  const cut = (shape, fill) => paint(shape, fill, cream, 10);
  const line = (shape, ink, width) => paint(shape, null, ink, width);
  return { cut, paint, line, cream, gold, skin };
}

export function createChimePerformerCard(tool) {
  const pole = tool === "pole";
  const malletHeadroom = pole ? 0 : 118;
  const textureHeight = 420 + malletHeadroom;
  const width = 1.23;
  const height = 1.36 * textureHeight / 420;
  const tex = makeCanvasTex(380, textureHeight, (ctx) => {
    ctx.translate(0, malletHeadroom);
    const { cut, paint, line, cream, gold, skin } = performerInk(ctx);
    const blue = pole ? "#395479" : "#273d5b";
    if (!pole) {
      ctx.save();
      ctx.translate(185, 402);
      ctx.scale(0.91, 1.12);
      ctx.translate(-185, -402);
    }

    cut(pole
      ? "M130 381 Q120 393 90 393 L86 402 L153 402 L161 384 Z M222 381 Q237 392 265 394 L268 402 L208 402 L199 387 Z"
      : "M154 381 Q151 391 135 394 L133 402 L175 402 L182 385 Z M208 382 Q220 392 232 394 L234 402 L194 402 L190 386 Z",
    "#272324");
    cut(pole
      ? "M139 221 L227 223 Q241 306 267 383 Q227 402 187 388 Q141 401 105 378 Q134 308 139 221 Z"
      : "M157 224 L205 224 Q215 293 225 383 Q184 401 137 383 Q147 309 157 224 Z",
    pole ? "#ba643b" : "#26374f");
    paint(pole
      ? "M141 275 L156 287 L145 384 L130 382 Z M178 283 L199 281 L213 388 L192 388 Z M224 264 L239 288 L255 382 L242 386 Z"
      : "M153 279 L163 285 L155 387 L145 383 Z M187 282 L198 279 L206 389 L193 390 Z",
    pole ? "#dd8d48" : "#354c6b");

    cut(pole
      ? "M138 113 Q175 93 212 107 Q239 120 249 151 L224 241 Q237 291 247 354 Q209 365 177 335 Q146 369 116 354 L137 242 Q118 190 116 147 Z"
      : "M175 116 Q188 112 200 118 Q216 132 217 154 Q210 187 205 228 Q210 287 216 370 Q195 381 182 359 Q159 377 143 360 Q151 287 158 230 L153 151 Q153 129 175 116 Z",
    blue);
    line(pole ? "M120 346 Q144 357 177 325 Q211 351 244 345" : "M147 352 Q161 365 182 348 Q199 365 212 362", "#a94f35", 13);
    line(pole ? "M120 342 Q144 352 177 320 Q211 347 244 341" : "M148 348 Q161 360 182 344 Q199 360 212 358", gold, 2.5);

    ctx.save();
    if (!pole) {
      ctx.translate(191, 122);
      ctx.rotate(-Math.PI / 6);
      ctx.translate(-191, -122);
    }
    const face = pole
      ? "M124 71 Q139 57 163 70 Q179 84 169 110 L158 125 L143 122 L129 109 L119 100 L124 94 L119 88 Z"
      : "M169 75 Q190 58 211 74 Q216 77 220 89 L228 97 Q230 100 223 102 L221 112 Q217 124 208 125 Q198 125 193 120 L192 132 L178 129 L181 115 Q169 104 169 75 Z";
    cut(face, skin);
    line(pole ? "M125 89 L135 93 M127 106 L135 109 M151 90 Q157 103 148 109" : "M207 89 Q213 88 217 91 M184 94 Q180 102 187 105", "#564039", 2.5);
    cut(pole
      ? "M120 86 Q121 63 134 56 L133 40 L160 30 L172 54 Q176 64 172 84 L161 79 Q149 75 120 86 Z"
      : "M168 112 Q158 109 159 96 Q150 77 165 60 Q148 51 151 35 Q155 20 174 21 Q195 24 191 46 Q212 49 220 70 Q207 68 199 76 Q190 85 181 89 Q172 94 176 107 L173 117 Z",
    "#292427");
    if (pole) {
      line("M145 45 C110 39 121 18 147 27 C171 36 183 18 178 10", cream, 10);
      line("M145 45 C110 39 121 18 147 27 C171 36 183 18 178 10", "#a53e36", 6);
      line("M135 54 L165 44", gold, 3);
    } else {
      line("M160 44 Q174 48 187 40 M160 78 Q169 58 194 58", "#514043", 3);
      cut("M173 46 Q155 44 145 40 Q135 35 131 25 L147 29 Q151 37 172 40 Q187 33 198 38 Q207 42 210 49 L198 46 Q189 40 179 46 Z", "#a84837");
      line("M138 29 Q145 40 172 43 Q191 35 204 46 M184 104 L184 113", gold, 2.6);
      paint("M181 112 Q184 109 187 112 L184 118 Z", gold);
      line("M212 111 Q216 112 221 109", "#9b493b", 2.6);
    }
    ctx.restore();

    if (pole) {
      paint("M129 115 L143 111 L180 178 Q199 122 223 108 L236 119 Q208 145 185 198 Q167 189 129 115 Z", "#793f3c", gold, 5);
      line("M141 121 Q159 158 178 180 M223 120 Q204 135 191 167 M192 164 C209 157 201 150 197 155", gold, 2.8);
      paint("M147 210 L223 203 L229 229 L140 238 Z M171 227 L190 225 L177 383 L158 378 Z", "#ae4e34", gold, 4);
    } else {
      cut("M163 130 Q153 143 152 169 Q152 198 165 221 L180 212 L170 177 L181 142 Z", "#354d73");
      paint("M168 120 Q178 116 189 122 L212 138 L210 198 L198 213 L166 200 L160 152 Z", "#b85b37", gold, 6);
      paint("M176 123 Q184 122 191 127 L203 136 L199 192 L174 185 L169 147 Z", "#303c51");
      line("M167 124 Q171 138 174 157 M204 134 Q204 149 201 163", "#f0c77d", 3);
      paint("M157 212 Q181 220 206 210 L209 233 Q182 245 154 233 Z M187 236 L201 233 L209 351 L194 359 Z", "#a64c37", gold, 4);
      ctx.restore();
    }
  });
  const toolTex = makeCanvasTex(380, textureHeight, (ctx) => {
    ctx.translate(0, malletHeadroom);
    const { cut, paint, line, cream, gold, skin } = performerInk(ctx);
    if (pole) {
      line("M31 260 L328 150", cream, 21);
      line("M31 260 L328 150", "#362822", 14);
      line("M29 260 L52 251 M306 158 L330 149", "#7c5b40", 19);
      paint("M98 228 Q104 216 117 217 Q124 224 119 230 L102 238 Z M260 174 Q268 161 281 161 Q290 165 283 174 L271 181 Z", skin, "#986a50", 2.5);
    } else {
      cut("M190 119 Q193 104 212 91 Q231 73 240 48 Q248 25 262 3 L292 15 Q280 39 275 60 Q262 105 232 132 Q209 151 196 139 Z", "#465c80");
      line("M256 17 L287 29 M260 9 L290 21 M226 105 C230 92 243 99 237 107 C233 111 230 108 232 104", gold, 3.8);
      line("M274 12 L305 -86 M282 -96 L329 -82", cream, 18);
      line("M274 12 L305 -86", "#594334", 10);
      line("M282 -96 L329 -82", "#8f785a", 12);
      paint("M263 6 Q266 -5 272 -12 Q280 -19 285 -12 Q289 -7 285 0 L282 14 Z", skin, "#986a50", 2.5);
    }
  });
  const card = createThickCardstock(tex, width, height, { thickness: 0.028, tabWidth: 0.19, borderScale: 1.01 });
  const toolCard = createThickCardstock(toolTex, width, height, { thickness: 0.009, tabWidth: 0, borderScale: 1 });
  toolCard.children.find((mesh) => mesh.geometry.type === "BoxGeometry").visible = false;
  const pivot = new THREE.Group();
  const gripX = pole ? 189 : 204;
  const gripY = pole ? 200 : 123;
  pivot.position.set((gripX / 380 - 0.5) * width, (420 - gripY) * height / textureHeight, 0.024);
  toolCard.position.set(-pivot.position.x, -pivot.position.y, 0);
  pivot.add(toolCard);
  card.add(pivot);

  const sleeveTexture = pole ? makeCanvasTex(380, textureHeight, () => {}) : null;
  if (sleeveTexture) {
    const sleeves = createThickCardstock(sleeveTexture, width, height, { thickness: 0.004, tabWidth: 0, borderScale: 1 });
    sleeves.children.find((mesh) => mesh.geometry.type === "BoxGeometry").visible = false;
    sleeves.position.z = 0.016;
    card.add(sleeves);
  }
  let lastRecoil = -1;

  function setStroke(recoil) {
    if (recoil === lastRecoil) return;
    lastRecoil = recoil;
    pivot.rotation.z = recoil * (pole ? -0.13 : 0.23);
    pivot.rotation.y = pole ? 0 : recoil * 0.29;
    if (!sleeveTexture) return;
    const ctx = sleeveTexture.image.getContext("2d");
    ctx.clearRect(0, 0, 380, textureHeight);
    const { line, cream, gold } = performerInk(ctx);
    const cos = Math.cos(pivot.rotation.z);
    const sin = Math.sin(pivot.rotation.z);
    for (const [sx, sy, ex, ey, hx, hy, ink] of [
      [135, 150, 114, 191, 108, 227, "#395479"],
      [221, 135, 248, 148, 272, 171, "#466286"],
    ]) {
      const x = gripX + (hx - gripX) * cos + (hy - gripY) * sin;
      const y = gripY - (hx - gripX) * sin + (hy - gripY) * cos;
      const sleeve = `M${sx} ${sy} Q${ex} ${ey} ${x} ${y}`;
      line(sleeve, cream, 36);
      line(sleeve, ink, 27);
      const angle = Math.atan2(y - ey, x - ex);
      line(`M${x + 11 * Math.sin(angle)} ${y - 11 * Math.cos(angle)} L${x - 11 * Math.sin(angle)} ${y + 11 * Math.cos(angle)}`, gold, 4);
    }
    sleeveTexture.needsUpdate = true;
  }

  setStroke(0);
  return { card, setStroke };
}

// Build a single intricate die-cut silhouette cardstock tier for the L-shaped Papercraft Chimes!
export function createPapercraftChimesTierCard(side = "left", tier = "lower") {
  const isRight = side === "right";
  const W = 920, H = 560;
  const tex = makeCanvasTex(W, H, (ctx, w, h) => {
    const padX = 56;
    const beamX = padX;
    const beamW = w - padX * 2;
    const pillarXs = isRight
      ? [padX + 76, w * 0.42, w * 0.72, w - padX - 76]
      : [padX + 76, w * 0.5, w - padX - 76];

    const drawSilhouette = () => {
      ctx.beginPath();
      if (tier === "upper") {
        // Upper rack: slender columns + top beam + 10 small Niuzhong bells
        ctx.rect(beamX - 18, 46, beamW + 36, 30);
        for (const px of pillarXs) ctx.rect(px - 11, 68, 22, h - 82);
        const count = isRight ? 10 : 8;
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) / count;
          const bx = beamX + 46 + t * (beamW - 92);
          const bw = 36 + t * 14;
          const bh = 88 + t * 22;
          ctx.rect(bx - bw / 2, 74, bw, bh);
        }
      } else if (tier === "middle") {
        // Middle rack: main Chu beam + pillars + 11 medium Yongzhong bells
        ctx.rect(beamX - 18, 178, beamW + 36, 34);
        for (const px of pillarXs) ctx.rect(px - 15, 198, 30, h - 212);
        const count = isRight ? 11 : 9;
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) / count;
          const bx = beamX + 44 + t * (beamW - 88);
          const bw = 46 + (isRight ? t : 1 - t) * 18;
          const bh = 112 + (isRight ? t : 1 - t) * 32;
          ctx.rect(bx - bw / 2, 210, bw, bh);
        }
      } else {
        // Lower rack: monumental Chu beam + 6 massive bells + Bo bell + warrior caryatid pillars!
        ctx.rect(beamX - 18, 326, beamW + 36, 38);
        for (const px of pillarXs) {
          ctx.rect(px - 26, 290, 52, h - 304);
          ctx.rect(px - 42, h - 46, 84, 34);
        }
        const count = isRight ? 7 : 5;
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) / count;
          const bx = beamX + 56 + t * (beamW - 112);
          const isBo = isRight && i === 3;
          const bw = isBo ? 92 : 68 + (isRight ? t : 1 - t) * 26;
          const bh = isBo ? 168 : 138 + (isRight ? t : 1 - t) * 36;
          ctx.rect(bx - bw / 2, 362, bw, bh);
        }
      }
    };

    fillWithCreamBorder(ctx, drawSilhouette, () => {
      if (tier === "upper") {
        for (const px of pillarXs) {
          ctx.fillStyle = "#5c4c33";
          ctx.fillRect(px - 10, 68, 20, h - 82);
        }
        drawChuLacquerBeam(ctx, beamX, 48, beamW, 26);
        const count = isRight ? 10 : 8;
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) / count;
          const bx = beamX + 46 + t * (beamW - 92);
          drawPaintedBronzeBell(ctx, bx, 74, 34 + t * 14, 84 + t * 22, false);
        }
      } else if (tier === "middle") {
        for (const px of pillarXs) {
          ctx.fillStyle = "#69573a";
          ctx.fillRect(px - 13, 198, 26, h - 212);
        }
        drawChuLacquerBeam(ctx, beamX, 180, beamW, 30);
        const count = isRight ? 11 : 9;
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) / count;
          const bx = beamX + 44 + t * (beamW - 88);
          drawPaintedBronzeBell(ctx, bx, 210, 44 + (isRight ? t : 1 - t) * 18, 108 + (isRight ? t : 1 - t) * 32, false);
        }
      } else {
        // Draw monumental lower bells first, then warrior pillars in front (matching real hall!)
        const count = isRight ? 7 : 5;
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) / count;
          const bx = beamX + 56 + t * (beamW - 112);
          const isBo = isRight && i === 3;
          const bw = isBo ? 88 : 64 + (isRight ? t : 1 - t) * 26;
          const bh = isBo ? 164 : 134 + (isRight ? t : 1 - t) * 36;
          drawPaintedBronzeBell(ctx, bx, 362, bw, bh, isBo);
        }
        drawChuLacquerBeam(ctx, beamX, 328, beamW, 34);
        for (const px of pillarXs) {
          drawBronzeWarriorPillar(ctx, px, 290, h - 14);
        }
      }
    }, 16);
  });

  const cardW = isRight ? 4.45 : 4.25;
  const cardH = 2.75;
  return createThickCardstock(tex, cardW, cardH, {
    hotspot: "chimes",
    thickness: 0.036,
    tabWidth: 2.2,
    borderScale: 1.015,
  });
}

// Small charming flat die-cut museum gallery bench card (adds lively museum atmosphere!)
export function createMuseumBenchCard() {
  const tex = makeCanvasTex(320, 140, (ctx, w, h) => {
    const drawShape = () => {
      ctx.beginPath();
      ctx.roundRect(18, 28, w - 36, 36, 6);
      ctx.rect(42, 62, 24, 62);
      ctx.rect(w - 66, 62, 24, 62);
    };
    fillWithCreamBorder(ctx, drawShape, () => {
      ctx.fillStyle = "#5c4a38";
      ctx.fillRect(42, 62, 24, 62);
      ctx.fillRect(w - 66, 62, 24, 62);
      ctx.fillStyle = "#a67c52";
      ctx.fillRect(18, 28, w - 36, 36);
      ctx.fillStyle = "#875f3c";
      ctx.fillRect(18, 52, w - 36, 12);
    }, 12);
  });
  return createThickCardstock(tex, 1.05, 0.44, { thickness: 0.024, tabWidth: 0.45 });
}
