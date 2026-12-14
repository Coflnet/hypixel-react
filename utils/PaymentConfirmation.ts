import type { CoinTransaction } from '../api/_generated/skyApi.schemas'
import type { PlaySubscriptionSlug } from './PlaySubscriptions'

/** the success page's url parameter with the server time (ms) the buyer returned from the payment provider; it survives a reload */
export const RETURNED_AT_PARAM = 'returnedAt'

/** Allow a webhook to arrive shortly before the provider redirects the buyer. */
export const RECENT_CREDIT_MS = 2 * 60 * 1000

/** after this long without a confirmation the page explains that some payment methods take longer */
export const SLOW_CONFIRMATION_MS = 60 * 1000

/**
 * The provider products a payment is credited with: Stripe `s_`, PayPal `p_`, Lemon Squeezy and subscription plans `l_`, CoinGate
 * `c_`, Google Play `ps_`. Other credits (refunds, ad, advent and referral rewards, transfers) are `custom` products without one.
 */
const PAYMENT_PRODUCT = /^(s|p|l|c|ps)_/

/** what the return url tells about the purchase; only PayPal appends ids (Stripe, Lemon Squeezy and CoinGate return to the bare url) */
export type PurchaseReturn = 'paypalSubscription' | 'paypalOrder' | 'unknown'

/** PayPal appends `subscription_id` (with `ba_token` and `token`) to a subscription's return url, an order's id as `token` */
export function getPurchaseReturn(search: string): PurchaseReturn {
    const params = new URLSearchParams(search)
    // ba_token (a billing agreement) only comes with a subscription, also should PayPal ever leave out subscription_id
    if (params.get('subscription_id')?.trim() || params.get('ba_token')?.trim()) return 'paypalSubscription'
    if (params.get('token')?.trim()) return 'paypalOrder'
    return 'unknown'
}

const PAYPAL_ORDER_ID = /^[A-Z0-9]{5,40}$/
const PAYPAL_SUBSCRIPTION_ID = /^I-[A-Za-z0-9]{5,60}$/
const STRIPE_SESSION_ID = /^cs_[A-Za-z0-9_]{5,120}$/

/** Only validated provider IDs may be put in a request path or quoted to support. */
export function getAttemptReference(search: string, hash = ''): string | null {
    if (hash.startsWith('#billing_')) return null
    const params = new URLSearchParams(search)
    const subscription = params.get('subscription_id')?.trim() ?? ''
    const session = params.get('session_id')?.trim() ?? ''
    const order = params.get('token')?.trim() ?? ''
    // PayPal also sends a billing agreement token on subscription returns.
    if (subscription || params.has('ba_token')) return PAYPAL_SUBSCRIPTION_ID.test(subscription) ? subscription : null
    if (params.has('session_id')) return STRIPE_SESSION_ID.test(session) ? session : null
    return PAYPAL_ORDER_ID.test(order) ? order : null
}

/** the server's time of a response from its `Date` header, the device's `deviceNow` without a readable one */
export function getServerNow(dateHeader: string | null | undefined, deviceNow: number): number {
    const serverNow = dateHeader ? new Date(dateHeader).getTime() : NaN
    return Number.isNaN(serverNow) ? deviceNow : serverNow
}

/**
 * The server time of the return: the url's (a reload), otherwise the device's page load (`loadedAt`) moved onto the server clock
 * by the offset of a response the server sent at `serverNow` and the device received at `deviceNow`. Never after `serverNow`.
 */
export function getServerReturnedAt(urlValue: string | null | undefined, loadedAt: number, serverNow: number, deviceNow: number): number {
    const fromUrl = Number(urlValue)
    if (urlValue && Number.isSafeInteger(fromUrl) && fromUrl > 0) return Math.min(fromUrl, serverNow)
    return Math.min(loadedAt + serverNow - deviceNow, serverNow)
}

/** a server timestamp in ms; timestamps without a zone are UTC */
export function parseServerTime(value: string | null | undefined): number {
    if (!value) return NaN
    const zoned = /(Z|[+-]\d{2}:?\d{2})$/i.test(value)
    return new Date(zoned ? value : `${value}Z`).getTime()
}

function isPaymentCredit(transaction: CoinTransaction): boolean {
    return transaction.amount > 0 && PAYMENT_PRODUCT.test(transaction.productId ?? '')
}

function getTransactionKey(transaction: CoinTransaction): string {
    return `${transaction.reference ?? ''}|${transaction.timeStamp}|${transaction.amount}`
}

/** the keys of the payment credits the first lookup found, so later lookups recognise a new one whatever any clock says */
export function getCreditKeys(transactions: CoinTransaction[]): string[] {
    return transactions.filter(isPaymentCredit).map(getTransactionKey)
}

export interface PurchaseLookup {
    /** the server time of the return */
    returnedAt: number
    /** the credit keys of the first lookup, null on the first lookup itself */
    baseline: string[] | null
    purchase: PurchaseReturn
    playSubscription?: PlaySubscriptionSlug
}

export function hasRecentPaymentCredit(transactions: CoinTransaction[], lookup: PurchaseLookup): boolean {
    return transactions.some(credit => isPaymentCredit(credit) && fitsReturn(credit, lookup) && isNewCredit(credit, lookup))
}

function fitsReturn(credit: CoinTransaction, { playSubscription, purchase }: PurchaseLookup): boolean {
    if (playSubscription) return credit.productId === playSubscription && credit.reference?.startsWith('googleplay-order-') === true
    if (purchase === 'paypalSubscription') return credit.reference?.startsWith('paypal-sale-') === true
    if (purchase === 'paypalOrder') return credit.productId?.startsWith('p_') === true
    return true
}

function isNewCredit(credit: CoinTransaction, { returnedAt, baseline }: PurchaseLookup): boolean {
    if (baseline !== null) return !baseline.includes(getTransactionKey(credit))
    return parseServerTime(credit.timeStamp) >= returnedAt - RECENT_CREDIT_MS
}

/** how long to wait before the next lookup, `elapsedMs` after the page loaded: often while most payments confirm, then less often */
export function getPollDelay(elapsedMs: number): number {
    if (elapsedMs < SLOW_CONFIRMATION_MS) return 3_000
    if (elapsedMs < 5 * 60 * 1000) return 10_000
    return 30_000
}
