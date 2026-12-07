import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type MaterialRole = 'steel' | 'darkAlloy' | 'limeAccent';

export interface CadPartSpec {
  geometry: THREE.BufferGeometry;
  role: MaterialRole;
  spinAxis?: 'z' | 'y';
  spinSpeed?: number;
  pivot?: [number, number, number];
}

export interface CadModelBlueprint {
  id: string;
  indexLabel: string;
  title: string;
  cadTag: string;
  specBadge: string;
  parts: CadPartSpec[];
  mergedForSampling: THREE.BufferGeometry;
  edgesGeometry: THREE.BufferGeometry;
}

function toCleanGeometry(raw: THREE.BufferGeometry): THREE.BufferGeometry {
  const nonIndexed = raw.index ? raw.toNonIndexed() : raw.clone();
  nonIndexed.deleteAttribute('uv');
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

function createExtrudedSpurGearGeometry(
  numTeeth: number,
  pitchRadius: number,
  thickness: number,
  boreRadius: number,
  cutoutCount: number
): THREE.BufferGeometry {
  const addendum = (pitchRadius * 2.15) / numTeeth;
  const dedendum = (pitchRadius * 2.5) / numTeeth;
  const outerR = pitchRadius + addendum;
  const rootR = Math.max(boreRadius + 0.08, pitchRadius - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / numTeeth;

  for (let i = 0; i < numTeeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.28;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.68;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  if (cutoutCount > 0 && rootR - boreRadius > 0.36) {
    const holeRingR = (rootR + boreRadius) * 0.52;
    const holeR = (rootR - boreRadius) * 0.22;
    for (let h = 0; h < cutoutCount; h++) {
      const ha = (h / cutoutCount) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(
        Math.cos(ha) * holeRingR,
        Math.sin(ha) * holeRingR,
        holeR,
        0,
        Math.PI * 2,
        true
      );
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    curveSegments: 16,
  });
  geo.translate(0, 0, -thickness / 2);
  return toCleanGeometry(geo);
}

function buildGearTrainModel(): CadPartSpec[] {
  const parts: CadPartSpec[] = [];

  // Primary Bull Gear (22 teeth, pitchR = 0.88)
  const bullR = 0.88;
  const bullPos: [number, number, number] = [-0.42, -0.08, 0];
  const bullGear = createExtrudedSpurGearGeometry(22, bullR, 0.24, 0.17, 6);
  bullGear.translate(...bullPos);
  parts.push({
    geometry: bullGear,
    role: 'steel',
    spinAxis: 'z',
    spinSpeed: 0.35,
    pivot: bullPos,
  });

  // Bull hub & retaining collar
  const bullHub = toCleanGeometry(new THREE.CylinderGeometry(0.27, 0.27, 0.34, 28));
  bullHub.rotateX(Math.PI / 2);
  bullHub.translate(...bullPos);
  parts.push({ geometry: bullHub, role: 'darkAlloy' });

  const bullCollar = toCleanGeometry(new THREE.TorusGeometry(0.22, 0.032, 12, 32));
  bullCollar.translate(bullPos[0], bullPos[1], 0.19);
  parts.push({ geometry: bullCollar, role: 'limeAccent' });

  // Main Drive Shaft
  const mainShaft = toCleanGeometry(new THREE.CylinderGeometry(0.145, 0.145, 1.55, 24));
  mainShaft.rotateX(Math.PI / 2);
  mainShaft.translate(...bullPos);
  parts.push({ geometry: mainShaft, role: 'steel' });

  // Meshing Pinion Gear (13 teeth, pitchR = 0.52)
  const pinionR = 0.52;
  const meshAngle = Math.PI * 0.16;
  const centerDist = bullR + pinionR + 0.035;
  const pinionPos: [number, number, number] = [
    bullPos[0] + Math.cos(meshAngle) * centerDist,
    bullPos[1] + Math.sin(meshAngle) * centerDist,
    0,
  ];
  const pinionGear = createExtrudedSpurGearGeometry(13, pinionR, 0.26, 0.12, 0);
  pinionGear.rotateZ(Math.PI / 13);
  pinionGear.translate(...pinionPos);
  parts.push({
    geometry: pinionGear,
    role: 'steel',
    spinAxis: 'z',
    spinSpeed: -0.59,
    pivot: pinionPos,
  });

  const pinionShaft = toCleanGeometry(new THREE.CylinderGeometry(0.11, 0.11, 1.35, 20));
  pinionShaft.rotateX(Math.PI / 2);
  pinionShaft.translate(...pinionPos);
  parts.push({ geometry: pinionShaft, role: 'darkAlloy' });

  const pinionRing = toCleanGeometry(new THREE.TorusGeometry(0.16, 0.025, 10, 28));
  pinionRing.translate(pinionPos[0], pinionPos[1], 0.16);
  parts.push({ geometry: pinionRing, role: 'limeAccent' });

  // Compound Rear Output Gear on Pinion Shaft (16 teeth)
  const rearGearPos: [number, number, number] = [pinionPos[0], pinionPos[1], -0.44];
  const rearGear = createExtrudedSpurGearGeometry(16, 0.62, 0.2, 0.12, 5);
  rearGear.translate(...rearGearPos);
  parts.push({ geometry: rearGear, role: 'steel' });

  // Lower Countershaft Idler Gear (15 teeth) meshing below bull gear
  const idlerR = 0.54;
  const idlerAngle = -Math.PI * 0.42;
  const idlerDist = bullR + idlerR + 0.035;
  const idlerPos: [number, number, number] = [
    bullPos[0] + Math.cos(idlerAngle) * idlerDist,
    bullPos[1] + Math.sin(idlerAngle) * idlerDist,
    0.02,
  ];
  const idlerGear = createExtrudedSpurGearGeometry(15, idlerR, 0.22, 0.11, 4);
  idlerGear.translate(...idlerPos);
  parts.push({ geometry: idlerGear, role: 'steel' });

  const idlerShaft = toCleanGeometry(new THREE.CylinderGeometry(0.1, 0.1, 1.15, 20));
  idlerShaft.rotateX(Math.PI / 2);
  idlerShaft.translate(...idlerPos);
  parts.push({ geometry: idlerShaft, role: 'darkAlloy' });

  // Bearing Housing Plates (Front & Rear Frame Ties)
  const flangeBar = toCleanGeometry(new THREE.BoxGeometry(0.14, 1.9, 0.08));
  flangeBar.rotateZ(-0.48);
  flangeBar.translate(0.18, 0.08, -0.68);
  parts.push({ geometry: flangeBar, role: 'darkAlloy' });

  const housingPlate = toCleanGeometry(new THREE.BoxGeometry(2.75, 0.12, 1.4));
  housingPlate.translate(0.12, -1.32, -0.05);
  parts.push({ geometry: housingPlate, role: 'darkAlloy' });

  return parts;
}

function buildArchitecturalModel(): CadPartSpec[] {
  const parts: CadPartSpec[] = [];

  // Stepped Foundation Plinth
  const footing = toCleanGeometry(new THREE.BoxGeometry(2.9, 0.16, 2.2));
  footing.translate(0, -1.24, 0);
  parts.push({ geometry: footing, role: 'darkAlloy' });

  const plinth = toCleanGeometry(new THREE.BoxGeometry(2.55, 0.14, 1.85));
  plinth.translate(0, -1.09, 0);
  parts.push({ geometry: plinth, role: 'steel' });

  // Structural Columns Grid (3 x 3)
  const colXs = [-1.08, 0, 1.08];
  const colZs = [-0.74, 0, 0.74];
  colXs.forEach((x) => {
    colZs.forEach((z) => {
      if (x === 0 && z === 0) return; // open atrium core
      const col = toCleanGeometry(new THREE.BoxGeometry(0.11, 1.95, 0.11));
      col.translate(x, -0.04, z);
      parts.push({ geometry: col, role: 'steel' });

      // Base shoe collar
      const shoe = toCleanGeometry(new THREE.BoxGeometry(0.18, 0.08, 0.18));
      shoe.translate(x, -0.98, z);
      parts.push({ geometry: shoe, role: 'limeAccent' });
    });
  });

  // Ground Core Service Tower
  const core = toCleanGeometry(new THREE.BoxGeometry(0.68, 2.15, 0.56));
  core.translate(-0.55, 0.05, -0.35);
  parts.push({ geometry: core, role: 'darkAlloy' });

  // Mid Cantilevered Floor Slab (Level 2)
  const midSlab = toCleanGeometry(new THREE.BoxGeometry(2.65, 0.11, 1.9));
  midSlab.translate(0.08, -0.26, 0.04);
  parts.push({ geometry: midSlab, role: 'steel' });

  // Level 2 Perimeter Edge Trim
  const midTrim = toCleanGeometry(new THREE.BoxGeometry(2.7, 0.04, 1.94));
  midTrim.translate(0.08, -0.21, 0.04);
  parts.push({ geometry: midTrim, role: 'limeAccent' });

  // Level 3 Offset Cantilevered Deck
  const upperSlab = toCleanGeometry(new THREE.BoxGeometry(2.35, 0.11, 1.68));
  upperSlab.translate(-0.1, 0.42, -0.06);
  parts.push({ geometry: upperSlab, role: 'steel' });

  // Diagonal Cross Bracing Struts on Front Facade
  const braceA = toCleanGeometry(new THREE.BoxGeometry(0.065, 0.92, 0.065));
  braceA.rotateZ(0.62);
  braceA.translate(0.54, 0.08, 0.74);
  parts.push({ geometry: braceA, role: 'limeAccent' });

  const braceB = toCleanGeometry(new THREE.BoxGeometry(0.065, 0.92, 0.065));
  braceB.rotateZ(-0.62);
  braceB.translate(0.54, 0.08, 0.74);
  parts.push({ geometry: braceB, role: 'limeAccent' });

  // Sloped Architectural Roof Canopy + Rafters
  const roofDeck = toCleanGeometry(new THREE.BoxGeometry(2.92, 0.12, 2.05));
  roofDeck.rotateZ(-0.08);
  roofDeck.translate(0.04, 1.06, 0);
  parts.push({ geometry: roofDeck, role: 'steel' });

  // Roof Longitudinal Beams / Rafters
  [-0.74, 0, 0.74].forEach((z) => {
    const beam = toCleanGeometry(new THREE.BoxGeometry(2.8, 0.12, 0.09));
    beam.rotateZ(-0.08);
    beam.translate(0.04, 0.96, z);
    parts.push({ geometry: beam, role: 'darkAlloy' });
  });

  // Roof Skylight Frame
  const skylight = toCleanGeometry(new THREE.BoxGeometry(0.95, 0.14, 0.72));
  skylight.rotateZ(-0.08);
  skylight.translate(0.32, 1.15, 0.05);
  parts.push({ geometry: skylight, role: 'limeAccent' });

  return parts;
}

function buildRoboticArmModel(): CadPartSpec[] {
  const parts: CadPartSpec[] = [];

  // Heavy Floor Mounting Plate with Bolt Bosses
  const basePlate = toCleanGeometry(new THREE.CylinderGeometry(0.92, 1.0, 0.16, 32));
  basePlate.translate(0, -1.24, 0);
  parts.push({ geometry: basePlate, role: 'darkAlloy' });

  for (let b = 0; b < 6; b++) {
    const angle = (b / 6) * Math.PI * 2;
    const bolt = toCleanGeometry(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 6));
    bolt.translate(Math.cos(angle) * 0.78, -1.14, Math.sin(angle) * 0.78);
    parts.push({ geometry: bolt, role: 'limeAccent' });
  }

  // Waist Turret Pedestal
  const waist = toCleanGeometry(new THREE.CylinderGeometry(0.46, 0.56, 0.52, 28));
  waist.translate(0, -0.9, 0);
  parts.push({ geometry: waist, role: 'steel' });

  const waistRing = toCleanGeometry(new THREE.TorusGeometry(0.47, 0.032, 12, 32));
  waistRing.rotateX(Math.PI / 2);
  waistRing.translate(0, -0.66, 0);
  parts.push({ geometry: waistRing, role: 'limeAccent' });

  // Shoulder Yoke & Actuator Servo Drum
  const shoulderBox = toCleanGeometry(new THREE.BoxGeometry(0.56, 0.42, 0.62));
  shoulderBox.translate(-0.08, -0.46, 0);
  parts.push({ geometry: shoulderBox, role: 'darkAlloy' });

  const shoulderDrum = toCleanGeometry(new THREE.CylinderGeometry(0.24, 0.24, 0.78, 24));
  shoulderDrum.rotateX(Math.PI / 2);
  shoulderDrum.translate(-0.14, -0.34, 0);
  parts.push({ geometry: shoulderDrum, role: 'steel' });

  // Lower Arm Twin Ribbed Booms (angled back-up)
  const shoulderOrigin = new THREE.Vector3(-0.14, -0.34, 0);
  const elbowTarget = new THREE.Vector3(-0.56, 0.68, 0);
  const lowerDir = new THREE.Vector3().subVectors(elbowTarget, shoulderOrigin);
  const lowerLen = lowerDir.length();
  const lowerMid = new THREE.Vector3().addVectors(shoulderOrigin, elbowTarget).multiplyScalar(0.5);
  const lowerAngle = Math.atan2(lowerDir.y, lowerDir.x) - Math.PI / 2;

  [-0.19, 0.19].forEach((zOff) => {
    const boom = toCleanGeometry(new THREE.BoxGeometry(0.22, lowerLen, 0.11));
    boom.rotateZ(lowerAngle);
    boom.translate(lowerMid.x, lowerMid.y, zOff);
    parts.push({ geometry: boom, role: 'steel' });
  });

  // Hydraulic / Linear Actuator Rod behind Lower Arm
  const actuatorCyl = toCleanGeometry(new THREE.CylinderGeometry(0.075, 0.09, lowerLen * 0.72, 16));
  actuatorCyl.rotateZ(lowerAngle);
  actuatorCyl.translate(lowerMid.x - 0.16, lowerMid.y - 0.04, 0);
  parts.push({ geometry: actuatorCyl, role: 'limeAccent' });

  // Elbow Joint Housing + Counterweight Pod
  const elbowDrum = toCleanGeometry(new THREE.CylinderGeometry(0.21, 0.21, 0.64, 24));
  elbowDrum.rotateX(Math.PI / 2);
  elbowDrum.translate(elbowTarget.x, elbowTarget.y, 0);
  parts.push({ geometry: elbowDrum, role: 'darkAlloy' });

  const elbowTrim = toCleanGeometry(new THREE.TorusGeometry(0.215, 0.025, 10, 28));
  elbowTrim.translate(elbowTarget.x, elbowTarget.y, 0.32);
  parts.push({ geometry: elbowTrim, role: 'limeAccent' });

  // Forearm Boom reaching forward
  const wristTarget = new THREE.Vector3(0.68, 0.86, 0);
  const foreDir = new THREE.Vector3().subVectors(wristTarget, elbowTarget);
  const foreLen = foreDir.length();
  const foreMid = new THREE.Vector3().addVectors(elbowTarget, wristTarget).multiplyScalar(0.5);
  const foreAngle = Math.atan2(foreDir.y, foreDir.x) - Math.PI / 2;

  const forearm = toCleanGeometry(new THREE.CylinderGeometry(0.11, 0.16, foreLen, 20));
  forearm.rotateZ(foreAngle);
  forearm.translate(foreMid.x, foreMid.y, 0);
  parts.push({ geometry: forearm, role: 'steel' });

  // Wrist Gimbal + Servo Block
  const wristJoint = toCleanGeometry(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 20));
  wristJoint.rotateZ(foreAngle);
  wristJoint.translate(wristTarget.x, wristTarget.y, 0);
  parts.push({ geometry: wristJoint, role: 'darkAlloy' });

  // End Effector Flange & Parallel Dual-Jaw Gripper
  const toolFlange = toCleanGeometry(new THREE.CylinderGeometry(0.15, 0.14, 0.12, 20));
  toolFlange.rotateZ(-0.55);
  toolFlange.translate(0.84, 0.72, 0);
  parts.push({ geometry: toolFlange, role: 'limeAccent' });

  const gripperBase = toCleanGeometry(new THREE.BoxGeometry(0.18, 0.34, 0.24));
  gripperBase.rotateZ(-0.55);
  gripperBase.translate(0.95, 0.58, 0);
  parts.push({ geometry: gripperBase, role: 'darkAlloy' });

  [-0.12, 0.12].forEach((offset) => {
    const jaw = toCleanGeometry(new THREE.BoxGeometry(0.32, 0.065, 0.09));
    jaw.rotateZ(-0.55);
    jaw.translate(1.12 + offset * 0.45, 0.42 - offset * 0.7, 0);
    parts.push({ geometry: jaw, role: 'steel' });
  });

  return parts;
}

function buildAutomotiveEngineModel(): CadPartSpec[] {
  const parts: CadPartSpec[] = [];

  // Open Cutaway Cylinder Block Frame (Base Skirt + Deck Plate + 4 Pillars)
  const sumpBase = toCleanGeometry(new THREE.BoxGeometry(2.45, 0.16, 1.05));
  sumpBase.translate(0, -1.16, 0);
  parts.push({ geometry: sumpBase, role: 'darkAlloy' });

  const topDeck = toCleanGeometry(new THREE.BoxGeometry(2.38, 0.12, 0.96));
  topDeck.translate(0, 0.56, 0);
  parts.push({ geometry: topDeck, role: 'darkAlloy' });

  // 4 Corner Structural Frame Uprights (keeping side open so pistons & crank shine!)
  [-1.1, 1.1].forEach((x) => {
    [-0.4, 0.4].forEach((z) => {
      const post = toCleanGeometry(new THREE.BoxGeometry(0.11, 1.65, 0.11));
      post.translate(x, -0.3, z);
      parts.push({ geometry: post, role: 'darkAlloy' });
    });
  });

  // Main Crankshaft Axis at y = -0.72
  const crankY = -0.72;
  const mainCrankShaft = toCleanGeometry(new THREE.CylinderGeometry(0.095, 0.095, 2.75, 20));
  mainCrankShaft.rotateZ(Math.PI / 2);
  mainCrankShaft.translate(0, crankY, 0);
  parts.push({ geometry: mainCrankShaft, role: 'steel' });

  // Front Harmonic Damper Pulley
  const pulley = toCleanGeometry(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 28));
  pulley.rotateZ(Math.PI / 2);
  pulley.translate(-1.38, crankY, 0);
  parts.push({ geometry: pulley, role: 'limeAccent' });

  // Rear Toothed Flywheel
  const flywheel = toCleanGeometry(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 36));
  flywheel.rotateZ(Math.PI / 2);
  flywheel.translate(1.38, crankY, 0);
  parts.push({ geometry: flywheel, role: 'steel' });

  const flywheelRing = toCleanGeometry(new THREE.TorusGeometry(0.56, 0.032, 10, 36));
  flywheelRing.rotateY(Math.PI / 2);
  flywheelRing.translate(1.38, crankY, 0);
  parts.push({ geometry: flywheelRing, role: 'limeAccent' });

  // Inline-4 Crankpins, Counterweights, Connecting Rods & Crowned Pistons
  const cylXs = [-0.78, -0.26, 0.26, 0.78];
  const crankPhases = [0.2, Math.PI + 0.2, Math.PI + 0.2, 0.2];
  const strokeRadius = 0.24;
  const rodLength = 0.86;

  cylXs.forEach((cx, i) => {
    const theta = crankPhases[i];
    const pinY = crankY + Math.cos(theta) * strokeRadius;
    const pinZ = Math.sin(theta) * strokeRadius;

    // Cylinder Deck Sleeve Ring
    const boreCollar = toCleanGeometry(new THREE.TorusGeometry(0.23, 0.03, 10, 28));
    boreCollar.rotateX(Math.PI / 2);
    boreCollar.translate(cx, 0.63, 0);
    parts.push({ geometry: boreCollar, role: 'steel' });

    // Counterweight Crank Webs
    [-0.12, 0.12].forEach((webOff) => {
      const web = toCleanGeometry(new THREE.BoxGeometry(0.06, 0.34, 0.22));
      web.rotateX(-theta);
      web.translate(cx + webOff, crankY + Math.cos(theta) * 0.1, Math.sin(theta) * 0.1);
      parts.push({ geometry: web, role: 'darkAlloy' });
    });

    // Crankpin Journal
    const pin = toCleanGeometry(new THREE.CylinderGeometry(0.065, 0.065, 0.2, 16));
    pin.rotateZ(Math.PI / 2);
    pin.translate(cx, pinY, pinZ);
    parts.push({ geometry: pin, role: 'limeAccent' });

    // Piston Wrist Pin Y position via slider-crank kinematics
    const wristY = pinY + Math.sqrt(Math.max(0.05, rodLength * rodLength - pinZ * pinZ));

    // Connecting Rod Beam
    const rodDirY = wristY - pinY;
    const rodDirZ = -pinZ;
    const rodAngleX = Math.atan2(rodDirZ, rodDirY);
    const rod = toCleanGeometry(new THREE.BoxGeometry(0.075, rodLength, 0.095));
    rod.rotateX(-rodAngleX);
    rod.translate(cx, (pinY + wristY) * 0.5, pinZ * 0.5);
    parts.push({ geometry: rod, role: 'steel' });

    // Piston Body & Crown
    const pistonHeight = 0.34;
    const pistonBody = toCleanGeometry(
      new THREE.CylinderGeometry(0.205, 0.205, pistonHeight, 24)
    );
    pistonBody.translate(cx, wristY + 0.08, 0);
    parts.push({ geometry: pistonBody, role: 'steel' });

    // Compression & Oil Ring Grooves (Lime Accent Rings)
    [0.14, 0.2].forEach((rOff) => {
      const ring = toCleanGeometry(new THREE.TorusGeometry(0.21, 0.014, 8, 28));
      ring.rotateX(Math.PI / 2);
      ring.translate(cx, wristY + rOff, 0);
      parts.push({ geometry: ring, role: 'limeAccent' });
    });
  });

  // Overhead Dual Camshaft Valve Cover Rails
  [-0.22, 0.22].forEach((z) => {
    const camRail = toCleanGeometry(new THREE.CylinderGeometry(0.065, 0.065, 2.25, 16));
    camRail.rotateZ(Math.PI / 2);
    camRail.translate(0, 0.92, z);
    parts.push({ geometry: camRail, role: 'steel' });
  });

  return parts;
}

function finalizeBlueprint(
  id: string,
  indexLabel: string,
  title: string,
  cadTag: string,
  specBadge: string,
  rawParts: CadPartSpec[]
): CadModelBlueprint {
  const allGeos = rawParts.map((p) => p.geometry);
  const merged = mergeGeometries(allGeos, false);
  merged.computeBoundingBox();

  const bbox = merged.boundingBox!;
  const center = new THREE.Vector3();
  bbox.getCenter(center);
  const size = new THREE.Vector3();
  bbox.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const normScale = 2.75 / maxDim;

  // Normalize every part identically around origin so all 4 CAD assemblies align at equal visual scale
  const normalizedParts = rawParts.map((part) => {
    const g = part.geometry.clone();
    g.translate(-center.x, -center.y, -center.z);
    g.scale(normScale, normScale, normScale);
    g.computeVertexNormals();
    return {
      ...part,
      geometry: g,
      pivot: part.pivot
        ? ([
            (part.pivot[0] - center.x) * normScale,
            (part.pivot[1] - center.y) * normScale,
            (part.pivot[2] - center.z) * normScale,
          ] as [number, number, number])
        : undefined,
    };
  });

  const mergedNormalized = mergeGeometries(
    normalizedParts.map((p) => p.geometry),
    false
  );
  mergedNormalized.computeBoundingBox();
  mergedNormalized.computeBoundingSphere();

  const edgesGeometry = new THREE.EdgesGeometry(mergedNormalized, 22);

  // Dispose initial temporary un-normalized clones
  rawParts.forEach((p) => p.geometry.dispose());
  merged.dispose();

  return {
    id,
    indexLabel,
    title,
    cadTag,
    specBadge,
    parts: normalizedParts,
    mergedForSampling: mergedNormalized,
    edgesGeometry,
  };
}

export function createCadModelBlueprints(): CadModelBlueprint[] {
  return [
    finalizeBlueprint(
      'gear-train',
      '01',
      'Spur Gear Assembly',
      'SOLIDWORKS • KINEMATIC TRAIN',
      '22T / 13T / 15T MESH',
      buildGearTrainModel()
    ),
    finalizeBlueprint(
      'architecture',
      '02',
      'Architectural Frame',
      'CAD STRUCTURAL • STEEL TRUSS',
      '3 LEVEL CANTILEVER',
      buildArchitecturalModel()
    ),
    finalizeBlueprint(
      'robotic-arm',
      '03',
      'Industrial Robotic Arm',
      'PTC CREO 12 • 6 AXIS ARM',
      'DUAL JAW ACTUATOR',
      buildRoboticArmModel()
    ),
    finalizeBlueprint(
      'ic-engine',
      '04',
      'Automotive IC Engine',
      'AEROSPACE CAD • INLINE 4',
      'CRANK + RODS + PISTONS',
      buildAutomotiveEngineModel()
    ),
  ];
}
