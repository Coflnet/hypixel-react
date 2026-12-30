// Typed Matomo events for the /premium page and its purchase funnel. They rely on Matomo's consent requirement:
// `requireConsent` is queued before anything else (Providers.tsx), so Matomo holds the events back and only sends
// them after the visitor consented. Nothing else receives them.
// Fire-and-forget: tracking never throws, also when Matomo is blocked.
// Event names carry `key=value` pairs and never personal data.

export const PREMIUM_PAGE_CATEGORY = 'premium page'
export const PREMIUM_FUNNEL_CATEGORY = 'premium funnel'

export type PremiumPageAction =
    | 'hero link'
    | 'explorer tab'
    | 'feature selected'
    | 'clip play'
    | 'preview opened'
    | 'premium link'
    | 'plan button'
    | 'closing cta'
    /** an action that needs a signed in account opened the sign-in dialog; `source=plan|coflcoins|slots` */
    | 'sign in prompt'
    | 'sign in dismissed'

export type PremiumFunnelAction =
    /** what the visitor's account allows, reported again when it changes; `state=signed_out|terms_needed|terms_unavailable|free|premium` */
    | 'account state'
    | 'review opened'
    | 'billing period selected'
    | 'wizard step'
    /** a visible blocker in review or the wizard, see CheckoutProblem */
    | 'checkout problem'
    | 'checkout started'
    /** a started checkout did not open the payment page (or, paid with CoflCoins, was refused) */
    | 'checkout failed'
    /** the payment arrived; purchases on a payment page report it on /success, where a reload reports it again: count visits */
    | 'purchase confirmed'
    | 'coflcoins purchase click'
    | 'slots click'

/** `reason=` of 'checkout problem' */
export type CheckoutProblem =
    | 'no_payment_option'
    | 'discount_code'
    | 'not_enough_coflcoins'
    | 'account_unavailable'
    | 'pricing_unauthorized'
    | 'sign_in_required'
    | 'sign_in_failed'
    | 'declaration_unavailable'
    | 'country_required'

export type EventDetails = Record<string, string | number | null | undefined>

export interface MatomoEvent {
    category: string
    action: string
    name?: string
}

export type MatomoQueue = { push(instruction: unknown[]): unknown }

function isPresent(value: unknown): boolean {
    return value !== undefined && value !== null && value !== ''
}

/** `step=2;tier=premium`; empty values are skipped, `;` and `=` inside values are replaced */
export function formatEventName(details: EventDetails = {}): string | undefined {
    const parts = Object.entries(details)
        .filter(([, value]) => isPresent(value))
        .map(([key, value]) => `${key}=${String(value).replace(/[;=]/g, '_')}`)
    return parts.length > 0 ? parts.join(';') : undefined
}

export function buildPremiumEvent(category: string, action: string, details: EventDetails = {}): MatomoEvent {
    const name = formatEventName(details)
    return name ? { category, action, name } : { category, action }
}

function getMatomoQueue(): MatomoQueue | undefined {
    if (typeof window === 'undefined') return undefined
    return (window as Window & { _paq?: MatomoQueue })._paq
}

/** `queue` defaults to the page's Matomo queue; the unit specs pass a fake */
export function pushMatomoEvent(event: MatomoEvent, queue: MatomoQueue | undefined = getMatomoQueue()): void {
    if (!queue || typeof queue.push !== 'function') return
    const instruction: unknown[] = ['trackEvent', event.category, event.action]
    if (event.name) instruction.push(event.name)
    try {
        queue.push(instruction)
    } catch {
        // tracking must never break the page
    }
}

export function trackPremiumPageEvent(action: PremiumPageAction, details?: EventDetails, queue?: MatomoQueue): void {
    pushMatomoEvent(buildPremiumEvent(PREMIUM_PAGE_CATEGORY, action, details), queue)
}

export function trackPremiumFunnelEvent(action: PremiumFunnelAction, details?: EventDetails, queue?: MatomoQueue): void {
    pushMatomoEvent(buildPremiumEvent(PREMIUM_FUNNEL_CATEGORY, action, details), queue)
}
