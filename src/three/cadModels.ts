import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type MaterialRole = 'steel' | 'darkAlloy' | 'limeAccent' | 'gold' | 'gem';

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
  // Compute averaged vertex normals before converting to non-indexed so curved surfaces stay smooth
  if (!raw.getAttribute('normal')) {
    raw.computeVertexNormals();
  }
  const nonIndexed = raw.index ? raw.toNonIndexed() : raw.clone();
  nonIndexed.deleteAttribute('uv');
  return nonIndexed;
}

function toFacetedGeometry(raw: THREE.BufferGeometry): THREE.BufferGeometry {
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
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    curveSegments: 24,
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

function buildGoldJewelleryModel(): CadPartSpec[] {
  const rawParts: CadPartSpec[] = [];

  // Primary Sculpted Gold Band (High-resolution smooth Cathedral Comfort-Fit Shank)
  const mainBand = toCleanGeometry(new THREE.TorusGeometry(0.92, 0.138, 36, 108));
  rawParts.push({ geometry: mainBand, role: 'gold' });

  // Smooth Rounded Outer Shoulder Flanges framing the stone channel
  [-0.095, 0.095].forEach((zOff) => {
    const flange = toCleanGeometry(new THREE.TorusGeometry(0.94, 0.038, 20, 96));
    flange.translate(0, 0, zOff);
    rawParts.push({ geometry: flange, role: 'gold' });
  });

  // Inner Precision Comfort-Fit Bore Rim
  const boreRim = toCleanGeometry(new THREE.TorusGeometry(0.79, 0.018, 16, 96));
  rawParts.push({ geometry: boreRim, role: 'limeAccent' });

  // Rounded Cathedral Shoulder Arches rising into the elevated crown gallery
  [-1, 1].forEach((side) => {
    const bridge = toCleanGeometry(new THREE.CapsuleGeometry(0.068, 0.36, 12, 24));
    bridge.rotateZ(side * -(Math.PI / 2 - 0.44));
    bridge.translate(side * 0.44, 0.96, 0);
    rawParts.push({ geometry: bridge, role: 'gold' });
  });

  // Smooth Gallery Under-Bezel Collar & Halo Setting Ring
  const lowerGallery = toCleanGeometry(new THREE.TorusGeometry(0.32, 0.044, 20, 64));
  lowerGallery.rotateX(Math.PI / 2);
  lowerGallery.translate(0, 1.04, 0);
  rawParts.push({ geometry: lowerGallery, role: 'gold' });

  const haloBezel = toCleanGeometry(new THREE.TorusGeometry(0.48, 0.048, 24, 72));
  haloBezel.rotateX(Math.PI / 2);
  haloBezel.translate(0, 1.24, 0);
  rawParts.push({ geometry: haloBezel, role: 'gold' });

  // Six Tapered Smooth Claw Prongs with polished Spherical Tips clasping the solitaire
  for (let p = 0; p < 6; p++) {
    const angle = (p / 6) * Math.PI * 2 + Math.PI / 6;
    const radial = 0.34;
    const prong = toCleanGeometry(new THREE.CylinderGeometry(0.028, 0.046, 0.44, 20));
    prong.rotateZ(-0.18);
    prong.rotateY(-angle);
    prong.translate(Math.cos(angle) * radial, 1.24, Math.sin(angle) * radial);
    rawParts.push({ geometry: prong, role: 'gold' });

    const tipBead = toCleanGeometry(new THREE.SphereGeometry(0.038, 16, 12));
    tipBead.translate(
      Math.cos(angle) * (radial - 0.03),
      1.45,
      Math.sin(angle) * (radial - 0.03)
    );
    rawParts.push({ geometry: tipBead, role: 'gold' });
  }

  // Brilliant-Cut Center Solitaire Diamond Crown + Pavilion (crisp optical facets)
  const pavilion = toFacetedGeometry(new THREE.CylinderGeometry(0.34, 0.02, 0.26, 16));
  pavilion.translate(0, 1.18, 0);
  rawParts.push({ geometry: pavilion, role: 'gem' });

  const gemCrown = toFacetedGeometry(new THREE.CylinderGeometry(0.21, 0.34, 0.13, 16));
  gemCrown.translate(0, 1.375, 0);
  rawParts.push({ geometry: gemCrown, role: 'gem' });

  // Twelve Halo Micro-Pave Accent Diamonds around upper bezel
  for (let h = 0; h < 12; h++) {
    const angle = (h / 12) * Math.PI * 2;
    const haloStone = toFacetedGeometry(new THREE.OctahedronGeometry(0.052, 0));
    haloStone.translate(Math.cos(angle) * 0.48, 1.28, Math.sin(angle) * 0.48);
    rawParts.push({ geometry: haloStone, role: 'gem' });
  }

  // Ten Shoulder Channel-Set Pave Accent Stones along upper flanks
  [-1, 1].forEach((side) => {
    for (let s = 0; s < 5; s++) {
      const deg = 24 + s * 10;
      const rad = (deg * Math.PI) / 180;
      const sinA = Math.sin(rad);
      const cosA = Math.cos(rad);
      const stoneR = 1.06;
      const pave = toFacetedGeometry(new THREE.OctahedronGeometry(0.055, 0));
      pave.translate(side * sinA * stoneR, cosA * stoneR, 0);
      rawParts.push({ geometry: pave, role: 'gem' });
    }
  });

  // Subtle Hero Presentation Tilt for optimal silhouette in turntable view
  const tiltMatrix = new THREE.Matrix4()
    .makeRotationY(0.34)
    .multiply(new THREE.Matrix4().makeRotationX(-0.16));

  return rawParts.map((part) => {
    const geom = part.geometry.clone();
    geom.applyMatrix4(tiltMatrix);
    part.geometry.dispose();
    return { ...part, geometry: geom };
  });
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
      'gold-jewellery',
      '02',
      'Gold Solitaire Halo Ring',
      'CAD JEWELLERY • 6-PRONG CROWN',
      '22K / PAVE PARAMETRIC SET',
      buildGoldJewelleryModel()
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
