import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { CadModelBlueprint } from './cadModels';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function samplePointsForBlueprint(
  blueprint: CadModelBlueprint,
  totalCount: number,
  edgeCount: number,
  rng: () => number
): Float32Array {
  const positions = new Float32Array(totalCount * 3);

  // First slice [0 .. edgeCount): sample directly along CAD silhouette edges
  const edgeAttr = blueprint.edgesGeometry.getAttribute('position');
  const segmentCount = Math.floor(edgeAttr.count / 2);

  for (let i = 0; i < edgeCount; i++) {
    const segIdx = Math.floor(rng() * segmentCount) * 2;
    const t = rng();
    const x0 = edgeAttr.getX(segIdx);
    const y0 = edgeAttr.getY(segIdx);
    const z0 = edgeAttr.getZ(segIdx);
    const x1 = edgeAttr.getX(segIdx + 1);
    const y1 = edgeAttr.getY(segIdx + 1);
    const z1 = edgeAttr.getZ(segIdx + 1);

    const o = i * 3;
    positions[o] = x0 + (x1 - x0) * t + (rng() - 0.5) * 0.006;
    positions[o + 1] = y0 + (y1 - y0) * t + (rng() - 0.5) * 0.006;
    positions[o + 2] = z0 + (z1 - z0) * t + (rng() - 0.5) * 0.006;
  }

  // Remaining slice [edgeCount .. totalCount): area-weighted triangle surface sampling
  const mesh = new THREE.Mesh(blueprint.mergedForSampling);
  const sampler = new MeshSurfaceSampler(mesh).build();
  const tempPos = new THREE.Vector3();
  const tempNorm = new THREE.Vector3();

  for (let i = edgeCount; i < totalCount; i++) {
    sampler.sample(tempPos, tempNorm);
    const o = i * 3;
    positions[o] = tempPos.x + tempNorm.x * 0.004;
    positions[o + 1] = tempPos.y + tempNorm.y * 0.004;
    positions[o + 2] = tempPos.z + tempNorm.z * 0.004;
  }

  // Shuffle within edge and surface groups independently so morph arcs interweave organically
  const swapTriplet = (arr: Float32Array, a: number, b: number) => {
    const ia = a * 3;
    const ib = b * 3;
    for (let k = 0; k < 3; k++) {
      const tmp = arr[ia + k];
      arr[ia + k] = arr[ib + k];
      arr[ib + k] = tmp;
    }
  };

  for (let i = edgeCount - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    swapTriplet(positions, i, j);
  }
  for (let i = totalCount - 1; i > edgeCount; i--) {
    const j = edgeCount + Math.floor(rng() * (i - edgeCount + 1));
    swapTriplet(positions, i, j);
  }

  return positions;
}

export function buildSandParticleGeometry(
  blueprints: CadModelBlueprint[],
  particleCount: number
): THREE.BufferGeometry {
  const rng = mulberry32(20260712);
  const edgeRatio = 0.28;
  const edgeCount = Math.floor(particleCount * edgeRatio);

  const geo = new THREE.BufferGeometry();

  const sampledArrays = blueprints.map((bp, idx) =>
    samplePointsForBlueprint(bp, particleCount, edgeCount, mulberry32(9100 + idx * 77))
  );

  // 'position' mirrors model 0 for accurate Three.js bounding sphere calculation
  geo.setAttribute('position', new THREE.BufferAttribute(sampledArrays[0].slice(), 3));
  geo.setAttribute('aPos0', new THREE.BufferAttribute(sampledArrays[0], 3));
  geo.setAttribute('aPos1', new THREE.BufferAttribute(sampledArrays[1], 3));
  geo.setAttribute('aPos2', new THREE.BufferAttribute(sampledArrays[2], 3));
  geo.setAttribute('aPos3', new THREE.BufferAttribute(sampledArrays[3], 3));
  geo.setAttribute(
    'aCustomSrc',
    new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3)
  );

  const seeds = new Float32Array(particleCount * 3);
  const colorMix = new Float32Array(particleCount);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const o = i * 3;
    seeds[o] = rng();
    seeds[o + 1] = rng();
    seeds[o + 2] = rng();

    // Edge particles skew strongly toward neon lime #BAFE03; face particles skew metallic silver #C8CDD0
    if (i < edgeCount) {
      colorMix[i] = 0.65 + rng() * 0.35;
      sizes[i] = 1.05 + rng() * 0.75;
    } else {
      colorMix[i] = rng() < 0.22 ? 0.7 + rng() * 0.3 : rng() * 0.28;
      sizes[i] = 0.72 + rng() * 0.88;
    }
  }

  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 4.0);

  return geo;
}
