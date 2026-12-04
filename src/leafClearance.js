import * as THREE from "three";

export function createLeafClearance(roots, width, depth, segments, faces) {
  const active = { value: false };
  const uniforms = {
    keepBetweenLeaves: active,
    leafMatrices: { value: faces.map(() => new THREE.Matrix4()) },
    leafProfiles: { value: faces.map(() => new THREE.Vector4()) },
    leafSize: { value: new THREE.Vector3(width, depth / 2, segments) },
    bookInverse: { value: new THREE.Matrix4() },
    bookLeftEdge: { value: -width },
  };
  const coat = new Map();
  const depthCoat = new Map();

  function install(material) {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = "varying vec3 leafWorldPosition;\n" + shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nleafWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;"
      );
      shader.fragmentShader = `
        varying vec3 leafWorldPosition;
        uniform bool keepBetweenLeaves;
        uniform mat4 leafMatrices[${faces.length}];
        uniform vec4 leafProfiles[${faces.length}];
        uniform vec3 leafSize;
        uniform mat4 bookInverse;
        uniform float bookLeftEdge;

        bool behindLeaf(mat4 inverseLeaf, vec4 profile) {
          vec3 p = (inverseLeaf * vec4(leafWorldPosition, 1.0)).xyz;
          if (profile.z < 0.0 && p.x < 0.0) return false;
          if (profile.w < 0.5 && (p.x < 0.0 || p.x > leafSize.x || abs(p.z) > leafSize.y)) return false;
          float segment = clamp(p.x, 0.0, leafSize.x) * leafSize.z / leafSize.x;
          float angle = floor(segment) * 3.14159265359 / leafSize.z;
          float curve = mix(sin(angle), sin(angle + 3.14159265359 / leafSize.z), fract(segment));
          return profile.z * (p.y - (curve * profile.x + profile.y)) < 0.0;
        }
      ` + shader.fragmentShader.replace("void main() {", `
        void main() {
          vec3 bookPosition = (bookInverse * vec4(leafWorldPosition, 1.0)).xyz;
          if (bookPosition.x < bookLeftEdge || bookPosition.x > leafSize.x ||
              abs(bookPosition.z) > leafSize.y) discard;
          if (keepBetweenLeaves) {
            for (int i = 0; i < ${faces.length}; i++) {
              if (behindLeaf(leafMatrices[i], leafProfiles[i])) discard;
            }
          }
      `);
    };
    return material;
  }

  function coatMaterial(material) {
    if (!coat.has(material)) coat.set(material, install(material.clone()));
    return coat.get(material);
  }

  for (const root of roots) {
    root.traverse((item) => {
      if (!item.isMesh) return;
      const material = item.material;
      item.material = Array.isArray(material) ? material.map(coatMaterial) : coatMaterial(material);
      if (!item.castShadow) return;
      const depthSource = Array.isArray(material) ? null : material;
      if (!depthCoat.has(depthSource)) {
        depthCoat.set(depthSource, install(new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          map: depthSource?.map ?? null,
          alphaTest: depthSource?.alphaTest ?? 0,
          side: depthSource?.shadowSide ?? depthSource?.side ?? THREE.FrontSide,
        })));
      }
      item.customDepthMaterial = depthCoat.get(depthSource);
    });
  }

  function update(visible, bookInverse, leftEdge, turningLeaf) {
    uniforms.bookInverse.value.copy(bookInverse);
    uniforms.bookLeftEdge.value = leftEdge;
    active.value = visible && turningLeaf !== null;
    if (!active.value) return;
    for (const [index, { pivot, curl, face, offset }] of faces.entries()) {
      uniforms.leafMatrices.value[index].copy(pivot.matrixWorld).invert();
      uniforms.leafProfiles.value[index].set(curl, offset, face, Number(index === turningLeaf));
    }
  }

  return { update };
}
