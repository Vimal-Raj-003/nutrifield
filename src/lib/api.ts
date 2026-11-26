import type { ChatAction, DosingSchedule, OrderRecord, Product } from './types'

async function reqJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(data.error || `Request failed (${res.status})`), {
      status: res.status,
      fields: data.fields || null,
    })
  }
  return data as T
}

export const formatRupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: paise % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`

export async function fetchProducts() {
  return reqJson<{ products: Product[] }>('/api/products', { cache: 'no-store' })
}

export async function fetchDosingMeta() {
  return reqJson<{
    crops: Array<{ id: string; label: string; factor: number; cycleDays: string }>
    soils: Array<{ id: string; label: string }>
    irrigationMethods: Array<{ id: string; label: string; waterLitersPerAcre: number }>
    stages: Array<{ id: string; name: string; daysWindow: string; objective: string }>
  }>('/api/dosing/meta')
}

export async function calculateDosing(payload: {
  crop: string
  acres: number
  irrigation: string
  soil: string
  currentStage: string
  saveLead?: boolean
  farmerName?: string
  phone?: string
}) {
  return reqJson<{
    schedule: DosingSchedule
    savedPlan: { id: string; farmerName: string; phone: string } | null
    whatsappUrl: string
  }>('/api/dosing/calculate', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function startUpiOrder(payload: {
  customerName: string
  phone: string
  district: string
  items: Array<{ id: string; qty: number }>
}) {
  return reqJson<{
    orderId: string
    subtotal: number
    shipping: number
    amount: number
    upiId: string
    payee: string
    link: string
  }>('/api/orders/upi/start', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function confirmUpiOrder(payload: {
  orderId: string
  utr?: string
  demoInstant?: boolean
}) {
  return reqJson<{
    ok: boolean
    orderId: string
    utr: string
    paymentStatus: string
    orderStatus: string
    total: number
    whatsappUrl: string
  }>('/api/orders/upi/confirm', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function createRazorpayOrder(payload: {
  customerName: string
  phone: string
  district: string
  items: Array<{ id: string; qty: number }>
}) {
  return reqJson<{
    mode: 'razorpay' | 'sandbox'
    keyId: string | null
    orderId: string
    razorpayOrderId: string
    amount: number
    currency: string
  }>('/api/orders/razorpay/create', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function verifyRazorpayOrder(payload: {
  orderId: string
  razorpay_order_id?: string
  razorpay_payment_id?: string
  razorpay_signature?: string
  sandboxMethod?: string
}) {
  return reqJson<{
    ok: boolean
    orderId: string
    paymentId: string
    paymentStatus: string
    orderStatus: string
    total: number
  }>('/api/orders/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function trackOrders(query: { orderId?: string; phone?: string }) {
  const qs = new URLSearchParams()
  if (query.orderId) qs.set('orderId', query.orderId)
  if (query.phone) qs.set('phone', query.phone)
  return reqJson<{ orders: OrderRecord[] }>(`/api/orders/track?${qs.toString()}`, { cache: 'no-store' })
}

export async function submitDealerApplication(payload: {
  businessName: string
  ownerName: string
  phone: string
  email: string
  state: string
  district: string
  businessType: string
  monthlyVolumeMt: number
  gstin: string
}) {
  return reqJson<{
    ok: boolean
    dealer: {
      id: string
      businessName: string
      priority: string
      status: string
      monthlyVolumeMt: number
      district: string
      state: string
    }
    whatsappUrl: string
  }>('/api/dealers/apply', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function sendAssistantChat(message: string) {
  return reqJson<{
    reply: string
    suggestions: string[]
    action?: ChatAction
  }>('/api/assistant/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}

export function trackTelemetry(event: string, target?: string) {
  try {
    void fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, target }),
      keepalive: true,
    })
  } catch {
    // ignore telemetry errors
  }
}
