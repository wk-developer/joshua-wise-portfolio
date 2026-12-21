export interface ShipmentInfo {
  carrier: string
  trackingNumber: string
  trackingUrl?: string
  shippedAt?: string
  deliveredAt?: string | null
}

export interface EmailOrderItem {
  name: string
  price: string
  quantity: number
  source?: 'printful' | 'printify' | 'digital'
}

interface OrderConfirmationEmailInput {
  to: string
  customerName: string
  reference: string
  items: EmailOrderItem[]
  usdTotal: number
  shippingAddress?: {
    address?: string
    city?: string
    state?: string
    zip?: string
    country?: string
  }
  siteUrl?: string
}

interface ShippingUpdateEmailInput {
  to: string
  customerName: string
  reference: string
  event: 'shipped' | 'delivered'
  shipment: ShipmentInfo
  items?: EmailOrderItem[]
  siteUrl?: string
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function resolveSiteUrl(override?: string): string {
  if (override) return override.replace(/\/$/, '')
  if (process.env.NEXT_PUBLIC_BASE_URL) return process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '')
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/$/, '')}`
  return 'https://wiseking.me'
}

async function sendResendEmail(payload: {
  to: string
  subject: string
  html: string
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim()
  if (!apiKey) {
    console.warn('[Email] RESEND_API_KEY is not configured; skipping email to', payload.to)
    return { sent: false, error: 'RESEND_API_KEY not configured' }
  }

  const from = (process.env.RESEND_FROM_EMAIL || 'Wiseking Store <orders@wiseking.me>').trim()
  const replyTo = (process.env.OWNER_ORDER_EMAIL || 'w.kdevs@gmail.com').trim()

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        reply_to: replyTo,
        subject: payload.subject,
        html: payload.html,
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('[Email] Resend API error:', response.status, errText)
      return { sent: false, error: errText }
    }

    return { sent: true }
  } catch (error: any) {
    console.error('[Email] Failed to send Resend email:', error)
    return { sent: false, error: error?.message || 'Unknown email error' }
  }
}

export async function sendOrderConfirmationEmail(input: OrderConfirmationEmailInput) {
  const siteUrl = resolveSiteUrl(input.siteUrl)
  const trackUrl = `${siteUrl}/track?ref=${encodeURIComponent(input.reference)}&email=${encodeURIComponent(input.to)}`
  const hasPhysical = input.items.some((i) => i.source !== 'digital')
  const hasDigital = input.items.some((i) => i.source === 'digital')

  const itemsRows = input.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #111827; font-size: 14px;">
          ${escapeHtml(item.name)} <span style="color: #6b7280;">&times; ${Number(item.quantity) || 1}</span>
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">
          ${escapeHtml(item.price)}
        </td>
      </tr>`
    )
    .join('')

  const addr = input.shippingAddress
  const addressLine = [addr?.address, addr?.city, addr?.state, addr?.zip, addr?.country]
    .filter(Boolean)
    .map((s) => escapeHtml(String(s)))
    .join(', ')

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f9fafb; padding: 32px 16px; color: #111827;">
    <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px;">
      <div style="font-size: 18px; font-weight: 700; margin-bottom: 4px;">Wiseking</div>
      <h1 style="font-size: 22px; font-weight: 700; margin: 16px 0 8px;">Order Confirmed</h1>
      <p style="font-size: 14px; color: #4b5563; line-height: 1.6; margin: 0 0 20px;">
        Hi ${escapeHtml(input.customerName || 'there')}, thank you for your order! We've received your payment and started processing your items.
      </p>

      <div style="background-color: #f3f4f6; border-radius: 8px; padding: 14px 16px; margin-bottom: 24px;">
        <div style="font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.04em;">Order Reference</div>
        <div style="font-size: 16px; font-weight: 700; font-family: monospace; margin-top: 4px; color: #111827;">${escapeHtml(input.reference)}</div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
        ${itemsRows}
        <tr>
          <td style="padding: 14px 0 0; font-size: 15px; font-weight: 700;">Total</td>
          <td style="padding: 14px 0 0; font-size: 15px; font-weight: 700; text-align: right;">$${Number(input.usdTotal || 0).toFixed(2)} USD</td>
        </tr>
      </table>

      ${
        hasPhysical && addressLine
          ? `<div style="margin: 20px 0; padding-top: 16px; border-top: 1px solid #e5e7eb;">
              <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase;">Shipping To</div>
              <div style="font-size: 14px; color: #374151; margin-top: 4px;">${addressLine}</div>
              <div style="font-size: 12px; color: #6b7280; margin-top: 6px;">Estimated delivery: 8–30 business days. We'll email you a carrier tracking number as soon as your package ships.</div>
            </div>`
          : ''
      }

      ${
        hasDigital
          ? `<div style="margin: 20px 0; padding: 14px 16px; background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;">
              <div style="font-size: 13px; font-weight: 600; color: #111827;">Digital Access / Coaching</div>
              <div style="font-size: 13px; color: #4b5563; margin-top: 4px;">
                If your order includes a mentorship session, book your slot here:
                <a href="https://calendly.com/mrwiseking/30min" style="color: #111827; font-weight: 600;">calendly.com/mrwiseking/30min</a>.
              </div>
            </div>`
          : ''
      }

      <div style="margin: 28px 0 12px; text-align: center;">
        <a href="${trackUrl}" style="display: inline-block; background-color: #111827; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 8px;">
          Track Your Order Live
        </a>
      </div>

      <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px;">
        Questions? Reply directly to this email or visit <a href="${siteUrl}/track" style="color: #6b7280;">${siteUrl.replace(/^https?:\/\//, '')}/track</a>.
      </p>
    </div>
  </div>`

  return sendResendEmail({
    to: input.to,
    subject: `Order Confirmed (${input.reference}) — Wiseking`,
    html,
  })
}

export async function sendShippingUpdateEmail(input: ShippingUpdateEmailInput) {
  const siteUrl = resolveSiteUrl(input.siteUrl)
  const trackUrl = `${siteUrl}/track?ref=${encodeURIComponent(input.reference)}&email=${encodeURIComponent(input.to)}`
  const isDelivered = input.event === 'delivered'
  const headline = isDelivered ? 'Your Package Has Been Delivered!' : 'Your Order Is On The Way!'
  const subtext = isDelivered
    ? `Good news, ${escapeHtml(input.customerName || 'there')}! Your order has been marked as delivered by the carrier.`
    : `Great news, ${escapeHtml(input.customerName || 'there')}! Your order has shipped and is on its way to you.`

  const carrierUpper = escapeHtml((input.shipment.carrier || 'Carrier').toUpperCase())
  const trackingNumber = escapeHtml(input.shipment.trackingNumber)
  const carrierUrl = input.shipment.trackingUrl

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f9fafb; padding: 32px 16px; color: #111827;">
    <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px;">
      <div style="font-size: 18px; font-weight: 700; margin-bottom: 4px;">Wiseking</div>
      <h1 style="font-size: 22px; font-weight: 700; margin: 16px 0 8px;">${headline}</h1>
      <p style="font-size: 14px; color: #4b5563; line-height: 1.6; margin: 0 0 20px;">
        ${subtext}
      </p>

      <div style="background-color: #f3f4f6; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
        <div style="font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.04em;">Order Reference</div>
        <div style="font-size: 14px; font-weight: 700; font-family: monospace; margin: 2px 0 12px;">${escapeHtml(input.reference)}</div>

        <div style="font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.04em;">Carrier &amp; Tracking Number</div>
        <div style="font-size: 15px; font-weight: 700; margin-top: 4px;">
          ${carrierUpper} &mdash; <span style="font-family: monospace;">${trackingNumber}</span>
        </div>
      </div>

      <div style="margin: 24px 0 12px; text-align: center;">
        ${
          carrierUrl
            ? `<a href="${escapeHtml(carrierUrl)}" style="display: inline-block; background-color: #111827; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 22px; border-radius: 8px; margin: 4px;">
                Track Package with ${carrierUpper}
              </a>`
            : ''
        }
        <a href="${trackUrl}" style="display: inline-block; background-color: #ffffff; color: #111827; border: 1px solid #d1d5db; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 22px; border-radius: 8px; margin: 4px;">
          View Order Status
        </a>
      </div>

      <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px;">
        Note: Carrier tracking links can take up to 24 hours after dispatch to show scan updates.
      </p>
    </div>
  </div>`

  return sendResendEmail({
    to: input.to,
    subject: isDelivered
      ? `Delivered: Order ${input.reference} — Wiseking`
      : `Shipped: Order ${input.reference} (${input.shipment.carrier.toUpperCase()}) — Wiseking`,
    html,
  })
}
