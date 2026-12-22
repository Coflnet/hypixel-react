export {}

const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoiY3lwcmVzc0BleGFtcGxlLmNvbSIsIm5hbWUiOiJDeXByZXNzIn0.signature'
const daySeconds = 24 * 60 * 60
const webhookUrl = 'https://discord.com/api/webhooks/123/cypress'

function installAuthenticatedWebSocket(window: Cypress.AUTWindow) {
    class AuthenticatedWebSocket {
        static OPEN = 1
        readyState = AuthenticatedWebSocket.OPEN
        onopen: ((event: Event) => void) | null = null
        onmessage: ((event: MessageEvent) => void) | null = null

        constructor() {
            window.setTimeout(() => this.onopen?.(new Event('open')), 0)
        }

        send(value: string) {
            const request = JSON.parse(value)
            const data = JSON.stringify(request.type === 'loginWithToken' ? googleToken : '')
            window.setTimeout(() => this.onmessage?.(new MessageEvent('message', { data: JSON.stringify({ mId: request.mId, type: request.type, data, maxAge: 0 }) })), 0)
        }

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

function visitArchive(product: string, query = '') {
    cy.intercept('POST', '**/api/premium/user/owns', { body: { [product]: { expiresAt: '2099-12-31T00:00:00Z' } } })
    cy.visit(`/item/GYROKINETIC_WAND/archive${query}`, { onBeforeLoad: installAuthenticatedWebSocket })
}

function stubSearch(pages: number[], auctionsPerPage = 12) {
    cy.intercept('GET', '**/api/auctions/tag/GYROKINETIC_WAND/archive/overview*', request => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        pages.push(page)
        const auctions = Array.from({ length: auctionsPerPage }, (_, index) => ({
            uuid: `${page}-${index}`, price: 1000, seller: 'f'.repeat(32), playerName: 'Seller', end: '2026-01-01T00:00:00Z'
        }))
        request.reply({ body: { queryStatus: 'Success', auctions } })
    }).as('search')
}

function startExport() {
    cy.contains('button', 'Export Data').click()
    cy.get('input[placeholder^="Discord Webhook Url"]').type(webhookUrl)
    cy.contains('button', 'Start Export').click()
    cy.contains('button', 'Confirm').click()
}

/** Clicks the manual load button unless the infinite scroll already replaced it while loading pages on its own */
function clickLoadMore() {
    cy.get('body').then(body => {
        body.find('button:contains("manually load new data")').get(0)?.click()
    })
}

/** Loads pages until `lastPage` is shown */
function loadPagesUpTo(lastPage: number, page = 1) {
    cy.get(`a[href="/auction/${page}-11"]`).should('exist')
    if (page === lastPage) return
    clickLoadMore()
    loadPagesUpTo(lastPage, page + 1)
}

function expectOldestDate(endAfter: unknown, days: number) {
    const age = Date.now() / 1000 - Number(endAfter)
    expect(String(endAfter)).to.match(/^\d{10}$/)
    expect(age, 'age of EndAfter in seconds').to.be.within(days * daySeconds - 120, days * daySeconds + 60)
}

beforeEach(() => {
    cy.intercept('GET', '**/command/version/**', { body: 'cypress-version' })
    cy.intercept('GET', 'https://track.coflnet.com/matomo.js*', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.intercept('GET', '**/preScript.js', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.intercept('GET', 'https://accounts.google.com/gsi/client*', {
        headers: { 'content-type': 'application/javascript' },
        body: 'window.google = { accounts: { id: { initialize() {}, renderButton() {}, prompt() {}, cancel() {} } } };'
    })
    cy.intercept({ resourceType: 'image', url: /^https:\/\// }, {
        headers: { 'content-type': 'image/svg+xml' }, body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
    })
    cy.intercept('GET', '**/api/user/terms*', { body: { required: false, canContinueWithoutAccepting: true, documents: [] } })
    cy.intercept('GET', '**/api/premium/subscription', { body: [] })
    cy.intercept('GET', '**/api/filter/options*', { body: [] })
    cy.intercept('GET', '**/command/flipFilters/**', { body: [] })
})

describe('Item archive access', () => {
    it('limits Premium searches and exports to the last 30 days, also after the page was left open', () => {
        stubSearch([], 1)
        cy.intercept('POST', '**/api/auctions/tag/GYROKINETIC_WAND/archive/export', { statusCode: 200 }).as('export')
        cy.intercept('GET', '**/api/filter/options*', { body: [{ name: 'endAfter', options: ['1', '2'], type: 1, longType: 'Equal', description: null }] })
        visitArchive('premium', '?endAfter=1')
        cy.contains('Premium includes the last 30 days').should('be.visible')
        cy.window().then(window => {
            const timeZone = window.Intl.DateTimeFormat().resolvedOptions().timeZone
            cy.contains(`Dates and times on this page are in your time zone (${timeZone}).`).should('be.visible')
        })

        cy.contains('button', 'Search').click()
        cy.wait('@search').then(({ request }) => {
            const params = new URL(request.url).searchParams
            const dateKeys = Array.from(params.keys()).filter(key => /^end(after|before)$/i.test(key))
            expect(dateKeys).to.have.members(['EndAfter', 'EndBefore'])
            expect(params.get('EndBefore')).to.match(/^\d{10}$/)
            expectOldestDate(params.get('EndAfter'), 30)
        })

        // the dialog was opened a day before the export starts
        cy.contains('button', 'Export Data').click()
        cy.get('input[placeholder^="Discord Webhook Url"]').type(webhookUrl)
        cy.contains('button', 'Start Export').click()
        let now = 0
        cy.window().then(window => {
            now = Date.now() + daySeconds * 1000
            ;(window as any).Date.now = () => now
        })
        cy.contains('button', 'Confirm').click()
        cy.wait('@export').then(({ request }) => {
            const { filters } = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
            expect(Number(filters.EndAfter)).to.be.at.least(now / 1000 - 30 * daySeconds)
            expect(Number(filters.EndBefore)).to.be.above(Number(filters.EndAfter))
        })
    })

    it('refuses a Premium export once the whole selected range is older than 30 days', () => {
        const exports: unknown[] = []
        cy.intercept('POST', '**/api/auctions/tag/GYROKINETIC_WAND/archive/export', request => {
            exports.push(request.body)
            request.reply({ statusCode: 200 })
        })
        visitArchive('premium')
        cy.contains('button', 'Export Data').click()
        cy.get('input[placeholder^="Discord Webhook Url"]').type(webhookUrl)
        cy.contains('button', 'Start Export').click()
        // the selected range ends now, so 31 days later all of it is older than the limit
        cy.window().then(window => {
            const now = Date.now() + 31 * daySeconds * 1000
            ;(window as any).Date.now = () => now
        })
        cy.contains('button', 'Confirm').click()
        cy.contains('The selected dates are invalid').should('be.visible')
        cy.contains('button', 'Confirm').should('be.visible').and('be.enabled')
        cy.wait(500)
        cy.then(() => expect(exports).to.have.length(0))
    })

    it('lets Premium open search page 10 but not page 11', () => {
        const pages: number[] = []
        stubSearch(pages)
        visitArchive('premium')
        cy.contains('button', 'Search').click()
        loadPagesUpTo(10)
        cy.contains('Premium shows the first 11 pages of a search').should('be.visible')
        cy.contains('button', 'manually load new data').should('not.exist')
        cy.scrollTo('bottom')
        cy.wait(500)
        cy.then(() => expect(Math.max(...pages)).to.equal(10))
    })

    it('searches beyond 30 days and opens unlimited pages for Premium+', () => {
        const pages: number[] = []
        stubSearch(pages)
        visitArchive('premium_plus')
        cy.contains('button', 'Search').click()
        cy.wait('@search').then(({ request }) => expectOldestDate(new URL(request.url).searchParams.get('EndAfter'), 1000))
        cy.contains('Premium includes the last 30 days').should('not.exist')
        loadPagesUpTo(10)
        clickLoadMore()
        cy.get('a[href="/auction/11-11"]').should('exist')
    })

    it('keeps the archive locked below Premium', () => {
        visitArchive('starter_premium')
        cy.contains('have Premium (last 30 days) or Premium+ (up to 1,500 days)').should('be.visible')
        cy.contains('button', 'Export Data').should('not.exist')
    })

    it('explains why the API rejected a search or an export', () => {
        const messages = {
            premplus_required: 'older auctions require Premium+',
            max_page_exceeded: 'Premium can only open the first 11 pages',
            invalid_params: 'The selected dates are invalid',
            missing_params: 'Please select both a "From" and a "To" date'
        }
        visitArchive('premium')
        cy.intercept('POST', '**/archive/export', { statusCode: 400, body: { slug: 'invalid_params', message: 'generic' } }).as('export')
        startExport()
        cy.wait('@export')
        cy.contains(messages.invalid_params).should('be.visible')
        cy.contains('button', 'Confirm').should('be.visible').and('be.enabled')
        cy.contains('button', 'Cancel').click()
        cy.get('body').type('{esc}')
        cy.get('.modal').should('not.exist')
        // wait for the export error to close, so the search errors below are new toasts
        cy.get('.Toastify__toast', { timeout: 15000 }).should('not.exist')

        Object.entries(messages).forEach(([slug, message]) => {
            cy.intercept('GET', '**/archive/overview*', { statusCode: 400, body: { slug, message: 'generic' } })
            cy.contains('button', 'Search').click()
            cy.contains(message).should('be.visible')
        })
    })
})
