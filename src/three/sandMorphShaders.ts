import * as THREE from 'three';

export const sandMorphVertexShader = /* glsl */ `
  attribute vec3 aPos0;
  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute vec3 aPos3;
  attribute vec3 aCustomSrc;
  attribute vec3 aSeed;
  attribute float aColorMix;
  attribute float aSize;

  uniform vec4 uSourceWeights;
  uniform vec4 uTargetWeights;
  uniform float uUseCustomSrc;
  uniform float uMorph;
  uniform float uCloud;
  uniform float uReverseStagger;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  varying float vColorMix;
  varying float vFlight;
  varying float vSeed;
  varying float vRimBias;
  varying float vGoldMix;

  // C2-continuous quintic easing for ultra-smooth departure and arrival
  float smootherstep(float edge0, float edge1, float x) {
    float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  }

  // Smooth multi-frequency 3D turbulence vector
  vec3 swirlField(vec3 p, float t, vec3 seed) {
    float f1 = sin(p.y * 1.9 + t * 1.2 + seed.x * 6.2831);
    float f2 = cos(p.z * 2.1 - t * 1.05 + seed.y * 6.2831);
    float f3 = sin(p.x * 1.85 + t * 1.3 + seed.z * 6.2831);
    return vec3(
      f2 - f3 * 0.55,
      f3 * 0.65 + sin(t * 0.85 + seed.x * 6.2831) * 0.35,
      f1 - f2 * 0.55
    );
  }

  void main() {
    vec3 modelSrc =
      aPos0 * uSourceWeights.x +
      aPos1 * uSourceWeights.y +
      aPos2 * uSourceWeights.z +
      aPos3 * uSourceWeights.w;

    vec3 srcPos = mix(modelSrc, aCustomSrc, uUseCustomSrc);

    vec3 dstPos =
      aPos0 * uTargetWeights.x +
      aPos1 * uTargetWeights.y +
      aPos2 * uTargetWeights.z +
      aPos3 * uTargetWeights.w;

    // Spatial stagger: bottom-to-top on build, or top-to-bottom when dissolving outward
    float srcHeight = clamp((srcPos.y + 1.45) / 2.9, 0.0, 1.0);
    float dstHeight = clamp((dstPos.y + 1.45) / 2.9, 0.0, 1.0);
    float spatialOrder = mix(dstHeight, 1.0 - srcHeight, uReverseStagger);

    float staggerWindow = 0.34;
    float staggerDelay = mix(aSeed.x, spatialOrder, 0.62) * staggerWindow;
    float localMorph = smootherstep(staggerDelay, staggerDelay + (1.0 - staggerWindow), uMorph);

    vec3 basePos = mix(srcPos, dstPos, localMorph);

    // Seamless C2 bell curve driven by localMorph (0 at start, peaks mid-flight, 0 at landing)
    float flightSin = sin(localMorph * 3.14159265);
    float flightBell = pow(max(0.0, flightSin), 1.25);

    // Optional initial cloud entry envelope (0 during normal morph transitions)
    float cloudEnv = uCloud * uCloud * (3.0 - 2.0 * uCloud);
    float totalSwirl = clamp(max(flightBell, cloudEnv), 0.0, 1.0);

    if (uReducedMotion > 0.5) {
      totalSwirl = 0.0;
      basePos = mix(srcPos, dstPos, step(0.5, uMorph));
    }

    // Seed-fixed non-flipping orbital vector perpendicular to travel vector
    vec3 travelVec = dstPos - srcPos;
    vec3 seedAxis = normalize(aSeed - vec3(0.5) + vec3(0.11, 0.27, -0.19));
    vec3 perpOrbit = normalize(cross(travelVec + vec3(0.0, 0.35, 0.15), seedAxis) + vec3(0.001, 0.002, 0.001));
    vec3 swirlNoise = swirlField(basePos, uTime, aSeed);

    // Helical rotation around Y + curved Bezier arc + organic curl displacement
    float theta = localMorph * 3.14159265 * (0.65 + aSeed.y * 0.75) + cloudEnv * 2.2;
    vec3 helicalOffset =
      perpOrbit * (flightBell * (0.45 + aSeed.z * 0.65)) +
      vec3(-basePos.z, 0.22, basePos.x) * (totalSwirl * 0.32 * sin(theta)) +
      swirlNoise * (totalSwirl * 0.42);

    // Initial cloud spread only when uCloud > 0
    vec3 cloudSpread = seedAxis * (cloudEnv * (0.75 + aSeed.z * 1.1));

    // Gentle living micro-float even when settled on wireframe
    vec3 microBreath = (1.0 - uReducedMotion) * vec3(
      sin(uTime * 0.9 + aSeed.x * 6.2831),
      cos(uTime * 0.8 + aSeed.y * 6.2831),
      sin(uTime * 0.85 + aSeed.z * 6.2831)
    ) * (0.008 + totalSwirl * 0.08);

    vec3 finalPos = basePos + helicalOffset + cloudSpread + microBreath;

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float sizeBoost = 1.0 + totalSwirl * 0.45;
    float perspectiveSize = aSize * sizeBoost * (18.5 / max(1.0, -mvPosition.z));
    gl_PointSize = clamp(perspectiveSize * uPixelRatio, 1.4, 10.5);

    vColorMix = aColorMix;
    vFlight = totalSwirl;
    vSeed = aSeed.z;
    // Directional view-space balance for dual rim lighting (-X/+Y platinum key, +X/-Y neon counter rim)
    vRimBias = clamp(mvPosition.x * 0.55 - mvPosition.y * 0.25, -1.0, 1.0);
    float srcGold = uSourceWeights.y * (1.0 - uUseCustomSrc);
    vGoldMix = clamp(mix(srcGold, uTargetWeights.y, localMorph), 0.0, 1.0);
  }
`;

export const sandMorphFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;

  varying float vColorMix;
  varying float vFlight;
  varying float vSeed;
  varying float vRimBias;
  varying float vGoldMix;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Crisp sand core with subtle restrained atmospheric glow
    float core = smoothstep(0.42, 0.05, dist);
    float halo = exp(-dist * dist * 11.5) * 0.44;
    float alphaShape = clamp(core * 0.92 + halo, 0.0, 1.0);

    vec3 silverColor = vec3(0.824, 0.839, 0.863); // #D2D6DC brushed platinum
    vec3 neonGreen = vec3(0.224, 1.0, 0.078);     // #39FF14 pure electric neon green
    vec3 pureGold = vec3(0.918, 0.745, 0.302);      // #EABE4D 22K brushed metallic gold
    vec3 crispWhite = vec3(0.961, 0.969, 0.961);  // #F5F7F5

    float shimmer = 0.5 + 0.5 * sin(uTime * 3.0 + vSeed * 25.0);
    float rightRim = smoothstep(-0.2, 0.95, vRimBias);
    float leftRim = smoothstep(0.2, -0.95, vRimBias);
    float dynamicGreen = clamp(vColorMix + rightRim * 0.22 + vFlight * 0.14 * shimmer, 0.0, 1.0);

    vec3 baseMetal = mix(silverColor, pureGold, vGoldMix);
    float accentStrength = mix(dynamicGreen, dynamicGreen * 0.48, vGoldMix);
    vec3 grainColor = mix(baseMetal, neonGreen, accentStrength);
    grainColor = mix(grainColor, crispWhite, (core * 0.24 * shimmer * (0.35 + vFlight * 0.65)) + leftRim * 0.18);

    float finalAlpha = alphaShape * uOpacity * mix(0.88, 0.72, vFlight * 0.4);
    gl_FragColor = vec4(grainColor, finalAlpha);
  }
`;

export function createSandMorphMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: sandMorphVertexShader,
    fragmentShader: sandMorphFragmentShader,
    uniforms: {
      uSourceWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
      uTargetWeights: { value: new THREE.Vector4(0, 1, 0, 0) },
      uUseCustomSrc: { value: 0 },
      uMorph: { value: 0 },
      uCloud: { value: 1 },
      uReverseStagger: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 1 },
      uReducedMotion: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
