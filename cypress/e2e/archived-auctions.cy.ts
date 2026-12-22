const itemTag = 'HYPERION'

// A syntactically valid, unexpired fake JWT (exp in the year 2100), the shape GoogleSignIn parses from a real credential.
const authToken =
    'eyJhbGciOiJub25lIn0.eyJzdWIiOiJjeXByZXNzLWFyY2hpdmUiLCJlbWFpbCI6ImFyY2hpdmVAZXhhbXBsZS5jb20iLCJleHAiOjQxMDI0NDQ4MDB9.signature'

const HINT = '[data-testid="archive-search-hint"]'
const ERROR = '[data-testid="archive-search-error"]'

// GoogleSignIn re-validates a stored token over the websocket (loginWithToken) before it counts as logged in.
function installAuthenticatedWebSocket(window: Cypress.AUTWindow) {
    class AuthenticatedWebSocket {
        static OPEN = 1
        readyState = 1
        onopen: ((event: Event) => void) | null = null
        onmessage: ((event: MessageEvent) => void) | null = null
        onclose: ((event: Event) => void) | null = null

        constructor() {
            window.setTimeout(() => this.onopen?.(new Event('open')), 0)
        }

        send(value: string) {
            const request = JSON.parse(value)
            const response = request.type === 'loginWithToken' ? authToken : ''
            window.setTimeout(() => {
                this.onmessage?.(
                    new MessageEvent('message', { data: JSON.stringify({ mId: request.mId, type: request.type, data: JSON.stringify(response), maxAge: 0 }) })
                )
            }, 0)
        }

        close() {}
    }
    window.WebSocket = AuthenticatedWebSocket as unknown as typeof WebSocket
}

function mockArchivePage() {
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    cy.intercept('GET', '**/api/filter/options*', [])
    cy.intercept('GET', '**/command/flipFilters/**', [])
    cy.intercept('GET', '**/api/user/terms*', { body: { required: false, canContinueWithoutAccepting: true, documents: [] } })
    cy.intercept('POST', '**/api/premium/user/owns', { premium: { expiresAt }, premium_plus: { expiresAt } }).as('products')
    cy.intercept('GET', `**/api/auctions/tag/${itemTag}/archive/overview*`, cy.spy().as('archiveRequest'))
}

function visitArchiveSignedIn() {
    mockArchivePage()
    cy.visit(`/item/${itemTag}/archive?Bin=true`, {
        onBeforeLoad(window) {
            window.localStorage.setItem('googleId', authToken)
            window.sessionStorage.setItem('googleId', authToken)
            installAuthenticatedWebSocket(window)
        }
    })
    cy.wait('@products', { timeout: 30000 })
}

function searchButton() {
    return cy.contains('button', /^\s*Search\s*$/, { timeout: 10000 })
}

describe('Archived auctions page', () => {
    it('explains to a signed-out visitor that the archive needs a search, sign-in and Premium+', () => {
        mockArchivePage()
        cy.visit(`/item/${itemTag}/archive?Bin=true`, {
            onBeforeLoad(window) {
                window.localStorage.removeItem('googleId')
                window.sessionStorage.removeItem('googleId')
            }
        })

        cy.get(HINT, { timeout: 30000 }).should('contain.text', 'press Search').and('contain.text', 'Premium+')
        cy.contains('Sign in with Google to search archived auctions.').should('be.visible')
        cy.contains('a', 'Get Premium+').should('have.attr', 'href', '/premium?tier=premium_plus')
    })

    it('explains how to load results before the first search and loads nothing on its own', () => {
        visitArchiveSignedIn()

        searchButton().should('have.class', 'btn-primary')
        cy.get(HINT).should('contain.text', 'not loaded automatically')
        cy.get('@archiveRequest').should('not.have.been.called')
    })

    it('shows the API rejection inline instead of a TypeError', () => {
        visitArchiveSignedIn()
        cy.intercept('GET', `**/api/auctions/tag/${itemTag}/archive/overview*`, {
            statusCode: 403,
            body: { slug: 'premplus_required', message: 'Premium covers the last 30 days, older auctions need Premium+.' }
        }).as('rejected')

        searchButton().click()
        cy.wait('@rejected')

        cy.get(ERROR).should('contain.text', 'Premium covers the last 30 days, older auctions need Premium+.')
        cy.get(ERROR).contains('a', 'Get Premium+').should('have.attr', 'href', '/premium?tier=premium_plus')
        cy.get(HINT).should('not.exist')
        cy.contains('TypeError').should('not.exist')
    })

    it('shows "No auctions found" after a search without results', () => {
        visitArchiveSignedIn()
        cy.intercept('GET', `**/api/auctions/tag/${itemTag}/archive/overview*`, { body: { queryStatus: 'Success', auctions: [] } }).as('empty')

        searchButton().click()
        cy.wait('@empty')

        cy.contains('No auctions found').should('be.visible')
        cy.get(HINT).should('not.exist')
        cy.get(ERROR).should('not.exist')
    })
})
