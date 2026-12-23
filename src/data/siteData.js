export const BIM_PILLARS = [
  {
    id: 'design-authoring',
    number: '01',
    pillarTitle: 'Architectural & Documentation BIM',
    tagline: 'Parametric envelope authoring, custom Revit families & zero-drift IFC drawing production.',
    image: '/images/bim-architectural-structural.jpg',
    services: [
      {
        id: 'architectural-bim',
        code: 'BIM-01',
        title: 'Architectural BIM Modeling',
        lod: 'LOD 300 – 400',
        summary:
          'Parametric curtain-wall envelopes, interior spatial zoning, acoustic partitions, and architectural massing models engineered for fabrication continuity.',
        deliverables: [
          'Parametric Revit architectural models',
          'Curtain-wall & mullion schedules',
          'Room data sheets & code egress zoning',
        ],
        metrics: { accuracy: '±1.5mm', software: 'Revit / Rhino.Inside', standard: 'ISO 19650' },
      },
      {
        id: 'revit-modeling',
        code: 'BIM-09',
        title: 'Revit Modeling',
        lod: 'LOD 200 – 500',
        summary:
          'Bespoke parametric RFA families, audited workshared central models, and Dynamo automation governance built for global engineering teams.',
        deliverables: [
          'Custom parametric RFA equipment families',
          'Shared parameter & COBie metadata schemas',
          'Dynamo QA automation scripts',
        ],
        metrics: { accuracy: '100% Audited', software: 'Revit / Dynamo', standard: 'BIM Forum' },
      },
      {
        id: 'construction-documentation',
        code: 'BIM-10',
        title: 'Construction Documentation',
        lod: 'IFC / Permit Ready',
        summary:
          'Fully annotated Issued-for-Construction sheets extracted directly from coordinated BIM models—eliminating discrepancies between plans, sections, and schedules.',
        deliverables: [
          'Coordinated plans, sections & enlarged plant rooms',
          'Automated door, finish & equipment schedules',
          'Permit & tender submission packages (RVT/DWG/PDF)',
        ],
        metrics: { accuracy: 'Zero Sheet Drift', software: 'Revit / AutoCAD', standard: 'NCS / BS 1192' },
      },
    ],
  },
  {
    id: 'structural-steel',
    number: '02',
    pillarTitle: 'Structural & Long-Span Steel BIM',
    tagline: 'Wide-flange frames, arched space-frame airport trusses, post-tensioned slabs & rebar.',
    image: '/images/bim-structural-steel.jpg',
    services: [
      {
        id: 'structural-bim',
        code: 'BIM-02',
        title: 'Structural BIM Modeling',
        lod: 'LOD 350 – 400',
        summary:
          'Fabrication-grade modeling of long-span steel roof trusses, wide-flange columns, composite decks, shear cores, foundation piles, and 3D rebar cages.',
        deliverables: [
          'Long-span steel trusses & bolted gusset plates',
          '3D rebar detailing & bar bending schedules',
          'Structural slab penetration & sleeve drawings',
        ],
        metrics: { accuracy: '±1.0mm', software: 'Revit / Tekla', standard: 'AISC 360 / ACI 318' },
      },
    ],
  },
  {
    id: 'mep-coordination',
    number: '03',
    pillarTitle: 'Federated MEP & Clash Resolution',
    tagline: 'Zero-clash multi-trade spatial integration inside dense terminal plenums and vertical shafts.',
    image: '/images/bim-coordination-clash.jpg',
    services: [
      {
        id: 'mep-bim',
        code: 'BIM-03',
        title: 'MEP BIM Modeling',
        lod: 'LOD 350 – 450',
        summary:
          'Connected, pressure-verified modeling of HVAC ductwork, hydronic piping, electrical busways, cable trays, domestic plumbing, and fire suppression grids.',
        deliverables: [
          'Fabrication-grade pressure & flow networks',
          'Equipment maintenance clearance envelopes',
          'Hanger, trapeze & seismic bracing assemblies',
        ],
        metrics: { accuracy: '±2.0mm', software: 'Revit MEP / Fab', standard: 'ASHRAE / NFPA' },
      },
      {
        id: 'bim-coordination',
        code: 'BIM-04',
        title: 'BIM Coordination',
        lod: 'LOD 400',
        summary:
          'Federated multi-discipline coordination uniting architectural, structural, and MEP systems before mobilization so field installation proceeds uninterrupted.',
        deliverables: [
          'Weekly federated NWD/IFC coordination drops',
          'Ceiling plenum & riser routing optimization',
          'Builder’s work opening (BWO) coordinate drawings',
        ],
        metrics: { accuracy: '0 Field Clashes', software: 'Navisworks / ACC', standard: 'ISO 19650-2' },
      },
      {
        id: 'clash-detection',
        code: 'BIM-05',
        title: 'Clash Detection',
        lod: 'Zero-Tolerance QA',
        summary:
          'Rule-based hard, soft, and maintenance-clearance clash audits paired with constructible rerouting solutions preserving hydraulic slope and ceiling height.',
        deliverables: [
          'Discipline-pair clash matrices & BCF viewpoints',
          'Engineered rerouting proposals',
          'Executive clash burn-down dashboards',
        ],
        metrics: { accuracy: '99.8% Resolved', software: 'Navisworks / Solibri', standard: 'BCF 2.1' },
      },
    ],
  },
  {
    id: 'reality-4d-5d',
    number: '04',
    pillarTitle: 'Scan to BIM, 4D & 5D Intelligence',
    tagline: 'Terrestrial LiDAR point clouds, construction phasing simulations & live model-driven QTO.',
    image: '/images/bim-scan-lidar.jpg',
    services: [
      {
        id: 'scan-to-bim',
        code: 'BIM-06',
        title: 'Scan to BIM',
        lod: 'LOA 30 – 40',
        summary:
          'Converting terrestrial LiDAR point clouds (E57/RCP) into deviation-verified Revit digital twins for airport expansions, retrofits, and industrial facilities.',
        deliverables: [
          'Point-cloud to Revit architectural & MEP modeling',
          'As-built structural deviation heatmaps',
          'COBie-tagged facility management digital twins',
        ],
        metrics: { accuracy: '±3.0mm Cloud', software: 'ReCap / Revit', standard: 'USIBD LOA 40' },
      },
      {
        id: '4d-bim',
        code: 'BIM-07',
        title: '4D BIM',
        lod: 'Time-Linked 3D',
        summary:
          'Linking Primavera P6 and MS Project schedules directly to 3D assemblies to simulate crane logistics, airside phasing, and MEP sequencing.',
        deliverables: [
          'Phase-by-phase 4D construction simulations',
          'Crane swing, laydown & site logistics plans',
          'Planned vs. actual visual progress tracking',
        ],
        metrics: { accuracy: 'Day-Level Sync', software: 'SYNCHRO 4D', standard: 'Primavera P6' },
      },
      {
        id: '5d-bim',
        code: 'BIM-08',
        title: '5D BIM',
        lod: 'Cost-Integrated',
        summary:
          'Dynamic model-driven quantity takeoffs (QTO) synchronized with design revisions for real-time value engineering and procurement accuracy.',
        deliverables: [
          'Automated discipline-wise BOQ & material takeoffs',
          'Duct weight, pipe length & cable tray schedules',
          'Live cost impact analysis of design options',
        ],
        metrics: { accuracy: '±1.2% QTO', software: 'CostX / Assemble', standard: 'UniFormat II' },
      },
    ],
  },
]

export const MEP_SUITES = [
  {
    id: 'hvac-suite',
    number: '01',
    discipline: 'Mechanical · HVAC',
    accent: '#0284C7',
    darkAccent: '#00E5FF',
    image: '/images/mep-hvac-airport.jpg',
    fallbackImage: '/images/mep-hvac-plumbing.jpg',
    standard: 'ASHRAE 90.1 / 62.1 · SMACNA',
    kpi: '+28% Thermal EUI Gain',
    headline: 'HVAC Design, Modeling & Mechanical Coordination',
    includedServices: ['HVAC Design and Modeling', 'Mechanical Coordination'],
    summary:
      'High-efficiency chilled-water plants, long-throw airport concourse spiral ductwork, VAV airside distribution, and smoke extraction—coordinated cleanly around structural steel.',
    specs: [
      'HAP & IES VE thermal cooling and heating load modeling',
      'Chiller, AHU, cooling tower, pump & static pressure sizing',
      'Multi-tier hanger, trapeze & seismic bracing coordination',
      'Prefabricated SMACNA flanged duct spools & damper clearances',
    ],
  },
  {
    id: 'electrical-suite',
    number: '02',
    discipline: 'Electrical · Power & ELV',
    accent: '#D97706',
    darkAccent: '#F59E0B',
    image: '/images/mep-electrical-substation.jpg',
    fallbackImage: '/images/mep-electrical-fire.jpg',
    standard: 'IEC 60364 · NEC · IEEE',
    kpi: 'Tier III / N+1 Resilience',
    headline: 'Electrical Design, Modeling & Containment Coordination',
    includedServices: ['Electrical Design and Modeling', 'Electrical Coordination'],
    summary:
      'Redundant MV/LV substations, Form-4B switchgear, 3200A copper busduct risers, segregated ladder cable trays, and architectural daylight-harvesting lighting systems.',
    specs: [
      'Short-circuit, voltage drop, harmonic & load balancing studies',
      'Segregated HV, LV & ELV perforated ladder cable tray routing',
      'Strict NEC/IEC clearance verification around switchgear & DBs',
      'DIALux architectural lighting & emergency egress illumination',
    ],
  },
  {
    id: 'plumbing-suite',
    number: '03',
    discipline: 'Plumbing · Hydraulics',
    accent: '#2563EB',
    darkAccent: '#3B82F6',
    image: '/images/mep-plumbing-risers.jpg',
    fallbackImage: '/images/mep-hvac-plumbing.jpg',
    standard: 'IPC · ASPE · BS EN 806',
    kpi: '42% Water Reclaimed',
    headline: 'Plumbing Design, Modeling & Gravity Slope Coordination',
    includedServices: ['Plumbing Design and Modeling', 'Plumbing Coordination'],
    summary:
      'Pressurized cold & insulated hot water circulation, triplex booster plants, siphonic airport roof rainwater drainage, and slope-verified gravity waste networks.',
    specs: [
      'Zoned domestic cold/hot risers & pressure-reducing stations',
      'Continuous 1:50 / 1:100 gravity drainage slope verification',
      'Siphonic roof storm drainage & greywater recycling loops',
      'Bottom-of-pipe (BOP) invert tagging & wet-wall prefabrication',
    ],
  },
  {
    id: 'fire-suite',
    number: '04',
    discipline: 'Fire Protection · Life Safety',
    accent: '#DC2626',
    darkAccent: '#EF4444',
    image: '/images/mep-electrical-fire.jpg',
    fallbackImage: '/images/mep-electrical-fire.jpg',
    standard: 'NFPA 13 / 14 / 20 · FM Global',
    kpi: '100% NFPA Verified',
    headline: 'Fire Fighting Systems & High-Bay Suppression',
    includedServices: ['Fire Fighting Systems'],
    summary:
      'Hydraulically balanced automatic wet/dry sprinkler grids, UL/FM electric & diesel fire pump headers, standpipe hose risers, and clean-agent server room suppression.',
    specs: [
      'Remote-area hydraulic calculation & Schedule 40 pipe sizing',
      'Gridded ceiling & high-bay arched roof sprinkler coverage',
      'Zone control valve assemblies, flow switches & test headers',
      'FM-200 / Novec 1230 clean-agent systems for critical spaces',
    ],
  },
]

export const MEP_DELIVERABLES = [
  {
    code: 'MEP-08',
    title: 'Shop Drawings',
    badge: 'LOD 400 · Site Installation Ready',
    summary:
      'Fully dimensioned, contractor-ready installation drawings extracted directly from clash-free federated BIM models—complete with invert elevations, hanger coordinates, spool IDs, and builder’s work penetrations.',
    highlights: ['98% First-Pass Consultant Approval', 'Dimensioned Plant Room Sections', 'Automated Spool BOM'],
  },
  {
    code: 'MEP-09',
    title: 'As-Built Drawings',
    badge: 'LOD 500 · Digital Twin Handover',
    summary:
      'Post-construction redline reconciliation and laser-verified record models embedded with manufacturer O&M manuals, asset barcodes, warranty metadata, and COBie schedules ready for CAFM & BMS.',
    highlights: ['Site Redline & Variation Integration', 'COBie Asset Registry Included', 'RVT · IFC · DWG · PDF'],
  },
]

export const PROJECTS = [
  {
    id: 'skybridge-airport',
    name: 'Skybridge International Terminal T4',
    type: 'Airport Terminals',
    location: 'Frankfurt, Germany',
    area: '215,000 m²',
    year: '2026',
    image: '/images/project-airport.jpg',
    bimScope:
      'LOD 400 Long-Span Space-Frame Steel & Concourse BIM, Scan-to-BIM Airside Tie-in, 4D Phasing & Zero-Clash Sign-off',
    mepScope:
      '12,000 TR Central Chiller Plant, High-Bay Jet-Nozzle HVAC, Siphonic Roof Drainage, Dual-Feed 22kV Substations & NFPA Deluge Fire Grid',
    description:
      'A flagship international aviation hub crowned by a 160-meter curved steel truss wing roof and branching Y-tree mega-columns—coordinating 28 passenger jet-bridges and multi-level baggage & utility spines.',
    stats: { clashesResolved: '29,400', lod: 'LOD 400', floors: '3 Concourse Levels' },
  },
  {
    id: 'meridian-spire',
    name: 'Meridian Financial Tower',
    type: 'Commercial Buildings',
    location: 'London, United Kingdom',
    area: '118,000 m²',
    year: '2025',
    image: '/images/project-commercial.jpg',
    bimScope: 'LOD 400 Architectural, Structural & MEP Federated BIM, 4D Sequencing, Zero-Clash Sign-off',
    mepScope: 'Central Chilled Water Plant (4,200 TR), Dual-Feed HV/LV Busways, Pressurized Smoke Control & NFPA Fire Grid',
    description:
      'A 42-storey Grade-A commercial skyscraper engineered with a double-skin glass facade and ultra-compact 450mm ceiling plenums resolved through 14,600 pre-construction clash eliminations.',
    stats: { clashesResolved: '14,620', lod: 'LOD 400', floors: '42 Floors' },
  },
  {
    id: 'solaris-residences',
    name: 'Solaris Sky Residences',
    type: 'Residential Towers',
    location: 'Dubai, UAE',
    area: '94,500 m²',
    year: '2025',
    image: '/images/project-residential.jpg',
    bimScope: 'LOD 350–400 Multi-Discipline BIM, Prefabricated Bathroom Pods, 5D Cost & Quantity Takeoff',
    mepScope: 'District Cooling ETS Interfaces, Zoned Domestic Booster Risers, Smart Home Lighting & Fire Sprinklers',
    description:
      'An iconic 56-storey luxury residential tower featuring cantilevered sky-decks, modular MEP riser pods, and acoustically isolated HVAC fan-coil assemblies across 380 residences.',
    stats: { clashesResolved: '9,840', lod: 'LOD 400', floors: '56 Floors' },
  },
  {
    id: 'aegis-medical',
    name: 'Aegis Clinical & Surgical Center',
    type: 'Hospitals',
    location: 'Zurich, Switzerland',
    area: '76,200 m²',
    year: '2024',
    image: '/images/project-hospital.jpg',
    bimScope: 'LOD 400 Healthcare BIM, Medical Equipment Integration, Scan-to-BIM Wing Expansion & COBie Handover',
    mepScope: 'ISO-5 Operating Theater HEPA Airlocks, Medical Gas Piping, Tier-IV Isolated Power & Clean-Agent Suppression',
    description:
      'A 650-bed tertiary surgical hospital with dense interstitial mechanical floors enabling zero-disruption maintenance for 24 operating suites and MRI diagnostic imaging bunkers.',
    stats: { clashesResolved: '18,910', lod: 'LOD 450', floors: '14 Floors' },
  },
  {
    id: 'hyperion-fab',
    name: 'Hyperion Semiconductor Fab',
    type: 'Industrial Facilities',
    location: 'Austin, Texas',
    area: '142,000 m²',
    year: '2025',
    image: '/images/project-industrial.jpg',
    bimScope: 'LOD 400 Structural Steel & Sub-Fab Piping BIM, Point-Cloud QA, Spool Fabrication & 4D Phasing',
    mepScope: 'Ultra-Pure Water Loops, High-Volume Cleanroom Make-Up Air Units, 45MW Dual-Bus Electrical & Process Exhaust',
    description:
      'A high-precision wafer fabrication facility engineered with vibration-isolated waffle slabs and a three-level sub-fab utility matrix coordinated to ±1.5mm spatial tolerance.',
    stats: { clashesResolved: '22,400', lod: 'LOD 400', floors: '4 Levels' },
  },
  {
    id: 'kinetix-hq',
    name: 'Kinetix Global Headquarters',
    type: 'Office Buildings',
    location: 'Singapore',
    area: '64,000 m²',
    year: '2024',
    image: '/images/project-office.jpg',
    bimScope: 'LOD 400 Diagrid Structural & Architectural BIM, MEP Coordination, Net-Zero Digital Twin',
    mepScope: 'Radiant Chilled Beams, Underfloor Air Distribution (UFAD), Solar Microgrid Integration & Greywater Loops',
    description:
      'A BCA Green Mark Platinum Super Low Energy corporate campus built inside an exposed steel diagrid exoskeleton with seamlessly concealed ceiling-free MEP engineering.',
    stats: { clashesResolved: '7,480', lod: 'LOD 400', floors: '24 Floors' },
  },
  {
    id: 'veridian-galleria',
    name: 'Veridian Grand Galleria',
    type: 'Shopping Malls',
    location: 'Riyadh, KSA',
    area: '185,000 m²',
    year: '2025',
    image: '/images/project-mall.jpg',
    bimScope: 'LOD 400 Long-Span Space-Frame BIM, Multi-Tenant MEP Coordination, Shop & As-Built Delivery',
    mepScope: 'High-Atrium Displacement Cooling, Jet-Fan Smoke Extraction, Multi-Tenant Sub-Metering & Deluge Fire Zones',
    description:
      'A landmark retail destination crowned by a 110-meter parametric steel-and-glass skylight, engineered for extreme desert thermal loads and seamless anchor-tenant MEP provisioning.',
    stats: { clashesResolved: '16,350', lod: 'LOD 400', floors: '5 Levels' },
  },
]

export const WHY_CHOOSE_METRICS = [
  {
    id: 'bim-expertise',
    value: 450,
    suffix: '+',
    label: 'BIM Expertise',
    sublabel: 'Federated LOD 400–500 Projects Delivered',
    description: 'ISO 19650 certified architects, structural modelers, and computational BIM specialists.',
  },
  {
    id: 'mep-coordination',
    value: 99.8,
    decimals: 1,
    suffix: '%',
    label: 'MEP Coordination',
    sublabel: 'Pre-Construction Clash Elimination Rate',
    description: 'Every duct, pipe, cable tray, and sprinkler head resolved digitally before fabrication.',
  },
  {
    id: 'accurate-modeling',
    value: 1.5,
    decimals: 1,
    prefix: '±',
    suffix: 'mm',
    label: 'Accurate Modeling',
    sublabel: 'Fabrication & Scan-to-BIM Tolerance',
    description: 'Real-world geometry with manufacturer clearances, slopes, and hanger assemblies.',
  },
  {
    id: 'quality-documentation',
    value: 98,
    suffix: '%',
    label: 'Quality Documentation',
    sublabel: 'First-Submission Consultant Approval',
    description: 'Zero-drift IFC, shop, and as-built drawings generated directly from audited BIM models.',
  },
  {
    id: 'on-time-delivery',
    value: 99.4,
    decimals: 1,
    suffix: '%',
    label: 'On-Time Project Delivery',
    sublabel: 'Global Milestone Adherence Across 18 Countries',
    description: 'Predictable sprint-based model drops aligned with fast-track construction schedules.',
  },
]

export const CONSULTING_SERVICES = [
  {
    id: 'bep-governance',
    category: 'Governance & Standards',
    title: 'ISO 19650 & BIM Execution Planning',
    summary:
      'Comprehensive BIM Execution Plans (BEP), Employer’s Information Requirements (EIR), and Common Data Environment (CDE) frameworks aligning architects, structural engineers, and MEP contractors under one federated workflow.',
    outcomes: [
      'Enterprise ISO 19650-2 compliance audit & roadmap',
      'LOD 300–500 model responsibility matrices (MIDP / TIDP)',
      'Automated weekly model health & QA/QC governance',
    ],
    metric: { label: 'Alignment', value: 'ISO 19650 Certified' },
  },
  {
    id: 'mep-peer-review',
    category: 'Design Advisory',
    title: 'MEP Peer Review & Value Engineering',
    summary:
      'Independent multidisciplinary audits of HVAC plant sizing, MV/LV electrical distribution, hydraulic risers, and NFPA fire networks—uncovering design redundancies, energy savings, and spatial conflicts prior to tender.',
    outcomes: [
      'Chiller, AHU & transformer right-sizing optimization',
      'ASHRAE 90.1, IEC & NFPA code compliance verification',
      'CapEx and lifecycle energy cost reduction reports',
    ],
    metric: { label: 'Avg. CapEx Saved', value: '12–18% MEP Value' },
  },
  {
    id: 'prefab-constructability',
    category: 'Delivery Optimization',
    title: 'Constructability & Offsite Prefabrication',
    summary:
      'Transforming congested ceiling corridors and vertical service shafts into modular multi-trade MEP racks and prefabricated riser assemblies that dramatically cut on-site labor hours and schedule risk.',
    outcomes: [
      'Multi-trade corridor trapeze & rack standardization',
      'Spool breakdown & fabrication shop-drawing readiness',
      '4D installation sequencing & crane-hook optimization',
    ],
    metric: { label: 'Schedule Gain', value: 'Up to 24% Faster' },
  },
  {
    id: 'digital-twin',
    category: 'Asset Lifecycle',
    title: 'Digital Twin & FM Handover Strategy',
    summary:
      'Structuring asset metadata, COBie schemas, and BMS/IoT sensor mappings during construction so building owners inherit a living LOD 500 operational digital twin on day one of handover.',
    outcomes: [
      'COBie & Asset Information Model (AIM) authoring',
      'CAFM / BMS equipment registry & O&M integration',
      'Laser-verified as-built record model validation',
    ],
    metric: { label: 'Handover Grade', value: 'LOD 500 + COBie' },
  },
]

export const CONSULTING_PHASES = [
  {
    phase: 'Phase I',
    title: 'Technical Audit & Diagnostics',
    detail: 'Deep review of architectural intent, MEP basis of design, contract EIR, and constructability constraints.',
  },
  {
    phase: 'Phase II',
    title: 'BEP & Engineering Architecture',
    detail: 'Establish federated model protocols, tolerance rules, hanger standards, and value-engineering targets.',
  },
  {
    phase: 'Phase III',
    title: 'Coordination & Clash Oversight',
    detail: 'Lead weekly multidisciplinary workshops across all trades until zero hard and clearance clashes remain.',
  },
  {
    phase: 'Phase IV',
    title: 'Fabrication & Digital Twin Handover',
    detail: 'Sign off IFC/shop drawings and deliver audited LOD 500 COBie digital twins for lifetime operations.',
  },
]

export const CLIENT_REVIEWS = [
  {
    id: 'rev-airport',
    name: 'Dr. Henrik Lindholm',
    role: 'Director of Capital Infrastructure',
    company: 'Nordic Aviation Terminals Group',
    location: 'Frankfurt, Germany',
    initials: 'HL',
    projectType: 'Airport Terminal',
    impact: '29,400 Clashes Eliminated · 6 Weeks Ahead',
    quote:
      'Coordinating a 64-meter gull-wing steel roof with high-bay jet-nozzle HVAC, siphonic roof drainage, and 28 boarding gates is unforgiving. STRATUM’s BIM advisory and MEP coordination eliminated virtually every field conflict before steel erection began.',
  },
  {
    id: 'rev-hospital',
    name: 'Claire Beaumont, CEng',
    role: 'VP of Healthcare Engineering',
    company: 'Helvetia Clinical Developments',
    location: 'Zurich, Switzerland',
    initials: 'CB',
    projectType: 'Surgical Hospital',
    impact: 'Zero Rework Across 24 Operating Suites',
    quote:
      'Hospital interstitial floors pack HEPA airlocks, medical gases, isolated power, and sprinklers into millimeter clearances. Their LOD 450 coordination models and peer review gave our clinical contractors complete confidence on site.',
  },
  {
    id: 'rev-commercial',
    name: 'Marcus Sterling, RIBA',
    role: 'Principal Partner',
    company: 'Sterling & Foster Architecture LLP',
    location: 'London, United Kingdom',
    initials: 'MS',
    projectType: 'Commercial Tower',
    impact: '98% First-Pass Consultant Approvals',
    quote:
      'What distinguishes STRATUM is genuine engineering judgment. Rather than simply flagging Navisworks clash counts, their senior BIM and MEP leads proposed constructible reroutes that preserved our architectural ceiling heights on all 42 floors.',
  },
  {
    id: 'rev-industrial',
    name: 'Rajesh Narayanan, PE',
    role: 'Senior Director of Facilities Engineering',
    company: 'Hyperion Microelectronics Corp.',
    location: 'Austin, Texas',
    initials: 'RN',
    projectType: 'Semiconductor Fab',
    impact: '±1.5mm Sub-Fab Piping Tolerance Met',
    quote:
      'On a mission-critical wafer fab, a single week of coordination delay costs millions. STRATUM unified our structural steel, ultra-pure water loops, and 45MW electrical busways into a fabrication-ready digital twin delivered ahead of every milestone.',
  },
  {
    id: 'rev-mall',
    name: 'Tariq Al-Mansoor',
    role: 'Executive Project Director',
    company: 'Veridian Urban Developments',
    location: 'Riyadh, KSA',
    initials: 'TA',
    projectType: 'Shopping Mall',
    impact: '16% Chilled-Water Plant Efficiency Gain',
    quote:
      'From peer-reviewing our atrium displacement cooling strategy to delivering clean multi-tenant MEP shop drawings, STRATUM operated as an extension of our executive engineering team throughout construction.',
  },
]

export const INTERACTIVE_SCENES = [
  {
    index: 0,
    code: 'SCENE 01',
    title: 'Complete Building',
    subtitle: 'Architectural Envelope & Concourse Context',
    accent: '#94A3B8',
    badge: 'LOD 350 ENVELOPE',
    description:
      'Inspect the complete architectural form—featuring sweeping long-span wing roofs, low-iron sloped curtain walls, passenger jet-bridges, and elevated concourse decks.',
    specs: [
      { label: 'Gross Floor Area', value: '46,800 m²' },
      { label: 'Curtain Wall U-Value', value: '1.05 W/m²K' },
      { label: 'Clear Roof Span', value: '64.0 m' },
    ],
    callouts: [
      { id: 'c1', label: 'ATC CONTROL TOWER', detail: '360° Cab & Surface Radar', pos: [14.6, 13.8, -2.2] },
      { id: 'c2', label: 'AIRSIDE GATES & JET-BRIDGES', detail: '3 Telescoping Boarding Piers', pos: [-7.0, 4.4, -8.2] },
    ],
  },
  {
    index: 1,
    code: 'SCENE 02',
    title: 'Architectural Structure',
    subtitle: 'Arched Space-Frame Trusses & Y-Tree Columns',
    accent: '#38BDF8',
    badge: 'STRUCTURAL BIM',
    description:
      'As the glazed envelope fades away, the structural skeleton takes center stage: Warren arched steel roof trusses, branching Y-tree mega-columns, mezzanine skybridges, and twin concrete cores.',
    specs: [
      { label: 'Primary Trusses', value: '7 Arch Bays' },
      { label: 'Steel Grade', value: 'ASTM A992' },
      { label: 'Column System', value: 'Y-Tree Steel' },
    ],
    callouts: [
      { id: 's1', label: 'GULL-WING SPACE FRAME', detail: '9-Bay Tubular Steel Trusses', pos: [3.5, 8.6, 0.5] },
      { id: 's2', label: 'BRANCHING Y-COLUMNS', detail: '4-Strut Tapered Mega-Pier', pos: [-5.2, 5.2, 3.2] },
    ],
  },
  {
    index: 2,
    code: 'SCENE 03',
    title: 'HVAC System',
    subtitle: 'High-Bay Spiral Ducts, AHUs & Airflow Dynamics',
    accent: '#00E5FF',
    badge: 'MECHANICAL — HVAC',
    description:
      'Ground-level centrifugal chillers and terminal AHUs feed twin vertical shafts into flanged concourse trunks and giant overhead spiral ducts equipped with high-throw jet-nozzle diffusers.',
    specs: [
      { label: 'Total Supply Airflow', value: '124,000 CFM' },
      { label: 'Cooling Capacity', value: '2,400 TR' },
      { label: 'Jet Throw Velocity', value: '14.5 m/s' },
    ],
    callouts: [
      { id: 'h1', label: 'HIGH-BAY SPIRAL DUCTS', detail: 'DN800 Galvanized + Jet Nozzles', pos: [4.6, 7.2, 2.4] },
      { id: 'h2', label: 'CENTRAL CHILLER PLANT', detail: 'Twin Centrifugal Skids', pos: [-7.8, 1.8, -2.0] },
    ],
  },
  {
    index: 3,
    code: 'SCENE 04',
    title: 'Electrical System',
    subtitle: 'Substation Switchgear, Cable Trays & Lighting',
    accent: '#F59E0B',
    badge: 'ELECTRICAL — MV/LV',
    description:
      'From the ground substation Form-4B switchgear lineup, dual redundant busducts climb both cores to energize full-span perforated ladder cable trays and suspended architectural linear lighting.',
    specs: [
      { label: 'Connected Load', value: '6,800 kVA' },
      { label: 'Busway Rating', value: '4000A Dual' },
      { label: 'Containment Fill', value: '< 38% Spare' },
    ],
    callouts: [
      { id: 'e1', label: 'CONCOURSE LADDER TRAYS', detail: '600mm Perforated Galv.', pos: [-5.2, 5.4, -3.2] },
      { id: 'e2', label: 'MV/LV SUBSTATION', detail: 'Form 4B Modular Switchgear', pos: [5.2, 1.8, 2.8] },
    ],
  },
  {
    index: 4,
    code: 'SCENE 05',
    title: 'Plumbing System',
    subtitle: 'Cold/Hot Concourse Loops & Siphonic Roof Drainage',
    accent: '#3B82F6',
    badge: 'PLUMBING — HYDRAULICS',
    description:
      'Triplex booster pumps drive domestic cold (blue) and insulated hot (orange) circulation loops across every concourse core, while siphonic roof collectors (green) drain storm runoff down structural piers.',
    specs: [
      { label: 'Domestic Demand', value: '380 m³/day' },
      { label: 'Booster Pressure', value: '6.8 Bar' },
      { label: 'Roof Drainage', value: 'Siphonic Full-Bore' },
    ],
    callouts: [
      { id: 'p1', label: 'SIPHONIC ROOF DRAINS', detail: 'Full-Bore Eave Collectors', pos: [-5.4, 8.2, 5.2] },
      { id: 'p2', label: 'COLD / HOT LOOPS', detail: 'Pressurized Concourse Mains', pos: [4.2, 5.1, -1.0] },
    ],
  },
  {
    index: 5,
    code: 'SCENE 06',
    title: 'Fire Protection System',
    subtitle: 'Arched High-Bay Sprinkler Mains & Life Safety',
    accent: '#EF4444',
    badge: 'FIRE FIGHTING — NFPA 13',
    description:
      'Dedicated UL/FM fire pumps pressurize twin standpipe risers feeding concourse sprinkler grids and an arched high-bay crimson deluge manifold with calibrated brass pendant heads.',
    specs: [
      { label: 'Fire Pump Rating', value: '2,500 GPM' },
      { label: 'Design Density', value: '0.20 GPM/ft²' },
      { label: 'Sprinkler Heads', value: '1,120 Pendant' },
    ],
    callouts: [
      { id: 'f1', label: 'ARCHED SPRINKLER GRID', detail: 'Schedule 40 Wet-Pipe Network', pos: [4.6, 9.6, 0.2] },
      { id: 'f2', label: 'FIRE PUMP HEADER', detail: 'UL/FM Electric + Jockey', pos: [-5.8, 1.6, 3.2] },
    ],
  },
  {
    index: 6,
    code: 'SCENE 07',
    title: 'Complete BIM Coordination',
    subtitle: 'Exploded Multi-Discipline Integration',
    accent: '#00E5FF',
    badge: 'ZERO-CLASH FEDERATED BIM',
    description:
      'All four MEP engineering networks unite seamlessly inside the structural steel space-frame in an exploded-view presentation—demonstrating clash-free LOD 400 multi-discipline coordination.',
    specs: [
      { label: 'Hard Clashes', value: '0 Detected' },
      { label: 'Systems Unified', value: '4 MEP + STR' },
      { label: 'Model Maturity', value: 'LOD 400 IFC' },
    ],
    callouts: [
      { id: 'm1', label: 'FEDERATED ROOF PLENUM', detail: 'HVAC + ELEC + PLUMB + FIRE', pos: [5.4, 11.4, 2.2] },
      { id: 'm2', label: 'CLASH AUDIT STATUS', detail: '0 HARD / 0 CLEARANCE', pos: [-5.4, 3.6, 2.8] },
    ],
  },
]
