import { createCipheriv, randomBytes } from 'crypto'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export const NGN_PER_USD = 1600

const TOKEN_URL = 'https://idp.flutterwave.com/realms/flutterwave/protocol/openid-connect/token'
const LIVE_BASE_URL = 'https://f4bexperience.flutterwave.com'
const SANDBOX_BASE_URL = 'https://developersandbox-api.flutterwave.com'

const NONCE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

type TokenCache = { token: string; expiresAt: number }

let tokenCache: TokenCache | null = null

export type PaymentCustomer = {
  name: string
  email: string
  phone: string
  address?: string
  city?: string
  state?: string
  zip?: string
  country?: string
}

export type PaymentItem = {
  id: number | string
  name: string
  price: string
  image?: string
  description?: string
  quantity: number
}

export type NextAction =
  | { type: 'succeeded' }
  | { type: 'redirect'; url: string }
  | { type: 'pin' }
  | { type: 'otp' }
  | { type: 'avs' }
  | { type: 'instruction'; message: string }
  | { type: 'pending' }
  | { type: 'failed'; message: string }

export type ChargeResult = {
  reference: string
  chargeId: string
  amount: number
  currency: string
  status: string
  nextAction: NextAction
}

type StoredPayment = {
  reference: string
  chargeId?: string
  amount: number
  currency: 'NGN'
  usdTotal: number
  customer: PaymentCustomer
  items: PaymentItem[]
  status: 'pending' | 'succeeded' | 'ordered' | 'failed'
  createdAt: string
}

type FlutterwaveCharge = {
  id?: string
  amount?: number
  currency?: string
  reference?: string
  status?: string
  next_action?: {
    type?: string
    redirect_url?: { url?: string }
    payment_instruction?: { note?: string }
  }
}

export function ngnAmountFromUsd(usd: number): number {
  return Number((usd * NGN_PER_USD).toFixed(2))
}

export function usdTotalFromItems(items: PaymentItem[]): number {
  return items.reduce((total, item) => {
    const price = Number.parseFloat(String(item.price).replace(/[^0-9.]/g, ''))
    const quantity = Number(item.quantity) || 0
    if (!Number.isFinite(price) || quantity <= 0) return total
    return total + price * quantity
  }, 0)
}

export function createReference(): string {
  const stamp = Date.now().toString(36)
  const suffix = randomBytes(6).toString('hex')
  return `flw-${stamp}-${suffix}`.slice(0, 42)
}

function baseUrl(): string {
  return process.env.FLUTTERWAVE_ENV === 'sandbox' ? SANDBOX_BASE_URL : LIVE_BASE_URL
}

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not configured`)
  }
  return value
}

function createNonce(): string {
  const bytes = randomBytes(12)
  let nonce = ''
  for (let i = 0; i < 12; i++) {
    nonce += NONCE_ALPHABET[bytes[i] % NONCE_ALPHABET.length]
  }
  return nonce
}

function encryptWithNonce(plain: string, nonce: string): string {
  const key = Buffer.from(requireEnv('ENCRYPTION_KEY_FLUTTERWAVE'), 'base64')
  if (key.length !== 32) {
    throw new Error('Flutterwave encryption key must decode to 32 bytes')
  }
  if (nonce.length !== 12) {
    throw new Error('Nonce must be 12 characters')
  }

  const iv = Buffer.from(nonce, 'utf8')
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([encrypted, tag]).toString('base64')
}

async function getAccessToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.token
  }

  const clientId = requireEnv('CLIENT_ID_FLUTTERWAVE')
  const clientSecret = requireEnv('CLIENT_SECRET_FLUTTERWAVE_PUBLIC_KEY')

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'client_credentials',
  })

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.access_token) {
    tokenCache = null
    const details = data.error_description || data.error || data.message || 'Authentication failed'
    console.error('[Flutterwave Auth Error]:', data)
    throw new Error(`Flutterwave Auth Error: ${details}`)
  }

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 600) * 1000,
  }
  return tokenCache.token
}

async function flwRequest(path: string, method: string, idempotencyKey: string, body?: unknown, retried = false): Promise<any> {
  const token = await getAccessToken(retried)
  const currentBaseUrl = baseUrl()
  const response = await fetch(`${currentBaseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Trace-Id': idempotencyKey,
      'X-Idempotency-Key': idempotencyKey,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const data = await response.json().catch(() => ({}))

  if (response.status === 401 && !retried) {
    tokenCache = null
    return flwRequest(path, method, `${idempotencyKey}r`, body, true)
  }

  if (!response.ok || data.status === 'failed' || data.status === 'error') {
    console.error(`[Flutterwave API Error] ${method} ${path}:`, JSON.stringify(data, null, 2))
    const vErrors = data?.error?.validation_errors || data?.validation_errors || data?.error?.errors || data?.errors
    let validationDetails = ''

    if (vErrors && Array.isArray(vErrors)) {
      validationDetails = vErrors
        .map((e: any) => `${e.field_name || e.field || 'field'}: ${e.message || 'invalid'}`)
        .join('; ')
    } else if (vErrors && typeof vErrors === 'object') {
      validationDetails = JSON.stringify(vErrors)
    }

    const message =
      data?.error?.message ||
      data?.message ||
      data?.error_description ||
      'Flutterwave request failed'

    const finalMsg = validationDetails
      ? `${message} (${validationDetails})`
      : `${message}`

    throw new Error(finalMsg)
  }

  return data
}

function splitName(fullName: string): { first_name: string; last_name: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  const first = parts[0] || 'Customer'
  const last = parts.slice(1).join(' ') || first
  return { first_name: first, last_name: last }
}

export function parsePhone(phone: string): { country_code: string; number: string } {
  const digits = (phone || '').replace(/\D/g, '')
  let countryCode = '234'
  let national = digits

  if (digits.startsWith('234') && digits.length > 10) {
    countryCode = '234'
    national = digits.slice(3)
  } else if (digits.startsWith('0')) {
    countryCode = '234'
    national = digits.slice(1)
  } else if (digits.length > 10) {
    countryCode = digits.slice(0, digits.length - 10).padStart(3, '0').slice(-3)
    national = digits.slice(-10)
  }

  // Ensure country_code is strictly a 3-digit numeric string without +
  countryCode = countryCode.replace(/\D/g, '').padStart(3, '0').slice(-3)

  if (!national) {
    national = '8140001892'
  }

  return { country_code: countryCode, number: national }
}

function customerPayload(customer: PaymentCustomer) {
  const name = splitName(customer.name)
  const phone = parsePhone(customer.phone)

  const line1 = customer.address?.trim() || '123 Victoria Island'
  const city = customer.city?.trim() || 'Lagos'
  const state = customer.state?.trim() || 'Lagos'
  const postalCode = customer.zip?.trim() || '100001'
  const rawCountry = (customer.country || 'NG').trim().toUpperCase()
  const country = /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : 'NG'

  return {
    email: customer.email.trim(),
    name,
    phone,
    address: {
      line1,
      city,
      state,
      postal_code: postalCode,
      country,
    },
  }
}

export function nextActionFromCharge(charge: FlutterwaveCharge): NextAction {
  const status = (charge.status || '').toLowerCase()
  if (status === 'succeeded' || status === 'successful' || status === 'success') {
    return { type: 'succeeded' }
  }
  if (status === 'failed' || status === 'voided') {
    return { type: 'failed', message: 'Payment was not completed' }
  }

  const action = charge.next_action
  const type = action?.type || ''
  if (type === 'redirect_url' && action?.redirect_url?.url) {
    return { type: 'redirect', url: action.redirect_url.url }
  }
  if (type === 'requires_pin') return { type: 'pin' }
  if (type === 'requires_otp') return { type: 'otp' }
  if (type === 'requires_additional_fields') return { type: 'avs' }
  if (type === 'payment_instruction' || type === 'payment_instructions') {
    return {
      type: 'instruction',
      message: action?.payment_instruction?.note || 'Follow the payment instructions from your bank to finish this payment.',
    }
  }
  if (status === 'pending') return { type: 'pending' }
  return { type: 'pending' }
}

function chargeResult(reference: string, charge: FlutterwaveCharge, fallbackAmount: number): ChargeResult {
  return {
    reference,
    chargeId: charge.id || '',
    amount: Number(charge.amount ?? fallbackAmount),
    currency: charge.currency || 'NGN',
    status: charge.status || 'pending',
    nextAction: nextActionFromCharge(charge),
  }
}

export async function createCardCharge(input: {
  reference: string
  amount: number
  customer: PaymentCustomer
  card: { number: string; expiryMonth: string; expiryYear: string; cvv: string; cardholderName?: string }
  redirectUrl: string
}): Promise<ChargeResult> {
  const cardNumber = input.card.number.replace(/\s+/g, '')
  const expiryMonth = input.card.expiryMonth.replace(/\D/g, '').padStart(2, '0').slice(-2)
  const expiryYear = input.card.expiryYear.replace(/\D/g, '').slice(-2)
  const cvv = input.card.cvv.replace(/\D/g, '')
  const cardHolderName = (input.card.cardholderName || input.customer.name).trim()

  if (!/^\d{12,19}$/.test(cardNumber)) throw new Error('Enter a valid card number')
  if (!/^\d{2}$/.test(expiryMonth) || Number(expiryMonth) < 1 || Number(expiryMonth) > 12) {
    throw new Error('Enter a valid expiry month')
  }
  if (!/^\d{2}$/.test(expiryYear)) throw new Error('Enter a valid expiry year')
  if (!/^\d{3,4}$/.test(cvv)) throw new Error('Enter a valid CVV')

  const customer = await flwRequest('/customers', 'POST', `${input.reference}-customer`, customerPayload(input.customer))
  const customerId = customer?.data?.id
  if (!customerId) throw new Error('Flutterwave did not return a customer')

  const nonce = createNonce()
  const paymentMethod = await flwRequest('/payment-methods', 'POST', `${input.reference}-method`, {
    type: 'card',
    card: {
      nonce,
      encrypted_card_number: encryptWithNonce(cardNumber, nonce),
      encrypted_expiry_month: encryptWithNonce(expiryMonth, nonce),
      encrypted_expiry_year: encryptWithNonce(expiryYear, nonce),
      encrypted_cvv: encryptWithNonce(cvv, nonce),
    },
  })

  const paymentMethodId = paymentMethod?.data?.id
  if (!paymentMethodId) throw new Error('Flutterwave did not return a payment method')

  const charge = await flwRequest('/charges', 'POST', `${input.reference}-charge`, {
    reference: input.reference,
    amount: input.amount,
    currency: 'NGN',
    customer_id: customerId,
    payment_method_id: paymentMethodId,
    redirect_url: input.redirectUrl,
    meta: {
      card_holder_name: cardHolderName,
    },
  })

  let result = chargeResult(input.reference, charge?.data || {}, input.amount)

  if (result.nextAction.type === 'avs') {
    const address = customerPayload(input.customer).address as
      | { line1: string; line2?: string; city: string; state: string; postal_code: string; country: string }
      | undefined
    if (address) {
      result = await authorizeCharge({
        chargeId: result.chargeId,
        reference: input.reference,
        type: 'avs',
        address,
      })
    }
  }

  if (!result.chargeId) throw new Error('Flutterwave did not return a charge')
  return result
}

export async function authorizeCharge(input: {
  chargeId: string
  reference: string
  type: 'pin' | 'otp' | 'avs'
  pin?: string
  otp?: string
  address?: {
    line1: string
    line2?: string
    city: string
    state: string
    postal_code: string
    country: string
  }
}): Promise<ChargeResult> {
  let authorization: Record<string, unknown>

  if (input.type === 'pin') {
    const pin = (input.pin || '').replace(/\D/g, '')
    if (!/^\d{4,6}$/.test(pin)) throw new Error('Enter the card PIN')
    const nonce = createNonce()
    authorization = {
      type: 'pin',
      pin: { nonce, encrypted_pin: encryptWithNonce(pin, nonce) },
    }
  } else if (input.type === 'otp') {
    const code = (input.otp || '').replace(/\s+/g, '')
    if (!/^\d{4,8}$/.test(code)) throw new Error('Enter the OTP from your bank')
    authorization = { type: 'otp', otp: { code } }
  } else {
    if (!input.address) throw new Error('A billing address is required to continue')
    authorization = { type: 'avs', avs: { address: input.address } }
  }

  const idempotencyKey = `${input.reference}-${input.type}-${Date.now().toString(36)}`.slice(0, 255)
  const charge = await flwRequest(`/charges/${input.chargeId}`, 'PUT', idempotencyKey, { authorization })
  return chargeResult(input.reference, charge?.data || {}, 0)
}

export async function fetchCharge(chargeId: string): Promise<FlutterwaveCharge> {
  const data = await flwRequest(`/charges/${chargeId}`, 'GET', `verify-${chargeId}`.slice(0, 255))
  return data?.data || {}
}

export async function savePayment(payment: StoredPayment): Promise<void> {
  await setDoc(doc(db, 'payments', payment.reference), payment)
}

export async function getPayment(reference: string): Promise<StoredPayment | null> {
  const snapshot = await getDoc(doc(db, 'payments', reference))
  if (!snapshot.exists()) return null
  return snapshot.data() as StoredPayment
}

export function amountsMatch(actual: number, expected: number): boolean {
  return Math.abs(actual - expected) < 0.02
}
