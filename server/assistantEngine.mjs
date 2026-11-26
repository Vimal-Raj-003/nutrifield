const rupees = (paise) => `Rs.${Math.round(paise / 100).toLocaleString('en-IN')}`

export function replyToAgronomyChat({ message, store }) {
  const raw = String(message || '').trim()
  const t = raw.toLowerCase()
  const activeProducts = (store.products || []).filter((p) => p.active && !p.archived)
  const findProd = (id) => activeProducts.find((p) => p.id === id) || (store.products || []).find((p) => p.id === id)

  // 1. Live Order Lookup by NF-ORD-...
  const ordMatch = /\b(NF-ORD-[A-Z0-9-]+)\b/i.exec(raw)
  if (ordMatch) {
    const code = ordMatch[1].toUpperCase()
    const order = (store.orders || []).find((o) => o.id.toUpperCase() === code)
    if (!order) {
      return {
        reply: `I checked our live order ledger for ${code}, but no matching order was found. Double-check the reference ID or open Order Tracker using your mobile number.`,
        suggestions: ['Check sample order NF-ORD-8490', 'How much is 19:19:19?', 'Dealer partnership details'],
        action: { type: 'track', label: 'Open Order Tracker', target: code },
      }
    }
    const itemsText = order.items.map((i) => `${i.productName} x${i.quantity}`).join(', ')
    return {
      reply: `Live Order ${order.id} (${order.customerName}, ${order.district}): Status is ${order.orderStatus} | Payment: ${order.paymentStatus} (${order.paymentMethod}) | Items: ${itemsText} | Total: ${rupees(order.total)}.`,
      suggestions: ['How to apply BloomPeak 00:52:34?', 'Can I mix Calcium with 00:52:34?'],
      action: { type: 'track', label: `Track ${order.id}`, target: order.id },
    }
  }

  // 2. Greeting
  if (/^\s*(hi|hello|hey|vanakkam|namaste|good (morning|afternoon|evening))\b/i.test(t)) {
    return {
      reply:
        'Vanakkam! Welcome to Nutrifield Agronomy Desk. Ask me about crop stages, leaf yellowing or flower drop, tank-mix safety, live product prices, dealership margins, or paste an Order ID like NF-ORD-8490 to track live status.',
      suggestions: [
        'Yellow leaves in paddy or banana?',
        'How to stop flower drop in chilli?',
        'Can I mix CalBor with 00:52:34?',
        'Track order NF-ORD-8490',
      ],
    }
  }

  // 3. Tank-mix compatibility & Water pH
  if (/\b(mix|tank|compatible|compatibility|precipitat|clog|ph|alkaline|hard water|borewell)\b/.test(t)) {
    return {
      reply:
        'Agronomy Tank-Mix Rule: NutriBalance 19:19:19, BloomPeak 00:52:34, and HarvestGold 13:00:45 mix cleanly together. NEVER tank-mix CalBor Shield (Calcium) directly with 00:52:34 (Phosphate) or sulfates, as calcium phosphate sludge clogs drip emitters. Keep water pH at 6.0 to 6.5 and flush lines 15 to 20 min after fertigation.',
      suggestions: ['Open Dose Calculator', 'Check CalBor Shield price', 'Best starter for paddy'],
      action: { type: 'calculator', label: 'Open Dose Engine', target: '#calculator' },
    }
  }

  // 4. Symptom: Yellow leaves / chlorosis / deficiency
  if (/\b(yellow|chlorosis|pale|iron|zinc|deficien|magnesium|micronutrient|manjal|leaves turning)\b/.test(t)) {
    const micro = findProd('microshield-edta')
    const npk = findProd('npk-19')
    return {
      reply: `Interveinal yellowing or stunted shoots usually indicates Zinc/Iron lockup in Indian soils. Apply ${micro?.name || 'MicroShield EDTA-6'} (${rupees(micro?.price || 34000)} / 500g) at 1 to 1.5 g/L foliar or 250 to 500 g/acre drip, paired with ${npk?.name || 'NutriBalance 19:19:19'} (${rupees(npk?.price || 18500)} / 1kg) if canopy vigor is low.`,
      suggestions: ['Calculate dose for my crop', 'Inspect MicroShield EDTA-6', 'How to stop flower drop?'],
      action: { type: 'product', label: 'Inspect MicroShield EDTA-6', target: 'microshield-edta' },
    }
  }

  // 5. Symptom: Flower drop / bud initiation / bloom
  if (/\b(flower|bloom|bud|drop|pollination|shedding|setting|poo|milagai|chilli|tomato|cotton|paruthi)\b/.test(t)) {
    const mkp = findProd('mkp-005234')
    const cal = findProd('calbor-shield')
    return {
      reply: `To trigger dense budding and stop flower drop: apply ${mkp?.name || 'BloomPeak 00:52:34'} (${rupees(mkp?.price || 24500)} / 1kg) at 1.5 to 2 kg/acre drip or 4 to 5 g/L foliar at pre-flowering. Follow in a separate cycle with ${cal?.name || 'CalBor Shield'} (${rupees(cal?.price || 42000)} / 1L) at 2 ml/L for pollen viability and strong fruit set.`,
      suggestions: ['Run Chilli & Tomato schedule', 'Can I mix CalBor with 00:52:34?', 'Inspect BloomPeak 00:52:34'],
      action: { type: 'product', label: 'Inspect BloomPeak 00:52:34', target: 'mkp-005234' },
    }
  }

  // 6. Fruit weight / sizing / sugar / maturity
  if (/\b(size|sizing|weight|sugar|brix|ripen|maturity|color|colour|potash|banana|vazhai|pomegranate|grapes|turmeric|manjal)\b/.test(t)) {
    const kno3 = findProd('kno3-130045')
    return {
      reply: `For fruit bulking, brix sweetness, and uniform colour: use ${kno3?.name || 'HarvestGold 13:00:45'} (${rupees(kno3?.price || 22500)} / 1kg) at 2 to 3 kg/acre via drip or 5 g/L foliar spray during fruit development and maturity.`,
      suggestions: ['Build Banana dosing plan', 'Inspect HarvestGold 13:00:45', 'Check order NF-ORD-8512'],
      action: { type: 'product', label: 'Inspect HarvestGold 13:00:45', target: 'kno3-130045' },
    }
  }

  // 7. Root growth / soil health / paddy / sugarcane / humic / bio
  if (/\b(root|soil|humic|bio|transplant|paddy|nel|rice|sugarcane|karumbu|coconut|thengai|drought|heat|lodging|silica)\b/.test(t)) {
    const bio = findProd('bioroot-rhizomax')
    const humic = findProd('humic-vital')
    const sil = findProd('silicaguard-biok')
    return {
      reply: `For strong white root establishment and soil vitality: drench ${bio?.name || 'BioRoot RhizoMax'} (${rupees(bio?.price || 39000)} / 1L at 1 L/acre) with ${humic?.name || 'HumicVital 98%'} (${rupees(humic?.price || 31000)} / 1kg at 500g to 1 kg/acre). For paddy/sugarcane stalk resilience and heat stress, add ${sil?.name || 'SilicaGuard Bio-K'} (${rupees(sil?.price || 46000)} / 500ml).`,
      suggestions: ['Calculate Paddy dose', 'Inspect BioRoot RhizoMax', 'Apply for Dealership'],
      action: { type: 'calculator', label: 'Calculate Crop Dose', target: '#calculator' },
    }
  }

  // 8. Dealer / B2B / Bulk
  if (/\b(dealer|dealership|distributor|fpo|wholesale|bulk|agency|margin|partner|gst|franchise)\b/.test(t)) {
    return {
      reply:
        'Nutrifield partners with Indian agro retailers, FPOs, and district distributors. Volume commitments of 25+ MT/month qualify for HOT priority onboarding, and 10+ MT/month receive Priority territory allocation with WhatsApp farmer dosing automation. Submit your application in the Dealer section below for an instant reference ID.',
      suggestions: ['Go to Dealer Application', 'View live product prices', 'Track order NF-ORD-8490'],
      action: { type: 'scroll', label: 'Open Dealer Application', target: '#dealers' },
    }
  }

  // 9. Pricing / Catalog summary
  if (/\b(price|cost|rate|velai|catalog|list|products|how much|rs|inr|rupee)\b/.test(t)) {
    const topList = activeProducts
      .slice(0, 6)
      .map((p) => `${p.name} (${p.packSize}): ${rupees(p.price)}`)
      .join(' | ')
    return {
      reply: `Live Nutrifield catalog pricing (${activeProducts.length} active formulations): ${topList}. Orders above Rs.1,500 ship free across India via insured surface dispatch.`,
      suggestions: ['Calculate exact acre cost', 'Track order NF-ORD-8490', 'Dealer partnership details'],
      action: { type: 'scroll', label: 'Browse Formulations', target: '#products' },
    }
  }

  return {
    reply:
      'I can compute per-acre schedules for 8 Indian crops, check tank-mix compatibility, diagnose yellowing or flower drop, quote live prices, or track any order ID (e.g., NF-ORD-8490). Which crop or formulation can I help you with?',
    suggestions: [
      'Yellow leaves in paddy or banana?',
      'How to stop flower drop in chilli?',
      'View live product prices',
      'Track order NF-ORD-8490',
    ],
  }
}
