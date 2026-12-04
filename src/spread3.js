import * as THREE from "three";
import {
  createThickCardstock,
  createHingeManager,
  createSwordCradleCard,
  createStanchionCard,
  createNameplateCard,
  createMuseumBenchCard,
  createPaperTouristCard,
} from "./paperCard.js";
import { createSwordHallMiniature3D } from "./paper3d.js";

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

  const bladeHeight = 0.98;
  const sword = createThickCardstock(swordTex, 6.22 * Math.hypot(1, 0.19), bladeHeight, {
    hotspot: "sword", thickness: 0.018, tabWidth: 0, borderScale: 1, alignBackPrint: true,
  });
  sword.position.y = -bladeHeight / 2;
  sword.userData.primaryHotspot = true;
  sword.userData.suppressWobble = true;
  sword.children.find((mesh) => mesh.geometry.type === "BoxGeometry").visible = false;

  const swordLinkage = new THREE.Group();
  const swordPivot = new THREE.Group();
  swordLinkage.userData.spineLinkage = true;
  swordPivot.add(sword);
  swordLinkage.add(swordPivot);
  leftRoot.add(swordLinkage);

  const support = [0, 1].map(() => {
    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 1, 0.014),
      new THREE.MeshStandardMaterial({ color: 0x887153, roughness: 0.95 })
    );
    tab.castShadow = true;
    swordLinkage.add(tab);
    return tab;
  });
  const supportBase = new THREE.Vector3();
  const supportElbow = new THREE.Vector3();
  const supportTip = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const direction = new THREE.Vector3();
  const swordPose = new THREE.Euler(0, 0, 0, "YZX");

  function setSwordPose(turn, sampleCurl) {
    const swing = THREE.MathUtils.smoothstep(turn, 0, 0.32);
    const fold = THREE.MathUtils.smoothstep(turn, 0.22, 0.73);
    swordPose.set(fold * Math.PI / 2, swing * Math.acos(0.68), (1 - fold) * Math.atan(0.19));
    swordPivot.rotation.copy(swordPose);
    swordPivot.scale.setScalar(THREE.MathUtils.smoothstep(1 - turn, 0, 0.18));
    swordPivot.position.set(
      THREE.MathUtils.lerp(-1.61, -2.65, swing),
      THREE.MathUtils.lerp(1.60, 0.018, fold),
      THREE.MathUtils.lerp(0.39, 0, swing)
    );

    supportBase.set(-2.62, 0.012 - sampleCurl(2.62).y, 0.04);
    supportTip.set(-0.15, -0.15, -0.017).multiplyScalar(swordPivot.scale.x).applyEuler(swordPose).add(swordPivot.position);
    supportElbow.copy(supportBase).lerp(supportTip, 0.5);
    supportElbow.z -= 0.34 * (1 - fold);
    for (const [i, from, to] of [[0, supportBase, supportElbow], [1, supportElbow, supportTip]]) {
      const tab = support[i];
      direction.subVectors(to, from);
      tab.position.copy(from).lerp(to, 0.5);
      tab.scale.y = direction.length();
      tab.scale.x = tab.scale.z = swordPivot.scale.x;
      tab.quaternion.setFromUnitVectors(up, direction.normalize());
    }
  }

  hm.mount(leftRoot, createStanchionCard(2.95, "#2f4d54"), {
    x: -2.78, z: 0.96, rotY: 0.07, phase: 0.26, stackIdx: 3, foldBackward: false,
  });

  hm.mount(leftRoot, createNameplateCard("越王勾践剑", "春秋晚期 · 鸟篆错金铭文", "sword"), {
    x: -1.62, z: 1.78, rotY: -0.18, phase: 0.34, stackIdx: 4, foldBackward: false,
  });

  const hall = createSwordHallMiniature3D();
  const hallScale = hall.root.scale.x;
  rightRoot.add(hall.root);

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

  function setOpen(openAmount, sampleCurl = () => ({ y: 0 })) {
    const t = THREE.MathUtils.clamp(openAmount, 0, 1);
    const vis = t > 0;
    leftRoot.visible = vis;
    rightRoot.visible = vis;
    hm.update(t);
    hall.setOpen(t);
    hall.root.scale.setScalar(hallScale * THREE.MathUtils.smoothstep(t, 0, 0.18));
    setSwordPose(1 - t, sampleCurl);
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
  };
}
