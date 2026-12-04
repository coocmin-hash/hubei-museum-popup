import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  createPaperBumpTexture,
  createPageEdgeStackTexture,
  createCoverTexture,
  createBackCoverTexture,
} from "./textures.js";
import {
  createAtlasPage1Texture,
  createAtlasGalleryPageTexture,
} from "./atlasPages.js";
import { createSpread1 } from "./spread1.js";
import { createSpread2 } from "./spread2.js";
import { createSpread3 } from "./spread3.js";
import { createSpread4 } from "./spread4.js";
import { createLeafClearance } from "./leafClearance.js";
import { sound } from "./audio.js";

await Promise.race([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((r) => setTimeout(r, 2500)),
]);

// =========================================================
// Official Hubei Provincial Museum Descriptions (湖博)
// =========================================================
const DETAILS = {
  north: {
    era: "湖博 · 北馆（综合馆）",
    title: "北馆 · 楚式高台建筑群",
    subtitle: "仿楚国高台大屋顶 · 一主两翼中轴格局",
    desc: "湖北省博物馆（简称“湖博”）北馆采用传统楚式“高台大屋顶”重檐庑殿顶建筑格局，深蓝色琉璃瓦庄重恢宏。常设《极目楚天》《荆楚百年英杰》及专题特展，前方紧邻十字小桥圆形水池广场，后方与南馆纵向贯通。",
    specs: [
      { k: "建筑风格", v: "仿楚高台重檐庑殿顶" },
      { k: "常设展览", v: "极目楚天 · 荆楚百年英杰 · 专题特展" },
      { k: "空间轴线", v: "南馆 → 北馆 → 十字桥广场" },
      { k: "地理位置", v: "武汉东湖风景区西岸" },
    ],
    images: ["assets/img/north_front.jpg", "assets/img/north_low.jpg", "assets/img/north_45.jpg"],
  },
  south: {
    era: "湖博 · 南馆（文展大楼）",
    title: "南馆 · 三期新馆主楼",
    subtitle: "极简石材悬挑体块 · 集中呈现十大镇馆之宝",
    desc: "2021年12月全面开放的湖博三期新馆（南主馆），位于北馆中轴纵深后侧，以现代极简石材大悬挑呼应古典飞檐。馆内集中呈现《曾侯乙》《越王勾践剑》《曾世家》《楚国八百年》《梁庄王珍藏》等核心大展。",
    specs: [
      { k: "建筑特色", v: "现代极简石材悬挑" },
      { k: "重点大展", v: "曾侯乙 · 越王勾践剑 · 楚国八百年 · 梁庄王" },
      { k: "开放年份", v: "2021年12月三期新馆开放" },
      { k: "空间衔接", v: "纵向贯通北馆 · 临瞰东湖" },
    ],
    images: ["assets/img/south_front.jpg", "assets/img/south_side.jpg"],
  },
  west: {
    era: "湖博 · 西馆（原编钟馆）",
    title: "西馆 · 编钟馆与沉浸剧场",
    subtitle: "广场西侧对称楚式蓝瓦展馆 · 声光数字体验空间",
    desc: "位于北馆前广场西侧，为湖北省博物馆一期标志性仿楚建筑，与东馆呈礼制对称。馆内设有《遇见·勾践剑》全息舞台剧场及《穿越青铜纪》VR沉浸体验空间，让千年荆楚文物在光影中“活”起来。",
    specs: [
      { k: "场馆位置", v: "北馆前广场西侧" },
      { k: "建筑格局", v: "一期仿楚蓝瓦坡顶建筑" },
      { k: "特色体验", v: "《遇见·勾践剑》全息剧场" },
      { k: "数字互动", v: "《穿越青铜纪》VR体验" },
    ],
    images: ["assets/img/north_front.jpg", "assets/img/chimes_wide.jpg", "assets/img/north_45.jpg"],
  },
  east: {
    era: "湖博 · 东馆（原楚文化馆）",
    title: "东馆 · 少儿馆",
    subtitle: "广场东侧对称楚式蓝瓦展馆 · 常设《永远的三峡》",
    desc: "位于北馆前广场东侧，与西馆遥相呼应，同为蓝瓦白檐楚风仿古建筑。馆内一楼常设《永远的三峡》大型专题展，系统呈现三峡地区远古巴楚至近代的文明脉络与考古珍品，并配套湖博文创空间。",
    specs: [
      { k: "场馆位置", v: "北馆前广场东侧" },
      { k: "常设大展", v: "《小小考古学家》 · 《永远的三峡》专题展" },
      { k: "建筑呼应", v: "与西馆对称拱卫中轴广场" },
      { k: "配套空间", v: "专题展陈 · 湖博文创" },
    ],
    images: ["assets/img/north_45.jpg", "assets/img/north_front.jpg", "assets/img/north_low.jpg"],
  },
  plaza: {
    era: "湖博 · 中轴礼仪广场",
    title: "北馆前广场 · 十字小桥与景池",
    subtitle: "圆形叠水景池 · 汉白玉十字石桥",
    desc: "北馆正门前的礼仪广场以圆形绿篱与清澈水池为中心，架设一座优雅的汉白玉十字形小桥。流水倒映蓝瓦飞檐，将北馆主楼、东西两馆与林荫广场有机串联为一体。",
    specs: [
      { k: "核心景观", v: "汉白玉十字小桥 · 圆形水池" },
      { k: "绿化环带", v: "对称模纹绿篱与古树草坪" },
      { k: "空间作用", v: "串联北馆与东、西两馆" },
      { k: "打卡视角", v: "湖博中轴经典全景机位" },
    ],
    images: ["assets/img/north_low.jpg", "assets/img/north_front.jpg"],
  },
  chimes: {
    era: "战国早期 · 约公元前433年",
    title: "曾侯乙编钟",
    subtitle: "湖博镇馆之宝 · 中国先秦礼乐巅峰",
    desc: "1978年出土于湖北随州曾侯乙墓，全套共65件青铜编钟，分三层八组悬挂于曲尺形铜木彩绘钟架上。每件钟均可“一钟双音”，音域跨五个半八度，十二半音齐备。",
    specs: [
      { k: "总件数", v: "65件（含镈钟1件）" },
      { k: "音域范围", v: "五个半八度 · 十二律全" },
      { k: "钟架尺寸", v: "长748cm × 宽335cm × 高265cm" },
      { k: "出土年份", v: "1978年 随州擂鼓墩" },
    ],
    images: ["assets/img/chimes_wide.jpg", "assets/img/chimes_hero.jpg", "assets/img/chimes_front.jpg", "assets/img/chimes_detail.jpg"],
    hasChimeAudio: true,
  },
  sword: {
    era: "春秋晚期 · 公元前5世纪",
    title: "越王勾践剑",
    subtitle: "“天下第一剑” · 千年不锈的青铜铸造传奇",
    desc: "1965年出土于湖北江陵望山一号楚墓。剑身饰满黑色菱形暗格纹，剑格嵌蓝色琉璃与绿松石，以鸟篆铭文错金“越王鸠浅自作用剑”八字，历经两千四百余年仍锋利如新。",
    specs: [
      { k: "通长 / 剑宽", v: "55.7cm / 4.6cm" },
      { k: "铭文工艺", v: "鸟篆错金八字铭文" },
      { k: "装饰特色", v: "菱形暗纹 · 琉璃与绿松石" },
      { k: "出土年份", v: "1965年 荆州望山一号墓" },
    ],
    images: ["assets/img/sword_full.jpg", "assets/img/sword_alt.jpg", "assets/img/sword_detail.jpg", "assets/img/sword_pommel.jpg"],
  },
  vase: {
    era: "元代 · 14世纪中期",
    title: "元青花四爱图梅瓶",
    subtitle: "存世极罕的元青花人物故事瓷器绝品",
    desc: "2006年出土于湖北钟祥明代郢靖王墓。以进口苏麻离青料绘就“王羲之爱兰、陶渊明爱菊、周敦颐爱莲、林和靖爱梅鹤”四幅高士雅趣图，青花发色浓艳苍翠。",
    specs: [
      { k: "器物尺寸", v: "高38.7cm · 口径6.4cm" },
      { k: "青花釉料", v: "进口苏麻离青料" },
      { k: "四爱主题", v: "兰 · 菊 · 莲 · 梅鹤" },
      { k: "出土年份", v: "2006年 钟祥郢靖王墓" },
    ],
    images: ["assets/img/vase_full.jpg", "assets/img/vase_alt.jpg", "assets/img/vase_m1.jpg", "assets/img/vase_m2.jpg", "assets/img/vase_m3.jpg", "assets/img/vase_m4.jpg"],
  },
};

const HOTSPOT_LABELS = {
  north: "北馆 · 综合馆（点击查看）",
  south: "南馆 · 三期新馆（点击查看）",
  west: "西馆 · 编钟馆与剧场（点击查看）",
  east: "东馆 · 楚文化馆（点击查看）",
  plaza: "北馆前广场 · 十字小桥（点击查看）",
  chimes: "曾侯乙编钟（点击奏乐 & 查看）",
  sword: "越王勾践剑（点击查看）",
  vase: "元青花四爱图梅瓶（点击查看）",
};

// =========================================================
// Three.js Scene — 1:1 "The Folded Atlas" Crisp Forest Studio!
// =========================================================
const container = document.getElementById("canvas-wrap");
const touchLayout = window.matchMedia("(any-pointer: coarse)");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b3026);
scene.fog = new THREE.Fog(0x1b3026, 26, 52);

function cameraFov() {
  if (!touchLayout.matches) return 30;
  const aspect = window.innerWidth / window.innerHeight;
  const fitWidth = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(21)) / aspect);
  return Math.max(window.innerHeight <= 540 ? 38 : 33, THREE.MathUtils.radToDeg(fitWidth));
}

const camera = new THREE.PerspectiveCamera(
  cameraFov(),
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Crisp editorial framing — entire open book + dark leather border + arched turning page fit cleanly!
const HERO_CAM = {
  pos: new THREE.Vector3(0.0, 7.1, 15.8),
  target: new THREE.Vector3(0.0, 0.95, 0.2),
};
const COVER_CAM = {
  pos: new THREE.Vector3(0.0, 9.2, 11.4),
  target: new THREE.Vector3(0.0, 0.25, 0.15),
};

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 6.5;
controls.maxDistance = 26;
controls.maxPolarAngle = Math.PI * 0.46;
controls.minPolarAngle = 0.18;

// Warm directional studio sunlight + crisp forest ambient bounce
const hemiLight = new THREE.HemisphereLight(0xfff5de, 0x264236, 0.96);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff1d2, 1.62);
keyLight.position.set(7.5, 13.5, 9.0);
keyLight.castShadow = true;
const shadowSize = touchLayout.matches ? 1024 : 2048;
keyLight.shadow.mapSize.set(shadowSize, shadowSize);
keyLight.shadow.camera.left = -9;
keyLight.shadow.camera.right = 9;
keyLight.shadow.camera.top = 9;
keyLight.shadow.camera.bottom = -9;
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 32;
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.018;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xa3c9be, 0.48);
fillLight.position.set(-8, 6, -4);
scene.add(fillLight);

// Subtle dark forest table catcher
const table = new THREE.Mesh(
  new THREE.PlaneGeometry(54, 54),
  new THREE.MeshStandardMaterial({ color: 0x182b22, roughness: 0.96 })
);
table.rotation.x = -Math.PI / 2;
table.position.y = -0.62;
table.receiveShadow = true;
scene.add(table);

// =========================================================
// 1:1 "The Folded Atlas" Thick Open Book + Flexible Curving Turning Leaf!
// =========================================================
const PAGE_W = 5.3;
const PAGE_H = 5.9;
const COVER_BOARD_T = 0.11;
const RIGHT_BLOCK_H = 0.44;
const LEFT_BLOCK_H = 0.36;

await Promise.race([
  Promise.allSettled([
    document.fonts.ready,
    document.fonts.load('700 32px "Noto Serif SC"', "湖博北广场湖北省博物館"),
  ]),
  new Promise((r) => setTimeout(r, 1500)),
]);

const bumpMap = createPaperBumpTexture();
const pageEdgeTex = createPageEdgeStackTexture();
const textureLoader = new THREE.TextureLoader();

const coverTex = createCoverTexture();
const backCoverTex = createBackCoverTexture();
const s1LeftTex = createAtlasPage1Texture("left");
const s1RightTex = createAtlasPage1Texture("right");

const s2LeftTex = createAtlasGalleryPageTexture("left", {
  plate: "02",
  label: "曾侯乙编钟",
  ornament: "chimes",
  floorColor: "#ded4bf",
  carpetColor: "#8e2624",
  accentLine: "#dfb868",
  seed: 201,
});
const s2RightTex = createAtlasGalleryPageTexture("right", {
  plate: "02",
  label: "曾侯乙编钟",
  ornament: "chimes",
  floorColor: "#ded4bf",
  carpetColor: "#8e2624",
  accentLine: "#dfb868",
  seed: 202,
});

const s3LeftTex = createAtlasGalleryPageTexture("left", {
  plate: "03",
  label: "越王勾践剑",
  ornament: "sword",
  floorColor: "#dcd6c8",
  carpetColor: "#424a4c",
  accentLine: "#d8b460",
  seed: 301,
});
const s3RightTex = createAtlasGalleryPageTexture("right", {
  plate: "03",
  label: "越王勾践剑",
  ornament: "sword",
  floorColor: "#dcd6c8",
  carpetColor: "#424a4c",
  accentLine: "#d8b460",
  seed: 302,
});

const s4LeftTex = createAtlasGalleryPageTexture("left", {
  plate: "04",
  label: "元青花四爱图梅瓶",
  ornament: "vase",
  floorColor: "#e8e4da",
  carpetColor: "#b5b0a6",
  accentLine: "#2e5488",
  seed: 401,
});
const s4RightTex = createAtlasGalleryPageTexture("right", {
  plate: "04",
  label: "元青花四爱图梅瓶",
  ornament: "vase",
  floorColor: "#e8e4da",
  carpetColor: "#b5b0a6",
  accentLine: "#2e5488",
  seed: 402,
});

[s1LeftTex, s2LeftTex, s3LeftTex, s4LeftTex].forEach((t) => {
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI;
});

const bookGroup = new THREE.Group();
scene.add(bookGroup);

const leatherMat = new THREE.MeshStandardMaterial({
  color: 0x3b2a22, // warm dark-brown vintage leather hardcover matching Atlas bottom edge!
  roughness: 0.88,
  bumpMap,
  bumpScale: 0.014,
});
const pageStackSideMat = new THREE.MeshStandardMaterial({
  map: pageEdgeTex,
  roughness: 0.94,
  bumpMap,
  bumpScale: 0.018,
});
const makePageMat = (map) =>
  new THREE.MeshStandardMaterial({
    map,
    roughness: 0.92,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.016,
  });

// Thick leather spine + crimson silk ribbon hanging straight down from center spine!
const spineBase = new THREE.Mesh(
  new THREE.BoxGeometry(0.36, 0.16, PAGE_H + 0.24),
  leatherMat
);
spineBase.position.set(0, -0.52, 0);
spineBase.castShadow = true;
bookGroup.add(spineBase);

const spineRibbon = new THREE.Mesh(
  new THREE.BoxGeometry(0.28, 0.018, 0.95),
  new THREE.MeshStandardMaterial({ color: 0x8f342b, roughness: 0.78 })
);
spineRibbon.position.set(0, -0.5, PAGE_H / 2 + 0.45);
spineRibbon.rotation.x = 0.22;
spineRibbon.castShadow = true;
bookGroup.add(spineRibbon);

// 1. FIXED BACK HARDCOVER + THICK RIGHT PAGE STACK (top face y = 0.0)
const backHardcover = new THREE.Mesh(
  new THREE.BoxGeometry(PAGE_W + 0.22, COVER_BOARD_T, PAGE_H + 0.24),
  [leatherMat, leatherMat, leatherMat, makePageMat(backCoverTex), leatherMat, leatherMat]
);
backHardcover.position.set((PAGE_W + 0.22) / 2, -RIGHT_BLOCK_H - COVER_BOARD_T / 2, 0);
backHardcover.castShadow = true;
backHardcover.receiveShadow = true;
bookGroup.add(backHardcover);

const rightPageBlock = new THREE.Mesh(
  new THREE.BoxGeometry(PAGE_W, RIGHT_BLOCK_H, PAGE_H),
  [pageStackSideMat, pageStackSideMat, makePageMat(s4RightTex), pageStackSideMat, pageStackSideMat, pageStackSideMat]
);
rightPageBlock.position.set(PAGE_W / 2, -RIGHT_BLOCK_H / 2, 0);
rightPageBlock.castShadow = true;
rightPageBlock.receiveShadow = true;
bookGroup.add(rightPageBlock);

const spread4RightAnchor = new THREE.Group();
spread4RightAnchor.position.set(0, 0.002, 0);
bookGroup.add(spread4RightAnchor);

// 2. THREE FLEXIBLE CURVING INTERIOR LEAVES (Leaf 1, Leaf 2, Leaf 3)
const LEAF_SEGS = 24;
function createFlexibleLeaf(topTex, bottomTex) {
  const pivot = new THREE.Group();
  bookGroup.add(pivot);

  const geo = new THREE.BoxGeometry(PAGE_W, 0.032, PAGE_H, LEAF_SEGS, 1, 1);
  geo.translate(PAGE_W / 2, 0, 0);
  const basePos = geo.attributes.position.array.slice();

  const mesh = new THREE.Mesh(geo, [
    pageStackSideMat,
    pageStackSideMat,
    makePageMat(topTex),
    makePageMat(bottomTex),
    pageStackSideMat,
    pageStackSideMat,
  ]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pivot.add(mesh);

  const topAnchor = new THREE.Group();
  topAnchor.position.set(0, 0.018, 0);
  pivot.add(topAnchor);

  const bottomAnchor = new THREE.Group();
  bottomAnchor.position.set(0, -0.018, 0);
  bottomAnchor.rotation.z = Math.PI;
  pivot.add(bottomAnchor);

  let lastCurl = -1;
  function applyCurl(turnFrac, extraFlex = 0) {
    const archAmp = Math.sin(turnFrac * Math.PI) * 0.56 + extraFlex * Math.sin(turnFrac * Math.PI);
    if (Math.abs(archAmp - lastCurl) < 0.0005) return;
    lastCurl = archAmp;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      const u = bx / PAGE_W;
      const bendY = Math.sin(u * Math.PI) * archAmp * 0.85;
      pos.setXYZ(i, bx, by + bendY, bz);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function sampleCurl(x) {
    const u = THREE.MathUtils.clamp(x / PAGE_W, 0, 1) * LEAF_SEGS;
    const i = Math.min(Math.floor(u), LEAF_SEGS - 1);
    const y0 = Math.sin(i * Math.PI / LEAF_SEGS) * lastCurl * 0.85;
    const y1 = Math.sin((i + 1) * Math.PI / LEAF_SEGS) * lastCurl * 0.85;
    return {
      y: THREE.MathUtils.lerp(y0, y1, u - i),
      slope: (y1 - y0) * LEAF_SEGS / PAGE_W,
    };
  }

  const surfaceMounts = [];
  function attach(root, face) {
    (face === 1 ? topAnchor : bottomAnchor).add(root);
    for (const item of [...root.children]) {
      if (item.userData.spineLinkage) continue;
      const mount = new THREE.Group();
      root.add(mount);
      mount.add(item);
      surfaceMounts.push({ mount, item, face });
    }
  }

  function updateSurfaceMounts() {
    for (const { mount, item, face } of surfaceMounts) {
      const x = item.position.x;
      const { y, slope } = sampleCurl(x * face);
      const tilt = Math.atan(slope);
      mount.rotation.z = tilt;
      mount.position.set(x * (1 - Math.cos(tilt)), face * y - x * Math.sin(tilt), 0);
    }
  }

  return { pivot, mesh, attach, applyCurl, sampleCurl, updateSurfaceMounts, get curl() { return lastCurl * 0.85; } };
}

const leaf3 = createFlexibleLeaf(s3RightTex, s4LeftTex);
const leaf2 = createFlexibleLeaf(s2RightTex, s3LeftTex);
const leaf1 = createFlexibleLeaf(s1RightTex, s2LeftTex);

// 3. CHUNKY FRONT HARDCOVER + ATTACHED LEFT PAGE STACK (Leaf 0)
const coverPivot = new THREE.Group();
coverPivot.position.set(0, 0.54, 0);
bookGroup.add(coverPivot);

const frontCoverMesh = new THREE.Mesh(
  new THREE.BoxGeometry(PAGE_W + 0.22, COVER_BOARD_T, PAGE_H + 0.24),
  [leatherMat, leatherMat, makePageMat(coverTex), leatherMat, leatherMat, leatherMat]
);
frontCoverMesh.position.set((PAGE_W + 0.22) / 2, 0, 0);
frontCoverMesh.castShadow = true;
frontCoverMesh.receiveShadow = true;
frontCoverMesh.userData.isCover = true;
coverPivot.add(frontCoverMesh);

const leftPageBlock = new THREE.Mesh(
  new THREE.BoxGeometry(PAGE_W, LEFT_BLOCK_H, PAGE_H),
  [pageStackSideMat, pageStackSideMat, pageStackSideMat, makePageMat(s1LeftTex), pageStackSideMat, pageStackSideMat]
);
leftPageBlock.position.set(PAGE_W / 2, -COVER_BOARD_T / 2 - LEFT_BLOCK_H / 2, 0);
leftPageBlock.castShadow = true;
leftPageBlock.receiveShadow = true;
coverPivot.add(leftPageBlock);

const spread1LeftAnchor = new THREE.Group();
spread1LeftAnchor.position.set(0, -COVER_BOARD_T / 2 - LEFT_BLOCK_H - 0.002, 0);
spread1LeftAnchor.rotation.z = Math.PI;
coverPivot.add(spread1LeftAnchor);

const BOOK_DRAG_MESHES = [
  frontCoverMesh,
  leftPageBlock,
  leaf1.mesh,
  leaf2.mesh,
  leaf3.mesh,
  rightPageBlock,
  backHardcover,
];

// Mount Spreads 1, 2, 3, 4
const spread1 = createSpread1();
spread1LeftAnchor.add(spread1.leftRoot);
leaf1.attach(spread1.rightRoot, 1);

const spread2 = createSpread2(textureLoader);
leaf1.attach(spread2.leftRoot, -1);
leaf2.attach(spread2.rightRoot, 1);

const spread3 = createSpread3(textureLoader);
leaf2.attach(spread3.leftRoot, -1);
leaf3.attach(spread3.rightRoot, 1);

const spread4 = createSpread4(textureLoader);
leaf3.attach(spread4.leftRoot, -1);
spread4RightAnchor.add(spread4.rightRoot);

const coverFace = { pivot: coverPivot, curl: 0, face: -1, offset: -COVER_BOARD_T / 2 - LEFT_BLOCK_H };
const backFace = { pivot: bookGroup, curl: 0, face: 1, offset: 0 };
const flexibleFace = (leaf, face) => ({ pivot: leaf.pivot, get curl() { return leaf.curl; }, face, offset: face * 0.016 });
const spreadFaces = [0, 1, 2, 3].map((index) => [
  coverFace,
  ...[leaf1, leaf2, leaf3].map((leaf, i) => flexibleFace(leaf, i < index ? -1 : 1)),
  backFace,
]);
const clearance = [spread1, spread2, spread3, spread4].map(({ leftRoot, rightRoot }, i) =>
  createLeafClearance([leftRoot, rightRoot], PAGE_W, PAGE_H, LEAF_SEGS, spreadFaces[i])
);
const bookInverse = new THREE.Matrix4();

// =========================================================
// State & Physics
// =========================================================
let bookProgress = 0;
let targetProgress = bookProgress;
let dragVelocity = 0.0;
let pageFlex = 0.0;
let isDraggingPage = false;

let camGoal = { pos: COVER_CAM.pos.clone(), target: COVER_CAM.target.clone(), active: false };

function moveCamera(preset) {
  const c = preset === "cover" ? COVER_CAM : HERO_CAM;
  camGoal = { pos: c.pos.clone(), target: c.target.clone(), active: true };
}

function applyBookKinematics(progress, dt = 0.016, instant = false) {
  const p = THREE.MathUtils.clamp(progress, 0, 4);
  const leaf0T = THREE.MathUtils.clamp(p, 0, 1);
  const leaf1T = THREE.MathUtils.clamp(p - 1, 0, 1);
  const leaf2T = THREE.MathUtils.clamp(p - 2, 0, 1);
  const leaf3T = THREE.MathUtils.clamp(p - 3, 0, 1);

  coverPivot.rotation.z = leaf0T * Math.PI;
  leaf1.pivot.rotation.z = leaf1T * Math.PI;
  leaf2.pivot.rotation.z = leaf2T * Math.PI;
  leaf3.pivot.rotation.z = leaf3T * Math.PI;

  leaf1.applyCurl(leaf1T, pageFlex);
  leaf2.applyCurl(leaf2T, pageFlex);
  leaf3.applyCurl(leaf3T, pageFlex);

  // Clean vertical stack heights (ZERO clipping across all 4 spreads!)
  const openY = THREE.MathUtils.lerp(-0.294, -0.47, Math.pow(leaf1T, 0.7));
  coverPivot.position.y = THREE.MathUtils.lerp(0.56, openY, leaf0T);
  leaf1.pivot.position.y = THREE.MathUtils.lerp(0.105, 0.024, leaf1T);
  const swordPackingClearance = 0.032;
  leaf2.pivot.position.y = THREE.MathUtils.lerp(0.064, 0.068, leaf2T)
    + swordPackingClearance * (1 - THREE.MathUtils.smoothstep(leaf2T, 0, 0.12));
  leaf3.pivot.position.y = THREE.MathUtils.lerp(0.024, 0.112, leaf3T)
    + swordPackingClearance * THREE.MathUtils.smoothstep(leaf3T, 0.88, 1);

  const spreadOpen = (inT, outT) => Math.min(inT, 1 - outT);
  const spread1Open = spreadOpen(leaf0T, leaf1T);
  const spread2Open = spreadOpen(leaf1T, leaf2T);
  const spread3Open = spreadOpen(leaf2T, leaf3T);
  const spread4Open = spreadOpen(leaf3T, 0);

  spread1.update(dt, spread1Open, instant);
  spread2.setOpen(spread2Open, dt, leaf2T);
  spread3.setOpen(spread3Open, leaf2.sampleCurl);
  spread4.setOpen(spread4Open);

  leaf1.updateSurfaceMounts();
  leaf2.updateSurfaceMounts();
  leaf3.updateSurfaceMounts();

  bookGroup.position.x = -(PAGE_W / 2) * (1 - leaf0T);
  const turningLeaf = Number.isInteger(p) ? null : Math.floor(p);
  const leftEdge = Math.min(0, Math.cos(leaf0T * Math.PI)) * PAGE_W;
  bookGroup.updateWorldMatrix(true, false);
  bookInverse.copy(bookGroup.matrixWorld).invert();
  if (turningLeaf !== null) {
    for (const pivot of [coverPivot, leaf1.pivot, leaf2.pivot, leaf3.pivot]) pivot.updateWorldMatrix(false, false);
  }
  [spread1Open, spread2Open, spread3Open, spread4Open].forEach((open, i) =>
    clearance[i].update(open > 0, bookInverse, leftEdge, turningLeaf)
  );
}

// =========================================================
// 1:1 Editorial UI Sync
// =========================================================
const chapterHero = document.getElementById("chapter-hero");
const chapterEyebrow = document.getElementById("chapter-eyebrow");
const chapterTitle = document.getElementById("chapter-title");
const chapterPlace = document.getElementById("chapter-place");
const chapterTip = document.getElementById("chapter-tip");
const storyFooter = document.getElementById("story-footer");
const storyText = document.getElementById("story-text");
const turnStatus = document.getElementById("turn-status");
const turnCounter = document.getElementById("turn-counter");
const openSlider = document.getElementById("open-slider");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const hoverTag = document.getElementById("hover-tag");
const mapDrawer = document.getElementById("map-drawer");

function syncUI(p) {
  const pct = Math.round(p * 100);
  if (document.activeElement !== openSlider) {
    openSlider.value = String(pct);
  }

  const nearest = Math.round(p);
  const midTurn = Math.abs(p - nearest) > 0.06;
  chapterHero.style.opacity = midTurn ? "0" : "1";
  storyFooter.style.opacity = midTurn ? "0" : "1";

  if (midTurn) {
    const fromIdx = Math.floor(p);
    const subPct = Math.round((p - fromIdx) * 100);
    turnStatus.textContent = `PAGE TURN · ${subPct}%`;
    turnCounter.textContent = `0${fromIdx} → 0${fromIdx + 1}`;
  } else {
    turnStatus.textContent = "拖拽翻页 · 旋转视角";
    if (nearest === 0) {
      turnCounter.textContent = "00 / 04";
      chapterEyebrow.textContent = "COVER · 精装封皮";
      chapterTitle.textContent = "荆楚瑰宝立体书";
      chapterPlace.textContent = "湖北省博物馆 · 湖博";
      chapterTip.textContent = "向左拖拽封面或点击封面翻开第一页。";
      storyText.textContent = "翻开这本手工纸艺立体图志，从东湖之滨的楚式殿堂走进三大镇馆展厅。";
    } else if (nearest === 1) {
      turnCounter.textContent = "01 / 04";
      chapterEyebrow.textContent = "CHAPTER 01 / 04 · 湖博四馆";
      chapterTitle.textContent = "南北主馆";
      chapterPlace.textContent = "东湖之滨 · 湖北省博物馆";
      chapterTip.textContent = "左右拖拽书页翻页，或点击建筑查看介绍。";
      storyText.textContent = "南馆、北馆沿中轴纵向贯通，东西两馆拱卫汉白玉十字小桥与圆形水池。";
    } else if (nearest === 2) {
      turnCounter.textContent = "02 / 04";
      chapterEyebrow.textContent = "CHAPTER 02 / 04 · 礼乐展厅";
      chapterTitle.textContent = "曾侯乙编钟";
      chapterPlace.textContent = "南主馆 · 曾侯乙展厅";
      chapterTip.textContent = "点击编钟聆听千年五声古乐，漫游青铜礼乐展柜。";
      storyText.textContent = "六十五件青铜编钟凌空列阵，游客驻足展柜与一米线前，共赏先秦音乐巅峰。";
    } else if (nearest === 3) {
      turnCounter.textContent = "03 / 04";
      chapterEyebrow.textContent = "CHAPTER 03 / 04 · 剑影展厅";
      chapterTitle.textContent = "越王勾践剑";
      chapterPlace.textContent = "南主馆 · 越王勾践剑特展厅";
      chapterTip.textContent = "点击越王勾践剑或展柜，近赏两千四百年不锈剑锋。";
      storyText.textContent = "菱形暗纹与鸟篆错金铭文在聚光展厅中熠熠生辉，游人俯身细观春秋神兵。";
    } else {
      turnCounter.textContent = "04 / 04";
      chapterEyebrow.textContent = "CHAPTER 04 / 04 · 青花展厅";
      chapterTitle.textContent = "元青花四爱图梅瓶";
      chapterPlace.textContent = "南主馆 · 梁庄王与瓷器展厅";
      chapterTip.textContent = "点击梅瓶与四爱图折屏，细品苏麻离青人物雅韵。";
      storyText.textContent = "兰、菊、莲、梅鹤四幅高士折屏环绕青花梅瓶，游客在瓷艺展柜间悠然观览。";
    }
  }

  btnPrev.disabled = p < 0.05;
  btnNext.disabled = p > 3.95;
}

function goToProgress(nextP, silent = false) {
  const clamped = THREE.MathUtils.clamp(nextP, 0, 4);
  if (!silent && Math.abs(clamped - targetProgress) > 0.12) {
    sound.playPageFlip();
  }
  dragVelocity = 0;
  targetProgress = clamped;
  hoverTag.classList.remove("visible");
  closeDetail();
  moveCamera(clamped < 0.15 ? "cover" : "hero");
}

// =========================================================
// Anchored Dark-Brown Parchment Popover Card
// =========================================================
const modal = document.getElementById("detail-modal");
const detailCard = document.getElementById("detail-card");
const detailImg = document.getElementById("detail-img");
const detailThumbs = document.getElementById("detail-thumbs");
const detailEra = document.getElementById("detail-era");
const detailTitle = document.getElementById("detail-title");
const detailSubtitle = document.getElementById("detail-subtitle");
const detailDesc = document.getElementById("detail-desc");
const detailSpecs = document.getElementById("detail-specs");
const btnPlayChime = document.getElementById("btn-play-chime");

let activeDetailObj = null;
const _projVec = new THREE.Vector3();
const _box3 = new THREE.Box3();

const ALL_HOTSPOTS = [
  ...spread1.hotspots,
  ...spread2.hotspots,
  ...spread3.hotspots,
  ...spread4.hotspots,
];

function hotspotRootOf(obj) {
  let node = obj;
  while (node && !node.userData.hotspotRoot) node = node.parent;
  return node || obj;
}

function findHotspotMesh(id) {
  const matches = ALL_HOTSPOTS.filter((m) => m.userData.hotspot === id);
  return matches.find((m) => hotspotRootOf(m).userData.primaryHotspot) || matches[0] || null;
}

// Gentle paper "wobble" on the clicked exhibit / building (both spine halves share one key)
const wobbles = new Map();
function triggerWobble(obj) {
  const key = hotspotRootOf(obj).userData.hotspotRoot;
  if (!key) return;
  const roots = new Set(ALL_HOTSPOTS.map(hotspotRootOf).filter((r) => r.userData.hotspotRoot === key));
  roots.forEach((root) => {
    if (root.userData.suppressWobble) return;
    const w = wobbles.get(root);
    if (w) w.t = 0;
    else wobbles.set(root, { t: 0, rotX: root.rotation.x, rotZ: root.rotation.z, scaleY: root.scale.y, seed: Math.random() * 6 });
  });
}

function updateWobbles(dt) {
  wobbles.forEach((w, root) => {
    w.t += dt;
    const decay = Math.exp(-w.t * 3.2);
    const ph = w.t * 12.5;
    root.rotation.x = w.rotX + Math.sin(ph) * 0.05 * decay;
    root.rotation.z = w.rotZ + Math.sin(ph * 0.8 + w.seed) * 0.018 * decay;
    root.scale.y = w.scaleY * (1 + Math.sin(ph + 1.2) * 0.035 * decay);
    if (w.t > 1.8) {
      root.rotation.x = w.rotX;
      root.rotation.z = w.rotZ;
      root.scale.y = w.scaleY;
      wobbles.delete(root);
    }
  });
}

function updateCameraProjection() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.fov = cameraFov();
  camera.clearViewOffset();
  if (touchLayout.matches && modal.classList.contains("open")) {
    detailCard.style.removeProperty("left");
    detailCard.style.removeProperty("top");
    const sheet = detailCard.getBoundingClientRect();
    const top = document.querySelector(".brand-bar").getBoundingClientRect().bottom + 12;
    if (width > height && height <= 540) {
      const scale = Math.min(1, (sheet.left - 16) / (height * 1.18));
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / scale));
      camera.setViewOffset(width, height, (width - sheet.left) / 2, -top / 4, width, height);
    } else {
      const scale = Math.min(1, (sheet.top - top) / (height * 0.46));
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / scale));
      camera.setViewOffset(width, height, 0, (height - sheet.top - top) / 2, width, height);
    }
  }
  camera.updateProjectionMatrix();
}

function updateAnchoredPopoverPos() {
  if (touchLayout.matches) return;
  if (!modal.classList.contains("open") || !activeDetailObj) return;
  _box3.setFromObject(activeDetailObj);
  if (_box3.isEmpty()) return;
  _box3.getCenter(_projVec);
  _projVec.y = _box3.max.y * 0.7 + _box3.min.y * 0.3;
  _projVec.project(camera);

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const sx = (_projVec.x * 0.5 + 0.5) * vw;
  const sy = (-_projVec.y * 0.5 + 0.5) * vh;

  const cardW = detailCard.offsetWidth || 352;
  const cardH = detailCard.offsetHeight || 440;
  const margin = 18;

  let left = sx + 30;
  if (left + cardW + margin > vw) left = sx - cardW - 30;
  left = Math.max(margin, Math.min(vw - cardW - margin, left));

  let top = sy - cardH * 0.42;
  top = Math.max(70, Math.min(vh - cardH - 86, top));

  detailCard.style.left = `${Math.round(left)}px`;
  detailCard.style.top = `${Math.round(top)}px`;
}

function openDetail(id, clickedObj = null) {
  const data = DETAILS[id];
  if (!data) return;
  sound.playCardTap();
  if (data.hasChimeAudio) {
    spread2.triggerChimeSway();
    sound.playChimePhrase();
  }
  mapDrawer.classList.remove("open");
  activeDetailObj = clickedObj || findHotspotMesh(id);
  if (!data.hasChimeAudio && activeDetailObj) triggerWobble(activeDetailObj);

  detailEra.textContent = data.era;
  detailTitle.textContent = data.title;
  detailSubtitle.textContent = data.subtitle;
  detailDesc.textContent = data.desc;
  detailImg.src = data.images[0];

  detailThumbs.innerHTML = "";
  data.images.forEach((src, i) => {
    const img = document.createElement("img");
    img.src = src;
    img.className = "detail-thumb" + (i === 0 ? " active" : "");
    img.addEventListener("click", () => {
      detailImg.src = src;
      detailThumbs.querySelectorAll(".detail-thumb").forEach((el) => el.classList.remove("active"));
      img.classList.add("active");
    });
    detailThumbs.appendChild(img);
  });

  detailSpecs.innerHTML = data.specs
    .map((s) => `<div class="spec-item"><span>${s.k}</span><strong>${s.v}</strong></div>`)
    .join("");
  btnPlayChime.classList.toggle("show", Boolean(data.hasChimeAudio));
  modal.classList.add("open");
  document.body.classList.add("showing-detail");
  if (touchLayout.matches) updateCameraProjection();
  updateAnchoredPopoverPos();
}

function closeDetail() {
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open");
  document.body.classList.remove("showing-detail");
  activeDetailObj = null;
  if (touchLayout.matches) updateCameraProjection();
}

new ResizeObserver(() => {
  if (touchLayout.matches && modal.classList.contains("open")) updateCameraProjection();
}).observe(detailCard);

document.getElementById("detail-close").addEventListener("click", closeDetail);
btnPlayChime.addEventListener("click", () => {
  spread2.triggerChimeSway();
  sound.playChimePhrase();
});

// =========================================================
// UI Buttons & Map Drawer
// =========================================================
btnPrev.addEventListener("click", () => {
  goToProgress(Math.max(0, Math.round(targetProgress) - 1));
});
btnNext.addEventListener("click", () => {
  goToProgress(Math.min(4, Math.round(targetProgress) + 1));
});

openSlider.addEventListener("input", () => {
  const val = parseFloat(openSlider.value) / 100;
  dragVelocity = 0;
  targetProgress = val;
  bookProgress = val;
  syncUI(bookProgress);
});

document.getElementById("btn-reset").addEventListener("click", () => {
  moveCamera(bookProgress < 0.15 ? "cover" : "hero");
});

const ICON_SOUND_ON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
const ICON_SOUND_OFF = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
const btnSound = document.getElementById("btn-sound");
btnSound.addEventListener("click", () => {
  const on = sound.toggle();
  btnSound.innerHTML = on ? ICON_SOUND_ON : ICON_SOUND_OFF;
});

document.getElementById("btn-map").addEventListener("click", () => {
  mapDrawer.classList.toggle("open");
});

mapDrawer.addEventListener("click", (e) => {
  const jumpBtn = e.target.closest("[data-jump]");
  if (jumpBtn) {
    mapDrawer.classList.remove("open");
    goToProgress(parseFloat(jumpBtn.dataset.jump));
    return;
  }
  const inspectBtn = e.target.closest("[data-inspect]");
  if (inspectBtn) {
    const id = inspectBtn.dataset.inspect;
    mapDrawer.classList.remove("open");
    const spreadMap = { chimes: 2.0, sword: 3.0, vase: 4.0 };
    const neededSpread = spreadMap[id] ?? 1.0;
    if (Math.abs(bookProgress - neededSpread) > 0.2) {
      goToProgress(neededSpread);
      setTimeout(() => openDetail(id), 650);
    } else {
      openDetail(id);
    }
  }
});

document.getElementById("btn-read-page").addEventListener("click", () => {
  const n = Math.round(bookProgress);
  if (n <= 1) openDetail("north");
  else if (n === 2) openDetail("chimes");
  else if (n === 3) openDetail("sword");
  else openDetail("vase");
});

controls.addEventListener("start", () => {
  camGoal.active = false;
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeDetail();
    mapDrawer.classList.remove("open");
  }
  if (e.key === "ArrowRight" || e.key === " ") {
    e.preventDefault();
    goToProgress(Math.min(4, Math.round(targetProgress) + 1));
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    goToProgress(Math.max(0, Math.round(targetProgress) - 1));
  }
});

// =========================================================
// Raycasting + Natural Direct Mouse-Drag Page Turning!
// =========================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
let lastDragX = 0;
let lastDragTime = 0;
let pointerDownOnBook = false;
let dragStarted = false;
const touchPointers = new Set();
let touchBook = false;
let multiTouch = false;

function updatePointerNDC(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function getInteractiveTargets() {
  if (bookProgress < 0.15) return [frontCoverMesh];
  if (bookProgress >= 0.4 && bookProgress <= 1.45) return spread1.hotspots;
  if (bookProgress > 1.45 && bookProgress <= 2.45) return spread2.hotspots;
  if (bookProgress > 2.45 && bookProgress <= 3.45) {
    return spread3.hotspots.filter((mesh) => {
      for (let node = mesh; node; node = node.parent) {
        if (!node.visible) return false;
      }
      return true;
    });
  }
  if (bookProgress > 3.45) return spread4.hotspots;
  return [];
}

function startPointer(e) {
  downPos = { x: e.clientX, y: e.clientY };
  lastDragX = e.clientX;
  lastDragTime = performance.now();
  dragStarted = false;

  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([...BOOK_DRAG_MESHES, ...getInteractiveTargets()], false);
  pointerDownOnBook = hits.length > 0;
}

function dragPage(e) {
  const totalDx = e.clientX - downPos.x;
  const totalDy = e.clientY - downPos.y;
  if (!dragStarted && Math.hypot(totalDx, totalDy) > 7) {
    if (Math.abs(totalDx) >= Math.abs(totalDy) * 0.78) {
      dragStarted = true;
      isDraggingPage = true;
      if (e.pointerType !== "touch") controls.enabled = false;
      camGoal.active = false;
      hoverTag.classList.remove("visible");
      closeDetail();
      mapDrawer.classList.remove("open");
      renderer.domElement.style.cursor = "grabbing";
    } else {
      pointerDownOnBook = false;
    }
  }

  if (!isDraggingPage) return false;
  const now = performance.now();
  const dtMs = Math.max(8, now - lastDragTime);
  const dx = e.clientX - lastDragX;
  const dragWidth = e.pointerType === "touch"
    ? Math.min(window.innerWidth * 0.58, window.innerHeight * 0.64)
    : Math.max(260, window.innerWidth * 0.34);
  const dProgress = -dx / dragWidth;
  bookProgress = THREE.MathUtils.clamp(bookProgress + dProgress, 0, 4);
  targetProgress = bookProgress;
  dragVelocity = THREE.MathUtils.lerp(dragVelocity, (dProgress / dtMs) * 1000, 0.55);
  pageFlex = THREE.MathUtils.clamp(dragVelocity * 0.22, -0.35, 0.35);
  syncUI(bookProgress);
  lastDragX = e.clientX;
  lastDragTime = now;
  return true;
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" && e.button === 0) startPointer(e);
});

renderer.domElement.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") return;
  if (pointerDownOnBook && (e.buttons & 1) && dragPage(e)) return;
  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveTargets(), false);
  if (hits.length > 0) {
    const obj = hits[0].object;
    renderer.domElement.style.cursor = "pointer";
    hoverTag.textContent = obj.userData.isCover
      ? "点击或向左拖拽翻开立体书"
      : HOTSPOT_LABELS[obj.userData.hotspot] || "";
    hoverTag.style.left = `${e.clientX}px`;
    hoverTag.style.top = `${e.clientY}px`;
    hoverTag.classList.add("visible");
  } else {
    const onBook = raycaster.intersectObjects(BOOK_DRAG_MESHES, false).length > 0;
    renderer.domElement.style.cursor = onBook ? "ew-resize" : "grab";
    hoverTag.classList.remove("visible");
  }
});

function finishPointer(e, cancelled = false) {
  if (isDraggingPage) {
    isDraggingPage = false;
    pointerDownOnBook = false;
    controls.enabled = true;
    renderer.domElement.style.cursor = "grab";

    if (cancelled) {
      targetProgress = Math.round(bookProgress);
      dragVelocity = 0;
    } else if (Math.abs(dragVelocity) > 0.65) {
      const targetSnap = dragVelocity > 0 ? Math.ceil(bookProgress - 0.05) : Math.floor(bookProgress + 0.05);
      targetProgress = THREE.MathUtils.clamp(targetSnap, 0, 4);
      sound.playPageFlip();
      moveCamera(targetProgress < 0.15 ? "cover" : "hero");
    } else if (e.pointerType === "touch") {
      targetProgress = Math.round(THREE.MathUtils.clamp(bookProgress + dragVelocity * 0.14, 0, 4));
      if (targetProgress !== bookProgress) sound.playPageFlip();
      moveCamera(targetProgress === 0 ? "cover" : "hero");
    } else {
      const coast = THREE.MathUtils.clamp(bookProgress + dragVelocity * 0.14, 0, 4);
      const nearestInt = Math.round(coast);
      targetProgress = Math.abs(coast - nearestInt) < 0.16 ? nearestInt : coast;
      if (targetProgress >= 0.85 && bookProgress < 0.3) moveCamera("hero");
    }
    return;
  }

  pointerDownOnBook = false;
  if (cancelled || e.target !== renderer.domElement) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveTargets(), false);
  if (hits.length > 0) {
    const obj = hits[0].object;
    if (obj.userData.isCover && bookProgress < 0.2) {
      goToProgress(1.0);
    } else if (obj.userData.hotspot) {
      openDetail(obj.userData.hotspot, obj);
    }
  } else {
    closeDetail();
    mapDrawer.classList.remove("open");
  }
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch") return;
  touchPointers.add(e.pointerId);
  if (touchPointers.size === 1) {
    startPointer(e);
    touchBook = pointerDownOnBook;
  } else {
    multiTouch = true;
    finishPointer(e, true);
  }
}, true);

renderer.domElement.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "touch" || multiTouch || !touchBook || !touchPointers.has(e.pointerId)) return;
  e.stopImmediatePropagation();
  if (pointerDownOnBook) dragPage(e);
}, true);

function releasePointer(e) {
  if (e.pointerType !== "touch") {
    finishPointer(e, e.type === "pointercancel");
    return;
  }
  if (!touchPointers.delete(e.pointerId)) return;
  if (!multiTouch) finishPointer(e, e.type === "pointercancel");
  if (!touchPointers.size) {
    multiTouch = false;
    touchBook = false;
  }
}

window.addEventListener("pointerup", releasePointer);
window.addEventListener("pointercancel", releasePointer);

function resizeViewport() {
  updateCameraProjection();
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateAnchoredPopoverPos();
}
window.addEventListener("resize", resizeViewport);
touchLayout.addEventListener("change", resizeViewport);

// =========================================================
// Initial Pose & Render Loop
// =========================================================
applyBookKinematics(bookProgress, 0, true);
syncUI(bookProgress);
camera.position.copy(COVER_CAM.pos);
controls.target.copy(COVER_CAM.target);
controls.update();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);

  if (!isDraggingPage) {
    const diff = targetProgress - bookProgress;
    if (Math.abs(diff) > 0.0005) {
      const prev = bookProgress;
      bookProgress += diff * Math.min(1, dt * 5.0);
      const speed = (bookProgress - prev) / Math.max(dt, 0.004);
      pageFlex = THREE.MathUtils.lerp(pageFlex, THREE.MathUtils.clamp(speed * 0.14, -0.28, 0.28), dt * 10);
      if (Math.abs(targetProgress - bookProgress) < 0.001) {
        bookProgress = targetProgress;
      }
      syncUI(bookProgress);
    } else {
      pageFlex *= Math.exp(-10 * dt);
    }
    dragVelocity *= Math.exp(-8 * dt);
  }

  applyBookKinematics(bookProgress, dt, false);
  updateWobbles(dt);

  if (camGoal.active) {
    const k = Math.min(1, dt * 4.2);
    camera.position.lerp(camGoal.pos, k);
    controls.target.lerp(camGoal.target, k);
    if (camera.position.distanceTo(camGoal.pos) < 0.02) {
      camGoal.active = false;
    }
  }

  controls.update();
  updateAnchoredPopoverPos();
  renderer.render(scene, camera);
}

animate();

window.__popupBook = {
  setProgress(p, camPreset = null) {
    const clamped = THREE.MathUtils.clamp(p, 0, 4);
    dragVelocity = 0;
    pageFlex = 0;
    targetProgress = clamped;
    bookProgress = clamped;
    applyBookKinematics(bookProgress, 0, true);
    syncUI(bookProgress);
    hoverTag.classList.remove("visible");
    const c = (camPreset || (clamped < 0.15 ? "cover" : "hero")) === "cover" ? COVER_CAM : HERO_CAM;
    camera.position.copy(c.pos);
    controls.target.copy(c.target);
    camGoal.active = false;
    controls.update();
  },
  openDetail,
  closeDetail,
};
