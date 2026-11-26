import crypto from 'node:crypto'
import nodemailer from 'nodemailer'

export function buildWhatsAppUrl(phone, text) {
  const digits = String(phone || '919845067411').replace(/\D/g, '')
  const normalized = digits.length === 10 ? `91${digits}` : digits
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
}

async function sendOptionalEmail({ to, subject, text }) {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass || !to) return false
  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass },
    })
    await transporter.sendMail({ from: user, to, subject, text })
    return true
  } catch (err) {
    console.warn('[automation] SMTP skip:', err.message)
    return false
  }
}

async function sendOptionalNtfy({ title, message }) {
  const topic = (process.env.NTFY_TOPIC || '').trim()
  if (!topic) return false
  try {
    await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
      method: 'POST',
      headers: { Title: title },
      body: message,
    })
    return true
  } catch {
    return false
  }
}

async function sendOptionalWebhook(payload) {
  const url = (process.env.AUTOMATION_WEBHOOK_URL || '').trim()
  if (!url) return false
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return true
  } catch {
    return false
  }
}

export function recordAutomation(store, { eventType, channel, title, summary, refId = null, payload = null, emailTo = null }) {
  const liveConfigured = Boolean(
    process.env.AUTOMATION_WEBHOOK_URL || process.env.NTFY_TOPIC || (process.env.SMTP_HOST && process.env.SMTP_USER),
  )

  const entry = {
    id: `AUT-${crypto.randomBytes(2).toString('hex').toUpperCase()}${Date.now().toString().slice(-3)}`,
    eventType,
    channel,
    title,
    summary,
    refId,
    status: liveConfigured ? 'DISPATCHED_LIVE' : 'EXECUTED_DEMO',
    createdAt: new Date().toISOString(),
  }

  store.automationLogs.unshift(entry)
  if (store.automationLogs.length > 250) {
    store.automationLogs = store.automationLogs.slice(0, 250)
  }

  if (liveConfigured) {
    void Promise.allSettled([
      sendOptionalNtfy({ title, message: summary }),
      sendOptionalWebhook({ ...entry, payload }),
      emailTo ? sendOptionalEmail({ to: emailTo, subject: title, text: summary }) : Promise.resolve(false),
    ])
  }

  return entry
}
