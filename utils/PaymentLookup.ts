import type { getApiPremiumPaymentsReferenceResponse, getApiPremiumTransactionsResponse } from '../api/_generated/skyApi'
import { readAttempt, type AttemptFailure } from './PaymentAttempts'
import { hasRecentPaymentCredit, type PurchaseLookup } from './PaymentConfirmation'

export interface LookupData {
    status: 'waiting' | 'confirmed' | 'loggedOut' | 'rejected'
    returnedAt: number | null
    rejection?: AttemptFailure
    actionRequired?: boolean
}

/** Null falls back to credit matching for PayPal. A named Stripe session must match the attempt. */
export function lookUpAttempt(response: getApiPremiumPaymentsReferenceResponse, reference: string, returnedAt: number): LookupData | null {
    const { status } = response
    if (status !== 200 && !reference.startsWith('cs_')) return null
    if (status === 401 || status === 403) return { status: 'loggedOut', returnedAt: null }
    if (status !== 200) return { status: 'waiting', returnedAt }
    return { ...readAttempt(response.data, reference, returnedAt), returnedAt }
}

export function lookUpCredit(response: getApiPremiumTransactionsResponse, lookup: PurchaseLookup): LookupData {
    if (response.status === 401 || response.status === 403) return { status: 'loggedOut', returnedAt: null }
    if (response.status !== 200 || !Array.isArray(response.data)) return { status: 'waiting', returnedAt: null }
    const confirmed = hasRecentPaymentCredit(response.data, lookup)
    return { status: confirmed ? 'confirmed' : 'waiting', returnedAt: lookup.returnedAt }
}
