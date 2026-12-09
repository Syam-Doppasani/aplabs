export type ProjectCategory =
  | 'Mechanical Part Design'
  | '3D CAD Modelling'
  | 'Sheet Metal Design'
  | 'Product Design'
  | 'Assembly Design'
  | '3D Printer Designs'
  | 'Design Optimization';

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface CadProject {
  id: string;
  number: string;
  title: string;
  primaryCategory: ProjectCategory;
  secondaryCategories: ProjectCategory[];
  cadEnvironment: string;
  keyMetric: string;
  keyMetricLabel: string;
  summary: string;
  imageUrl?: string;
  galleryImages?: string[];
  videoUrl?: string;
  components: string[];
  challenge: string;
  approach: string;
  specs: ProjectSpec[];
  deliverables: string[];
}

export interface ProofMediaItem {
  id: string;
  title: string;
  cadTool: string;
  category: string;
  description: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

const WHATSAPP_WELCOME_MESSAGE =
  'Hello Acharya N Co, I would like to discuss a 3D CAD / mechanical engineering project.';

export const STUDIO_PROFILE = {
  name: 'Acharya N Co',
  displayMark: 'ACHARYA & CO.',
  formerName: 'formerly AP Labs',
  tagline: 'Design | Engineer | Deliver',
  thesis: 'Every component has a purpose. Every tolerance matters.',
  lead: 'K. Acharya',
  founder: {
    name: 'K. Acharya',
    role: 'Founder & Principal Mechanical CAD Engineer',
    photo: '/assets/founder-image.png',
  },
  email: 'kacharya1903@gmail.com',
  whatsappBaseUrl: 'https://wa.me/919160512832',
  whatsappWelcomeMessage: WHATSAPP_WELCOME_MESSAGE,
  whatsappUrl: `https://wa.me/919160512832?text=${encodeURIComponent(
    WHATSAPP_WELCOME_MESSAGE
  )}`,
  location: 'Bengaluru, Karnataka, India',
  experience: '5+ Years',
  certifications: [
    'Certified SolidWorks Professional (CSWP)',
    'Creo Parametric Advanced Design Specialist',
  ],
  logos: {
    monogram: '/assets/logo-a.png',
    medallion: '/assets/brand-logo.png',
    wordmark: '/assets/logo-with-name.png',
  },
} as const;

export const VALUE_PILLARS = [
  {
    number: '01.',
    title: 'Native Parametric Feature Trees',
    description:
      'Every solid model ships with clean datum structure and editable feature history across PTC Creo Parametric 12, SolidWorks 2025, CATIA, and AutoCAD.',
    featured: false,
  },
  {
    number: '02.',
    title: 'Micron Level GD&T Precision',
    description:
      'Strict ASME Y14.5 and ISO 2768 mK/fH compliance engineered down to ±0.005 mm on critical mating rails, bores, and dynamic mechanical interfaces.',
    featured: true,
    ctaLabel: 'Explore Standards',
    ctaHref: '#standards',
  },
  {
    number: '03.',
    title: 'Verified DFM, DFA & DFAM Ready',
    description:
      'Every assembly undergoes interference validation, K factor 0.44 air bending compensation, and support free additive optimization prior to release.',
    featured: false,
  },
];

export const CAD_ENVIRONMENTS = [
  {
    code: 'PTC CREO 12',
    name: 'PTC Creo Parametric 12',
    detail:
      'Parametric solid modeling, curvature continuous surfacing, pattern relations, and cosmetic threading.',
  },
  {
    code: 'SW 2025 CSWP',
    name: 'SolidWorks 2025 (CSWP)',
    detail:
      'Top down kinematic assemblies, sheet metal base flanges, lofted cuts, motion studies, and interference checks.',
  },
  {
    code: 'CATIA V5/3DX',
    name: 'CATIA Surfacing',
    detail:
      'Complex Class A surface lofting, geometrical set control, and aerospace contour definition.',
  },
  {
    code: 'AUTOCAD 2D',
    name: 'AutoCAD Drafting',
    detail:
      '2D orthographic drawings, tooling layouts, schematic definitions, and 1:1 DXF laser cut profiles.',
  },
];

export const CLIENT_SECTORS = [
  'Manufacturing & Machine Tooling Companies',
  'Product Development & Hardware Startups',
  'Defense, Tactical & Aerospace Developers',
  'Hydraulic, Fluid & Power Transmission',
  'Additive Manufacturing Engineering Teams',
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit Technical Brief',
    description:
      'Send hand sketches with key dimensions, 2D DWG or PDF prints, point clouds, or neutral STEP files with load and thermal conditions.',
    featured: false,
  },
  {
    step: '02',
    title: 'Parametric CAD & GD&T',
    description:
      'We engineer feature driven Creo or SolidWorks assemblies with kinematic mates, tolerance stackups, and DFM rules.',
    featured: true,
    ctaLabel: 'Start Project Brief',
  },
  {
    step: '03',
    title: 'Manufacturing Package',
    description:
      'Receive native .prt or .sldprt files, STEP AP242, Parasolid .x_t, 1:1 DXF laser flats, binary STL, and structured BOM tables.',
    featured: false,
  },
];

export const PROJECT_CATEGORIES: Array<{
  id: ProjectCategory;
  label: string;
}> = [
  { id: 'Mechanical Part Design', label: 'Part Design' },
  { id: '3D CAD Modelling', label: '3D Modelling' },
  { id: 'Sheet Metal Design', label: 'Sheet Metal' },
  { id: 'Product Design', label: 'Product Design' },
  { id: 'Assembly Design', label: 'Assemblies' },
  { id: '3D Printer Designs', label: 'Additive DFAM' },
  { id: 'Design Optimization', label: 'Optimization' },
];

export const CAD_PROJECTS: CadProject[] = [
  {
    id: 'tactical-firearm-assembly',
    number: '01',
    title: 'Tactical Modular Firearm Slide & Assembly',
    primaryCategory: 'Mechanical Part Design',
    secondaryCategories: ['Product Design', '3D CAD Modelling'],
    cadEnvironment: 'PTC Creo / SolidWorks',
    keyMetric: '±0.005 mm',
    keyMetricLabel: 'Internal Rail Fit',
    summary:
      '5 axis CNC billet slide featuring 30 degree reverse incline serrations, 8 compensator ports, and direct RMR optic footprint.',
    imageUrl: '/assets/proof/tactical-slide-iso.png',
    galleryImages: [
      '/assets/proof/tactical-slide-iso.png',
      '/assets/proof/tactical-slide-side.png',
      '/assets/proof/tactical-optic-module.png',
    ],
    components: [
      'Forward and rear aggressive 30 degree reverse incline cocking serrations',
      '8 ventilated barrel compensator ports in a 4x2 dual row grid',
      'Top and side skeletonized weight reduction windows',
      'Direct thread micro reflex optic mounting footprint (RMR / Shield standard with recoil lugs)',
      'Precision internal frame guide rails with Ra 0.4 um micro finish',
    ],
    challenge:
      'Machining deep skeletonized lightening pockets and cocking serrations while preserving cross sectional rigidity around the ejection port under peak discharge pressures.',
    approach:
      'Parametrically tuned reciprocating slide mass against standard recoil spring rates to optimize cycling velocity, prevent bolt bounce, and mitigate muzzle flip.',
    specs: [
      { label: 'Machining Method', value: '5 Axis CNC Milling' },
      { label: 'Critical Tolerance', value: '±0.005 mm internal rail fit' },
      { label: 'Optic Deck', value: 'RMR Footprint with M3.5 threads' },
      { label: 'Surface Treatment', value: 'DLC / Cerakote Black & Gold' },
      { label: 'Materials', value: '416R Stainless Billet, 7075 T6 Aluminum' },
    ],
    deliverables: ['STEP AP242', 'Parasolid (.x_t)', 'Native Creo & SolidWorks Models'],
  },
  {
    id: 'luxury-mechanical-watch',
    number: '02',
    title: 'Precision Luxury Mechanical Watch Assembly',
    primaryCategory: 'Product Design',
    secondaryCategories: ['Assembly Design', 'Mechanical Part Design'],
    cadEnvironment: 'PTC Creo Parametric 12',
    keyMetric: 'Ø 41.00 mm',
    keyMetricLabel: '120 Flute Bezel',
    summary:
      'Full Creo Parametric 12 assembly with 120 flute gold bezel, royal blue sunburst dial, and 10 ATM gasket retention.',
    imageUrl: '/assets/proof/luxury-watch-creo.png',
    galleryImages: ['/assets/proof/luxury-watch-creo.png'],
    videoUrl: '/assets/watch.mp4',
    components: [
      '41.00 mm surgical steel case with 120 flute radial gold bezel ring',
      'Royal blue sunburst dial plate with gold hour indices and engraved NANI insignia',
      'Multi body internal movement retaining ring and winding crown stem',
      'Dual 20.00 mm contoured strap lugs with drilled spring bar blind sockets',
    ],
    challenge:
      'Modeling a 41 mm high density luxury assembly with micron level compression gasket grooves, 120 fluted teeth, and moving hands without feature regeneration failures.',
    approach:
      'Built datum driven parametric sketches with pattern relations, mating case body, screw down caseback, bezel, dial, and crystal with strict 0.05 mm hand clearance.',
    specs: [
      { label: 'Nominal Diameter', value: 'Ø 41.00 mm' },
      { label: 'Lug to Lug', value: '48.50 mm' },
      { label: 'Strap Lug Width', value: '20.00 mm Standard' },
      { label: 'Water Rating', value: '10 ATM (100 m) O Ring Groove' },
      { label: 'Materials', value: '316L Steel, 18K Gold PVD, Sapphire' },
    ],
    deliverables: ['Creo Assembly (.asm)', 'Creo Parts (.prt)', 'STEP AP242', '60 FPS Video'],
  },
  {
    id: 'batman-tactical-blade',
    number: '03',
    title: 'Aerodynamic Batman Tactical Batarang Blade',
    primaryCategory: '3D Printer Designs',
    secondaryCategories: ['Product Design', 'Sheet Metal Design'],
    cadEnvironment: 'SolidWorks 2025 SP1.2',
    keyMetric: '240.00 mm',
    keyMetricLabel: 'Neutral Mass (0,0)',
    summary:
      'Balanced carbon fiber aerofoil profile engineered with 45 degree self supporting chamfers for scar free FDM and CNC waterjet.',
    videoUrl: '/assets/batman-blade.mp4',
    components: [
      'Dual sweeping crescent bat wing profile with trailing vortex tips',
      'Symmetrical central finger index hole with chamfered inner deployment ring',
      'Compound 30 degree faceted perimeter slicing bevels',
      'Woven carbon fiber composite surface appearance',
    ],
    challenge:
      'Engineering an aggressive aerofoil capable of stable gyroscopic spin while remaining 100% printable on FDM and SLA machines without overhang collapse.',
    approach:
      'Centered mass centroid at (0, 0, 0) around the hub, applied 45 degree self supporting chamfers for 0.12 mm layer printing, and nested flat profiles for waterjet cutting.',
    specs: [
      { label: 'Wingspan Length', value: '240.00 mm Overall' },
      { label: 'Core Thickness', value: '4.50 mm Structural Web' },
      { label: 'Bevel Angle', value: 'Compound 30° Slicing Bevel' },
      { label: 'Mass Balance', value: 'Neutral Centroid (0, 0)' },
      { label: 'Materials', value: 'CF Nylon, PLA+, Ti 6Al 4V, 6061 T6' },
    ],
    deliverables: ['High Density STL', 'STEP AP242', 'Native SolidWorks Part', '60 FPS Turnaround'],
  },
  {
    id: 'hydraulic-dam-structure',
    number: '04',
    title: 'Hydraulic Dam Spillway & Barrage Structure',
    primaryCategory: 'Assembly Design',
    secondaryCategories: ['3D CAD Modelling'],
    cadEnvironment: 'SolidWorks Assembly',
    keyMetric: '38 Sub Assm',
    keyMetricLabel: '8 Bay Barrage',
    summary:
      'Top down civil mechanical barrage comprising 38 discrete sub assemblies, radial sluice gates, and laminar ogee spillway.',
    imageUrl: '/assets/proof/hydraulic-dam-barrage.png',
    galleryImages: ['/assets/proof/hydraulic-dam-barrage.png'],
    components: [
      '8 bay gravity barrage structure with curved concrete dividing piers',
      'Standard hydraulic ogee profile spillway discharge chute',
      'Vertical radial sluice gates with mechanical hoist guide slots',
      'Foundation energy dissipation apron with downstream baffle blocks',
    ],
    challenge:
      'Orchestrating a top level civil mechanical assembly of 38 sub assemblies while resisting extreme hydrostatic pressure gradients across independent bays.',
    approach:
      'Adopted top down skeletal modeling, deriving ogee discharge curvature directly from empirical hydraulic grade lines to preserve laminar flow and prevent cavitation.',
    specs: [
      { label: 'Classification', value: 'Gravity Barrage & Crest Spillway' },
      { label: 'Discharge Curve', value: 'Standard Ogee Curve Profile' },
      { label: 'Flow Regulation', value: 'Radial Sluice Gates & Brass Seals' },
      { label: 'Assembly Scope', value: '38 Top Level Sub Assemblies' },
      { label: 'Materials', value: 'Grade 50 Concrete, A36 Steel, EPDM' },
    ],
    deliverables: ['STEP AP214', 'Parasolid', 'Native SolidWorks Assembly (.sldasm)'],
  },
  {
    id: 'plummer-block-bearing',
    number: '05',
    title: 'Split Plummer Block Bearing Housing',
    primaryCategory: 'Assembly Design',
    secondaryCategories: ['Mechanical Part Design', '3D CAD Modelling'],
    cadEnvironment: 'SolidWorks Mechanical',
    keyMetric: 'Ø 50.00 H7',
    keyMetricLabel: 'Split Bore Fit',
    summary:
      'Two piece cast iron pedestal housing with stepped phosphor bronze bushings, Grade 8.8 cap bolts, and M10x1 grease port.',
    imageUrl: '/assets/proof/plummer-block-bearing.png',
    galleryImages: ['/assets/proof/plummer-block-bearing.png'],
    components: [
      'Heavy duty two piece split cast iron pedestal base and cap',
      'Stepped phosphor bronze split journal bushings with anti rotation lugs',
      'Dual Grade 8.8 hex clamping cap bolts with counterbored pockets',
      'Central M10x1 lubrication grease port and internal reservoir ring',
      'Elongated foundation bolt slots for shaft alignment',
    ],
    challenge:
      'Distributing uniform clamping force across split bronze shells without introducing bore ovality or pinch points under dynamic shaft rotation.',
    approach:
      'Modeled stiffening ribs, precision ground parting relief recesses, and elongated base clearances compensating for foundation thermal growth.',
    specs: [
      { label: 'Shaft Bore', value: 'Ø 50.00 mm H7 Precision Fit' },
      { label: 'Housing Material', value: 'Class 30 Gray Cast Iron (GG 25)' },
      { label: 'Bushing Material', value: 'SAE 660 Leaded Bearing Bronze' },
      { label: 'Fasteners', value: 'Grade 8.8 Metric Cap Screws' },
      { label: 'Lubrication', value: 'Central Grease Zerk M10x1' },
    ],
    deliverables: ['STEP AP242', 'Parasolid (.x_t)', 'Native SolidWorks Part'],
  },
  {
    id: 'high-performance-piston',
    number: '06',
    title: 'High Performance IC Engine Piston Assembly',
    primaryCategory: 'Mechanical Part Design',
    secondaryCategories: ['Product Design', 'Design Optimization'],
    cadEnvironment: 'SolidWorks Aerospace',
    keyMetric: 'Ø 84.00 mm',
    keyMetricLabel: 'Pin +0.005 mm',
    summary:
      'Forged 2618 T6 aluminum piston with triple ring pack, Type III crimson hard anodize, and strutted wrist pin bosses.',
    imageUrl: '/assets/proof/ic-engine-piston.png',
    galleryImages: ['/assets/proof/ic-engine-piston.png'],
    components: [
      'Forged aluminum piston crown with valve relief pockets and thermal dish',
      'Triple ring pack: 1.2 mm compression, 1.5 mm scraper, 2.8 mm oil control with radial drains',
      'Precision honed wrist pin bore with dual circlip wire grooves',
      'Asymmetrical slipper skirt with micro dimpled lubricant texture',
    ],
    challenge:
      'Balancing cold to hot thermal expansion differentials for tight bore sealing under combustion peaks without cold slap or high RPM scuffing.',
    approach:
      'Constructed lofted revolving cuts and thick crown trusses tapering into lightweight strutted pin bosses to cut reciprocating inertia.',
    specs: [
      { label: 'Cylinder Bore', value: 'Ø 84.00 mm Nominal' },
      { label: 'Wrist Pin Bore', value: 'Ø 22.00 mm (+0.005 / 0.000 mm)' },
      { label: 'Crown Alloy', value: 'Forged 2618 T6 Aluminum' },
      { label: 'Pin Material', value: 'Case Hardened 9310 Alloy Steel' },
      { label: 'Coating', value: 'Crimson Type III Hard Anodize' },
    ],
    deliverables: ['STEP AP242', 'Parasolid', 'Native SolidWorks Part'],
  },
  {
    id: 'centrifugal-blower-engine',
    number: '07',
    title: 'Centrifugal Blower & Cooling Fin Engine',
    primaryCategory: 'Assembly Design',
    secondaryCategories: ['Product Design', '3D CAD Modelling'],
    cadEnvironment: 'SolidWorks Assembly',
    keyMetric: '24 Fins',
    keyMetricLabel: 'Ø 140 mm Intake',
    summary:
      'Single cylinder air cooled head coupled to a spiral scroll volute blower on a gusset braced structural base frame.',
    imageUrl: '/assets/proof/centrifugal-blower.png',
    galleryImages: ['/assets/proof/centrifugal-blower.png'],
    components: [
      'Air cooled engine head featuring 24 thin wall convective fins',
      'High flow centrifugal scroll volute casing with spiral expansion',
      'Circular multi bolt intake flange with pilot locating counterbore',
      'Rectangular 120 x 60 mm high velocity discharge chute',
      'Rigid channel iron base foundation with triangular gussets',
    ],
    challenge:
      'Isolating high frequency harmonic vibration from the reciprocating cylinder head before it excites the centrifugal scroll casing.',
    approach:
      'Engineered a gusseted structural subframe and continuous volute radius transitions to eliminate aerodynamic boundary separation.',
    specs: [
      { label: 'Intake Flange', value: 'Ø 140.00 mm Circular Flange' },
      { label: 'Discharge Chute', value: '120.00 x 60.00 mm Rectangular' },
      { label: 'Cooling Fins', value: '24 Die Cast Fins (2.0 mm taper)' },
      { label: 'Fasteners', value: 'ISO 4762 Socket Cap Screws' },
      { label: 'Materials', value: 'A380 Aluminum, Q235 Steel, Iron' },
    ],
    deliverables: ['STEP AP242', 'Native SolidWorks Assembly', 'Parasolid'],
  },
  {
    id: 'precision-sheet-metal-bracket',
    number: '08',
    title: 'Formed Sheet Metal Support Bracket',
    primaryCategory: 'Sheet Metal Design',
    secondaryCategories: ['Mechanical Part Design'],
    cadEnvironment: 'SolidWorks Sheet Metal',
    keyMetric: 'K = 0.44',
    keyMetricLabel: '34% Mass Cut',
    summary:
      '2.50 mm formed bracket with dual offset joggle bends, oblong isolation slots, and DIN 6935 flat pattern nesting.',
    imageUrl: '/assets/proof/sheet-metal-bracket.png',
    galleryImages: [
      '/assets/proof/sheet-metal-bracket.png',
      '/assets/proof/sheet-metal-enclosure.png',
    ],
    components: [
      'Stamped and air bent formed bracket with 90 degree stiffening flanges',
      'Dual offset joggle bends clearing adjacent chassis fastener heads',
      'Oblong vibration dampening mounting slots',
      'Corner tear relief notches preventing flange buckling',
      'Central lightening cut extrusion reducing component mass by 34%',
    ],
    challenge:
      'Preventing micro cracking at tight 1.0x inside bend radii while maintaining center to center hole accuracy across sequential brake hits.',
    approach:
      'Calculated bends directly from DIN 6935 tables with 0.44 K factor and verified laser nested flat perimeters to minimize material scrap.',
    specs: [
      { label: 'Sheet Gauge', value: '2.50 mm (12 AWG Nominal)' },
      { label: 'Inside Bend Radius', value: 'R 2.50 mm (1.0 x Thickness)' },
      { label: 'Compensation', value: 'K Factor 0.44 Air Bending' },
      { label: 'Fabrication', value: 'CNC Fiber Laser + Press Brake' },
      { label: 'Materials', value: '5052 H32 Aluminum, AISI 304 SS' },
    ],
    deliverables: ['1:1 DXF Flat Pattern', 'STEP AP242', 'SolidWorks Part (.sldprt)'],
  },
  {
    id: 'modular-office-workstation',
    number: '09',
    title: 'Modular Workstation Cubicle System',
    primaryCategory: 'Product Design',
    secondaryCategories: ['Assembly Design', '3D CAD Modelling'],
    cadEnvironment: 'SolidWorks Assembly',
    keyMetric: '42 Parts',
    keyMetricLabel: '18 Sub Assm Pod',
    summary:
      '8 person commercial workstation cluster engineered on 6063 T5 extruded aluminum rails, felt dividers, and cam lock pods.',
    imageUrl: '/assets/proof/modular-workstation-pod.png',
    galleryImages: ['/assets/proof/modular-workstation-pod.png'],
    components: [
      '8 person commercial back to back workstation pod cluster',
      '6063 T5 extruded aluminum frame with snap in power and data raceways',
      '1200 mm high acoustic felt fabric privacy divider partitions',
      'Ergonomic beveled laminate work surfaces (1500 x 750 mm per user)',
      'Modular storage credenzas and ergonomic task chair sub assemblies',
    ],
    challenge:
      'Creating a universal interconnect bracket system scaling between 2, 4, 6, and 8 person clusters from 100% standard extrusions.',
    approach:
      'Built a top down multi configuration SolidWorks tree uniting hidden cam lock joints and universal slot lock aluminum profiles.',
    specs: [
      { label: 'Pod Architecture', value: '8 Person Back to Back Pod' },
      { label: 'Desk Footprint', value: '1500 x 750 mm per User' },
      { label: 'Divider Height', value: '1200 mm Acoustic Screen' },
      { label: 'Assembly Tree', value: '18 Sub Assemblies / 42 Mated Parts' },
      { label: 'Materials', value: '6063 T5 Aluminum, E1 Wood, PET Felt' },
    ],
    deliverables: ['STEP AP214', 'Native SolidWorks Assembly', 'Parasolid'],
  },
];

export const WORK_PROOF_GALLERY: ProofMediaItem[] = [
  {
    id: 'proof-catia-vessel',
    title: 'Parametric Lofted Surface Vessel',
    cadTool: 'CATIA Surfacing',
    category: 'Class A Surface Loft',
    description:
      'Curvature continuous revolved loft with multi guide iso curves modeled in CATIA Generative Shape Design.',
    imageUrl: '/assets/proof/catia-lofted-vessel.png',
  },
  {
    id: 'proof-catia-basin',
    title: 'Slotted Basin & Drain Deck',
    cadTool: 'CATIA Geometrical Set',
    category: 'Surface & Mold Tooling',
    description:
      'Deep cavity housing with six recessed drain flutes and perimeter flange radii verified in CATIA.',
    imageUrl: '/assets/proof/catia-sink-tray.png',
  },
  {
    id: 'proof-tubular-frame',
    title: 'Swept Tubular Support Frame',
    cadTool: 'SolidWorks 3D Sketch',
    category: 'Structural Tube Bending',
    description:
      'Continuous 3D swept tubular wireform chassis with compound bend tangency and welded cross bar.',
    imageUrl: '/assets/proof/tubular-frame.png',
  },
  {
    id: 'proof-saddle-clamp',
    title: 'Ribbed Saddle Mounting Clamp',
    cadTool: 'SolidWorks Mechanical',
    category: 'Cast & Machined Part',
    description:
      'Split radial clamping saddle reinforced with central triangular stiffening web and dual bolt ears.',
    imageUrl: '/assets/proof/ribbed-saddle-clamp.png',
  },
  {
    id: 'proof-turned-spindle',
    title: 'Precision Turned Spindle Nozzle',
    cadTool: 'SolidWorks Lathe CAM',
    category: 'CNC Turning',
    description:
      'Multi stepped concentric spindle shaft with castellated top drive slots and radial cross bore.',
    imageUrl: '/assets/proof/turned-spindle.png',
  },
  {
    id: 'proof-perforated-basket',
    title: 'Rolled Rim Slotted Basket',
    cadTool: 'SolidWorks Surfacing',
    category: 'Industrial Filtration',
    description:
      'Curled safety rim perimeter enclosure featuring precision stamped linear drain slots.',
    imageUrl: '/assets/proof/perforated-basket.png',
  },
  {
    id: 'proof-sheet-pan',
    title: 'Mitered Flanged Sheet Pan',
    cadTool: 'SolidWorks Sheet Metal',
    category: 'Sheet Metal Forming',
    description:
      'Four corner mitered flange pan with crisp interior bend reliefs and return hem stiffening.',
    imageUrl: '/assets/proof/sheet-metal-enclosure.png',
  },
  {
    id: 'proof-drain-tray',
    title: 'Deep Drawn Drain Assembly',
    cadTool: 'SolidWorks Multi Body',
    category: 'Product Packaging',
    description:
      'Stamped cavity tray combining deep draw basin geometry with ribbed drainage deck channels.',
    imageUrl: '/assets/proof/slotted-drain-tray.png',
  },
  {
    id: 'proof-optic-housing',
    title: 'Knurled Tactical Optic Module',
    cadTool: 'PTC Creo / SolidWorks',
    category: 'Tactical Enclosure',
    description:
      'Compact rail mounted housing with textured grip finish, knurled turret caps, and locking stud.',
    imageUrl: '/assets/proof/tactical-optic-module.png',
  },
  {
    id: 'proof-spatial-room',
    title: '2D to 3D Architectural Layout Walkthrough',
    cadTool: 'Spatial 3D CAD',
    category: 'Interior & Spatial Planning',
    description:
      '164.6 sq ft parametric room plan extruded from dimensioned 2D floor layout into interactive 3D navigation.',
    videoUrl: '/assets/home-design.mp4',
  },
];

export const ENGINEERING_STANDARDS = [
  {
    code: 'ASME Y14.5 / ISO 1101',
    title: 'Geometric Dimensioning & Tolerancing',
    detail:
      'Full datum reference frames governing form, orientation, location, profile, and runout controls on 2D shop drawings.',
  },
  {
    code: 'ISO 2768 mK & fH',
    title: 'Precision Linear & Fit Grades',
    detail:
      'General tolerance envelopes calibrated down to ±0.005 mm for H7 bearing bores, rail guides, and optical mounts.',
  },
  {
    code: 'DIN 6935 • K = 0.44',
    title: 'Sheet Metal Air Bending Tables',
    detail:
      'Verified bend deductions, tear relief notches, and 1:1 DXF flat patterns tuned for CNC fiber laser and press brake tooling.',
  },
  {
    code: 'ISO 5456 2 & Neutral CAD',
    title: 'Production Exchange Formats',
    detail:
      'First and third angle orthographic prints paired with native .prt or .sldprt trees, STEP AP242, Parasolid, STL, and BOMs.',
  },
];

export const INTAKE_INPUT_TYPES = [
  'Hand sketches with critical dimensions',
  'Existing 2D drawings (PDF, DWG, DXF)',
  'Rough prototype scans or point clouds',
  'STEP / IGES files for optimization',
  'Problem statement with load & thermal bounds',
];

export const DELIVERABLE_FORMATS = [
  'Native Parametric CAD (.prt / .asm / .sldprt / .sldasm)',
  'Neutral Solids (STEP AP242, Parasolid .x_t, IGES)',
  'Additive Files (High Density Binary STL, 3MF)',
  '2D Manufacturing Prints (PDF / DXF with GD&T)',
  'Structured Engineering Bill of Materials (BOM)',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What input files can we share to start a CAD project?',
    answer:
      'You can submit hand sketches with critical dimensions, existing 2D drawings in PDF, DWG, or DXF, prototype 3D scans or point clouds, STEP or IGES assemblies needing optimization, or an engineering brief defining loads, temperature, and manufacturing constraints.',
  },
  {
    question: 'Which native CAD software platforms do you deliver in?',
    answer:
      'We author fully editable feature trees primarily in PTC Creo Parametric 12 and Dassault Systemes SolidWorks 2025 (CSWP level), alongside CATIA for Class A surfacing and AutoCAD for 2D orthographic drafting and DXF cutting profiles.',
  },
  {
    question: 'What engineering tolerances and drafting standards do you follow?',
    answer:
      'Every drawing enforces ASME Y14.5 and ISO 1101 GD&T datum controls, ISO 2768 mK or fH general tolerances down to ±0.005 mm on critical mating interfaces, ISO 5456 2 first and third angle projections, and DIN 6935 sheet metal K factor tables.',
  },
  {
    question: 'What files are included in the final deliverables package?',
    answer:
      'Every project closes with native parametric part and assembly files, neutral STEP AP 203 and Parasolid (.x_t) or IGES solids, high density binary STL or 3MF for additive builds, dimensioned 2D PDF and DXF manufacturing prints, and a structured BOM.',
  },
  {
    question: 'How do you prepare models for sheet metal fabrication and 3D printing?',
    answer:
      'Sheet metal assemblies use calibrated K factor 0.44 bend allowances, corner tear reliefs, and nested 1:1 DXF patterns for fiber lasers. Additive DFAM parts incorporate 45 degree self supporting chamfers, print in place clearances, and thread kerf offsets.',
  },
  {
    question: 'How does project consultation and quoting work?',
    answer:
      'Acharya N Co operates a direct, asynchronous engineering workflow led by K. Acharya in Bengaluru, Karnataka, India. Send your brief or drawings directly via our WhatsApp chat button or email (kacharya1903@gmail.com) using the project intake form below.',
  },
];
