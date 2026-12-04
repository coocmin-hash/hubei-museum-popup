import * as THREE from "three";
import {
  createThickCardstock,
  createHingeManager,
  createPapercraftChimesTierCard,
  createChimePerformerCard,
  createStanchionCard,
  createNameplateCard,
  createMuseumBenchCard,
  createPaperTouristCard,
} from "./paperCard.js";

// SPREAD 2: 曾侯乙编钟 (Intricate 3-Tier L-Shaped Hand-Cut Papercraft Chimes Model + Organic Gallery Layout!)
export function createSpread2() {
  const leftRoot = new THREE.Group();
  const rightRoot = new THREE.Group();
  const hm = createHingeManager();
  const notes = [
    [leftRoot, -3.48, 3.08, 0.37, "♪"],
    [leftRoot, -1.98, 3.58, 0.43, "♫"],
    [rightRoot, 0.5, 3.18, 0.35, "♪"],
    [rightRoot, 1.9, 3.54, 0.39, "♪"],
    [rightRoot, 3.32, 3.12, 0.44, "♫"],
  ].map(([parent, x, y, size, symbol], i) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.font = '108px "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = i % 2 ? "#e1b45f" : "#efd196";
    ctx.fillText(symbol, 64, 66);
    const ink = new THREE.CanvasTexture(canvas);
    ink.colorSpace = THREE.SRGBColorSpace;
    const card = createThickCardstock(ink, size, size, { thickness: 0.023, tabWidth: 0 });
    card.position.set(x, y, -1.95);
    parent.add(card);
    return { card, x, y, phase: i * 1.45 };
  });
  let noteTime = 0;

  // ---- L-SHAPED 3-TIER PAPERCRAFT CHIMES MODEL (faithful to 曾侯乙编钟展厅.jpg!) ----
  // Left Wing angled slightly inward (+0.16 rad) toward spine corner; Right Main Wing gently angled (-0.07 rad)
  const leftUpper = hm.mount(leftRoot, createPapercraftChimesTierCard("left", "upper"), {
    x: -2.28, z: -1.18, rotY: 0.16, phase: 0.04, stackIdx: 0, foldBackward: true,
  });
  const leftMid = hm.mount(leftRoot, createPapercraftChimesTierCard("left", "middle"), {
    x: -2.22, z: -0.74, rotY: 0.16, phase: 0.12, stackIdx: 1, foldBackward: true,
  });
  const leftLower = hm.mount(leftRoot, createPapercraftChimesTierCard("left", "lower"), {
    x: -2.16, z: -0.28, rotY: 0.16, phase: 0.2, stackIdx: 2, foldBackward: true,
  });

  const rightUpper = hm.mount(rightRoot, createPapercraftChimesTierCard("right", "upper"), {
    x: 2.34, z: -1.32, rotY: -0.07, phase: 0.04, stackIdx: 0, foldBackward: true,
  });
  const rightMid = hm.mount(rightRoot, createPapercraftChimesTierCard("right", "middle"), {
    x: 2.36, z: -0.88, rotY: -0.07, phase: 0.12, stackIdx: 1, foldBackward: true,
  });
  const rightLower = hm.mount(rightRoot, createPapercraftChimesTierCard("right", "lower"), {
    x: 2.38, z: -0.42, rotY: -0.07, phase: 0.2, stackIdx: 2, foldBackward: true,
  });

  const polePlayer = createChimePerformerCard("pole");
  const malletPlayer = createChimePerformerCard("mallet");
  hm.mount(leftRoot, polePlayer.card, {
    x: -0.97, z: 0.35, rotY: 0.20, phase: 0.29, stackIdx: 4, foldBackward: false,
  });
  hm.mount(rightRoot, malletPlayer.card, {
    x: 0.96, z: 0.27, rotY: -0.17, phase: 0.33, stackIdx: 4, foldBackward: false,
  });

  // ---- ORGANIC, LIVELY MUSEUM FOREGROUND (Varied positions & natural angles!) ----
  hm.mount(leftRoot, createStanchionCard(2.9, "#8e2c22"), {
    x: -2.55, z: 0.92, rotY: 0.11, phase: 0.28, stackIdx: 3, foldBackward: false,
  });
  hm.mount(rightRoot, createStanchionCard(3.05, "#8e2c22"), {
    x: 2.48, z: 0.86, rotY: -0.08, phase: 0.28, stackIdx: 3, foldBackward: false,
  });

  // Jaunty angled nameplate & wooden museum bench
  hm.mount(leftRoot, createNameplateCard("曾侯乙编钟", "战国早期 · 六十五件青铜编钟", "chimes"), {
    x: -1.05, z: 1.56, rotY: -0.18, phase: 0.32, stackIdx: 4, foldBackward: false,
  });
  hm.mount(rightRoot, createMuseumBenchCard(), {
    x: 3.45, z: 2.02, rotY: -0.22, phase: 0.34, stackIdx: 4, foldBackward: false,
  });

  // Natural staggered tourist clusters (NOT a straight military line!)
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#3b6a7a", pose: "camera", scale: 0.96 }), {
    x: -3.72, z: 1.54, rotY: 0.24, phase: 0.36, stackIdx: 5, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#b85842", pose: "pointing", scale: 0.92 }), {
    x: -2.42, z: 1.98, rotY: 0.14, phase: 0.4, stackIdx: 6, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#d6a447", pose: "child", scale: 0.95 }), {
    x: -1.94, z: 1.72, rotY: -0.12, phase: 0.43, stackIdx: 7, foldBackward: false,
  });

  hm.mount(rightRoot, createPaperTouristCard({ coat: "#5c7a59", pose: "standing", scale: 0.94 }), {
    x: 0.92, z: 1.66, rotY: -0.19, phase: 0.36, stackIdx: 5, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#445275", pose: "camera", scale: 0.96 }), {
    x: 2.12, z: 1.96, rotY: 0.09, phase: 0.4, stackIdx: 6, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#9e6e48", pose: "pointing", scale: 0.92 }), {
    x: 2.74, z: 1.44, rotY: -0.16, phase: 0.44, stackIdx: 7, foldBackward: false,
  });

  hm.mount(leftRoot, createPaperTouristCard({ coat: "#7a4f6b", pose: "standing", scale: 0.93 }), {
    x: -3.12, z: 2.3, rotY: 0.18, phase: 0.36, stackIdx: 8, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#4f7d6e", pose: "camera", scale: 0.9 }), {
    x: -0.52, z: 2.24, rotY: -0.2, phase: 0.39, stackIdx: 9, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#b0703f", pose: "child", scale: 0.94 }), {
    x: 1.52, z: 2.36, rotY: 0.12, phase: 0.36, stackIdx: 8, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#3f5f86", pose: "standing", scale: 0.92 }), {
    x: 3.86, z: 1.28, rotY: -0.24, phase: 0.39, stackIdx: 9, foldBackward: false,
  });

  let chimeBounce = 0;
  let strikeTime = 0;
  const tiers = [leftUpper, leftMid, leftLower, rightUpper, rightMid, rightLower];
  const strikes = [
    { player: polePlayer, tier: leftLower, period: 2.18, offset: 1.1 },
    { player: malletPlayer, tier: rightMid, period: 1.63, offset: 0.16 },
  ];

  function triggerChimeAnimation() {
    chimeBounce = 2.4;
  }

  function setOpen(openAmount, dt = 0.016, outgoingTurn = 0) {
    const t = THREE.MathUtils.clamp(openAmount, 0, 1);
    const vis = t > 0;
    leftRoot.visible = vis;
    rightRoot.visible = vis;
    const fold = Math.min(t, THREE.MathUtils.smoothstep(1 - outgoingTurn, 0.27, 1));
    hm.update(fold);

    noteTime += dt;
    const emerge = THREE.MathUtils.smoothstep(fold, 0, 0.97);
    for (const { card, x, y, phase } of notes) {
      const wave = noteTime * 1.55 + phase;
      card.position.x = x + Math.sin(wave * 0.78) * 0.085;
      card.position.y = (y + Math.sin(wave) * 0.1) * emerge;
      card.rotation.z = Math.cos(wave) * 0.15;
      card.rotation.x = -(1 - emerge) * Math.PI / 2;
      card.scale.setScalar(emerge);
    }

    const playing = THREE.MathUtils.smoothstep(t, 0.94, 1);
    if (t > 0.94) strikeTime += dt * playing;
    chimeBounce = Math.max(0, chimeBounce - dt);
    tiers.forEach((item, idx) => {
      item.hinge.rotation.z =
        Math.sin(chimeBounce * 18 + idx * 0.7) * (chimeBounce / 2.4) * 0.028 * playing;
    });
    for (const { player, tier, period, offset } of strikes) {
      const phase = ((strikeTime + offset) % period) / period;
      const back = THREE.MathUtils.smoothstep(phase, 0.10, 0.63);
      const swing = THREE.MathUtils.smoothstep(phase, 0.63, 0.78);
      player.setStroke(back * (1 - swing) * playing);
      const vibration = Math.max(0, phase - 0.78) * period;
      tier.hinge.rotation.z +=
        Math.sin(vibration * 38) * Math.exp(-vibration * 11) * 0.016 * playing;
    }
  }

  const hotspots = [];
  [leftRoot, rightRoot].forEach((r) =>
    r.traverse((obj) => {
      if (obj.isMesh && obj.userData.hotspot) hotspots.push(obj);
    })
  );

  setOpen(0);
  return {
    leftRoot,
    rightRoot,
    hotspots,
    setOpen,
    triggerChimeAnimation,
    triggerChimeSway: triggerChimeAnimation,
  };
}
