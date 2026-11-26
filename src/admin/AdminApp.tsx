import { useCallback, useEffect, useState } from 'react'
import type { AutomationLog, DealerLead, DosingPlanRecord, OrderRecord, Product } from '../lib/types'
import { DayChart, Donut, EmptyState, SalesBars, formatRupeesAdmin } from './AdminCharts'
import './admin.css'

type SectionKey = 'overview' | 'orders' | 'dealers' | 'products' | 'plans' | 'automations'

const NAV_ITEMS: Array<{ key: SectionKey; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'orders', label: 'Orders' },
  { key: 'dealers', label: 'Dealer CRM' },
  { key: 'products', label: 'Formulations' },
  { key: 'plans', label: 'Dosing Plans' },
  { key: 'automations', label: 'Automation Log' },
]

const ORDER_STATUSES = ['CONFIRMED', 'PACKING', 'DISPATCHED', 'DELIVERED', 'CANCELLED']
const DEALER_STATUSES = ['NEW', 'CONTACTED', 'APPROVED', 'ONBOARDED', 'REJECTED']
const TOKEN_KEY = 'nutrifield_admin_token'

const formatIst = (iso: string) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      })
    : '-'

export default function AdminApp() {
  const [token, setToken] = useState<string>(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || ''
    } catch {
      return ''
    }
  })
  const [inputToken, setInputToken] = useState('nutrifield-admin-2026')
  const [authState, setAuthState] = useState<'gate' | 'checking' | 'ok'>('gate')
  const [authErr, setAuthErr] = useState('')
  const [sec, setSec] = useState<SectionKey>('overview')
  const [mobileNav, setMobileNav] = useState(false)

  const api = useCallback(
    async <T,>(path: string, init: RequestInit = {}, overrideToken?: string): Promise<T> => {
      const activeTok = overrideToken ?? token
      const res = await fetch(path, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Token': activeTok,
          ...(init.headers || {}),
        },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`)
      }
      return data as T
    },
    [token],
  )

  const verifyAndEnter = useCallback(
    async (tok: string) => {
      setAuthState('checking')
      setAuthErr('')
      try {
        await api('/api/admin/me', {}, tok)
        try {
          localStorage.setItem(TOKEN_KEY, tok)
        } catch {
          // ignore
        }
        setToken(tok)
        setAuthState('ok')
      } catch (err: any) {
        setAuthErr(err?.message || 'Unauthorized token')
        setAuthState('gate')
      }
    },
    [api],
  )

  useEffect(() => {
    if (token) {
      void verifyAndEnter(token)
    }
  }, [])

  const logout = () => {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // ignore
    }
    setToken('')
    setAuthState('gate')
  }

  if (authState !== 'ok') {
    return (
      <div className="adm ad-gate">
        <div className="ad-gatebox">
          <div className="ad-brand">
            NUTRIFIELD
            <small>Command Center</small>
          </div>
          <h1>Operations &amp; Automation</h1>
          <p>Sign in with your workspace Admin Token or enter straight into the live demo command center.</p>
          <form
            className="ad-gateform"
            onSubmit={(e) => {
              e.preventDefault()
              void verifyAndEnter(inputToken)
            }}
          >
            <input
              type="password"
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder="Admin Token"
              aria-label="Admin token"
            />
            <button type="submit" className="ad-btn" disabled={authState === 'checking'}>
              {authState === 'checking' ? 'Verifying...' : 'Enter Demo Command Center'}
            </button>
          </form>
          {authErr && (
            <p className="ad-err" role="alert">
              {authErr}
            </p>
          )}
          <div className="ad-gatefoot">
            <a href="/">← Return to Nutrifield Storefront</a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="adm">
      <div className="ad-bar">
        <button type="button" className="ad-burger" onClick={() => setMobileNav(true)} aria-label="Open menu">
          <span />
          <span />
          <span />
        </button>
        <b>
          NUTRIFIELD <small>Command Center</small>
        </b>
      </div>

      {mobileNav && <div className="ad-scrim" onClick={() => setMobileNav(false)} />}

      <aside className={`ad-side${mobileNav ? ' open' : ''}`}>
        <div className="ad-brand">
          NUTRIFIELD
          <small>Operations Hub</small>
        </div>
        <nav aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={sec === item.key ? 'on' : ''}
              onClick={() => {
                setSec(item.key)
                setMobileNav(false)
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="ad-foot">
          <a href="/">← Back to Storefront</a>
          <button type="button" onClick={logout}>
            Lock Console
          </button>
        </div>
      </aside>

      <main className="ad-main">
        {sec === 'overview' && <OverviewScreen api={api} />}
        {sec === 'orders' && <OrdersScreen api={api} />}
        {sec === 'dealers' && <DealersScreen api={api} />}
        {sec === 'products' && <ProductsScreen api={api} />}
        {sec === 'plans' && <DosingPlansScreen api={api} />}
        {sec === 'automations' && <AutomationsScreen api={api} />}
      </main>
    </div>
  )
}

type ApiFn = <T>(path: string, init?: RequestInit) => Promise<T>

function OverviewScreen({ api }: { api: ApiFn }) {
  const [days, setDays] = useState(7)
  const [data, setData] = useState<any>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    setErr('')
    void api(`/api/admin/overview?days=${days}`)
      .then(setData)
      .catch((e) => setErr(e.message))
  }, [api, days])

  if (err) return <p className="ad-err">{err}</p>
  if (!data) return <p className="ad-note">Loading live telemetry...</p>

  const c = data.cards
  const cards = [
    ['Total Revenue', formatRupeesAdmin(c.totalRevenue)],
    ["Today's Revenue", formatRupeesAdmin(c.todayRevenue)],
    ['Paid Orders', `${c.paidOrders} / ${c.totalOrders}`],
    ['Dealer Leads (HOT)', `${c.dealerLeads} (${c.hotDealers})`],
    ['Dosing Schedules', c.dosingPlans],
    ['Automation Runs', c.automationEvents],
    ['Active SKUs', c.activeProducts],
  ]

  return (
    <>
      <header className="ad-head">
        <h1>Operations Overview</h1>
        <div className="ad-seg" role="group" aria-label="Time range">
          {[7, 30].map((d) => (
            <button key={d} type="button" className={days === d ? 'on' : ''} onClick={() => setDays(d)}>
              Last {d} days
            </button>
          ))}
        </div>
      </header>

      <div className="ad-cards">
        {cards.map(([label, val]) => (
          <div key={String(label)} className="ad-card">
            <span>{label}</span>
            <b className="num">{val}</b>
          </div>
        ))}
      </div>

      <div className="ad-grid2">
        <section className="ad-panel">
          <h2>Revenue Trend</h2>
          <DayChart series={data.revenue} fmt={(v) => formatRupeesAdmin(Math.round(v))} />
        </section>
        <section className="ad-panel">
          <h2>Orders Per Day</h2>
          <DayChart series={data.orders} kind="bar" color="var(--forest)" fmt={(v) => (Number.isInteger(v) ? String(v) : '')} />
        </section>
        <section className="ad-panel">
          <h2>Payment Status</h2>
          <Donut rows={data.payments} />
        </section>
        <section className="ad-panel">
          <h2>Sales by Formulation</h2>
          <SalesBars rows={data.sales} />
        </section>
      </div>
    </>
  )
}

function OrdersScreen({ api }: { api: ApiFn }) {
  const [orders, setOrders] = useState<OrderRecord[] | null>(null)
  const [msg, setMsg] = useState('')

  const load = useCallback(() => {
    void api<{ orders: OrderRecord[] }>('/api/admin/orders')
      .then((r) => setOrders(r.orders))
      .catch((e) => setMsg(e.message))
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const changeStatus = async (id: string, orderStatus: string) => {
    setMsg('')
    try {
      await api(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus }),
      })
      load()
    } catch (e: any) {
      setMsg(e.message)
    }
  }

  return (
    <>
      <header className="ad-head">
        <h1>Farm Orders &amp; Dispatch</h1>
      </header>
      {msg && <p className="ad-err">{msg}</p>}
      {!orders ? (
        <p className="ad-note">Loading orders...</p>
      ) : orders.length === 0 ? (
        <EmptyState>No orders placed yet</EmptyState>
      ) : (
        <div className="ad-table">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer &amp; District</th>
                <th>Formulations</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Dispatch Stage</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <code className="mono">{o.id}</code>
                  </td>
                  <td>
                    <b>{o.customerName}</b>
                    <br />
                    <span className="muted">
                      {o.district} · {o.phone || '-'}
                    </span>
                  </td>
                  <td>{o.items.map((i) => `${i.productName} x${i.quantity}`).join(', ')}</td>
                  <td className="num">
                    <b>{formatRupeesAdmin(o.total)}</b>
                  </td>
                  <td>
                    <span className={`ad-chip ${o.paymentStatus.toLowerCase()}`}>{o.paymentStatus}</span>
                    <br />
                    <span className="muted">{o.paymentMethod}</span>
                  </td>
                  <td>
                    <select
                      value={ORDER_STATUSES.includes(o.orderStatus) ? o.orderStatus : 'CONFIRMED'}
                      onChange={(e) => void changeStatus(o.id, e.target.value)}
                      aria-label={`Order status for ${o.id}`}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="num">{formatIst(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function DealersScreen({ api }: { api: ApiFn }) {
  const [dealers, setDealers] = useState<DealerLead[] | null>(null)
  const [msg, setMsg] = useState('')

  const load = useCallback(() => {
    void api<{ dealers: DealerLead[] }>('/api/admin/dealers')
      .then((r) => setDealers(r.dealers))
      .catch((e) => setMsg(e.message))
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const changeStatus = async (id: string, status: string) => {
    setMsg('')
    try {
      await api(`/api/admin/dealers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      load()
    } catch (e: any) {
      setMsg(e.message)
    }
  }

  return (
    <>
      <header className="ad-head">
        <h1>B2B Dealer &amp; FPO CRM</h1>
      </header>
      {msg && <p className="ad-err">{msg}</p>}
      {!dealers ? (
        <p className="ad-note">Loading dealer applications...</p>
      ) : dealers.length === 0 ? (
        <EmptyState>No dealership applications yet</EmptyState>
      ) : (
        <div className="ad-table">
          <table>
            <thead>
              <tr>
                <th>Ref ID</th>
                <th>Business &amp; Owner</th>
                <th>Territory</th>
                <th>Volume</th>
                <th>Priority</th>
                <th>Stage</th>
                <th>Applied</th>
              </tr>
            </thead>
            <tbody>
              {dealers.map((d) => (
                <tr key={d.id}>
                  <td>
                    <code className="mono">{d.id}</code>
                  </td>
                  <td>
                    <b>{d.businessName}</b>
                    <br />
                    <span className="muted">
                      {d.ownerName} · {d.phone}
                    </span>
                  </td>
                  <td>
                    {d.district}, {d.state}
                    <br />
                    <span className="muted">{d.businessType}</span>
                  </td>
                  <td className="num">
                    <b>{d.monthlyVolumeMt} MT/mo</b>
                  </td>
                  <td>
                    <span className={`ad-chip ${d.priority.toLowerCase()}`}>{d.priority}</span>
                  </td>
                  <td>
                    <select
                      value={d.status}
                      onChange={(e) => void changeStatus(d.id, e.target.value)}
                      aria-label={`CRM stage for ${d.businessName}`}
                    >
                      {DEALER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="num">{formatIst(d.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function ProductsScreen({ api }: { api: ApiFn }) {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [msg, setMsg] = useState('')
  const [adding, setAdding] = useState(false)
  const [newSku, setNewSku] = useState({
    name: '',
    grade: '',
    category: 'Water-Soluble NPK',
    packSize: '1 kg',
    priceRupees: '260',
    shortLine: '',
  })

  const load = useCallback(() => {
    void api<{ products: Product[] }>('/api/admin/products')
      .then((r) => setProducts(r.products))
      .catch((e) => setMsg(e.message))
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const createSku = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg('')
    try {
      await api('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newSku,
          priceRupees: Number(newSku.priceRupees),
        }),
      })
      setAdding(false)
      setNewSku({ name: '', grade: '', category: 'Water-Soluble NPK', packSize: '1 kg', priceRupees: '260', shortLine: '' })
      load()
    } catch (err: any) {
      setMsg(err.message)
    }
  }

  const toggleActive = async (p: Product) => {
    try {
      await api(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !p.active }),
      })
      load()
    } catch (err: any) {
      setMsg(err.message)
    }
  }

  const updatePrice = async (p: Product) => {
    const raw = window.prompt(`New price in Rupees (₹) for ${p.name}:`, String(Math.round(p.price / 100)))
    if (!raw) return
    const num = Number(raw)
    if (!Number.isInteger(num) || num < 10) return
    try {
      await api(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ priceRupees: num }),
      })
      load()
    } catch (err: any) {
      setMsg(err.message)
    }
  }

  return (
    <>
      <header className="ad-head">
        <h1>Live Catalog Manager</h1>
        <button type="button" className="ad-btn" onClick={() => setAdding((a) => !a)}>
          {adding ? 'Close Form' : '+ Add Formulation'}
        </button>
      </header>
      {msg && <p className="ad-err">{msg}</p>}

      {adding && (
        <form className="ad-panel ad-new-sku" onSubmit={createSku}>
          <h2>Publish New Agro SKU</h2>
          <div className="ad-sku-grid">
            <input placeholder="Product Name (e.g. NutriPotash 00:00:50)" value={newSku.name} onChange={(e) => setNewSku({ ...newSku, name: e.target.value })} required />
            <input placeholder="Grade (e.g. 00-00-50 SOP)" value={newSku.grade} onChange={(e) => setNewSku({ ...newSku, grade: e.target.value })} required />
            <select value={newSku.category} onChange={(e) => setNewSku({ ...newSku, category: e.target.value })}>
              <option>Water-Soluble NPK</option>
              <option>Bio-Fertilizers</option>
              <option>Chelated Micronutrients</option>
              <option>Soil &amp; Growth Promoters</option>
            </select>
            <input placeholder="Pack Size (e.g. 1 kg)" value={newSku.packSize} onChange={(e) => setNewSku({ ...newSku, packSize: e.target.value })} required />
            <input type="number" placeholder="Price (₹)" value={newSku.priceRupees} onChange={(e) => setNewSku({ ...newSku, priceRupees: e.target.value })} required />
            <input placeholder="Short Agronomy Benefit" value={newSku.shortLine} onChange={(e) => setNewSku({ ...newSku, shortLine: e.target.value })} />
          </div>
          <button type="submit" className="ad-btn" style={{ marginTop: 12 }}>
            Publish Live to Storefront
          </button>
        </form>
      )}

      {!products ? (
        <p className="ad-note">Loading products...</p>
      ) : (
        <div className="ad-table">
          <table>
            <thead>
              <tr>
                <th>Formulation</th>
                <th>Category &amp; Grade</th>
                <th>Pack</th>
                <th>Live Price</th>
                <th>Storefront</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products
                .filter((p) => !p.archived)
                .map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="ad-prod-cell">
                        <img src={p.image} alt="" />
                        <div>
                          <b>{p.name}</b>
                          <br />
                          <span className="muted">{p.dripDose}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {p.category}
                      <br />
                      <code className="mono">{p.grade}</code>
                    </td>
                    <td>{p.packSize}</td>
                    <td className="num">
                      <b>{formatRupeesAdmin(p.price)}</b>
                    </td>
                    <td>
                      <span className={`ad-chip ${p.active ? 'paid' : 'cancelled'}`}>
                        {p.active ? 'VISIBLE' : 'HIDDEN'}
                      </span>
                    </td>
                    <td>
                      <div className="ad-row-acts">
                        <button type="button" className="ad-btn ghost sm" onClick={() => void updatePrice(p)}>
                          Edit Price
                        </button>
                        <button type="button" className="ad-btn ghost sm" onClick={() => void toggleActive(p)}>
                          {p.active ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function DosingPlansScreen({ api }: { api: ApiFn }) {
  const [plans, setPlans] = useState<DosingPlanRecord[] | null>(null)
  useEffect(() => {
    void api<{ dosingPlans: DosingPlanRecord[] }>('/api/admin/dosing-plans').then((r) => setPlans(r.dosingPlans))
  }, [api])

  return (
    <>
      <header className="ad-head">
        <h1>Saved Farmer Dosing Plans</h1>
      </header>
      {!plans ? (
        <p className="ad-note">Loading dosing plans...</p>
      ) : plans.length === 0 ? (
        <EmptyState>No saved farmer schedules yet</EmptyState>
      ) : (
        <div className="ad-table">
          <table>
            <thead>
              <tr>
                <th>Plan ID</th>
                <th>Farmer &amp; WhatsApp</th>
                <th>Crop &amp; Acreage</th>
                <th>Soil / Irrigation</th>
                <th>Stage</th>
                <th>Est. Season</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((pl) => (
                <tr key={pl.id}>
                  <td>
                    <code className="mono">{pl.id}</code>
                  </td>
                  <td>
                    <b>{pl.farmerName}</b>
                    <br />
                    <span className="muted">{pl.phone}</span>
                  </td>
                  <td className="num">
                    {pl.cropLabel} · <b>{pl.acres} ac</b>
                  </td>
                  <td>
                    {pl.soil} / {pl.irrigation}
                  </td>
                  <td>
                    <span className="ad-chip priority">{pl.currentStage}</span>
                  </td>
                  <td className="num">
                    <b>{formatRupeesAdmin(pl.estimatedCostPaise)}</b>
                  </td>
                  <td className="num">{formatIst(pl.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function AutomationsScreen({ api }: { api: ApiFn }) {
  const [logs, setLogs] = useState<AutomationLog[] | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    void api<{ automationLogs: AutomationLog[] }>('/api/admin/automations').then((r) => setLogs(r.automationLogs))
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const triggerTest = async () => {
    setBusy(true)
    try {
      const res = await api<{ automationLogs: AutomationLog[] }>('/api/admin/automations/test', { method: 'POST' })
      setLogs(res.automationLogs)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="ad-head">
        <h1>Live Automation Dispatch Log</h1>
        <button type="button" className="ad-btn" disabled={busy} onClick={() => void triggerTest()}>
          {busy ? 'Dispatching...' : 'Trigger Test Automation'}
        </button>
      </header>
      {!logs ? (
        <p className="ad-note">Loading automation stream...</p>
      ) : logs.length === 0 ? (
        <EmptyState>No automation triggers logged yet</EmptyState>
      ) : (
        <ul className="ad-log-list">
          {logs.map((l) => (
            <li key={l.id} className="ad-panel ad-log-item">
              <div className="ad-log-top">
                <span className="ad-chip paid">{l.eventType}</span>
                <span className="muted">{l.channel}</span>
                <span className="muted num" style={{ marginLeft: 'auto' }}>
                  {formatIst(l.createdAt)}
                </span>
              </div>
              <strong>{l.title}</strong>
              <p>{l.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
