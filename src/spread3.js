import * as THREE from "three";
import {
  createThickCardstock,
  createHingeManager,
  createSwordCradleCard,
  createSwordHallBackCard,
  createSwordTowerCard,
  createStanchionCard,
  createNameplateCard,
  createMuseumBenchCard,
  createPaperTouristCard,
} from "./paperCard.js";

// SPREAD 3: 越王勾践剑 (Left: High-Fidelity Real Sword Cardstock | Right: Organic Paper Theatre Sword Hall!)
export function createSpread3(textureLoader) {
  const leftRoot = new THREE.Group();
  const rightRoot = new THREE.Group();
  const hm = createHingeManager();

  const swordTex = textureLoader.load("assets/cutouts/sword_cutout.png");
  swordTex.colorSpace = THREE.SRGBColorSpace;

  // ---- LEFT PAGE: High-Fidelity Die-Cut Cardstock of REAL 越王勾践剑 (Slightly angled, organic!) ----
  hm.mount(leftRoot, createSwordCradleCard(), {
    x: -2.62, z: -0.68, rotY: 0.11, phase: 0.06, stackIdx: 0, foldBackward: true,
  });

  const swordCard = createThickCardstock(swordTex, 3.85, 0.72, {
    hotspot: "sword", thickness: 0.04, tabWidth: 0.01, borderScale: 1.03,
  });
  swordCard.userData.primaryHotspot = true;
  const swordLift = new THREE.Group();
  swordCard.position.y = 0.74;
  swordLift.add(swordCard);
  hm.mount(leftRoot, swordLift, {
    x: -2.62, z: -0.24, rotY: 0.11, phase: 0.16, stackIdx: 2, foldBackward: true,
  });

  hm.mount(leftRoot, createStanchionCard(2.95, "#2f4d54"), {
    x: -2.78, z: 0.96, rotY: 0.07, phase: 0.26, stackIdx: 3, foldBackward: false,
  });

  hm.mount(leftRoot, createNameplateCard("越王勾践剑", "春秋晚期 · 鸟篆错金铭文", "sword"), {
    x: -1.62, z: 1.78, rotY: -0.18, phase: 0.34, stackIdx: 4, foldBackward: false,
  });

  // ---- RIGHT PAGE: Organic Paper Theatre Replica of 越王勾践剑展厅.jpg + Staggered Tourists ----
  hm.mount(rightRoot, createSwordHallBackCard(), {
    x: 2.52, z: -1.88, rotY: -0.09, phase: 0.04, stackIdx: 0, foldBackward: true,
  });

  hm.mount(rightRoot, createSwordTowerCard(), {
    x: 2.38, z: -0.24, rotY: -0.13, phase: 0.16, stackIdx: 2, foldBackward: true,
  });

  hm.mount(rightRoot, createMuseumBenchCard(), {
    x: 3.72, z: 0.92, rotY: -0.26, phase: 0.24, stackIdx: 3, foldBackward: false,
  });

  // Organic tourist clusters with varied depth & playful angles
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#3b6a7a", pose: "camera", scale: 0.94 }), {
    x: 1.12, z: 0.98, rotY: 0.26, phase: 0.28, stackIdx: 4, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#564d75", pose: "standing", scale: 0.92 }), {
    x: 1.88, z: 1.72, rotY: 0.15, phase: 0.34, stackIdx: 5, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#c46b45", pose: "pointing", scale: 0.91 }), {
    x: 3.44, z: 1.66, rotY: -0.22, phase: 0.38, stackIdx: 6, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#62805e", pose: "child", scale: 0.92 }), {
    x: 2.94, z: 1.98, rotY: -0.1, phase: 0.42, stackIdx: 7, foldBackward: false,
  });


  // Extra visitors gathered around the sword vitrine
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#8a5a3c", pose: "camera", scale: 0.94 }), {
    x: -3.78, z: 1.6, rotY: 0.24, phase: 0.36, stackIdx: 5, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#d39a45", pose: "child", scale: 0.94 }), {
    x: -3.02, z: 2.2, rotY: 0.12, phase: 0.39, stackIdx: 6, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#3f5a78", pose: "standing", scale: 0.92 }), {
    x: -0.72, z: 1.42, rotY: -0.2, phase: 0.42, stackIdx: 7, foldBackward: false,
  });
  hm.mount(leftRoot, createPaperTouristCard({ coat: "#6d7f4e", pose: "pointing", scale: 0.92 }), {
    x: -2.26, z: 2.42, rotY: 0.05, phase: 0.45, stackIdx: 8, foldBackward: false,
  });
  hm.mount(rightRoot, createPaperTouristCard({ coat: "#7a4f6b", pose: "standing", scale: 0.92 }), {
    x: 0.58, z: 2.3, rotY: 0.2, phase: 0.36, stackIdx: 8, foldBackward: false,
  });

  function setOpen(openAmount) {
    const t = THREE.MathUtils.clamp(openAmount, 0, 1);
    const vis = t > 0.01;
    leftRoot.visible = vis;
    rightRoot.visible = vis;
    hm.update(t);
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
