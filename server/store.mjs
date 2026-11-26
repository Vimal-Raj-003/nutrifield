import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
const DATA_DIR = isServerless ? '/tmp/nutrifield-data' : path.join(__dirname, 'data')
const STORE_PATH = path.join(DATA_DIR, 'store.json')

const nowIso = (offsetHours = 0) => new Date(Date.now() + offsetHours * 3600 * 1000).toISOString()

export const DEFAULT_PRODUCTS = [
  {
    id: 'npk-19',
    name: 'NutriBalance 19:19:19',
    grade: '19-19-19 WSF',
    category: 'Water-Soluble NPK',
    packSize: '1 kg',
    capacityGramsOrMl: 1000,
    unitLabel: 'g',
    price: 18500,
    glow: '#4bb568',
    tone: '#0c2416',
    accent: '#4bb568',
    shortLine: 'Balanced starter nutrition for rapid vegetative canopy and root branching.',
    description:
      '100% water-soluble crystalline NPK with balanced Ammoniacal, Nitrate, and Urea nitrogen. Dissolves rapidly in Indian borewell water for drip fertigation or foliar spray without nozzle clogging.',
    dripDose: '1.5 to 2.0 kg / acre',
    foliarDose: '4 to 5 g / liter water',
    stages: ['basal', 'vegetative'],
    chips: ['100% Water Soluble', 'Chloride Free', 'Drip & Foliar Safe'],
    image: '/images/npk-19.png',
    active: true,
    archived: false,
    sortOrder: 1,
  },
  {
    id: 'mkp-005234',
    name: 'BloomPeak 00:52:34',
    grade: '00-52-34 MKP',
    category: 'Water-Soluble NPK',
    packSize: '1 kg',
    capacityGramsOrMl: 1000,
    unitLabel: 'g',
    price: 24500,
    glow: '#e3a84f',
    tone: '#241a0a',
    accent: '#f2cb7a',
    shortLine: 'High-phosphorus & potash bloom catalyst to prevent flower drop.',
    description:
      'Ultra-pure Mono Potassium Phosphate (MKP) engineered for pre-flowering bud initiation and heavy pollination. Low salt index makes it safe on tender floral shoots across vegetables, cotton, and fruit orchards.',
    dripDose: '1.5 to 2.0 kg / acre',
    foliarDose: '4 to 5 g / liter water',
    stages: ['preflowering', 'flowering'],
    chips: ['52% P2O5 + 34% K2O', 'Low Salt Index', 'Arrests Flower Drop'],
    image: '/images/mkp-005234.png',
    active: true,
    archived: false,
    sortOrder: 2,
  },
  {
    id: 'kno3-130045',
    name: 'HarvestGold 13:00:45',
    grade: '13-00-45 KNO3',
    category: 'Water-Soluble NPK',
    packSize: '1 kg',
    capacityGramsOrMl: 1000,
    unitLabel: 'g',
    price: 22500,
    glow: '#d9893c',
    tone: '#26160b',
    accent: '#d9ac59',
    shortLine: 'Potash-rich maturity grade for fruit sizing, brix sugar, and grain weight.',
    description:
      'Pure Potassium Nitrate (13% Nitrate-N + 45% Potash) delivering rapid potassium translocation during fruit development, bulb bulking, and grain filling without excess vegetative flush.',
    dripDose: '2.0 to 3.0 kg / acre',
    foliarDose: '5 g / liter water',
    stages: ['maturity'],
    chips: ['45% Potash K2O', 'Nitrate-N Driven', 'Brix & Weight Boost'],
    image: '/images/kno3-130045.png',
    active: true,
    archived: false,
    sortOrder: 3,
  },
  {
    id: 'microshield-edta',
    name: 'MicroShield EDTA-6',
    grade: 'Zn·Fe·Mn·Cu·B·Mo',
    category: 'Chelated Micronutrients',
    packSize: '500 g',
    capacityGramsOrMl: 500,
    unitLabel: 'g',
    price: 34000,
    glow: '#38b89a',
    tone: '#0a221d',
    accent: '#46c7a7',
    shortLine: 'Six-element EDTA chelated mix that unlocks hidden hunger in alkaline soils.',
    description:
      'Dual-chelated trace elements (Zinc, Iron, Manganese, Copper, Boron, Molybdenum) shielded against soil fixation up to pH 8.5. Rapidly corrects interveinal chlorosis and restores deep chlorophyll synthesis.',
    dripDose: '250 to 500 g / acre',
    foliarDose: '1.0 to 1.5 g / liter water',
    stages: ['vegetative', 'preflowering'],
    chips: ['EDTA Chelated', 'Alkaline Soil Stable', 'Zero Chlorosis'],
    image: '/images/microshield-edta.png',
    active: true,
    archived: false,
    sortOrder: 4,
  },
  {
    id: 'bioroot-rhizomax',
    name: 'BioRoot RhizoMax',
    grade: 'Azotobacter + PSB + KMB',
    category: 'Bio-Fertilizers',
    packSize: '1 L',
    capacityGramsOrMl: 1000,
    unitLabel: 'ml',
    price: 39000,
    glow: '#62c95c',
    tone: '#102411',
    accent: '#62c95c',
    shortLine: 'High-CFU live microbial consortium for explosive white root proliferation.',
    description:
      'Liquid bio-inoculant uniting Nitrogen-fixing Azotobacter, Phosphate-Solubilizing Bacteria, and Potash-Mobilizing strains (10^9 CFU/ml) in a protective osmoprotectant carrier for transplant vigor.',
    dripDose: '1.0 L / acre',
    foliarDose: 'Soil drench / drip only',
    stages: ['basal'],
    chips: ['10^9 CFU/ml Live', 'Solubilizes Bound P', 'Root Hair Surge'],
    image: '/images/bioroot-rhizomax.png',
    active: true,
    archived: false,
    sortOrder: 5,
  },
  {
    id: 'humic-vital',
    name: 'HumicVital 98% + Fulvic',
    grade: '98% Potassium Humate',
    category: 'Soil & Growth Promoters',
    packSize: '1 kg',
    capacityGramsOrMl: 1000,
    unitLabel: 'g',
    price: 31000,
    glow: '#c49a47',
    tone: '#1d170b',
    accent: '#e0b865',
    shortLine: 'Water-soluble humic & fulvic flakes that elevate soil CEC and moisture hold.',
    description:
      'Super-concentrated shiny potassium humate crystals blended with bio-active fulvic fractions. Stimulates lateral root mass, buffers root-zone salinity, and improves fertilizer uptake efficiency.',
    dripDose: '500 g to 1.0 kg / acre',
    foliarDose: '2 g / liter water',
    stages: ['basal', 'flowering'],
    chips: ['98% Soluble Flakes', 'Raises Soil CEC', 'Salinity Buffer'],
    image: '/images/humic-vital.png',
    active: true,
    archived: false,
    sortOrder: 6,
  },
  {
    id: 'calbor-shield',
    name: 'CalBor Shield',
    grade: 'Ca 10% + Boron 1.5%',
    category: 'Chelated Micronutrients',
    packSize: '1 L',
    capacityGramsOrMl: 1000,
    unitLabel: 'ml',
    price: 42000,
    glow: '#64bfa2',
    tone: '#0c201b',
    accent: '#78d4b7',
    shortLine: 'Glycine-chelated Calcium & Boron to lock fruit skin firmness and prevent cracking.',
    description:
      'Liquid bio-available Calcium fortified with Boron for cell-wall rigidity, pollen tube elongation, and shelf-life density in banana, tomato, chilli, grapes, and pomegranate.',
    dripDose: '1.0 L / acre',
    foliarDose: '2 ml / liter water',
    stages: ['flowering', 'maturity'],
    chips: ['Stops Fruit Cracking', 'Pollen Viability', 'Apply Alone / Separate'],
    image: '/images/calbor-shield.png',
    active: true,
    archived: false,
    sortOrder: 7,
  },
  {
    id: 'silicaguard-biok',
    name: 'SilicaGuard Bio-K',
    grade: 'Ortho-Silicic + Potash',
    category: 'Soil & Growth Promoters',
    packSize: '500 ml',
    capacityGramsOrMl: 500,
    unitLabel: 'ml',
    price: 46000,
    glow: '#87c26e',
    tone: '#152414',
    accent: '#97d47d',
    shortLine: 'Stabilized ortho-silicic acid fortifier against heat stress, lodging, and pests.',
    description:
      'Bio-active stabilized silicon complex that deposits protective opal phytoliths in leaf epidermal walls, improving stem sturdiness in paddy/sugarcane and reducing transpiration loss under dry spells.',
    dripDose: '500 ml / acre',
    foliarDose: '1.5 to 2 ml / liter water',
    stages: ['vegetative', 'maturity'],
    chips: ['Heat & Drought Shield', 'Stronger Stalks', 'Low Transpiration'],
    image: '/images/silicaguard-biok.png',
    active: true,
    archived: false,
    sortOrder: 8,
  },
]

function buildSeedStore() {
  return {
    products: DEFAULT_PRODUCTS.map((p) => ({
      ...p,
      createdAt: nowIso(-168),
      updatedAt: nowIso(-24),
    })),
    orders: [
      {
        id: 'NF-ORD-8421',
        customerName: 'Ramasamy K',
        phone: '+919842110482',
        district: 'Erode, Tamil Nadu',
        items: [
          { productId: 'npk-19', productName: 'NutriBalance 19:19:19', quantity: 4, unitPrice: 18500 },
          { productId: 'bioroot-rhizomax', productName: 'BioRoot RhizoMax', quantity: 2, unitPrice: 39000 },
        ],
        subtotal: 152000,
        shipping: 0,
        total: 152000,
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        orderStatus: 'DELIVERED',
        utr: '432918204712',
        razorpayOrderId: null,
        razorpayPaymentId: null,
        isDemoSeed: true,
        createdAt: nowIso(-96),
        updatedAt: nowIso(-48),
      },
      {
        id: 'NF-ORD-8490',
        customerName: 'Sandeep Patil',
        phone: '+919765421098',
        district: 'Sangli, Maharashtra',
        items: [
          { productId: 'mkp-005234', productName: 'BloomPeak 00:52:34', quantity: 5, unitPrice: 24500 },
          { productId: 'calbor-shield', productName: 'CalBor Shield', quantity: 2, unitPrice: 42000 },
        ],
        subtotal: 206500,
        shipping: 0,
        total: 206500,
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'PAID',
        orderStatus: 'DISPATCHED',
        utr: null,
        razorpayOrderId: 'order_nf_seed_8490',
        razorpayPaymentId: 'pay_nf_seed_8490',
        isDemoSeed: true,
        createdAt: nowIso(-42),
        updatedAt: nowIso(-18),
      },
      {
        id: 'NF-ORD-8512',
        customerName: 'Karthikrajan S',
        phone: '+919443290811',
        district: 'Pollachi, Tamil Nadu',
        items: [
          { productId: 'kno3-130045', productName: 'HarvestGold 13:00:45', quantity: 4, unitPrice: 22500 },
          { productId: 'humic-vital', productName: 'HumicVital 98% + Fulvic', quantity: 2, unitPrice: 31000 },
        ],
        subtotal: 152000,
        shipping: 0,
        total: 152000,
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        orderStatus: 'CONFIRMED',
        utr: '433109482615',
        razorpayOrderId: null,
        razorpayPaymentId: null,
        isDemoSeed: true,
        createdAt: nowIso(-10),
        updatedAt: nowIso(-8),
      },
    ],
    dealers: [
      {
        id: 'NF-DLR-401',
        businessName: 'Cauvery Green Agro Kendra',
        ownerName: 'Senthil Murugan',
        phone: '+919843012945',
        email: 'senthil@cauveryagro.in',
        state: 'Tamil Nadu',
        district: 'Thanjavur',
        businessType: 'Retail Agro Dealer',
        monthlyVolumeMt: 28,
        gstin: '33AABCU9603R1ZM',
        priority: 'HOT',
        status: 'APPROVED',
        isDemoSeed: true,
        createdAt: nowIso(-72),
        updatedAt: nowIso(-24),
      },
      {
        id: 'NF-DLR-402',
        businessName: 'Sahyadri Krishi FPO',
        ownerName: 'Prashant Deshmukh',
        phone: '+919822450112',
        email: 'procurement@sahyadrifpo.in',
        state: 'Maharashtra',
        district: 'Nashik',
        businessType: 'Farmer Producer Org (FPO)',
        monthlyVolumeMt: 16,
        gstin: '',
        priority: 'PRIORITY',
        status: 'CONTACTED',
        isDemoSeed: true,
        createdAt: nowIso(-30),
        updatedAt: nowIso(-12),
      },
    ],
    dosingPlans: [
      {
        id: 'NF-PLN-102',
        farmerName: 'Aravindh G',
        phone: '+919944123890',
        crop: 'banana',
        cropLabel: 'Banana',
        acres: 4.5,
        irrigation: 'drip',
        soil: 'red_loam',
        currentStage: 'flowering',
        estimatedCostPaise: 624500,
        whatsappSent: true,
        isDemoSeed: true,
        createdAt: nowIso(-22),
      },
      {
        id: 'NF-PLN-103',
        farmerName: 'Mahesh Reddy',
        phone: '+919848712300',
        crop: 'chilli_tomato',
        cropLabel: 'Chilli & Tomato',
        acres: 3,
        irrigation: 'drip',
        soil: 'black_cotton',
        currentStage: 'preflowering',
        estimatedCostPaise: 468000,
        whatsappSent: true,
        isDemoSeed: true,
        createdAt: nowIso(-6),
      },
    ],
    automationLogs: [
      {
        id: 'AUT-901',
        eventType: 'ORDER_DISPATCH_ALERT',
        channel: 'WhatsApp + SMS Dispatch',
        title: 'Dispatch tracking sent for NF-ORD-8490',
        summary: 'Sandeep Patil (Sangli) · BloomPeak 00:52:34 x5, CalBor Shield x2 marked DISPATCHED.',
        refId: 'NF-ORD-8490',
        status: 'EXECUTED_DEMO',
        createdAt: nowIso(-18),
      },
      {
        id: 'AUT-902',
        eventType: 'DEALER_LEAD_SCORED',
        channel: 'Dealer CRM Automation',
        title: 'Priority FPO inquiry scored: Sahyadri Krishi FPO',
        summary: 'Nashik, Maharashtra · 16 MT/month assigned PRIORITY slab and territory desk alert.',
        refId: 'NF-DLR-402',
        status: 'EXECUTED_DEMO',
        createdAt: nowIso(-30),
      },
      {
        id: 'AUT-903',
        eventType: 'DOSING_PLAN_GENERATED',
        channel: 'WhatsApp Crop Schedule',
        title: '3-acre Chilli & Tomato schedule dispatched',
        summary: 'Mahesh Reddy · Black Cotton drip schedule (5 stages) compiled for instant WhatsApp share.',
        refId: 'NF-PLN-103',
        status: 'EXECUTED_DEMO',
        createdAt: nowIso(-6),
      },
    ],
    telemetry: {
      pageViews: 48,
      dosingRuns: 14,
      chatSessions: 9,
      sectionCounts: { hero: 48, products: 39, stages: 31, craft: 26, calculator: 24, dealers: 15 },
      ctaClicks: { hero_order: 16, calculator_bundle: 9, dealer_apply: 5 },
    },
  }
}

export function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildSeedStore()
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8')
  }
}

export function readStore() {
  ensureStore()
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
      parsed.products = buildSeedStore().products
    }
    parsed.orders ||= []
    parsed.dealers ||= []
    parsed.dosingPlans ||= []
    parsed.automationLogs ||= []
    parsed.telemetry ||= {
      pageViews: 0,
      dosingRuns: 0,
      chatSessions: 0,
      sectionCounts: {},
      ctaClicks: {},
    }
    return parsed
  } catch {
    const fresh = buildSeedStore()
    fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), 'utf8')
    return fresh
  }
}

export function writeStore(data) {
  ensureStore()
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8')
}
