import * as THREE from "three";
import {
  createThickCardstock,
  createHingeManager,
  createVasePlinthCard,
  createVaseHallBackCard,
  createVaseTowerCard,
  createStanchionCard,
  createNameplateCard,
  createMuseumBenchCard,
  createPaperTouristCard,
} from "./paperCard.js";

// SPREAD 4: 元青花四爱图梅瓶 (Left: High-Fidelity Real Vase Cardstock | Right: Organic Paper Theatre Vase Hall!)
export function createSpread4(textureLoader) {
  const leftRoot = new THREE.Group();
  const rightRoot = new THREE.Group();
  const hm = createHingeManager();

  const vaseTex = textureLoader.load("assets/cutouts/vase_cutout.png");
  vaseTex.colorSpace = THREE.SRGBColorSpace;

  // ---- LEFT PAGE: High-Fidelity Die-Cut Cardstock of REAL 元青花四爱图梅瓶 (Organic placement!) ----
  hm.mount(leftRoot, createVasePlinthCard(), {
    x: -2.68, z: -0.82, rotY: 0.1, phase: 0.06, stackIdx: 0, foldBackward: true,
  });

  const vaseCard = createThickCardstock(vaseTex, 1.56, 2.38, {
    hotspot: "vase", thickness: 0.04, tabWidth: 0.65, borderScale: 1.03,
  });
  vaseCard.userData.primaryHotspot = true;
  const vaseMount = hm.mount(leftRoot, vaseCard, {
    x: -2.68, z: -0.26, rotY: 0.1, phase: 0.16, stackIdx: 2, foldBackward: true,
  });

  hm.mount(leftRoot, createStanchionCard(2.7, "#224c8a"), {
    x: -2.84, z: 0.98, rotY: 0.08, phase: 0.26, stackIdx: 3, foldBackward: false,
  });

  hm.mount(leftRoot, createNameplateCard("元青花四爱图梅瓶", "元代 · 苏麻离青料绝品", "vase"), {
    x: -1.56, z: 1.76, rotY: -0.17, phase: 0.34, stackIdx: 4, foldBackward: false,
  });

  // ---- RIGHT PAGE: Organic Paper Theatre Replica of 元青花四爱图梅瓶展厅.jpg + Staggered Tourists ----
  const backdrop = createVaseHallBackCard();
  const mountRight = (card, options) => hm.mount(rightRoot, card, { ...options, grounded: true });
  mountRight(backdrop.card, {
    x: 2.58, z: -1.86, rotY: -0.08, phase: 0.04, stackIdx: 0, foldBackward: true,
  });

  mountRight(createVaseTowerCard(), {
    x: 2.68, z: -0.22, rotY: -0.12, phase: 0.16, stackIdx: 2, foldBackward: true,
  });

  mountRight(createMuseumBenchCard(), {
    x: 1.18, z: 1.92, rotY: 0.21, phase: 0.24, stackIdx: 3, foldBackward: false,
  });

  // Organic tourist clusters with varied angles & spacing
  mountRight(createPaperTouristCard({ coat: "#2c4b70", pose: "camera", scale: 0.92 }), {
    x: 1.38, z: 1.02, rotY: 0.24, phase: 0.28, stackIdx: 4, foldBackward: false,
  });
  mountRight(createPaperTouristCard({ coat: "#5c7a59", pose: "pointing", scale: 0.92 }), {
    x: 2.26, z: 1.66, rotY: 0.12, phase: 0.34, stackIdx: 5, foldBackward: false,
  });
  mountRight(createPaperTouristCard({ coat: "#d49b46", pose: "standing", scale: 0.9 }), {
    x: 3.48, z: 1.24, rotY: -0.2, phase: 0.38, stackIdx: 6, foldBackward: false,
  });
  mountRight(createPaperTouristCard({ coat: "#a34852", pose: "child", scale: 0.92 }), {
    x: 3.94, z: 1.68, rotY: -0.24, phase: 0.42, stackIdx: 7, foldBackward: false,
  });


  // Extra visitors admiring the meiping vase
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#4a6d8c", pose: "camera", scale: 0.94 }), {
    x: -3.82, z: 1.62, rotY: 0.24, phase: 0.36, stackIdx: 5, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#c9764a", pose: "child", scale: 0.94 }), {
    x: -3.04, z: 2.24, rotY: 0.12, phase: 0.39, stackIdx: 6, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#5c4f75", pose: "standing", scale: 0.92 }), {
    x: -0.7, z: 1.4, rotY: -0.2, phase: 0.42, stackIdx: 7, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#7b8a55", pose: "pointing", scale: 0.92 }), {
    x: -2.3, z: 2.44, rotY: 0.05, phase: 0.45, stackIdx: 8, foldBackward: false,
  });
  mountRight(createPaperTouristCard({ coat: "#8e3f45", pose: "standing", scale: 0.92 }), {
    x: 4.42, z: 0.92, rotY: -0.26, phase: 0.36, stackIdx: 8, foldBackward: false,
  });

  function setOpen(openAmount) {
    const t = THREE.MathUtils.clamp(openAmount, 0, 1);
    const vis = t > 0;
    leftRoot.visible = vis;
    rightRoot.visible = vis;
    hm.update(t, THREE.MathUtils.smoothstep(t, 0, 0.4));
    vaseCard.position.y = 0.42 * Math.cos(vaseMount.hinge.rotation.x);
    backdrop.setCrease(t);
  }

  const hotspots = [];
  [leftRoot, rightRoot].forEach((r) =>
    r.traverse((obj) => {
      if (obj.isMesh && obj.userData.hotspot) hotspots.push(obj);
    })
  );

  setOpen(0);
  return { leftRoot, rightRoot, hotspots, setOpen };
}
