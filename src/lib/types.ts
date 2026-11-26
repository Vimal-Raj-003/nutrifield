export interface Product {
  id: string
  name: string
  grade: string
  category: string
  packSize: string
  capacityGramsOrMl?: number
  unitLabel?: string
  price: number // paise
  glow: string
  tone: string
  accent: string
  shortLine: string
  description: string
  dripDose: string
  foliarDose: string
  stages: string[]
  chips: string[]
  image: string
  active: boolean
  archived: boolean
  sortOrder: number
}

export interface DosingStageItem {
  productId: string
  productName: string
  grade: string
  packSize: string
  role: string
  dosePerAcre: string
  totalRequired: string
  packsNeeded: number
  unitPricePaise: number
  subtotalPaise: number
  mixGuide: string
}

export interface DosingStage {
  stageId: string
  stageName: string
  daysWindow: string
  objective: string
  isCurrent: boolean
  stageCostPaise: number
  items: DosingStageItem[]
}

export interface BundleItem {
  productId: string
  name: string
  qty: number
  unitPricePaise: number
}

export interface DosingSchedule {
  inputs: {
    crop: string
    cropLabel: string
    cycleDays: string
    acres: number
    irrigation: string
    irrigationLabel: string
    soil: string
    soilLabel: string
    currentStage: string
  }
  stages: DosingStage[]
  currentStageBundle: BundleItem[]
  fullSeasonBundle: BundleItem[]
  totals: {
    currentStageCostPaise: number
    fullSeasonCostPaise: number
    totalPacks: number
    waterPerAcreLiters: number
  }
  advisories: string[]
  whatsappText: string
}

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
}

export interface OrderRecord {
  id: string
  customerName: string
  phone?: string
  district: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  total: number
  paymentMethod: string
  paymentStatus: string
  orderStatus: string
  utr?: string | null
  razorpayOrderId?: string | null
  razorpayPaymentId?: string | null
  createdAt: string
  updatedAt: string
}

export interface DealerLead {
  id: string
  businessName: string
  ownerName: string
  phone: string
  email: string
  state: string
  district: string
  businessType: string
  monthlyVolumeMt: number
  gstin: string
  priority: 'HOT' | 'PRIORITY' | 'STANDARD'
  status: 'NEW' | 'CONTACTED' | 'APPROVED' | 'ONBOARDED' | 'REJECTED'
  createdAt: string
  updatedAt: string
}

export interface DosingPlanRecord {
  id: string
  farmerName: string
  phone: string
  crop: string
  cropLabel: string
  acres: number
  irrigation: string
  soil: string
  currentStage: string
  estimatedCostPaise: number
  whatsappSent: boolean
  createdAt: string
}

export interface AutomationLog {
  id: string
  eventType: string
  channel: string
  title: string
  summary: string
  refId: string | null
  status: string
  createdAt: string
}

export interface ChatAction {
  type: 'scroll' | 'product' | 'calculator' | 'track'
  label: string
  target: string
}

export interface ChatMessage {
  id: string
  from: 'me' | 'bot'
  text: string
  action?: ChatAction
}
