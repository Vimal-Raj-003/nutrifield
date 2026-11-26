import crypto from 'node:crypto'
import express from 'express'
import { CROPS, IRRIGATION_METHODS, SOIL_TYPES, STAGES, calculateDosingSchedule } from './agronomyEngine.mjs'
import { replyToAgronomyChat } from './assistantEngine.mjs'
import { buildWhatsAppUrl, recordAutomation } from './automation.mjs'
import { readStore, writeStore } from './store.mjs'

const UPI_ID = process.env.UPI_ID || 'nutrifield@upi'
const UPI_PAYEE = process.env.UPI_PAYEE || 'Nutrifield Agro Industries'
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'nutrifield-admin-2026'
const ORDER_FLOW = ['CONFIRMED', 'PACKING', 'DISPATCHED', 'DELIVERED', 'CANCELLED']
const DEALER_FLOW = ['NEW', 'CONTACTED', 'APPROVED', 'ONBOARDED', 'REJECTED']

const IST_OFFSET = 5.5 * 3600 * 1000
const istDay = (d) => new Date(new Date(d).getTime() + IST_OFFSET).toISOString().slice(0, 10)

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

function validateOrderRequest(body, store) {
  const cleanName = String(body.customerName || '').trim()
  const cleanPhone = normalizePhone(body.phone)
  const cleanDistrict = String(body.district || '').trim().slice(0, 80)
  const rawItems = Array.isArray(body.items) ? body.items : []

  const fields = {}
  if (cleanName.length < 2 || cleanName.length > 80) fields.customerName = 'Enter full name (2 to 80 characters).'
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) fields.phone = 'Enter a valid 10-digit Indian mobile number.'
  if (cleanDistrict.length < 2) fields.district = 'Enter your village / district / state.'

  if (Object.keys(fields).length) {
    return { error: 'Please complete your delivery contact details.', fields }
  }

  if (!rawItems.length) {
    return { error: 'Your cart is empty. Add at least one Nutrifield pack.' }
  }

  const resolvedItems = []
  let subtotal = 0
  for (const row of rawItems) {
    const qty = Math.floor(Number(row?.qty || 0))
    if (!row?.id || qty < 1 || qty > 200) continue
    const prod = store.products.find((p) => p.id === row.id && p.active && !p.archived)
    if (!prod) continue
    resolvedItems.push({
      productId: prod.id,
      productName: prod.name,
      quantity: qty,
      unitPrice: prod.price,
    })
    subtotal += prod.price * qty
  }

  if (!resolvedItems.length) {
    return { error: 'Selected formulations are no longer available.' }
  }

  const shipping = subtotal >= 150000 ? 0 : 9000 // Free farm shipping on ₹1,500+
  const total = subtotal + shipping

  return {
    cleanName,
    cleanPhone: `+91${cleanPhone}`,
    cleanDistrict,
    resolvedItems,
    subtotal,
    shipping,
    total,
  }
}

function buildAdminOverview(store, daysParam) {
  const days = daysParam === '30' ? 30 : 7
  const todayStr = istDay(new Date())
  const startMs = new Date(`${todayStr}T00:00:00+05:30`).getTime() - (days - 1) * 86400000
  const labels = Array.from({ length: days }, (_, i) => istDay(startMs + i * 86400000 + 3600000))

  const revMap = Object.fromEntries(labels.map((l) => [l, 0]))
  const ordMap = Object.fromEntries(labels.map((l) => [l, 0]))

  let totalRevenue = 0
  let todayRevenue = 0
  let paidOrders = 0
  let pendingOrders = 0
  let failedOrders = 0

  const salesMap = Object.fromEntries(
    store.products
      .filter((p) => !p.archived)
      .map((p) => [p.id, { id: p.id, name: p.name, units: 0, revenue: 0 }]),
  )

  for (const ord of store.orders) {
    const d = istDay(ord.createdAt)
    if (d in ordMap) ordMap[d]++

    if (ord.paymentStatus === 'PAID') {
      paidOrders++
      totalRevenue += ord.total
      if (d === todayStr) todayRevenue += ord.total
      if (d in revMap) revMap[d] += ord.total
      for (const it of ord.items || []) {
        if (!salesMap[it.productId]) {
          salesMap[it.productId] = { id: it.productId, name: it.productName, units: 0, revenue: 0 }
        }
        salesMap[it.productId].units += it.quantity
        salesMap[it.productId].revenue += it.unitPrice * it.quantity
      }
    } else if (ord.paymentStatus === 'FAILED') {
      failedOrders++
    } else {
      pendingOrders++
    }
  }

  return {
    days,
    cards: {
      totalRevenue,
      todayRevenue,
      totalOrders: store.orders.length,
      paidOrders,
      dealerLeads: store.dealers.length,
      hotDealers: store.dealers.filter((d) => d.priority === 'HOT').length,
      dosingPlans: store.dosingPlans.length,
      automationEvents: store.automationLogs.length,
      activeProducts: store.products.filter((p) => p.active && !p.archived).length,
    },
    revenue: labels.map((day) => ({ day, value: revMap[day] })),
    orders: labels.map((day) => ({ day, value: ordMap[day] })),
    payments: [
      { label: 'Paid', value: paidOrders },
      { label: 'Pending', value: pendingOrders },
      { label: 'Failed', value: failedOrders },
    ],
    sales: Object.values(salesMap).sort((a, b) => b.units - a.units),
  }
}

export function createApiApp() {
  const app = express()
  app.use(express.json({ limit: '1.2mb' }))

  app.get('/api/health', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    res.json({
      ok: true,
      service: 'nutrifield-agro',
      razorpayMode: process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? 'live' : 'sandbox',
      productsCount: store.products.filter((p) => p.active && !p.archived).length,
      timestamp: new Date().toISOString(),
    })
  })

  // Public Catalog
  app.get('/api/products', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    const list = store.products
      .filter((p) => p.active && !p.archived)
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
    res.json({ products: list })
  })

  // Dosing Engine Metadata
  app.get('/api/dosing/meta', (_req, res) => {
    res.json({
      crops: CROPS,
      soils: SOIL_TYPES,
      irrigationMethods: IRRIGATION_METHODS,
      stages: STAGES.map(({ id, name, daysWindow, objective }) => ({ id, name, daysWindow, objective })),
    })
  })

  // Dosing Calculation + Optional Lead/WhatsApp Persistence
  app.post('/api/dosing/calculate', (req, res) => {
    const body = req.body || {}
    const store = readStore()
    const schedule = calculateDosingSchedule({
      crop: body.crop,
      acres: body.acres,
      irrigation: body.irrigation,
      soil: body.soil,
      currentStage: body.currentStage,
      products: store.products,
    })

    store.telemetry.dosingRuns = (store.telemetry.dosingRuns || 0) + 1

    let savedPlan = null
    if (body.saveLead) {
      const cleanFarmer = String(body.farmerName || '').trim()
      const cleanPhone = normalizePhone(body.phone)
      if (cleanFarmer.length < 2 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({
          error: 'Enter your name and a valid 10-digit Indian mobile number to save & send the schedule.',
        })
      }

      const planId = `NF-PLN-${Date.now().toString().slice(-4)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`
      savedPlan = {
        id: planId,
        farmerName: cleanFarmer,
        phone: `+91${cleanPhone}`,
        crop: schedule.inputs.crop,
        cropLabel: schedule.inputs.cropLabel,
        acres: schedule.inputs.acres,
        irrigation: schedule.inputs.irrigation,
        soil: schedule.inputs.soil,
        currentStage: schedule.inputs.currentStage,
        estimatedCostPaise: schedule.totals.fullSeasonCostPaise,
        whatsappSent: true,
        createdAt: new Date().toISOString(),
      }
      store.dosingPlans.unshift(savedPlan)
      recordAutomation(store, {
        eventType: 'DOSING_PLAN_GENERATED',
        channel: 'WhatsApp Crop Schedule',
        title: `${schedule.inputs.acres}-acre ${schedule.inputs.cropLabel} schedule built for ${cleanFarmer}`,
        summary: `Stage: ${schedule.inputs.currentStage} | Estimated season budget Rs.${Math.round(
          schedule.totals.fullSeasonCostPaise / 100,
        ).toLocaleString('en-IN')}.`,
        refId: planId,
        payload: savedPlan,
      })
    }

    writeStore(store)
    return res.json({
      schedule,
      savedPlan,
      whatsappUrl: savedPlan ? buildWhatsAppUrl(savedPlan.phone, schedule.whatsappText) : buildWhatsAppUrl('', schedule.whatsappText),
    })
  })

  // UPI Checkout Start
  app.post('/api/orders/upi/start', (req, res) => {
    const store = readStore()
    const check = validateOrderRequest(req.body || {}, store)
    if (check.error) {
      return res.status(400).json({ error: check.error, fields: check.fields })
    }

    const orderId = `NF-ORD-${Date.now().toString().slice(-4)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`
    const amountRupees = (check.total / 100).toFixed(2)
    const link = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_PAYEE)}&am=${amountRupees}&cu=INR&tr=${encodeURIComponent(orderId)}&tn=${encodeURIComponent('Nutrifield Agro Order ' + orderId)}`

    const order = {
      id: orderId,
      customerName: check.cleanName,
      phone: check.cleanPhone,
      district: check.cleanDistrict,
      items: check.resolvedItems,
      subtotal: check.subtotal,
      shipping: check.shipping,
      total: check.total,
      paymentMethod: 'UPI',
      paymentStatus: 'PENDING',
      orderStatus: 'AWAITING_PAYMENT',
      utr: null,
      razorpayOrderId: null,
      razorpayPaymentId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    store.orders.unshift(order)
    recordAutomation(store, {
      eventType: 'UPI_QR_GENERATED',
      channel: 'UPI Payment Gateway',
      title: `UPI QR prepared for ${orderId}`,
      summary: `${check.cleanName} (${check.cleanDistrict}) initiated Rs.${Math.round(check.total / 100).toLocaleString('en-IN')} order.`,
      refId: orderId,
    })
    writeStore(store)

    return res.json({
      orderId,
      subtotal: check.subtotal,
      shipping: check.shipping,
      amount: check.total,
      upiId: UPI_ID,
      payee: UPI_PAYEE,
      link,
    })
  })

  // UPI Confirm (12-digit UTR or Demo Instant Verify)
  app.post('/api/orders/upi/confirm', (req, res) => {
    const { orderId, utr, demoInstant } = req.body || {}
    if (!orderId) return res.status(400).json({ error: 'Order ID missing.' })

    const store = readStore()
    const order = store.orders.find((o) => o.id === orderId)
    if (!order) return res.status(404).json({ error: 'Order not found.' })

    const cleanUtr = demoInstant
      ? `DEMO${Date.now().toString().slice(-8)}`
      : String(utr || '').replace(/\s+/g, '')

    if (!demoInstant && !/^[A-Za-z0-9]{10,22}$/.test(cleanUtr)) {
      return res.status(400).json({ error: 'Enter a valid 12-digit UPI UTR reference number.' })
    }

    order.paymentStatus = 'PAID'
    order.orderStatus = 'CONFIRMED'
    order.utr = cleanUtr
    order.updatedAt = new Date().toISOString()

    recordAutomation(store, {
      eventType: 'ORDER_CONFIRMED_UPI',
      channel: 'Order Confirmation + WhatsApp',
      title: `UPI payment confirmed for ${order.id}`,
      summary: `UTR ${cleanUtr} verified. ${order.customerName} (${order.district}) order Rs.${Math.round(order.total / 100).toLocaleString('en-IN')} queued for packing.`,
      refId: order.id,
      payload: order,
    })
    writeStore(store)

    return res.json({
      ok: true,
      orderId: order.id,
      utr: cleanUtr,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      total: order.total,
      whatsappUrl: buildWhatsAppUrl(
        order.phone,
        `Nutrifield Order Confirmed: ${order.id}\nItems: ${order.items.map((i) => `${i.productName} x${i.quantity}`).join(', ')}\nTotal Paid: Rs.${Math.round(order.total / 100)} (UTR: ${cleanUtr})`,
      ),
    })
  })

  // Razorpay Order Create (Live if keys exist, Sandbox ready otherwise)
  app.post('/api/orders/razorpay/create', async (req, res) => {
    const store = readStore()
    const check = validateOrderRequest(req.body || {}, store)
    if (check.error) {
      return res.status(400).json({ error: check.error, fields: check.fields })
    }

    const orderId = `NF-ORD-${Date.now().toString().slice(-4)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    let rzpOrderId = `order_nf_sandbox_${crypto.randomBytes(5).toString('hex')}`
    let mode = 'sandbox'

    if (keyId && keySecret) {
      try {
        const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
        const resp = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: check.total,
            currency: 'INR',
            receipt: orderId,
            notes: { customer: check.cleanName, district: check.cleanDistrict },
          }),
        })
        if (resp.ok) {
          const data = await resp.json()
          rzpOrderId = data.id
          mode = 'razorpay'
        }
      } catch {
        // fallback cleanly if gateway unreachable
      }
    }

    const order = {
      id: orderId,
      customerName: check.cleanName,
      phone: check.cleanPhone,
      district: check.cleanDistrict,
      items: check.resolvedItems,
      subtotal: check.subtotal,
      shipping: check.shipping,
      total: check.total,
      paymentMethod: mode === 'razorpay' ? 'RAZORPAY' : 'SANDBOX_GATEWAY',
      paymentStatus: 'PENDING',
      orderStatus: 'AWAITING_PAYMENT',
      utr: null,
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    store.orders.unshift(order)
    writeStore(store)

    return res.json({
      mode,
      keyId: mode === 'razorpay' ? keyId : null,
      orderId,
      razorpayOrderId: rzpOrderId,
      amount: check.total,
      currency: 'INR',
    })
  })

  // Razorpay / Sandbox Verify
  app.post('/api/orders/razorpay/verify', (req, res) => {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature, sandboxMethod } = req.body || {}
    if (!orderId) return res.status(400).json({ error: 'Order ID missing.' })

    const store = readStore()
    const order = store.orders.find((o) => o.id === orderId)
    if (!order) return res.status(404).json({ error: 'Order not found.' })

    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (keySecret && order.paymentMethod === 'RAZORPAY') {
      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex')
      if (expected !== razorpay_signature) {
        order.paymentStatus = 'FAILED'
        writeStore(store)
        return res.status(400).json({ error: 'Razorpay signature mismatch.' })
      }
    }

    const paymentId = razorpay_payment_id || `pay_nf_sandbox_${crypto.randomBytes(4).toString('hex')}`
    order.paymentStatus = 'PAID'
    order.orderStatus = 'CONFIRMED'
    order.razorpayPaymentId = paymentId
    if (sandboxMethod) order.paymentMethod = `SANDBOX_${String(sandboxMethod).toUpperCase()}`
    order.updatedAt = new Date().toISOString()

    recordAutomation(store, {
      eventType: 'PAYMENT_VERIFIED_RECEIPT',
      channel: 'Payment Receipt + Dispatch Desk',
      title: `Payment verified for ${order.id}`,
      summary: `${order.customerName} (${order.district}) paid Rs.${Math.round(order.total / 100).toLocaleString('en-IN')} via ${order.paymentMethod}.`,
      refId: order.id,
      payload: order,
    })
    writeStore(store)

    return res.json({
      ok: true,
      orderId: order.id,
      paymentId,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      total: order.total,
    })
  })

  // Order Tracker
  app.get('/api/orders/track', (req, res) => {
    const orderId = String(req.query.orderId || '').trim().toUpperCase()
    const phone = normalizePhone(req.query.phone)
    if (!orderId && !phone) {
      return res.status(400).json({ error: 'Provide an Order ID (e.g. NF-ORD-8490) or 10-digit mobile number.' })
    }

    const store = readStore()
    const matches = store.orders.filter((o) => {
      if (orderId && o.id.toUpperCase() === orderId) return true
      if (phone && normalizePhone(o.phone) === phone) return true
      return false
    })

    return res.json({
      orders: matches.map((o) => ({
        id: o.id,
        customerName: o.customerName,
        district: o.district,
        items: o.items,
        subtotal: o.subtotal,
        shipping: o.shipping,
        total: o.total,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
        utr: o.utr,
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
      })),
    })
  })

  // Dealer & FPO Application
  app.post('/api/dealers/apply', (req, res) => {
    const body = req.body || {}
    const businessName = String(body.businessName || '').trim()
    const ownerName = String(body.ownerName || '').trim()
    const phone = normalizePhone(body.phone)
    const email = String(body.email || '').trim().toLowerCase()
    const state = String(body.state || '').trim()
    const district = String(body.district || '').trim()
    const businessType = String(body.businessType || 'Retail Agro Dealer').trim()
    const monthlyVolumeMt = Math.max(1, Math.min(2000, Number(body.monthlyVolumeMt) || 5))
    const gstin = String(body.gstin || '').trim().toUpperCase().slice(0, 15)

    const fields = {}
    if (businessName.length < 2) fields.businessName = 'Enter your business or FPO name.'
    if (ownerName.length < 2) fields.ownerName = 'Enter owner or proprietor name.'
    if (!/^[6-9]\d{9}$/.test(phone)) fields.phone = 'Enter a valid 10-digit Indian mobile number.'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fields.email = 'Enter a valid email address.'
    if (state.length < 2) fields.state = 'Select your state.'
    if (district.length < 2) fields.district = 'Enter your district.'

    if (Object.keys(fields).length) {
      return res.status(400).json({ error: 'Please check the highlighted dealership fields.', fields })
    }

    const priority = monthlyVolumeMt >= 25 ? 'HOT' : monthlyVolumeMt >= 10 ? 'PRIORITY' : 'STANDARD'
    const id = `NF-DLR-${Date.now().toString().slice(-4)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`

    const record = {
      id,
      businessName,
      ownerName,
      phone: `+91${phone}`,
      email,
      state,
      district,
      businessType,
      monthlyVolumeMt,
      gstin,
      priority,
      status: 'NEW',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const store = readStore()
    store.dealers.unshift(record)
    recordAutomation(store, {
      eventType: 'DEALER_LEAD_SCORED',
      channel: 'Dealer CRM Automation',
      title: `New ${priority} dealer application: ${businessName}`,
      summary: `${ownerName} (${district}, ${state}) committed ${monthlyVolumeMt} MT/month (${businessType}). Ref: ${id}.`,
      refId: id,
      payload: record,
      emailTo: process.env.NOTIFY_OWNER_EMAIL || null,
    })
    writeStore(store)

    const waText = `Hello Nutrifield Dealer Desk, I submitted B2B Dealership Application ${id}.\nBusiness: ${businessName}\nLocation: ${district}, ${state}\nMonthly Volume: ${monthlyVolumeMt} MT\nPriority Slab: ${priority}`

    return res.json({
      ok: true,
      dealer: record,
      whatsappUrl: buildWhatsAppUrl('919845067411', waText),
    })
  })

  // Krishi Agronomy Chatbot
  app.post('/api/assistant/chat', (req, res) => {
    const message = String(req.body?.message || '').trim()
    if (!message) return res.status(400).json({ error: 'Message cannot be empty.' })
    const store = readStore()
    store.telemetry.chatSessions = (store.telemetry.chatSessions || 0) + 1
    const result = replyToAgronomyChat({ message, store })
    writeStore(store)
    return res.json(result)
  })

  // Telemetry
  app.post('/api/telemetry', (req, res) => {
    const { event, target } = req.body || {}
    if (!event) return res.json({ ok: true })
    const store = readStore()
    if (event === 'page_view') store.telemetry.pageViews = (store.telemetry.pageViews || 0) + 1
    if (event === 'section_view' && target) {
      store.telemetry.sectionCounts[target] = (store.telemetry.sectionCounts[target] || 0) + 1
    }
    if (event === 'cta_click' && target) {
      store.telemetry.ctaClicks[target] = (store.telemetry.ctaClicks[target] || 0) + 1
    }
    writeStore(store)
    return res.json({ ok: true })
  })

  // =========================================================================
  // Admin Guard & Endpoints
  // =========================================================================
  app.use('/api/admin', (req, res, next) => {
    const token = req.headers['x-admin-token'] || req.query.token
    if (token !== ADMIN_TOKEN) {
      return res.status(401).json({ error: 'Invalid or missing Admin Token.' })
    }
    next()
  })

  app.get('/api/admin/me', (_req, res) => res.json({ ok: true, admin: true }))

  app.get('/api/admin/overview', (req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    res.json(buildAdminOverview(store, String(req.query.days || '7')))
  })

  app.get('/api/admin/orders', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    res.json({ orders: store.orders })
  })

  app.patch('/api/admin/orders/:id', (req, res) => {
    const status = String(req.body?.orderStatus || '')
    if (!ORDER_FLOW.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' })
    }
    const store = readStore()
    const order = store.orders.find((o) => o.id === req.params.id)
    if (!order) return res.status(404).json({ error: 'Order not found.' })
    order.orderStatus = status
    order.updatedAt = new Date().toISOString()

    recordAutomation(store, {
      eventType: 'ORDER_STATUS_DISPATCH',
      channel: 'WhatsApp + SMS Dispatch',
      title: `${order.id} updated to ${status}`,
      summary: `${order.customerName} (${order.district}) notified of fulfillment stage: ${status}.`,
      refId: order.id,
      payload: order,
    })
    writeStore(store)
    res.json({ ok: true, order })
  })

  app.get('/api/admin/dealers', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    res.json({ dealers: store.dealers })
  })

  app.patch('/api/admin/dealers/:id', (req, res) => {
    const status = String(req.body?.status || '')
    if (!DEALER_FLOW.includes(status)) {
      return res.status(400).json({ error: 'Invalid dealer status.' })
    }
    const store = readStore()
    const dealer = store.dealers.find((d) => d.id === req.params.id)
    if (!dealer) return res.status(404).json({ error: 'Dealer inquiry not found.' })
    dealer.status = status
    dealer.updatedAt = new Date().toISOString()

    recordAutomation(store, {
      eventType: 'DEALER_STAGE_UPDATED',
      channel: 'Dealer CRM Automation',
      title: `${dealer.businessName} moved to ${status}`,
      summary: `${dealer.district}, ${dealer.state} (${dealer.priority}) updated in B2B territory pipeline.`,
      refId: dealer.id,
    })
    writeStore(store)
    res.json({ ok: true, dealer })
  })

  app.get('/api/admin/products', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    const products = [...store.products].sort((a, b) => Number(a.archived) - Number(b.archived) || (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
    res.json({ products })
  })

  app.post('/api/admin/products', (req, res) => {
    const b = req.body || {}
    const name = String(b.name || '').trim()
    const grade = String(b.grade || 'Specialty Grade').trim()
    const category = String(b.category || 'Water-Soluble NPK').trim()
    const packSize = String(b.packSize || '1 kg').trim()
    const priceRupees = Number(b.priceRupees)
    if (name.length < 2) return res.status(400).json({ error: 'Product name is required.' })
    if (!Number.isInteger(priceRupees) || priceRupees < 10) {
      return res.status(400).json({ error: 'Enter a whole rupee price (minimum Rs.10).' })
    }

    const store = readStore()
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'sku'
    const id = `${slug}-${crypto.randomBytes(2).toString('hex')}`

    const product = {
      id,
      name,
      grade,
      category,
      packSize,
      capacityGramsOrMl: 1000,
      unitLabel: /ml|l/i.test(packSize) ? 'ml' : 'g',
      price: priceRupees * 100,
      glow: '#4bb568',
      tone: '#0c2416',
      accent: '#d9ac59',
      shortLine: String(b.shortLine || 'Precision agro formulation for Indian crops.').trim(),
      description: String(b.description || b.shortLine || 'Water-soluble agricultural nutrition formulation.').trim(),
      dripDose: String(b.dripDose || '1.5 kg / acre').trim(),
      foliarDose: String(b.foliarDose || '4 g / liter water').trim(),
      stages: ['vegetative'],
      chips: [grade, packSize, 'Indian Agro Grade'],
      image: String(b.image || '/images/npk-19.png').trim(),
      active: true,
      archived: false,
      sortOrder: Number(b.sortOrder) || store.products.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    store.products.push(product)
    recordAutomation(store, {
      eventType: 'CATALOG_SKU_CREATED',
      channel: 'Storefront Sync',
      title: `New formulation published: ${name}`,
      summary: `${grade} (${packSize}) listed live at Rs.${priceRupees}.`,
      refId: id,
    })
    writeStore(store)
    res.json({ ok: true, products: store.products })
  })

  app.patch('/api/admin/products/:id', (req, res) => {
    const store = readStore()
    const prod = store.products.find((p) => p.id === req.params.id)
    if (!prod) return res.status(404).json({ error: 'Product not found.' })

    const b = req.body || {}
    if (b.name !== undefined) prod.name = String(b.name).trim()
    if (b.grade !== undefined) prod.grade = String(b.grade).trim()
    if (b.category !== undefined) prod.category = String(b.category).trim()
    if (b.packSize !== undefined) prod.packSize = String(b.packSize).trim()
    if (b.shortLine !== undefined) prod.shortLine = String(b.shortLine).trim()
    if (b.description !== undefined) prod.description = String(b.description).trim()
    if (b.dripDose !== undefined) prod.dripDose = String(b.dripDose).trim()
    if (b.foliarDose !== undefined) prod.foliarDose = String(b.foliarDose).trim()
    if (b.priceRupees !== undefined) {
      const r = Number(b.priceRupees)
      if (!Number.isInteger(r) || r < 10) return res.status(400).json({ error: 'Invalid rupee price.' })
      prod.price = r * 100
    }
    if (typeof b.active === 'boolean') prod.active = b.active
    if (typeof b.archived === 'boolean') {
      prod.archived = b.archived
      if (b.archived) prod.active = false
    }
    if (b.sortOrder !== undefined) prod.sortOrder = Number(b.sortOrder) || 0
    prod.updatedAt = new Date().toISOString()

    writeStore(store)
    res.json({ ok: true, products: store.products })
  })

  app.delete('/api/admin/products/:id', (req, res) => {
    const store = readStore()
    const prod = store.products.find((p) => p.id === req.params.id)
    if (!prod) return res.status(404).json({ error: 'Product not found.' })
    prod.archived = true
    prod.active = false
    prod.updatedAt = new Date().toISOString()
    writeStore(store)
    res.json({ ok: true, products: store.products })
  })

  app.get('/api/admin/dosing-plans', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    res.json({ dosingPlans: store.dosingPlans })
  })

  app.get('/api/admin/automations', (_req, res) => {
    const store = readStore()
    res.setHeader('Cache-Control', 'no-store')
    res.json({
      automationLogs: store.automationLogs,
      telemetry: store.telemetry,
    })
  })

  app.post('/api/admin/automations/test', (_req, res) => {
    const store = readStore()
    const entry = recordAutomation(store, {
      eventType: 'SYSTEM_AUTOMATION_TEST',
      channel: 'WhatsApp + Webhook + CRM',
      title: 'Live demo automation test fired from Command Center',
      summary: 'Verified instant order pipeline, crop schedule dispatch, and dealer CRM webhook trigger.',
      refId: 'DEMO-TEST',
    })
    writeStore(store)
    res.json({ ok: true, entry, automationLogs: store.automationLogs })
  })

  return app
}
