import { getBazaarHistoryYears } from '../../utils/DataHistory'
import type { CyHttpMessages, StaticResponse } from 'cypress/types/net-stubbing'

export const BAZAAR_ARCHIVE_BULLET = `Archive, CSV exports and about ${getBazaarHistoryYears()} years of bazaar data`

/** documentation screenshots cost seconds each: run with `--env screenshots=true` to take them */
export const SCREENSHOTS = Boolean(Cypress.env('screenshots'))

// A cold browser cache once per spec; clearing it before every test only makes every page load refetch all chunks.
before(() => {
    cy.then(() => Cypress.automation('remote:debugger:protocol', { command: 'Network.clearBrowserCache' }))
})

beforeEach(() => {
    cy.intercept('GET', '**/api/premium/slots', { body: [] })
    // Until the backend offers Stripe and PayPal the checkout keeps the single Lemon Squeezy button without a promotion.
    cy.intercept('GET', '**/api/premium/subscription/providers*', { statusCode: 404, body: {} })
    cy.intercept('GET', '**/api/premium/discount/auto*', { statusCode: 204 })
    // the visitor's country (SkyApi reads Cloudflare's); tests of another country stub it again
    cy.intercept('GET', '**/api/premium/country', { body: { country: 'DE' } })
    // Advancing the checkout clock also runs the background cache-version check.
    // Stub it on both localhost (remote commands) and 127.0.0.1 (relative commands).
    cy.intercept('GET', '**/command/version/**', { body: 'cypress-version' })
    // Analytics, push notifications and remote images are outside these purchase/account scenarios.
    cy.intercept('GET', 'https://track.coflnet.com/matomo.js*', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.intercept('GET', 'https://accounts.google.com/gsi/client*', {
        headers: { 'content-type': 'application/javascript' },
        body: `window.google = { accounts: { id: {
            initialize(options) { this.options = options },
            renderButton(container) {
                const button = document.createElement('button');
                button.textContent = 'Confirm Google identity';
                button.onclick = () => this.options.callback({ credential: '${googleToken}' });
                container.appendChild(button);
            }, prompt() {}, cancel() {}
        } } };`
    })
    cy.intercept('GET', '**/preScript.js', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.intercept({ resourceType: 'image', url: /^https:\/\// }, {
        headers: { 'content-type': 'image/svg+xml' }, body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
    })
})

export const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoiY3lwcmVzc0BleGFtcGxlLmNvbSIsIm5hbWUiOiJDeXByZXNzIn0.signature'

export const OPTION_TITLE = '[data-testid="wizard-option-title"]'

/** the title of a wizard option row; clicking it clicks its row like a pointer would */
/** ticks the early start declaration of the open checkout; its payment buttons stay disabled until then */
export function confirmDeclaration() {
    cy.get('[data-testid="purchase-declaration"] input[type="checkbox"]').check()
}

export function wizardOption(title: string | RegExp) {
    return cy.get('#buyPremium').contains(OPTION_TITLE, title)
}

export interface StubResponse {
    statusCode?: number
    body?: unknown
    delay?: number
    forceNetworkError?: boolean
}

export function installAuthenticatedWebSocket(window: Cypress.AUTWindow) {
    class AuthenticatedWebSocket {
        static OPEN = 1
        readyState = AuthenticatedWebSocket.OPEN
        onopen: ((event: Event) => void) | null = null
        onclose: ((event: CloseEvent) => void) | null = null
        onerror: ((event: Event) => void) | null = null
        onmessage: ((event: MessageEvent) => void) | null = null

        constructor() {
            window.setTimeout(() => this.onopen?.(new Event('open')), 0)
        }

        send(value: string) {
            const request = JSON.parse(value)
            const response = request.type === 'loginWithToken' ? googleToken : request.type === 'getCoflBalance' ? '30000' : ''
            window.setTimeout(() => {
                this.onmessage?.(
                    new MessageEvent('message', {
                        data: JSON.stringify({ mId: request.mId, type: request.type, data: JSON.stringify(response), maxAge: 0 })
                    })
                )
            }, 0)
        }

        // Next's dev HMR client registers listeners on the replaced WebSocket too
        addEventListener() {}
        removeEventListener() {}
        close() {}
    }

    window.WebSocket = AuthenticatedWebSocket as unknown as typeof WebSocket
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.localStorage.setItem('googleId', googleToken)
    window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
}

export function visitAuthenticatedPage(path = '/account', setup?: (window: Cypress.AUTWindow) => void) {
    cy.intercept('GET', '**/api/user/terms*', {
        statusCode: 200,
        body: {
            required: false,
            canContinueWithoutAccepting: true,
            canStartNewContract: true,
            agreementId: 'test-agreement',
            agreementHash: 'test-hash',
            agreementUrl: '/terms',
            version: 'test-version',
            hash: 'test-hash',
            englishUrl: '/terms/en',
            germanUrl: '/terms/de',
            documents: [],
            premiumPurchaseDeclaration: { version: 'test-declaration', locale: 'en', text: 'Start my purchased access immediately.', sha256: 'test-hash' }
        }
    })
    cy.intercept('GET', '**/api/premium/transactions', { statusCode: 200, body: [] })
    cy.visit(path, {
        onBeforeLoad(window) {
            installAuthenticatedWebSocket(window)
            setup?.(window)
        }
    })
}

export function stubProducts(response: StubResponse = { statusCode: 200, body: {} }) {
    cy.intercept('POST', '**/api/premium/user/owns', response).as('products')
}

export function stubSubscriptions(response: StubResponse) {
    cy.intercept('GET', '**/api/premium/subscription', response).as('subscriptions')
}

/** holds the answers of intercepted requests until `release()`, so a test can look at the loading state without a fixed delay */
export function responseGate() {
    const waiting: Array<() => void> = []
    let open = false
    return {
        hold: (request: CyHttpMessages.IncomingHttpRequest, response: StaticResponse) => {
            if (open) return request.reply(response)
            return new Promise<void>(resolve => waiting.push(() => { request.reply(response); resolve() }))
        },
        release: () => cy.then(() => {
            open = true
            waiting.splice(0).forEach(answer => answer())
        })
    }
}

export const activeSubscription = {
    externalId: 'active-subscription',
    endsAt: null,
    productName: 'premium_plus',
    paymentAmount: 499,
    renewsAt: '2099-02-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z'
}

export const slotCatalog = [
    { slug: 'premium-slots', slotTier: 'premium', slotCount: 1, cost: 1800, ownershipSeconds: 2592000 },
    { slug: 'premium-slots-4', slotTier: 'premium', slotCount: 4, cost: 6000, ownershipSeconds: 2592000 },
    { slug: 'premium_plus-slot-weeks', slotTier: 'premium_plus', slotCount: 1, cost: 9000, ownershipSeconds: 2419200 },
    { slug: 'premium_plus-slots-4', slotTier: 'premium_plus', slotCount: 4, cost: 27000, ownershipSeconds: 2419200 },
    { slug: 'l_premium-slots', slotTier: 'premium', slotCount: 1, cost: 1800, ownershipSeconds: 2419200 },
    { slug: 'l_prem_plus-slots', slotTier: 'premium_plus', slotCount: 1, cost: 8500, ownershipSeconds: 2419200 },
    { slug: 'l_premium-slots-4', slotTier: 'premium', slotCount: 4, cost: 7200, ownershipSeconds: 2419200 },
    { slug: 'l_prem_plus-slots-4', slotTier: 'premium_plus', slotCount: 4, cost: 27000, ownershipSeconds: 2419200 }
]

export function slotPricing() {
    return {
        products: [['l_premium-slots', 9.69], ['l_prem_plus-slots', 35.69], ['l_premium-slots-4', 29.69], ['l_prem_plus-slots-4', 99.69]].map(([slug, amount]) => ({
            productSlug: slug, providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: Number(amount), discountedPrice: Number(amount) }]
        }))
    }
}

export const blackFriday = {
    code: 'BF2026',
    name: 'Black Friday',
    amountType: 'percent',
    amount: 50,
    periodAmounts: { 4: 25, 13: 50, 52: 50 },
    duration: 'once',
    startsAt: '2026-11-01T00:00:00Z',
    expiresAt: '2099-11-30T23:59:59Z',
    providers: ['stripe', 'paypal']
}

export const blackFridayCode = { ...blackFriday, isValid: true, isLimitedToProducts: false, isSubscriptionOnly: true, durationInMonths: 0 }

export const directProviders = [{ provider: 'stripe', mode: 'direct' }, { provider: 'paypal', mode: 'direct' }]

/** `@providers` is every providers request, `@checkoutProviders` only the checkout's (for a product; the sale banner asks for the whole country) */
export function stubProviders(body: unknown, statusCode = 200) {
    cy.intercept('GET', '**/api/premium/subscription/providers*', { statusCode, body }).as('providers')
    // passes the request on to the stub above, so @providers keeps seeing it
    cy.intercept({ method: 'GET', url: '**/api/premium/subscription/providers*', query: { productSlug: /.+/ } }, () => undefined).as('checkoutProviders')
}

export function stubPromotion() {
    cy.intercept('GET', '**/api/premium/discount/auto*', { body: blackFriday }).as('promotion')
    cy.intercept('GET', '**/api/discount/BF2026*', { body: blackFridayCode }).as('promotionCode')
}
