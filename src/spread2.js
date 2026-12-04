import * as THREE from "three";
import {
  createHingeManager,
  createPapercraftChimesTierCard,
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
  function triggerChimeAnimation() {
    chimeBounce = 2.4;
  }

  function setOpen(openAmount, dt = 0.016) {
    const t = THREE.MathUtils.clamp(openAmount, 0, 1);
    const vis = t > 0.01;
    leftRoot.visible = vis;
    rightRoot.visible = vis;
    hm.update(t);

    const tiers = [leftUpper, leftMid, leftLower, rightUpper, rightMid, rightLower];
    if (chimeBounce > 0 && t > 0.85) {
      chimeBounce = Math.max(0, chimeBounce - dt);
      tiers.forEach((item, idx) => {
        item.hinge.rotation.z =
          Math.sin(chimeBounce * 18 + idx * 0.7) * (chimeBounce / 2.4) * 0.028;
      });
    } else {
      tiers.forEach((item) => {
        item.hinge.rotation.z = 0;
      });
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
