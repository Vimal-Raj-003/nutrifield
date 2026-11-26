export interface HarvestStoryFrame {
  id: string
  stepNumber: string
  phase: string
  headline: string
  accentWord: string
  caption: string
  appliedGrade: string
  image: string
  cropKey: string
}

export interface CropAccordionCard {
  id: string
  cropKey: string
  title: string
  region: string
  cycle: string
  tagline: string
  image: string
  metrics: string[]
}

export interface FormulationShowcaseItem {
  id: string
  name: string
  grade: string
  tagline: string
  stageFocus: string
  cropFocus: string
  solubility: string
  dosageNote: string
  dripDose: string
  foliarDose: string
  phValue: string
  dissolveSeconds: string
  bioBenefit: string
  studioImage: string
  fieldBackdrop: string
  accentTint: string
  packSize: string
  pricePaise: number
}

export interface AutomationNode {
  id: string
  step: string
  title: string
  category: string
  summary: string
  metric: string
  image: string
  tab: 'dose' | 'mix' | 'dealer' | 'track'
}

export interface SolutionMenuItem {
  title: string
  tagline: string
  tag: string
  href: string
  image: string
}

export const HARVEST_STORY_FRAMES: HarvestStoryFrame[] = [
  {
    id: 'soil-bio',
    stepNumber: '01',
    phase: 'LIVING SOIL',
    headline: 'Cool bio-granules awaken',
    accentWord: 'feeder roots',
    caption: 'Living microbes unlock rich native soil minerals at dawn.',
    appliedGrade: 'BioRoot RhizoMax',
    image: '/images/story/story-01-soil-bio.jpg',
    cropKey: 'grapes',
  },
  {
    id: 'foliar-care',
    stepNumber: '02',
    phase: 'MORNING MIST',
    headline: 'Chelated foliar care in',
    accentWord: 'first light',
    caption: 'Trace chelates turn canopies deep emerald across rows.',
    appliedGrade: 'MicroShield EDTA-6',
    image: '/images/story/story-03-foliar-care.jpg',
    cropKey: 'grapes',
  },
  {
    id: 'human-pluck',
    stepNumber: '03',
    phase: 'DAWN HARVEST',
    headline: 'Snipped gently in cool',
    accentWord: 'morning air',
    caption: 'Sturdy stems keep whole export bunches cleanly intact.',
    appliedGrade: '19° Brix Harvest',
    image: '/images/story/story-05-human-pluck.jpg',
    cropKey: 'grapes',
  },
  {
    id: 'clean-processing',
    stepNumber: '04',
    phase: 'BIO-TONIC LAB',
    headline: 'Living harvest essence meets',
    accentWord: 'pure bio-science',
    caption: 'Botanical bio-tonics and soluble crystals verified in daylight labs.',
    appliedGrade: '99.9% Bio-Active Purity',
    image: '/images/story/story-07-clean-processing.jpg',
    cropKey: 'grapes',
  },
  {
    id: 'export-packing',
    stepNumber: '05',
    phase: 'SEALED FOR FIELDS',
    headline: 'Nutrifield pouches & tonics',
    accentWord: 'sealed for fields',
    caption: 'Precision bottles and moisture-locked foil pouches dispatched nationwide.',
    appliedGrade: 'Pan-India Dispatch',
    image: '/images/story/story-08-export-packing.jpg',
    cropKey: 'grapes',
  },
]

export const CROP_ACCORDION_CARDS: CropAccordionCard[] = [
  {
    id: 'grapes',
    cropKey: 'grapes',
    title: 'Table Grapes',
    region: 'NASHIK · SAHYADRI',
    cycle: '180-Day Cycle',
    tagline: 'Crack-free berry fill and crisp export Brix clarity.',
    image: '/images/scenes/scene-grapes-vineyard.jpg',
    metrics: ['19:19:19 + TE', 'CalBor Shield', 'KNO3 13:00:45'],
  },
  {
    id: 'paddy',
    cropKey: 'paddy',
    title: 'Kharif Paddy',
    region: 'CAUVERY · DELTA',
    cycle: '120-Day Cycle',
    tagline: 'Dense productive tillering and heavy lodge-free grain fill.',
    image: '/images/scenes/scene-paddy-dawn.jpg',
    metrics: ['BioRoot Max', 'EDTA Zinc + Fe', 'SilicaGuard'],
  },
  {
    id: 'banana',
    cropKey: 'banana',
    title: 'Grand Naine Banana',
    region: 'ERODE · JALGAON',
    cycle: '300-Day Schedule',
    tagline: 'Thick stem girth and full uniform 10-hand export bunches.',
    image: '/images/scenes/scene-banana-grove.jpg',
    metrics: ['HumicVital', 'MKP 00:52:34', 'Potash Finish'],
  },
  {
    id: 'pomegranate',
    cropKey: 'tomato',
    title: 'Orchard & Chilli',
    region: 'SOLAPUR · GUNTUR',
    cycle: 'Seasonal Drip',
    tagline: 'Ruby aril fill, clean flowering and zero sun-scorch.',
    image: '/images/scenes/scene-pomegranate-orchard.jpg',
    metrics: ['BloomPeak MKP', 'CalBor Guard', 'MicroShield'],
  },
]

export const FORMULATION_SHOWCASE: FormulationShowcaseItem[] = [
  {
    id: 'npk-19',
    name: 'NutriPrime 19:19:19 + TE',
    grade: '19-19-19 CRYSTALLINE',
    tagline: 'Balanced macro nutrition with chelated trace elements.',
    stageFocus: 'Vegetative Growth',
    cropFocus: 'Grapes, Paddy, Vegetables',
    solubility: '100% Instant · pH 5.6',
    dosageNote: '4.5 kg/ac drip · 5 g/L foliar',
    dripDose: '4.5 kg / acre',
    foliarDose: '5 g / L',
    phValue: 'pH 5.6',
    dissolveSeconds: '14 sec',
    bioBenefit: 'Drives rapid leaf push and uniform tillering without salt buildup.',
    studioImage: '/images/npk-19.png',
    fieldBackdrop: '/images/scenes/scene-drip-canopy.jpg',
    accentTint: '#16653B',
    packSize: '1 kg Pouch',
    pricePaise: 18500,
  },
  {
    id: 'mkp-005234',
    name: 'BloomPeak MKP 00:52:34',
    grade: 'HIGH PHOSPHORUS BLOOM',
    tagline: 'Pure phosphate energy sparking vigorous flower & bunch set.',
    stageFocus: 'Pre-Flowering',
    cropFocus: 'Grapes, Pomegranate, Chilli',
    solubility: 'Zero Residue · pH 4.8',
    dosageNote: '5 kg/ac drip · 5 g/L foliar',
    dripDose: '5 kg / acre',
    foliarDose: '5 g / L',
    phValue: 'pH 4.8',
    dissolveSeconds: '16 sec',
    bioBenefit: 'Triggers dense panicle initiation while keeping drip lines crystal clear.',
    studioImage: '/images/mkp-005234.png',
    fieldBackdrop: '/images/scenes/scene-bio-glasshouse.jpg',
    accentTint: '#B45309',
    packSize: '1 kg Pouch',
    pricePaise: 24500,
  },
  {
    id: 'kno3-130045',
    name: 'FruitFinish KNO3 13:00:45',
    grade: 'POTASSIUM NITRATE',
    tagline: 'Chloride-free potash driving high sweetness, color & shelf life.',
    stageFocus: 'Fruit Ripening',
    cropFocus: 'Grapes, Banana, Tomato, Cotton',
    solubility: 'Zero Sodium · pH 6.4',
    dosageNote: '6 kg/ac drip · 8 g/L foliar',
    dripDose: '6 kg / acre',
    foliarDose: '8 g / L',
    phValue: 'pH 6.4',
    dissolveSeconds: '18 sec',
    bioBenefit: 'Channels natural sugars directly into ripening bunches and fruits.',
    studioImage: '/images/kno3-130045.png',
    fieldBackdrop: '/images/scenes/scene-turmeric-spices.jpg',
    accentTint: '#C59038',
    packSize: '1 kg Pouch',
    pricePaise: 22500,
  },
  {
    id: 'microshield-edta',
    name: 'MicroShield EDTA-6',
    grade: 'CHELATED TRACE BLEND',
    tagline: 'Six chelated micronutrients active across neutral and alkaline soils.',
    stageFocus: 'Leaf Health',
    cropFocus: 'Cotton, Chilli, Turmeric, Citrus',
    solubility: 'pH 4-9 Bioavailable',
    dosageNote: '500 g/ac drip · 1 g/L foliar',
    dripDose: '500 g / acre',
    foliarDose: '1 g / L',
    phValue: 'pH 6.2',
    dissolveSeconds: '9 sec',
    bioBenefit: 'Clears chlorophyll yellowing swiftly across black and red soils.',
    studioImage: '/images/microshield-edta.png',
    fieldBackdrop: '/images/scenes/scene-chilli-tomato.jpg',
    accentTint: '#0F766E',
    packSize: '500 g Pouch',
    pricePaise: 34000,
  },
  {
    id: 'bioroot-rhizomax',
    name: 'BioRoot RhizoMax',
    grade: 'LIVING RHIZOSPHERE',
    tagline: 'Beneficial VAM & nitrogen-fixing consortia multiplying feeder roots.',
    stageFocus: 'Rooting & Basal',
    cropFocus: 'Grapes, Turmeric, Banana, Cane',
    solubility: '2 x 10^9 CFU/g',
    dosageNote: '1 L/ac solo root drench',
    dripDose: '1 L / acre',
    foliarDose: 'Soil Drench',
    phValue: 'pH 6.8',
    dissolveSeconds: '11 sec',
    bioBenefit: 'Expands white feeder roots and releases bound soil phosphorus.',
    studioImage: '/images/bioroot-rhizomax.png',
    fieldBackdrop: '/images/scenes/scene-living-roots.jpg',
    accentTint: '#15803D',
    packSize: '1 L Bottle',
    pricePaise: 39000,
  },
  {
    id: 'humic-vital',
    name: 'HumicVital 98% + Fulvic',
    grade: 'POTASSIUM HUMATE',
    tagline: 'Shiny humic & fulvic flakes elevating soil CEC and root moisture.',
    stageFocus: 'Soil Conditioning',
    cropFocus: 'Grapes, Banana, Paddy, Sugarcane',
    solubility: '98% Soluble Flakes',
    dosageNote: '1 kg/ac drip · 2 g/L foliar',
    dripDose: '1 kg / acre',
    foliarDose: '2 g / L',
    phValue: 'pH 7.2',
    dissolveSeconds: '12 sec',
    bioBenefit: 'Buffers root-zone salinity and boosts white lateral root mass.',
    studioImage: '/images/humic-vital.png',
    fieldBackdrop: '/images/scenes/scene-banana-grove.jpg',
    accentTint: '#A16207',
    packSize: '1 kg Pouch',
    pricePaise: 31000,
  },
  {
    id: 'calbor-shield',
    name: 'CalBor CellGuard',
    grade: 'CALCIUM + BORON',
    tagline: 'Cell-wall elasticity protecting fruits against splitting and drop.',
    stageFocus: 'Fruit Set',
    cropFocus: 'Grapes, Tomato, Pomegranate',
    solubility: 'Nitrate-Free Complex',
    dosageNote: '250 ml/ac drip · 2 ml/L foliar',
    dripDose: '250 ml / acre',
    foliarDose: '2 ml / L',
    phValue: 'pH 6.0',
    dissolveSeconds: '10 sec',
    bioBenefit: 'Fortifies berry skins and pollination under warm tropical sunlight.',
    studioImage: '/images/calbor-shield.png',
    fieldBackdrop: '/images/scenes/scene-cotton-bloom.jpg',
    accentTint: '#1D4ED8',
    packSize: '1 L Bottle',
    pricePaise: 42000,
  },
  {
    id: 'silicaguard-biok',
    name: 'SilicaGuard Bio-K',
    grade: 'ORTHO-SILICIC + POTASH',
    tagline: 'Stabilized silicon complex fortifying stalks against heat and lodging.',
    stageFocus: 'Stress Shield',
    cropFocus: 'Paddy, Sugarcane, Grapes, Chilli',
    solubility: 'Bio-Active OSA',
    dosageNote: '500 ml/ac drip · 1.5 ml/L foliar',
    dripDose: '500 ml / acre',
    foliarDose: '1.5 ml / L',
    phValue: 'pH 6.5',
    dissolveSeconds: '8 sec',
    bioBenefit: 'Builds sturdy leaf walls that resist drought stress and sap pests.',
    studioImage: '/images/silicaguard-biok.png',
    fieldBackdrop: '/images/scenes/scene-paddy-dawn.jpg',
    accentTint: '#2E7D32',
    packSize: '500 ml Bottle',
    pricePaise: 46000,
  },
]

export const AUTOMATION_NODES: AutomationNode[] = [
  {
    id: 'dose-engine',
    step: '01',
    title: 'Per-Acre Engine',
    category: 'AGRONOMY',
    summary: 'Calibrates kg/acre and L/acre plans across crops and soil profiles.',
    metric: '5-Stage Plan',
    image: '/images/automation/auto-01-soil-tablet.jpg',
    tab: 'dose',
  },
  {
    id: 'tank-guard',
    step: '02',
    title: 'Tank-Mix Guard',
    category: 'COMPATIBILITY',
    summary: 'Flags incompatible calcium-phosphate mixes before charging drums.',
    metric: 'Nozzle Safe',
    image: '/images/automation/auto-02-tank-test.jpg',
    tab: 'mix',
  },
  {
    id: 'whatsapp-sync',
    step: '03',
    title: 'WhatsApp Schedule',
    category: 'FIELD SYNC',
    summary: 'Exports computed seasonal charts directly to grower phones.',
    metric: 'One Click',
    image: '/images/automation/auto-03-whatsapp-farmer.jpg',
    tab: 'dose',
  },
  {
    id: 'dealer-crm',
    step: '04',
    title: 'Dealer & Order Hub',
    category: 'DISPATCH',
    summary: 'Registers district partners and tracks sample packs via /admin.',
    metric: 'Live Sync',
    image: '/images/automation/auto-04-dealer-kendra.jpg',
    tab: 'dealer',
  },
]

export const SOLUTION_MENU_ITEMS: SolutionMenuItem[] = [
  {
    title: 'Harvest Story',
    tagline: '8 real-human chapters from bio soil to export crate',
    tag: 'SCROLL REEL',
    href: '#harvest-story',
    image: '/images/story/story-05-human-pluck.jpg',
  },
  {
    title: 'Crop Programs',
    tagline: 'Expandable orchard protocols across key Indian belts',
    tag: 'PROTOCOLS',
    href: '#crop-programs',
    image: '/images/scenes/scene-grapes-vineyard.jpg',
  },
  {
    title: 'Formulations',
    tagline: '100% water-soluble grades & bio-chelated nutrition',
    tag: '6 GRADES',
    href: '#science-stage',
    image: '/images/story/story-07-clean-processing.jpg',
  },
  {
    title: 'Field Automation',
    tagline: 'Per-acre compute, Tank-Mix Guard & WhatsApp sync',
    tag: 'WORKFLOW',
    href: '#field-automation',
    image: '/images/story/story-03-foliar-care.jpg',
  },
  {
    title: 'Dealer & FPO Desk',
    tagline: 'District territory onboarding & trial sample dispatch',
    tag: 'PARTNERS',
    href: '#partner-sanctuary',
    image: '/images/story/story-08-export-packing.jpg',
  },
  {
    title: 'Admin Command',
    tagline: 'Orders, farm plans, leads & catalog governance',
    tag: '/ADMIN',
    href: '/admin',
    image: '/images/scenes/scene-pomegranate-orchard.jpg',
  },
]

export const FOOTER_DIRECTORY = {
  navigation: [
    { label: 'Harvest Story', href: '#harvest-story' },
    { label: 'Crop Programs', href: '#crop-programs' },
    { label: 'Formulations', href: '#science-stage' },
    { label: 'Automation Hub', href: '#field-automation' },
    { label: 'Admin Command', href: '/admin' },
  ],
  programs: [
    { label: 'Nashik Table Grapes', tag: 'Export Brix', queryCrop: 'grapes' },
    { label: 'Cauvery Kharif Paddy', tag: '120 Days', queryCrop: 'paddy' },
    { label: 'Grand Naine Banana', tag: 'Drip Suite', queryCrop: 'banana' },
    { label: 'Chilli & Tomato Row', tag: 'High Set', queryCrop: 'chilli' },
    { label: 'Sugarcane Ratoon', tag: 'Sucrose', queryCrop: 'sugarcane' },
  ],
  science: [
    { label: 'Per-Acre Dose Calculator', tab: 'dose' as const },
    { label: 'Tank-Mix Safety Guard', tab: 'mix' as const },
    { label: 'Dealer & FPO Onboarding', tab: 'dealer' as const },
    { label: 'Order Track & Trial Kit', tab: 'track' as const },
  ],
}

export const DRAWER_CROP_TILES = [
  { id: 'grapes', label: 'Grapes', image: '/images/story/story-04-ripe-canopy.jpg' },
  { id: 'paddy', label: 'Paddy', image: '/images/scenes/scene-paddy-dawn.jpg' },
  { id: 'banana', label: 'Banana', image: '/images/scenes/scene-banana-grove.jpg' },
  { id: 'tomato', label: 'Tomato', image: '/images/scenes/scene-chilli-tomato.jpg' },
  { id: 'chilli', label: 'Chilli', image: '/images/scenes/scene-chilli-tomato.jpg' },
  { id: 'sugarcane', label: 'Sugarcane', image: '/images/scenes/scene-sugarcane-mist.jpg' },
  { id: 'cotton', label: 'Cotton', image: '/images/scenes/scene-cotton-bloom.jpg' },
  { id: 'turmeric', label: 'Turmeric', image: '/images/scenes/scene-turmeric-spices.jpg' },
]

export const INDIAN_STATES = [
  'Tamil Nadu',
  'Maharashtra',
  'Karnataka',
  'Andhra Pradesh',
  'Telangana',
  'Punjab',
  'Gujarat',
  'Madhya Pradesh',
  'Uttar Pradesh',
  'Kerala',
]

export interface MixCompatibilityResult {
  compatible: boolean
  severity: 'safe' | 'caution' | 'incompatible'
  title: string
  explanation: string
  protocol: string
}

export function checkTankCompatibility(idA: string, idB: string): MixCompatibilityResult {
  if (idA === idB) {
    return {
      compatible: true,
      severity: 'safe',
      title: 'Single Product Clean Solution',
      explanation: 'Pre-dissolve crystalline grades in clean water before charging the spray tank or venturi.',
      protocol: 'Order: Clean water -> Product -> Agitate -> Apply',
    }
  }

  const pair = [idA, idB].sort().join('::')

  if (pair.includes('calbor-shield') && (pair.includes('mkp-005234') || pair.includes('npk-19') || pair.includes('kno3-130045'))) {
    return {
      compatible: false,
      severity: 'incompatible',
      title: 'Do NOT Tank-Mix: Calcium-Phosphate Precipitation Risk',
      explanation:
        'Combining Calcium/Boron complexes with Phosphate forms insoluble precipitate that clogs drippers.',
      protocol: 'Run on separate fertigation days (72-hour spacing) or separate Tank A / Tank B drums.',
    }
  }

  if (pair.includes('bioroot-rhizomax') && (pair.includes('microshield-edta') || pair.includes('mkp-005234') || pair.includes('calbor-shield'))) {
    return {
      compatible: false,
      severity: 'caution',
      title: 'Separate Bio-Inoculant Cycle Recommended',
      explanation: 'High mineral salt concentration slows live spore establishment in a shared tank.',
      protocol: 'Drench BioRoot RhizoMax alone in evening moisture; apply minerals 48 hours apart.',
    }
  }

  return {
    compatible: true,
    severity: 'safe',
    title: 'Verified Tank-Safe Crystalline Mix',
    explanation: 'Buffered chelated grades stay crystal clear in solution without dripper scaling.',
    protocol: 'Fill 70% tank -> Dissolve Grade A -> Add Grade B -> Top up & apply in dawn hours.',
  }
}
