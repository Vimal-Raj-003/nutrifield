export const CROPS = [
  { id: 'paddy', label: 'Paddy / Rice', factor: 1.0, cycleDays: '120 days' },
  { id: 'sugarcane', label: 'Sugarcane', factor: 1.35, cycleDays: '330 days' },
  { id: 'banana', label: 'Banana', factor: 1.4, cycleDays: '300 days' },
  { id: 'cotton', label: 'Cotton', factor: 1.15, cycleDays: '165 days' },
  { id: 'chilli_tomato', label: 'Chilli & Tomato', factor: 1.1, cycleDays: '140 days' },
  { id: 'turmeric', label: 'Turmeric & Ginger', factor: 1.2, cycleDays: '240 days' },
  { id: 'coconut', label: 'Coconut & Arecanut', factor: 1.25, cycleDays: 'Perennial' },
  { id: 'grapes_pomegranate', label: 'Grapes & Pomegranate', factor: 1.3, cycleDays: '180 days' },
]

export const SOIL_TYPES = [
  { id: 'red_loam', label: 'Red Loam', humicBoost: 1.0, microBoost: 1.0 },
  { id: 'black_cotton', label: 'Black Cotton / Alkaline', humicBoost: 1.25, microBoost: 1.35 },
  { id: 'alluvial', label: 'Alluvial / Delta', humicBoost: 0.9, microBoost: 1.0 },
  { id: 'sandy', label: 'Sandy / Low-Carbon', humicBoost: 1.4, microBoost: 1.2 },
]

export const IRRIGATION_METHODS = [
  { id: 'drip', label: 'Drip Fertigation', factor: 1.0, waterLitersPerAcre: 1800 },
  { id: 'foliar', label: 'Foliar Spray (200L/acre)', factor: 0.45, waterLitersPerAcre: 200 },
  { id: 'soil', label: 'Soil / Basal Drench', factor: 1.15, waterLitersPerAcre: 500 },
]

export const STAGES = [
  {
    id: 'basal',
    name: 'Rooting & Establishment',
    daysWindow: 'Days 0 to 20',
    objective: 'Stimulate white root hairs, mobilize fixed soil phosphorus, and reduce transplant shock.',
    recipe: [
      { productId: 'bioroot-rhizomax', baseQty: 1000, unit: 'ml', role: 'Live microbial root zone inoculant' },
      { productId: 'humic-vital', baseQty: 750, unit: 'g', role: 'Soil CEC conditioning & root elongation' },
    ],
  },
  {
    id: 'vegetative',
    name: 'Active Vegetative Canopy',
    daysWindow: 'Days 21 to 45',
    objective: 'Build uniform leaf canopy, tillering/branching, and stalk strength against weather stress.',
    recipe: [
      { productId: 'npk-19', baseQty: 1750, unit: 'g', role: 'Balanced 19-19-19 NPK canopy nutrition' },
      { productId: 'microshield-edta', baseQty: 350, unit: 'g', role: 'EDTA trace elements for chlorophyll synthesis' },
    ],
  },
  {
    id: 'preflowering',
    name: 'Pre-Flowering & Bud Initiation',
    daysWindow: 'Days 46 to 65',
    objective: 'Shift plant metabolism from leaf growth to strong reproductive floral bud differentiation.',
    recipe: [
      { productId: 'mkp-005234', baseQty: 1750, unit: 'g', role: 'High-P & K bud initiation trigger' },
      { productId: 'silicaguard-biok', baseQty: 500, unit: 'ml', role: 'Stem strength & heat resilience shield' },
    ],
  },
  {
    id: 'flowering',
    name: 'Flowering & Fruit Set',
    daysWindow: 'Days 66 to 90',
    objective: 'Boost pollen viability, arrest premature flower drop, and strengthen young cell walls.',
    recipe: [
      { productId: 'mkp-005234', baseQty: 1500, unit: 'g', role: 'Flower retention & energy transfer' },
      { productId: 'calbor-shield', baseQty: 1000, unit: 'ml', role: 'Calcium + Boron fruit set & wall firmness' },
    ],
  },
  {
    id: 'maturity',
    name: 'Fruit Sizing & Golden Maturity',
    daysWindow: 'Days 91 to Harvest',
    objective: 'Maximize fruit weight, color uniformity, brix sugar content, and grain test weight.',
    recipe: [
      { productId: 'kno3-130045', baseQty: 2500, unit: 'g', role: 'Nitrate + 45% Potash sizing finish' },
      { productId: 'humic-vital', baseQty: 500, unit: 'g', role: 'Sustained late-season nutrient translocation' },
    ],
  },
]

const FALLBACK_CAPS = {
  'npk-19': { cap: 1000, unit: 'g', price: 18500, name: 'NutriBalance 19:19:19', grade: '19-19-19 WSF' },
  'mkp-005234': { cap: 1000, unit: 'g', price: 24500, name: 'BloomPeak 00:52:34', grade: '00-52-34 MKP' },
  'kno3-130045': { cap: 1000, unit: 'g', price: 22500, name: 'HarvestGold 13:00:45', grade: '13-00-45 KNO3' },
  'microshield-edta': { cap: 500, unit: 'g', price: 34000, name: 'MicroShield EDTA-6', grade: 'Zn·Fe·Mn·Cu·B·Mo' },
  'bioroot-rhizomax': { cap: 1000, unit: 'ml', price: 39000, name: 'BioRoot RhizoMax', grade: 'Azotobacter + PSB + KMB' },
  'humic-vital': { cap: 1000, unit: 'g', price: 31000, name: 'HumicVital 98% + Fulvic', grade: '98% Potassium Humate' },
  'calbor-shield': { cap: 1000, unit: 'ml', price: 42000, name: 'CalBor Shield', grade: 'Ca 10% + Boron 1.5%' },
  'silicaguard-biok': { cap: 500, unit: 'ml', price: 46000, name: 'SilicaGuard Bio-K', grade: 'Ortho-Silicic + Potash' },
}

function formatQty(amount, unit) {
  if (unit === 'g' && amount >= 1000) {
    return `${Number((amount / 1000).toFixed(2))} kg`
  }
  if (unit === 'ml' && amount >= 1000) {
    return `${Number((amount / 1000).toFixed(2))} L`
  }
  return `${Math.round(amount)} ${unit}`
}

const CROP_ALIASES = {
  grapes: { id: 'grapes', label: 'Table Grapes', factor: 1.3, cycleDays: '180 days' },
  pomegranate: { id: 'pomegranate', label: 'Bhagwa Pomegranate', factor: 1.3, cycleDays: '180 days' },
  tomato: { id: 'tomato', label: 'Vine Tomato', factor: 1.1, cycleDays: '135 days' },
  chilli: { id: 'chilli', label: 'Guntur Chilli', factor: 1.15, cycleDays: '150 days' },
}

export function calculateDosingSchedule({
  crop = 'paddy',
  acres = 2,
  irrigation = 'drip',
  soil = 'red_loam',
  currentStage = 'vegetative',
  products = [],
}) {
  const cropInfo = CROPS.find((c) => c.id === crop) || CROP_ALIASES[crop] || CROPS[0]
  const soilInfo = SOIL_TYPES.find((s) => s.id === soil) || SOIL_TYPES[0]
  const irrInfo = IRRIGATION_METHODS.find((m) => m.id === irrigation) || IRRIGATION_METHODS[0]
  const cleanAcres = Math.min(250, Math.max(0.5, Number(acres) || 1))

  const productMap = new Map()
  for (const p of products) {
    if (p && !p.archived) {
      productMap.set(p.id, p)
    }
  }

  const fullBundleMap = new Map()
  let currentStageCostPaise = 0
  let fullSeasonCostPaise = 0
  let totalPacks = 0
  let currentStageBundle = []

  const stages = STAGES.map((st) => {
    let stageCostPaise = 0
    const isCurrent = st.id === currentStage

    const items = st.recipe.map((r) => {
      const dbProd = productMap.get(r.productId)
      const fb = FALLBACK_CAPS[r.productId]
      const name = dbProd?.name || fb.name
      const grade = dbProd?.grade || fb.grade
      const packSize = dbProd?.packSize || (fb.unit === 'ml' ? `${fb.cap} ml` : `${fb.cap} g`)
      const cap = dbProd?.capacityGramsOrMl || fb.cap
      const unit = dbProd?.unitLabel || fb.unit
      const unitPricePaise = dbProd?.price ?? fb.price

      let soilMult = 1.0
      if (r.productId === 'humic-vital') soilMult = soilInfo.humicBoost
      if (r.productId === 'microshield-edta') soilMult = soilInfo.microBoost

      let irrMult = irrInfo.factor
      // BioRoot RhizoMax is applied to soil/drip even when foliar mode is selected for canopy
      if (r.productId === 'bioroot-rhizomax' && irrInfo.id === 'foliar') {
        irrMult = 1.0
      }

      const perAcreQty = Math.round(r.baseQty * cropInfo.factor * irrMult * soilMult)
      const totalQty = Math.round(perAcreQty * cleanAcres)
      const packsNeeded = Math.max(1, Math.ceil(totalQty / cap))
      const subtotalPaise = packsNeeded * unitPricePaise

      stageCostPaise += subtotalPaise
      totalPacks += packsNeeded

      const existing = fullBundleMap.get(r.productId)
      if (existing) {
        existing.qty += packsNeeded
      } else {
        fullBundleMap.set(r.productId, {
          productId: r.productId,
          name,
          qty: packsNeeded,
          unitPricePaise,
        })
      }

      let mixGuide = 'Dissolve in clean tank water (pH 6.0 to 6.5) and inject mid-irrigation.'
      if (r.productId === 'calbor-shield') {
        mixGuide = 'Tank-mix alert: Apply CalBor Shield in a separate irrigation cycle from 00:52:34 MKP.'
      } else if (r.productId === 'bioroot-rhizomax') {
        mixGuide = 'Soil drench or drip injection during cool morning/evening hours; avoid bactericides.'
      } else if (irrInfo.id === 'foliar') {
        mixGuide = `Dilute in ${Math.round(irrInfo.waterLitersPerAcre * cleanAcres)} L water; spray before 9:30 AM or after 4:30 PM.`
      }

      return {
        productId: r.productId,
        productName: name,
        grade,
        packSize,
        role: r.role,
        dosePerAcre: formatQty(perAcreQty, unit),
        totalRequired: formatQty(totalQty, unit),
        packsNeeded,
        unitPricePaise,
        subtotalPaise,
        mixGuide,
      }
    })

    fullSeasonCostPaise += stageCostPaise
    if (isCurrent) {
      currentStageCostPaise = stageCostPaise
      currentStageBundle = items.map((it) => ({
        productId: it.productId,
        name: it.productName,
        qty: it.packsNeeded,
        unitPricePaise: it.unitPricePaise,
      }))
    }

    return {
      stageId: st.id,
      stageName: st.name,
      daysWindow: st.daysWindow,
      objective: st.objective,
      isCurrent,
      stageCostPaise,
      items,
    }
  })

  const advisories = [
    'Target irrigation water pH between 6.0 and 6.5 for peak NPK and EDTA chelate solubility.',
    irrInfo.id === 'drip'
      ? 'Inject fertilizer mid-cycle and flush drip laterals with plain water for 15 to 20 minutes afterward.'
      : irrInfo.id === 'foliar'
        ? `Prepare ${Math.round(irrInfo.waterLitersPerAcre * cleanAcres)} L spray volume (${irrInfo.waterLitersPerAcre} L/acre) during cool morning or late afternoon hours.`
        : 'Ensure adequate soil moisture before drenching BioRoot RhizoMax or HumicVital.',
    'Compatibility Guard: Never tank-mix CalBor Shield (Calcium) directly with BloomPeak 00:52:34 (Phosphate) or sulfates to prevent precipitation.',
  ]

  if (soilInfo.id === 'black_cotton') {
    advisories.push('Black Cotton / Alkaline Soil Adjustment applied: MicroShield EDTA-6 (+35%) and HumicVital (+25%) boosted to prevent micronutrient lockup.')
  } else if (soilInfo.id === 'sandy') {
    advisories.push('Sandy Soil Adjustment applied: HumicVital (+40%) boosted to raise root-zone Cation Exchange Capacity (CEC) and prevent leaching.')
  }

  const activeStageObj = stages.find((s) => s.isCurrent) || stages[0]
  const whatsappLines = [
    `*Nutrifield Crop Nutrition Schedule*`,
    `Crop: ${cropInfo.label} | Area: ${cleanAcres} acre(s)`,
    `Irrigation: ${irrInfo.label} | Soil: ${soilInfo.label}`,
    `Active Stage: ${activeStageObj.stageName} (${activeStageObj.daysWindow})`,
    ``,
    `*Immediate Stage Action:*`,
    ...activeStageObj.items.map(
      (i) => `- ${i.productName} (${i.grade}): ${i.dosePerAcre}/acre -> Total ${i.totalRequired} (${i.packsNeeded} packs)`,
    ),
    ``,
    `Stage Budget: Rs.${Math.round(currentStageCostPaise / 100).toLocaleString('en-IN')}`,
    `Full 5-Stage Season Budget: Rs.${Math.round(fullSeasonCostPaise / 100).toLocaleString('en-IN')}`,
    `Note: Keep Calcium (CalBor Shield) and Phosphate (00:52:34) in separate cycles.`,
  ]

  return {
    inputs: {
      crop: cropInfo.id,
      cropLabel: cropInfo.label,
      cycleDays: cropInfo.cycleDays,
      acres: cleanAcres,
      irrigation: irrInfo.id,
      irrigationLabel: irrInfo.label,
      soil: soilInfo.id,
      soilLabel: soilInfo.label,
      currentStage,
    },
    stages,
    currentStageBundle,
    fullSeasonBundle: Array.from(fullBundleMap.values()),
    totals: {
      currentStageCostPaise,
      fullSeasonCostPaise,
      totalPacks,
      waterPerAcreLiters: irrInfo.waterLitersPerAcre,
    },
    advisories,
    whatsappText: whatsappLines.join('\n'),
  }
}
