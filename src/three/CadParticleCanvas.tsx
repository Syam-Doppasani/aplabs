import React, {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CadModelBlueprint, createCadModelBlueprints } from './cadModels';
import { buildSandParticleGeometry } from './particleSampler';
import { createSandMorphMaterial } from './sandMorphShaders';

export type MorphPhase =
  | 'CONSTRUCTING'
  | 'WIREFRAME LOCK'
  | 'SOLID SURFACE'
  | 'ROTATING CAD'
  | 'MORPHING';

export interface CadModelSummary {
  id: string;
  indexLabel: string;
  title: string;
  cadTag: string;
  specBadge: string;
}

export interface ModelJumpRequest {
  index: number;
  nonce: number;
}

interface CadParticleCanvasProps {
  jumpRequest?: ModelJumpRequest | null;
  paused?: boolean;
  onActiveModelChange?: (index: number, phase: MorphPhase) => void;
  onModelsReady?: (summaries: CadModelSummary[]) => void;
}

const SCAN_MIN = -1.85;
const SCAN_MAX = 1.95;

function getOneHotVec4(idx: number): THREE.Vector4 {
  return new THREE.Vector4(
    idx === 0 ? 1 : 0,
    idx === 1 ? 1 : 0,
    idx === 2 ? 1 : 0,
    idx === 3 ? 1 : 0
  );
}

function smootherstepJS(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Mirrors the exact GLSL interpolation position onto `aCustomSrc` so user-triggered
 * mid-transition model jumps never teleport particles.
 */
function snapshotParticlesToCustomSrc(
  geo: THREE.BufferGeometry,
  mat: THREE.ShaderMaterial,
  state: { morph: number; cloud: number; reverseStagger: number }
): void {
  const posAttrs = [
    geo.getAttribute('aPos0'),
    geo.getAttribute('aPos1'),
    geo.getAttribute('aPos2'),
    geo.getAttribute('aPos3'),
  ];
  const customAttr = geo.getAttribute('aCustomSrc') as THREE.BufferAttribute;
  const seedAttr = geo.getAttribute('aSeed');
  const srcW = mat.uniforms.uSourceWeights.value as THREE.Vector4;
  const dstW = mat.uniforms.uTargetWeights.value as THREE.Vector4;
  const useCustom = mat.uniforms.uUseCustomSrc.value > 0.5;
  const count = customAttr.count;

  const wSrc = [srcW.x, srcW.y, srcW.z, srcW.w];
  const wDst = [dstW.x, dstW.y, dstW.z, dstW.w];

  for (let i = 0; i < count; i++) {
    let sx = 0;
    let sy = 0;
    let sz = 0;
    if (useCustom) {
      sx = customAttr.getX(i);
      sy = customAttr.getY(i);
      sz = customAttr.getZ(i);
    } else {
      for (let m = 0; m < 4; m++) {
        if (wSrc[m] > 0) {
          sx += posAttrs[m].getX(i) * wSrc[m];
          sy += posAttrs[m].getY(i) * wSrc[m];
          sz += posAttrs[m].getZ(i) * wSrc[m];
        }
      }
    }

    let dx = 0;
    let dy = 0;
    let dz = 0;
    for (let m = 0; m < 4; m++) {
      if (wDst[m] > 0) {
        dx += posAttrs[m].getX(i) * wDst[m];
        dy += posAttrs[m].getY(i) * wDst[m];
        dz += posAttrs[m].getZ(i) * wDst[m];
      }
    }

    const seedX = seedAttr.getX(i);
    const srcHeight = Math.max(0, Math.min(1, (sy + 1.45) / 2.9));
    const dstHeight = Math.max(0, Math.min(1, (dy + 1.45) / 2.9));
    const spatialOrder =
      dstHeight * (1 - state.reverseStagger) + (1 - srcHeight) * state.reverseStagger;
    const staggerDelay = (seedX * 0.38 + spatialOrder * 0.62) * 0.34;
    const localMorph = smootherstepJS(staggerDelay, staggerDelay + 0.66, state.morph);

    customAttr.setXYZ(
      i,
      sx + (dx - sx) * localMorph,
      sy + (dy - sy) * localMorph,
      sz + (dz - sz) * localMorph
    );
  }
  customAttr.needsUpdate = true;
}

function useAdaptiveParticleCount(): number {
  const [count, setCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 12000;
    if (window.innerWidth < 640) return 6500;
    if (window.innerWidth < 1024) return 9500;
    return 14000;
  });

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setCount(6500);
      else if (window.innerWidth < 1024) setCount(9500);
      else setCount(14000);
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return count;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

const ResponsiveCameraRig: React.FC = () => {
  const { camera, size } = useThree();

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    // Keep all 4 normalized CAD assemblies framed cleanly across narrow mobile, tablet, and widescreen
    const narrowScale = aspect < 1.15 ? 1.15 / Math.max(0.62, aspect) : 1;
    persp.fov = aspect < 0.85 ? 45 : 40;
    persp.position.set(0, 0.45 * narrowScale, 5.1 * narrowScale);
    persp.lookAt(0, 0, 0);
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
};

const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.localClippingEnabled = true;
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = renderTarget.texture;
    scene.environmentIntensity = 0.85;

    return () => {
      scene.environment = null;
      renderTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      {/* Restrained front fill so opposing Dual Rim Lights sculpt sharp metallic edges */}
      <ambientLight intensity={0.22} color="#B4BAC2" />
      <directionalLight position={[1.5, 3.2, 4.8]} intensity={1.15} color="#F5F7F5" />
      {/* Rim Light 1: High-intensity Back-Left Platinum Key Rim */}
      <directionalLight position={[-4.8, 3.8, -4.8]} intensity={3.4} color="#F5F7F5" />
      <pointLight
        position={[-3.2, 2.2, -2.4]}
        intensity={2.6}
        distance={10}
        color="#D2D6DC"
      />
      {/* Rim Light 2: Opposing Back-Right / Lower-Right Neon Green Counter Rim */}
      <directionalLight position={[5.0, -1.8, -4.6]} intensity={3.1} color="#39FF14" />
      <pointLight
        position={[2.9, -1.4, -2.1]}
        intensity={3.6}
        distance={9}
        color="#39FF14"
      />
    </>
  );
};

const TechnicalGridFloor: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const ringRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.z += delta * 0.14;
    }
  });

  return (
    <group position={[0, -1.72, 0]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[1.95, 1.98, 72]} />
        <meshBasicMaterial
          color="#39FF14"
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[1.38, 1.395, 64]} />
        <meshBasicMaterial
          color="#D2D6DC"
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

interface SandMorphStageProps {
  blueprints: CadModelBlueprint[];
  particleCount: number;
  reducedMotion: boolean;
  jumpRequest?: ModelJumpRequest | null;
  paused?: boolean;
  onActiveModelChange?: (index: number, phase: MorphPhase) => void;
}

const SandMorphStage: React.FC<SandMorphStageProps> = ({
  blueprints,
  particleCount,
  reducedMotion,
  jumpRequest = null,
  paused = false,
  onActiveModelChange,
}) => {
  const { gl, pointer } = useThree();
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const solidGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const wireRefs = useRef<Array<THREE.LineSegments | null>>([]);
  const scanRingRef = useRef<THREE.Mesh | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const currentIdxRef = useRef<number>(0);

  const particleGeo = useMemo(
    () => buildSandParticleGeometry(blueprints, particleCount),
    [blueprints, particleCount]
  );

  const particleMat = useMemo(() => createSandMorphMaterial(), []);

  // World-space horizontal clipping plane for zero-glitch solid materialization
  const scanPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, -1, 0), SCAN_MIN),
    []
  );

  // Crisp opaque metallic PBR materials clipped seamlessly via scanPlane (zero z-sort flicker)
  const materials = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({
      color: '#D2D6DC',
      metalness: 0.9,
      roughness: 0.2,
      side: THREE.DoubleSide,
      clippingPlanes: [scanPlane],
    });
    const darkAlloy = new THREE.MeshStandardMaterial({
      color: '#14171A',
      metalness: 0.78,
      roughness: 0.34,
      side: THREE.DoubleSide,
      clippingPlanes: [scanPlane],
    });
    const limeAccent = new THREE.MeshStandardMaterial({
      color: '#39FF14',
      emissive: '#0F5C03',
      emissiveIntensity: 0.42,
      metalness: 0.42,
      roughness: 0.26,
      side: THREE.DoubleSide,
      clippingPlanes: [scanPlane],
    });
    const gold = new THREE.MeshStandardMaterial({
      color: '#E5B84B',
      emissive: '#3B2704',
      emissiveIntensity: 0.2,
      metalness: 0.94,
      roughness: 0.16,
      side: THREE.DoubleSide,
      clippingPlanes: [scanPlane],
    });
    const gem = new THREE.MeshStandardMaterial({
      color: '#F5F8F6',
      emissive: '#162814',
      emissiveIntensity: 0.24,
      metalness: 0.22,
      roughness: 0.06,
      side: THREE.DoubleSide,
      clippingPlanes: [scanPlane],
    });
    const wire = new THREE.LineBasicMaterial({
      color: '#39FF14',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: '#85FF6E',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    return { steel, darkAlloy, limeAccent, gold, gem, wire, scanRingMat };
  }, [scanPlane]);

  // Mutable animation scalars driven directly by GSAP
  const animState = useRef({
    morph: 0,
    cloud: 1,
    reverseStagger: 0,
    particleOpacity: 1,
    wireOpacity: 0,
    scanY: SCAN_MIN,
    ringOpacity: 0,
    spinAngle: 0,
    activeIndex: 0,
  });

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      particleMat.dispose();
      materials.steel.dispose();
      materials.darkAlloy.dispose();
      materials.limeAccent.dispose();
      materials.gold.dispose();
      materials.gem.dispose();
      materials.wire.dispose();
      materials.scanRingMat.dispose();
    };
  }, [particleGeo, particleMat, materials]);

  useEffect(() => {
    particleMat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    particleMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
  }, [gl, particleMat, reducedMotion]);

  // Append one model's showcase + continuous morph to next model into a GSAP timeline
  const scheduleCycleFrom = (startIndex: number, initialEntry: boolean) => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    const s = animState.current;

    if (reducedMotion) {
      s.activeIndex = startIndex;
      s.morph = 0;
      s.cloud = 0;
      s.particleOpacity = 0;
      s.wireOpacity = 0;
      s.scanY = SCAN_MAX;
      s.ringOpacity = 0;
      particleMat.uniforms.uUseCustomSrc.value = 0;
      particleMat.uniforms.uSourceWeights.value.copy(getOneHotVec4(startIndex));
      particleMat.uniforms.uTargetWeights.value.copy(getOneHotVec4(startIndex));
      currentIdxRef.current = startIndex;
      onActiveModelChange?.(startIndex, 'SOLID SURFACE');
      return;
    }

    const nextIndex = (startIndex + 1) % blueprints.length;
    const tl = gsap.timeline({
      onComplete: () => {
        scheduleCycleFrom(nextIndex, false);
      },
    });
    timelineRef.current = tl;

    if (initialEntry) {
      s.activeIndex = startIndex;
      s.morph = 0;
      s.cloud = 0.85;
      s.reverseStagger = 0;
      s.scanY = SCAN_MIN;
      s.wireOpacity = 0;
      s.ringOpacity = 0;
      s.particleOpacity = 1;
      particleMat.uniforms.uUseCustomSrc.value = 0;
      particleMat.uniforms.uSourceWeights.value.copy(getOneHotVec4(startIndex));
      particleMat.uniforms.uTargetWeights.value.copy(getOneHotVec4(startIndex));
      currentIdxRef.current = startIndex;

      tl.call(() => onActiveModelChange?.(startIndex, 'CONSTRUCTING'));
      // Quick fluid initial gather from cloud (1.2s)
      tl.to(s, { cloud: 0, duration: 1.25, ease: 'power3.out' }, 0);
      // Wireframe fades in seamlessly as particles land
      tl.call(() => onActiveModelChange?.(startIndex, 'WIREFRAME LOCK'), undefined, 0.72);
      tl.to(s, { wireOpacity: 0.82, duration: 0.65, ease: 'sine.out' }, 0.72);
      // Solid scan sweeps bottom-to-top immediately behind wireframe
      tl.call(() => onActiveModelChange?.(startIndex, 'SOLID SURFACE'), undefined, 1.1);
      tl.to(s, { ringOpacity: 0.48, duration: 0.25 }, 1.1);
      tl.to(
        s,
        {
          scanY: SCAN_MAX,
          particleOpacity: 0,
          wireOpacity: 0,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        1.15
      );
      tl.to(s, { ringOpacity: 0, duration: 0.3 }, 1.9);
      tl.call(() => onActiveModelChange?.(startIndex, 'ROTATING CAD'), undefined, 2.05);
      // Concise 1.5s showcase rotation
      tl.to(s, { duration: 1.45 }, 2.05);
    } else {
      // Arrived directly from seamless morph into startIndex: brief crisp rotation
      tl.call(() => {
        s.activeIndex = startIndex;
        currentIdxRef.current = startIndex;
        onActiveModelChange?.(startIndex, 'ROTATING CAD');
      });
      tl.to(s, { duration: 1.55 });
    }

    // Continuous overlapping Design-to-Design Morph (zero dead pause!)
    const morphStart = tl.duration();

    tl.call(
      () => {
        onActiveModelChange?.(startIndex, 'MORPHING');
        s.reverseStagger = 0.4;
        s.morph = 0;
        particleMat.uniforms.uUseCustomSrc.value = 0;
        particleMat.uniforms.uSourceWeights.value.copy(getOneHotVec4(startIndex));
        particleMat.uniforms.uTargetWeights.value.copy(getOneHotVec4(nextIndex));
      },
      undefined,
      morphStart
    );

    // 1. Solid melts top-to-bottom simultaneously as sand particles ignite and peel off
    tl.to(s, { ringOpacity: 0.42, duration: 0.2 }, morphStart);
    tl.to(
      s,
      {
        particleOpacity: 1,
        wireOpacity: 0.65,
        duration: 0.35,
        ease: 'sine.out',
      },
      morphStart
    );
    tl.to(
      s,
      {
        scanY: SCAN_MIN,
        duration: 0.72,
        ease: 'power2.in',
      },
      morphStart + 0.05
    );
    tl.to(
      s,
      {
        wireOpacity: 0,
        ringOpacity: 0,
        duration: 0.38,
        ease: 'sine.in',
      },
      morphStart + 0.35
    );

    // 2. ONE single continuous C2-smooth morph curve across the full 2.15s arc!
    tl.to(
      s,
      {
        morph: 1,
        duration: 2.15,
        ease: 'sine.inOut',
      },
      morphStart + 0.08
    );

    // 3. Switch active CAD topology cleanly mid-flight while solid & wire are hidden
    tl.call(
      () => {
        s.activeIndex = nextIndex;
        currentIdxRef.current = nextIndex;
        onActiveModelChange?.(nextIndex, 'CONSTRUCTING');
      },
      undefined,
      morphStart + 1.05
    );

    // 4. Next model wireframe illuminates organically as settling particles converge
    tl.call(
      () => onActiveModelChange?.(nextIndex, 'WIREFRAME LOCK'),
      undefined,
      morphStart + 1.5
    );
    tl.to(
      s,
      {
        wireOpacity: 0.82,
        duration: 0.58,
        ease: 'sine.out',
      },
      morphStart + 1.5
    );

    // 5. Next model metallic solid sweeps upward smoothly as final grains land
    tl.call(
      () => onActiveModelChange?.(nextIndex, 'SOLID SURFACE'),
      undefined,
      morphStart + 1.85
    );
    tl.to(s, { ringOpacity: 0.45, duration: 0.2 }, morphStart + 1.85);
    tl.to(
      s,
      {
        scanY: SCAN_MAX,
        particleOpacity: 0,
        wireOpacity: 0,
        duration: 0.85,
        ease: 'power2.inOut',
      },
      morphStart + 1.9
    );
    tl.to(s, { ringOpacity: 0, duration: 0.25 }, morphStart + 2.6);

    // 6. Bit-identical coordinate rebase at morph === 1.0
    tl.call(
      () => {
        particleMat.uniforms.uUseCustomSrc.value = 0;
        particleMat.uniforms.uSourceWeights.value.copy(getOneHotVec4(nextIndex));
        s.morph = 0;
        s.reverseStagger = 0;
      },
      undefined,
      morphStart + 2.26
    );
  };

  useEffect(() => {
    scheduleCycleFrom(0, true);
    return () => {
      if (timelineRef.current) timelineRef.current.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, blueprints.length]);

  useEffect(() => {
    if (!timelineRef.current) return;
    if (paused) timelineRef.current.pause();
    else timelineRef.current.resume();
  }, [paused]);

  // Zero-teleport mid-morph jump when user clicks any of the 4 CAD tabs
  useEffect(() => {
    if (!jumpRequest) return;
    const targetIdx = jumpRequest.index;
    const s = animState.current;
    if (targetIdx === currentIdxRef.current && s.morph < 0.05 && !reducedMotion) return;

    if (reducedMotion) {
      scheduleCycleFrom(targetIdx, true);
      return;
    }

    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    // Snapshot exact current on-screen particle positions into aCustomSrc (< 1ms)
    snapshotParticlesToCustomSrc(particleGeo, particleMat, {
      morph: s.morph,
      cloud: s.cloud,
      reverseStagger: s.reverseStagger,
    });

    particleMat.uniforms.uUseCustomSrc.value = 1;
    particleMat.uniforms.uTargetWeights.value.copy(getOneHotVec4(targetIdx));
    s.morph = 0;
    s.cloud = 0;
    s.reverseStagger = 0;

    const jumpTl = gsap.timeline({
      onComplete: () => {
        particleMat.uniforms.uUseCustomSrc.value = 0;
        particleMat.uniforms.uSourceWeights.value.copy(
          getOneHotVec4(targetIdx)
        );
        s.morph = 0;
        scheduleCycleFrom(targetIdx, false);
      },
    });
    timelineRef.current = jumpTl;

    jumpTl.call(() => onActiveModelChange?.(currentIdxRef.current, 'MORPHING'));

    jumpTl.to(
      s,
      {
        particleOpacity: 1,
        wireOpacity: 0,
        scanY: SCAN_MIN,
        ringOpacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      },
      0
    );

    jumpTl.to(
      s,
      {
        morph: 1,
        duration: 1.45,
        ease: 'sine.inOut',
      },
      0.05
    );

    jumpTl.call(
      () => {
        s.activeIndex = targetIdx;
        currentIdxRef.current = targetIdx;
        onActiveModelChange?.(targetIdx, 'CONSTRUCTING');
      },
      undefined,
      0.6
    );

    jumpTl.call(
      () => onActiveModelChange?.(targetIdx, 'WIREFRAME LOCK'),
      undefined,
      1.0
    );
    jumpTl.to(
      s,
      {
        wireOpacity: 0.82,
        duration: 0.45,
        ease: 'sine.out',
      },
      1.0
    );

    jumpTl.call(
      () => onActiveModelChange?.(targetIdx, 'SOLID SURFACE'),
      undefined,
      1.25
    );
    jumpTl.to(
      s,
      {
        scanY: SCAN_MAX,
        particleOpacity: 0,
        wireOpacity: 0,
        duration: 0.7,
        ease: 'power2.inOut',
      },
      1.25
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpRequest]);

  useFrame((state, delta) => {
    const s = animState.current;
    const elapsed = state.clock.getElapsedTime();

    // Update GPU sand shader uniforms
    particleMat.uniforms.uTime.value = elapsed;
    particleMat.uniforms.uMorph.value = s.morph;
    particleMat.uniforms.uCloud.value = s.cloud;
    particleMat.uniforms.uReverseStagger.value = s.reverseStagger;
    particleMat.uniforms.uOpacity.value = s.particleOpacity;

    // Update horizontal scan clipping plane, scanner ring & hide points cleanly once transformed
    scanPlane.constant = s.scanY;
    materials.wire.opacity = s.wireOpacity;
    materials.scanRingMat.opacity = s.ringOpacity;

    if (pointsRef.current) {
      pointsRef.current.visible = s.particleOpacity > 0.004;
    }

    if (scanRingRef.current) {
      scanRingRef.current.position.y = s.scanY;
      scanRingRef.current.visible = s.ringOpacity > 0.01;
    }

    // Toggle active mesh group visibility & articulated gear meshing
    blueprints.forEach((_, idx) => {
      const isCurrent = idx === s.activeIndex;
      const solidGrp = solidGroupRefs.current[idx];
      const wireSeg = wireRefs.current[idx];
      const solidVisible = isCurrent && s.scanY > SCAN_MIN + 0.05;

      if (solidGrp) {
        solidGrp.visible = solidVisible;
        if (solidVisible && idx === 0 && !reducedMotion && s.scanY > 0.2) {
          solidGrp.children.forEach((child, partIdx) => {
            const partSpec = blueprints[0].parts[partIdx];
            if (partSpec?.spinAxis === 'z' && partSpec.pivot && partSpec.spinSpeed) {
              child.rotation.z += delta * partSpec.spinSpeed;
            }
          });
        } else if (idx === 0 && !solidVisible) {
          solidGrp.children.forEach((child) => {
            child.rotation.z = 0;
          });
        }
      }

      if (wireSeg) {
        wireSeg.visible = isCurrent && s.wireOpacity > 0.01;
      }
    });

    // Smooth root turntable + gentle pointer parallax
    if (rootGroupRef.current) {
      if (!reducedMotion && !paused) {
        s.spinAngle += delta * 0.26;
      }
      const targetRotY = s.spinAngle + (reducedMotion ? 0 : pointer.x * 0.26);
      const targetRotX = 0.16 + (reducedMotion ? 0 : -pointer.y * 0.14);

      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        0.08
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetRotX,
        0.08
      );
    }
  });

  return (
    <>
      <group ref={rootGroupRef} position={[0, 0.08, 0]}>
        <points
          ref={pointsRef}
          geometry={particleGeo}
          material={particleMat}
          frustumCulled={false}
        />

        {blueprints.map((bp, bpIdx) => (
          <React.Fragment key={bp.id}>
            <group
              ref={(el) => {
                solidGroupRefs.current[bpIdx] = el;
              }}
              visible={false}
            >
              {bp.parts.map((part, pIdx) => {
                const mat =
                  part.role === 'gold'
                    ? materials.gold
                    : part.role === 'gem'
                      ? materials.gem
                      : part.role === 'limeAccent'
                        ? materials.limeAccent
                        : part.role === 'darkAlloy'
                          ? materials.darkAlloy
                          : materials.steel;

                if (part.pivot && part.spinAxis) {
                  const [px, py, pz] = part.pivot;
                  return (
                    <group key={pIdx} position={[px, py, pz]}>
                      <mesh
                        geometry={part.geometry}
                        material={mat}
                        position={[-px, -py, -pz]}
                      />
                    </group>
                  );
                }
                return <mesh key={pIdx} geometry={part.geometry} material={mat} />;
              })}
            </group>

            <lineSegments
              ref={(el) => {
                wireRefs.current[bpIdx] = el;
              }}
              geometry={bp.edgesGeometry}
              material={materials.wire}
              visible={false}
            />
          </React.Fragment>
        ))}
      </group>

      {/* Subtle horizontal CAD scan laser ring matching clipping plane */}
      <mesh
        ref={scanRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.scanRingMat}
        visible={false}
      >
        <ringGeometry args={[1.48, 1.53, 64]} />
      </mesh>
    </>
  );
};

interface FallbackBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  FallbackBoundaryState
> {
  state: FallbackBoundaryState = { hasError: false };

  static getDerivedStateFromError(): FallbackBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const CadParticleCanvas: React.FC<CadParticleCanvasProps> = ({
  jumpRequest = null,
  paused = false,
  onActiveModelChange,
  onModelsReady,
}) => {
  const particleCount = useAdaptiveParticleCount();
  const reducedMotion = usePrefersReducedMotion();
  const [webglSupported, setWebglSupported] = useState(true);

  const blueprints = useMemo(() => createCadModelBlueprints(), []);

  useEffect(() => {
    onModelsReady?.(
      blueprints.map((bp) => ({
        id: bp.id,
        indexLabel: bp.indexLabel,
        title: bp.title,
        cadTag: bp.cadTag,
        specBadge: bp.specBadge,
      }))
    );

    return () => {
      blueprints.forEach((bp) => {
        bp.parts.forEach((p) => p.geometry.dispose());
        bp.mergedForSampling.dispose();
        bp.edgesGeometry.dispose();
      });
    };
  }, [blueprints, onModelsReady]);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const ok = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
      setWebglSupported(ok);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  const fallbackView = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#050607] p-6 text-center">
      <img
        src="/assets/proof/luxury-watch-creo.png"
        alt="Acharya N Co CAD blueprint preview"
        className="max-h-64 rounded-lg border border-white/[0.08] object-contain"
      />
      <p className="caption-4 mt-4 font-mono text-[#C4C9CE]">
        Precision 3D CAD • PTC Creo 12 &amp; SolidWorks 2025
      </p>
    </div>
  );

  if (!webglSupported) return fallbackView;

  return (
    <WebGLErrorBoundary fallback={fallbackView}>
      <Canvas
        dpr={[1, 2]}
        resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
        camera={{ position: [0, 0.55, 5.1], fov: 40, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        className="block h-full w-full"
      >
        <StudioEnvironment />
        <ResponsiveCameraRig />
        <TechnicalGridFloor reducedMotion={reducedMotion} />
        <SandMorphStage
          blueprints={blueprints}
          particleCount={particleCount}
          reducedMotion={reducedMotion}
          jumpRequest={jumpRequest}
          paused={paused}
          onActiveModelChange={onActiveModelChange}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
};
