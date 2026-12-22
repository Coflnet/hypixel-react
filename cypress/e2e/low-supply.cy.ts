export {}

const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoiY3lwcmVzc0BleGFtcGxlLmNvbSIsIm5hbWUiOiJDeXByZXNzIn0.signature'
const path = '**/api/auctions/supply/low'
const headers = { 'access-control-allow-origin': Cypress.config('baseUrl') || '', 'content-type': 'application/json' }
const listing = { tag: 'CYPRESS_LOW_SUPPLY_SAMPLE', supply: 4, median: 5000000, volume: 2 }

function signIn(window: Cypress.AUTWindow) {
    class AuthenticatedSocket {
        static OPEN = 1
        readyState = AuthenticatedSocket.OPEN
        onopen: ((event: Event) => void) | null = null
        onmessage: ((event: MessageEvent) => void) | null = null

        constructor() {
            window.setTimeout(() => this.onopen?.(new window.Event('open')), 0)
        }

        send(value: string) {
            const { type, mId } = JSON.parse(value)
            const data = JSON.stringify(type === 'loginWithToken' ? googleToken : '')
            window.setTimeout(() => this.onmessage?.(new window.MessageEvent('message', { data: JSON.stringify({ type, mId, data }) })), 0)
        }

        close() {}
    }

    window.WebSocket = new Proxy(window.WebSocket, {
        construct(original, args) {
            return new URL(args[0], window.location.href).pathname.endsWith('/_next/webpack-hmr')
                ? Reflect.construct(original, args)
                : new AuthenticatedSocket()
        }
    })
    window.localStorage.setItem('googleId', googleToken)
}

describe('Low-supply items', () => {
    beforeEach(() => {
        cy.intercept('OPTIONS', path, {
            statusCode: 204,
            headers: { ...headers, 'access-control-allow-methods': 'GET', 'access-control-allow-headers': 'googletoken' }
        })
        cy.intercept('GET', '**/api/user/terms*', { required: false })
        cy.intercept('GET', '**/api/referral/info*', { oldInfo: {} })
        cy.intercept('POST', '**/api/premium/user/owns', {})
        cy.intercept('GET', '**/preScript.js', { body: '', headers: { 'content-type': 'application/javascript' } })
        cy.intercept('GET', 'https://accounts.google.com/gsi/client*', {
            headers: { 'content-type': 'application/javascript' },
            body: 'window.google = { accounts: { id: { initialize() {}, renderButton() {}, prompt() {}, cancel() {} } } }'
        })
    })

    it('serves a public shell and leaves the listing request idle until sign-in', () => {
        cy.intercept('GET', path, { headers, body: [listing] }).as('listing')
        cy.request('/lowSupply').its('body').should('not.include', listing.tag).and('not.include', 'lowSupplyItems')
        cy.visit('/lowSupply')
        cy.contains('Sign in with a Premium or Premium+ account').should('be.visible')
        cy.get('@listing.all').should('have.length', 0)
        cy.contains('Cypress Low Supply Sample').should('not.exist')
    })

    it('renders the listing only after the authenticated API response', () => {
        cy.intercept('GET', path, { headers, body: [listing] }).as('listing')
        cy.visit('/lowSupply', { onBeforeLoad: signIn })
        cy.wait('@listing').its('request.headers.googletoken').should('equal', googleToken)
        cy.contains('Cypress Low Supply Sample').should('be.visible')
    })

    it('shows the upgrade link when the API denies access', () => {
        cy.intercept('GET', path, { statusCode: 403, headers, body: { slug: 'premium_required' } }).as('denied')
        cy.visit('/lowSupply', { onBeforeLoad: signIn })
        cy.wait('@denied')
        cy.contains('a', 'Premium or Premium+').should('have.attr', 'href', '/premium')
        cy.contains('Cypress Low Supply Sample').should('not.exist')
    })
})
