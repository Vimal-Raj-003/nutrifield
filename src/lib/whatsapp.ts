const DEFAULT_WHATSAPP_NUMBER = '919842204410'

export function buildWhatsAppUrl(phone: string, text: string) {
  const digits = String(phone || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '')
  const normalized = digits.length === 10 ? `91${digits}` : digits || DEFAULT_WHATSAPP_NUMBER
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
}
