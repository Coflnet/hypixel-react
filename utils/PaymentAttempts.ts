import type { PaymentAttemptStatus } from '../api/_generated/skyApi.schemas'
import { parseServerTime } from './PaymentConfirmation'

export interface FailureText {
    message: string
    hint: string
}

const DECLINED: FailureText = { message: 'Declined by your bank or payment provider.', hint: 'Contact them or use another payment method.' }

const FAILURE_TEXTS: Record<string, FailureText> = {
    Declined: DECLINED,
    InsufficientFunds: { message: 'Not enough funds or a spending limit was reached.', hint: 'Top up the account or use another card.' },
    CardExpired: { message: 'The card has expired.', hint: 'Use a valid card.' },
    IncorrectDetails: { message: 'The card details were incorrect.', hint: 'Check the card number, expiry date and CVC.' },
    AuthenticationFailed: { message: 'The bank confirmation (3-D Secure) was not completed.', hint: 'Confirm the payment in your bank app, then try again.' },
    PaymentMethodNotSupported: { message: "This payment method can't be used for this purchase.", hint: 'Choose another card or funding source.' },
    TryAgainLater: { message: 'The payment provider had a temporary problem.', hint: 'Try again in a few minutes.' },
    PurchaseLimitReached: { message: 'The purchase limit was reached.', hint: 'Try again tomorrow or contact support.' },
    CryptoUnderpaid: { message: 'The crypto payment was underpaid or invalid.', hint: 'Contact support with the reference.' },
    CheckoutExpired: { message: 'The checkout expired.', hint: 'Start a new purchase.' },
    ProviderError: { message: 'Something went wrong on our side.', hint: 'You were not at fault — contact support with the reference.' }
}

const CANCELED: FailureText = { message: 'The payment was canceled.', hint: 'Start a new purchase if you still want it.' }

const REFUNDED: FailureText = {
    message: 'Your payment has been refunded to your original payment method.',
    hint: "Contact support with the reference if the refund doesn't arrive."
}

const REFUNDING: FailureText = {
    message: 'Your payment was received but the purchase could not be completed. The payment will be refunded to your original payment method.',
    hint: "Refunds can take a few days to show up. Contact support with the reference if it doesn't arrive."
}

/** a country's English name from its ISO code; the value itself when it is no code the runtime knows */
export function getCountryName(country: string | null | undefined): string | null {
    const value = country?.trim()
    if (!value) return null
    try {
        return new Intl.DisplayNames(['en'], { type: 'region' }).of(value.toUpperCase()) ?? value
    } catch {
        return value
    }
}

function getCountryNotSupportedText(country: string | null | undefined): FailureText {
    return { message: `We can't sell to ${getCountryName(country) ?? 'your region'} with this payment method.`, hint: 'Try another payment method.' }
}

/** the buyer-facing text of a failure reason; a missing or unknown one reads like a plain decline */
export function getFailureText(reason: string | null | undefined, country?: string | null): FailureText {
    if (reason === 'CountryNotSupported') return getCountryNotSupportedText(country)
    return (reason ? FAILURE_TEXTS[reason] : undefined) ?? DECLINED
}

export type AttemptOutcome = 'confirmed' | 'rejected' | 'refund' | 'actionRequired' | 'pending'

/** what an attempt's state means for the page: only known states decide, a missing or unknown one keeps waiting */
export function getAttemptOutcome(state: string | null | undefined): AttemptOutcome {
    switch (state) {
        case 'Succeeded':
            return 'confirmed'
        case 'Failed':
        case 'Expired':
        case 'Canceled':
            return 'rejected'
        case 'RefundPending':
        case 'Refunded':
            return 'refund'
        case 'ActionRequired':
            return 'actionRequired'
        default:
            return 'pending'
    }
}

/** the text of an attempt that ended without a purchase; a canceled or expired attempt without a reason of its own says so */
export function getAttemptText(attempt: Pick<PaymentAttemptStatus, 'state' | 'reason' | 'country'>): FailureText {
    if (attempt.state === 'RefundPending') return REFUNDING
    if (attempt.state === 'Refunded') return REFUNDED
    const unspecific = !attempt.reason || attempt.reason === 'Unknown'
    if (attempt.state === 'Canceled' && unspecific) return CANCELED
    if (attempt.state === 'Expired' && unspecific) return FAILURE_TEXTS.CheckoutExpired
    return getFailureText(attempt.reason, attempt.country)
}

/** what the buyer is told about the attempt in `ActionRequired`: the provider waits for the buyer */
export const ACTION_REQUIRED_MESSAGE = 'Your bank or PayPal needs a confirmation step from you before the payment can go through. Please complete it there.'

/** whether the buyer can start the purchase again from the page (a final failure, not a refund) */
export function canTryAgain(state: string | null | undefined): boolean {
    return getAttemptOutcome(state) === 'rejected'
}

const STATE_LABELS: Record<string, string> = {
    Started: 'Started',
    Processing: 'Processing',
    ActionRequired: 'Confirmation needed',
    Succeeded: 'Paid',
    Failed: 'Failed',
    Expired: 'Expired',
    Canceled: 'Canceled',
    RefundPending: 'Being refunded',
    Refunded: 'Refunded'
}

/** the short state of an attempt for a list; a missing or unknown state reads as processing */
export function getStateLabel(state: string | null | undefined): string {
    return (state ? STATE_LABELS[state] : undefined) ?? 'Processing'
}

export interface ManageLink {
    href: string
    label: string
}

const PAYPAL_AUTOPAY = 'https://www.paypal.com/myaccount/autopay/'
const PLAY_SUBSCRIPTIONS = 'https://play.google.com/store/account/subscriptions'

/** where the buyer fixes the payment method of a subscription whose renewal failed; null where only support can (Stripe, Lemon Squeezy) */
export function getPaymentMethodLink(provider: string | null | undefined): ManageLink | null {
    switch (provider?.toLowerCase()) {
        case 'paypal':
            return { href: PAYPAL_AUTOPAY, label: 'Manage in PayPal' }
        case 'googleplay':
            return { href: PLAY_SUBSCRIPTIONS, label: 'Manage in Google Play' }
        default:
            return null
    }
}

export interface AttemptFailure extends FailureText {
    title: string
    /** the buyer can start the purchase again */
    canRetry: boolean
    /** no later success can follow (expired, canceled, refund); a plain failure may still be retried past inside the checkout */
    final: boolean
}

export type AttemptReading =
    | { status: 'waiting'; actionRequired?: boolean }
    | { status: 'confirmed' }
    | { status: 'rejected'; rejection: AttemptFailure }

function matchesCheckout(attempt: PaymentAttemptStatus | null | undefined, reference: string | null): attempt is PaymentAttemptStatus {
    if (!reference || attempt?.reference !== reference || attempt.kind === 'SubscriptionRenewal') return false
    const provider = reference.startsWith('cs_') ? 'stripe' : 'paypal'
    return !attempt.provider || attempt.provider.toLowerCase() === provider
}

export function readAttempt(attempt: PaymentAttemptStatus | null | undefined, reference: string | null, returnedAt: number): AttemptReading {
    if (!matchesCheckout(attempt, reference)) return { status: 'waiting' }
    const outcome = getAttemptOutcome(attempt.state)
    if (outcome === 'confirmed') return { status: 'confirmed' }
    if (outcome === 'actionRequired') return { status: 'waiting', actionRequired: true }
    if (outcome === 'pending') return { status: 'waiting' }
    // A Stripe success redirect can arrive before the webhook clears a previous decline in the same checkout.
    if (attempt.state === 'Failed' && reference?.startsWith('cs_') && parseServerTime(attempt.updatedAt) < returnedAt) {
        return { status: 'waiting' }
    }
    let title = 'Payment not completed'
    if (attempt.state === 'RefundPending') title = 'Payment will be refunded'
    if (attempt.state === 'Refunded') title = 'Payment refunded'
    return {
        status: 'rejected',
        rejection: {
            ...getAttemptText(attempt),
            title,
            canRetry: canTryAgain(attempt.state),
            final: attempt.state !== 'Failed'
        }
    }
}

/** whether the page keeps looking: while waiting and after a failure that is not final */
export function keepsPolling(status: string | undefined, failureIsFinal: boolean | undefined): boolean {
    return status === undefined || status === 'waiting' || (status === 'rejected' && failureIsFinal !== true)
}
