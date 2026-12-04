import * as THREE from "three";
import {
  createNorthPavilion3D,
  createSouthPavilion3D,
  createSidePavilion3D,
  createCrossBridgeHalf3D,
  createPaperMountains,
  createPaperPineTree,
  createPaperBroadleafTree,
  createGrassTuft,
  createWildflowerCluster,
  createPaperSunOnStick,
  createPaperCloudOnStick,
  createPaperCrane,
  createSignpost,
  createMuseumStele,
} from "./paper3d.js";
import { createHingeManager, createPaperTouristCard } from "./paperCard.js";

/**
 * Spread 1 — 1:1 "The Folded Atlas" × Hubei Provincial Museum 3D Folded-Paper Diorama!
 * Longitudinal Spine Layout:
 *   Back: Folded East Lake Mountains + Floating Sun & Clouds on Sticks + Flying Chu Cranes
 *   Top Spine: South Pavilion (南馆) straddling x = 0
 *   Mid Spine: North Pavilion (北馆 一主两翼) straddling x = 0
 *   Front Spine: Circular Water Pool + 3D Cross-Shaped White Stone Bridge (十字小桥)
 *   Flanks: West Pavilion (西馆·编钟馆) & East Pavilion (东馆·楚文化馆) + Dense Faceted Trees & Wildflowers
 */
export function createSpread1() {
  const leftRoot = new THREE.Group();
  const rightRoot = new THREE.Group();
  const popItems = [];
  const hotspots = [];
  const animatedCranes = [];

  const mount = (parent, obj, x, z, rotY = 0, phase = 0, floorPiece = false) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.01, z);
    pivot.rotation.y = rotY;
    pivot.add(obj);
    parent.add(pivot);

    obj.traverse((c) => {
      if (c.isMesh && c.userData.hotspot) hotspots.push(c);
    });

    const item = { pivot, phase, floorPiece, cur: 1, vel: 0 };
    popItems.push(item);
    return pivot;
  };

  // --- 0. Background Folded Mountains + Floating Sun, Clouds & Chu Cranes on Sticks ---
  const mountainMounts = [
    mount(leftRoot, createPaperMountains("left"), 0, -2.55, 0, 0.04),
    mount(rightRoot, createPaperMountains("right"), 0, -2.55, 0, 0.04),
  ];

  mount(leftRoot, createPaperSunOnStick(3.05), -1.95, -2.45, 0, 0.12);
  mount(leftRoot, createPaperCloudOnStick(2.2, 0.85), -3.55, -2.25, 0, 0.16);
  mount(rightRoot, createPaperCloudOnStick(2.65, 1.08), 2.55, -2.35, 0, 0.16);

  const crane1 = createPaperCrane(0.85);
  crane1.position.set(-0.95, 2.35, -1.95);
  leftRoot.add(crane1);
  animatedCranes.push({ obj: crane1, baseY: 2.35, phase: 0 });

  const crane2 = createPaperCrane(0.72, 0x74a399);
  crane2.position.set(1.25, 2.15, -1.75);
  rightRoot.add(crane2);
  animatedCranes.push({ obj: crane2, baseY: 2.15, phase: 2.1 });

  // --- 1. TOP ALONG SPINE: SOUTH PAVILION (南馆，跨中缝 x = 0) ---
  mount(leftRoot, createSouthPavilion3D("left"), 0, -1.65, 0, 0.0);
  mount(rightRoot, createSouthPavilion3D("right"), 0, -1.65, 0, 0.0);

  // --- 2. MIDDLE ALONG SPINE: NORTH PAVILION (北馆 一主两翼，跨中缝 x = 0) ---
  mount(leftRoot, createNorthPavilion3D("left"), 0, -0.05, 0, 0.06);
  mount(rightRoot, createNorthPavilion3D("right"), 0, -0.05, 0, 0.06);

  // --- 3. FRONT ALONG SPINE: CIRCULAR WATER POOL + 3D CROSS-BRIDGE (十字小桥) ---
  mount(leftRoot, createCrossBridgeHalf3D("left"), 0, 1.75, 0, 0.14, true);
  mount(rightRoot, createCrossBridgeHalf3D("right"), 0, 1.75, 0, 0.14, true);

  // --- 4. FLANKING WEST & EAST PAVILIONS (东馆·楚文化馆 on the left & 西馆·编钟馆 on the right: viewer faces south from the North Pavilion) ---
  mount(leftRoot, createSidePavilion3D("east"), -2.75, 1.18, 0.24, 0.1);
  mount(rightRoot, createSidePavilion3D("west"), 2.75, 1.18, -0.24, 0.1);

  // --- 5. DENSE FACETED PAPER FOREST, WILDFLOWERS & WOODEN SIGNPOST ---
  const leftTrees = [
    ["pine", -4.25, -1.75, 1.12, 0x2a5740],
    ["broad", -3.25, -1.85, 1.05, 0x80a64c],
    ["pine", -4.45, -0.45, 1.18, 0x2e5e44],
    ["broad", -3.75, -0.55, 0.96, 0xc78942],
    ["pine", -4.35,  0.95, 1.06, 0x2a5740],
    ["broad", -4.18,  2.05, 0.92, 0x7ba14a],
    ["pine", -2.25,  2.28, 0.85, 0x35694c],
  ];
  leftTrees.forEach(([type, x, z, s, col], i) => {
    const t = type === "pine" ? createPaperPineTree(s, col) : createPaperBroadleafTree(s, col);
    mount(leftRoot, t, x, z, i * 0.6, 0.2 + (i % 4) * 0.05);
  });

  const rightTrees = [
    ["pine", 4.25, -1.75, 1.1, 0x2a5740],
    ["broad", 3.25, -1.85, 1.02, 0xc48b44],
    ["pine", 4.45, -0.45, 1.16, 0x2e5e44],
    ["broad", 3.75, -0.55, 0.96, 0x7da34b],
    ["pine", 4.35,  0.95, 1.04, 0x2a5740],
    ["pine", 4.18,  1.98, 0.88, 0x35694c],
  ];
  rightTrees.forEach(([type, x, z, s, col], i) => {
    const t = type === "pine" ? createPaperPineTree(s, col) : createPaperBroadleafTree(s, col);
    mount(rightRoot, t, x, z, i * 0.7, 0.2 + (i % 4) * 0.05);
  });

  // Grass tufts & wildflowers
  [
    [leftRoot, -3.55, 2.28, true],
    [leftRoot, -1.55, 2.25, false],
    [leftRoot, -3.65, 0.28, false],
    [rightRoot, 1.55, 2.25, false],
    [rightRoot, 3.65, 0.28, true],
    [rightRoot, 2.25, 2.38, true],
  ].forEach(([parent, x, z, flower], i) => {
    mount(parent, flower ? createWildflowerCluster(1.0) : createGrassTuft(1.0), x, z, i * 0.4, 0.25);
  });

  // Signature Atlas Wooden Signpost on bottom-right!
  mount(rightRoot, createSignpost("湖博北广场"), 3.45, 2.12, -0.22, 0.22);
  mount(leftRoot, createMuseumStele(), -1.32, 2.64, 0, 0.22);

  // Tiny paper visitors strolling around the front plaza & cross-bridge pool
  const hm = createHingeManager();
  [
    [leftRoot, "#b85842", "standing", -1.32, 0.98, 0.2],
    [leftRoot, "#3b6a7a", "camera", -1.12, 2.48, 0.1],
    [leftRoot, "#d6a447", "child", -1.72, 1.98, 0.25],
    [leftRoot, "#5c4f75", "pointing", -0.9, 0.98, -0.1],
    [rightRoot, "#5c7a59", "pointing", 1.3, 1.0, -0.2],
    [rightRoot, "#445275", "standing", 1.16, 2.5, -0.1],
    [rightRoot, "#a34852", "child", 1.86, 1.94, -0.25],
    [rightRoot, "#9e6e48", "camera", 2.6, 2.42, -0.15],
  ].forEach(([parent, coat, pose, x, z, rotY], i) => {
    hm.mount(parent, createPaperTouristCard({ coat, pose, scale: 0.42 }), {
      x, z, rotY, phase: 0.3 + (i % 4) * 0.05, stackIdx: i % 4, foldBackward: false, wander: 0.55,
    });
  });

  let animTime = 0;
  function update(dt, openFrac, instant = false) {
    const pack = THREE.MathUtils.smoothstep(openFrac, 0, 0.22);
    const vis = pack > 0;
    leftRoot.visible = vis;
    rightRoot.visible = vis;
    if (!vis) return;

    animTime += dt;
    hm.update(openFrac);
    for (const item of popItems) {
      const start = 0.04 + item.phase * 0.45;
      const u = THREE.MathUtils.clamp((openFrac - start) / (0.96 - start), 0, 1);
      const target = u * u * (3 - 2 * u);
      if (instant || dt <= 0 || target < item.cur) {
        item.cur = target;
        item.vel = 0;
      } else {
        const force = (target - item.cur) * 145;
        item.vel = (item.vel + force * dt) * Math.exp(-14.5 * dt);
        item.cur = Math.max(0, item.cur + item.vel * dt);
      }
      const s = Math.max(0.001, item.cur);
      item.pivot.scale.set(pack, s * pack, pack);
      const inward = item.pivot.position.z < 0 ? 1 : -1;
      item.pivot.rotation.x = item.floorPiece ? 0 : inward * (1 - Math.min(1, s)) * 0.52;
    }
    for (const mountain of mountainMounts) mountain.position.z = THREE.MathUtils.lerp(-2.2, -2.55, pack);

    // Gentle floating crane motion
    animatedCranes.forEach((c) => {
      c.obj.scale.setScalar(openFrac);
      c.obj.position.y = (c.baseY + Math.sin(animTime * 2.1 + c.phase) * 0.09) * openFrac;
      c.obj.rotation.z = Math.sin(animTime * 2.1 + c.phase) * 0.08;
    });
  }

  return { leftRoot, rightRoot, hotspots, update };
}
