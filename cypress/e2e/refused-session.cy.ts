import { googleToken, installAuthenticatedWebSocket } from '../support/authenticatedWebSocket'

const notice = 'Your login is no longer valid. Please sign in again.'

function stubAccountRequests() {
    cy.intercept('POST', '**/api/premium/user/owns', { body: {} })
    cy.intercept('GET', '**/api/premium/subscription', { body: [] }).as('subscriptions')
    cy.intercept('GET', '**/api/premium/transactions', { body: [] })
    cy.intercept('GET', '**/api/premium/slots', { body: [] })
}

/** answers every login after the first one like a server that refuses the token */
function refuseLaterLogins(window: any, socketCount: { opened: number }) {
    const AcceptingSocket = window.WebSocket
    window.WebSocket = class extends AcceptingSocket {
        opened = ++socketCount.opened

        send(value: string) {
            const request = JSON.parse(value)
            if (this.opened === 1 || request.type !== 'loginWithToken') return super.send(value)
            const data = JSON.stringify({ slug: 'invalid_token', message: 'JWT has expired.' })
            const reply = new MessageEvent('message', { data: JSON.stringify({ mId: request.mId, type: 'error', data }) })
            window.setTimeout(() => (this as any).onmessage?.(reply), 0)
        }
    }
}

function expectSignedOutWithOneNotice() {
    cy.contains('button', 'Sign in', { timeout: 20000 }).should('be.visible')
    cy.get('.Toastify__toast').should('have.length', 1).and('contain', notice)
    cy.window().should(window => {
        expect(window.localStorage.getItem('googleId')).to.equal(null)
        expect(window.sessionStorage.getItem('googleId')).to.equal(null)
    })
}

describe('Refused session', () => {
    beforeEach(stubAccountRequests)

    it('signs an open tab out once instead of reconnecting forever', () => {
        const sockets = { opened: 0 }
        let seeded = false
        cy.intercept('GET', '**/api/user/terms*', { body: { required: false, canContinueWithoutAccepting: true, documents: [] } })
        // runs again for the page after the reload, which must not get the token back
        cy.on('window:before:load', (window: any) => {
            const stored = window.localStorage.getItem('googleId')
            installAuthenticatedWebSocket(window, !seeded)
            if (seeded && stored === null) window.localStorage.removeItem('googleId')
            seeded = true
            refuseLaterLogins(window, sockets)
        })
        cy.visit('/account')
        cy.wait('@subscriptions')
        cy.window().then((window: any) => {
            expect(window.sessionStorage.getItem('googleId')).to.equal(googleToken)
            window.websocket.onclose(new Event('close'))
        })
        expectSignedOutWithOneNotice()
    })

    it('explains a token refused on page load without blaming the agreement check', () => {
        cy.intercept('GET', '**/api/user/terms*', { statusCode: 401, body: '' })
        cy.visit('/account', { onBeforeLoad: installAuthenticatedWebSocket })
        expectSignedOutWithOneNotice()
    })
})
