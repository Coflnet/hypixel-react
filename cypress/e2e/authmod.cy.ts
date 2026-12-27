import { googleToken, installAuthenticatedWebSocket } from '../support/authenticatedWebSocket'

const termsMissing = {
    required: true,
    canContinueWithoutAccepting: false,
    canStartNewContract: false,
    agreementId: 'skycofl',
    agreementHash: 'current-hash',
    agreementUrl: 'https://coflnet.com/legal/agreements/current-hash.json',
    version: '2026-08-08',
    hash: 'current-hash',
    englishUrl: 'https://coflnet.com/legal/versions',
    germanUrl: 'https://coflnet.com/legal/versions',
    documents: []
}

function visitAuthMod() {
    cy.intercept('GET', 'https://accounts.google.com/gsi/client*', {
        headers: { 'content-type': 'application/javascript' },
        body: `window.google = { accounts: { id: {
            initialize(options) { this.options = options },
            renderButton(container) {
                const button = document.createElement('button')
                button.textContent = 'Sign in with Google'
                button.onclick = () => this.options.callback({ credential: '${googleToken}' })
                container.appendChild(button)
            },
            prompt() {}, cancel() {}
        } } };`
    })
    cy.visit('/authmod?conId=AAAAAAAAAAAAAAAAAAAAAAA%3D', {
        onBeforeLoad(window) {
            installAuthenticatedWebSocket(window, true, googleToken + '-site')
            window.localStorage.removeItem('googleId')
        }
    })
}

describe('Mod login', () => {
    beforeEach(() => {
        cy.then(() => Cypress.automation('remote:debugger:protocol', { command: 'Network.clearBrowserCache' }))
    })

    it('lets a new account accept the terms and connects the mod afterwards', () => {
        let accepted = false
        cy.intercept('GET', '**/api/user/terms*', request => request.reply({ ...termsMissing, required: !accepted })).as('terms')
        cy.intercept('POST', '**/api/user/terms*', request => {
            accepted = true
            request.reply({ ...termsMissing, required: false, canContinueWithoutAccepting: true })
        }).as('accept')
        cy.intercept('POST', /\/api\/mod\/auth/i, request => request.reply({ statusCode: accepted ? 204 : 401 })).as('auth')
        visitAuthMod()

        cy.contains('button', 'Sign in with Google').click()
        cy.wait('@auth')
        cy.contains('review and accept our terms').should('be.visible')
        cy.document().then(document => expect(document.body.innerText).not.to.match(/authentication failed/i))

        cy.contains('button', /^Sign in$/).click()
        cy.get('[role=dialog]').contains('button', 'Sign in with Google').click()
        cy.contains('button', 'Continue under previous terms').should('not.exist')
        cy.contains('button', 'Accept agreement package').click()
        cy.wait('@accept')
        cy.wait('@auth').its('request.headers.googletoken').should('equal', googleToken)
        cy.contains('Your Connection is now authorized').should('be.visible')
    })

    for (const [reason, response] of [
        ['the terms are accepted', { body: { ...termsMissing, required: false, canContinueWithoutAccepting: true } }],
        ['the terms check is slow and fails', { statusCode: 503, delay: 8000 }]
    ] as const) {
        it(`keeps the plain error when ${reason}`, () => {
            cy.intercept('GET', '**/api/user/terms*', response).as('terms')
            cy.intercept('POST', /\/api\/mod\/auth/i, { statusCode: 401 }).as('auth')
            visitAuthMod()

            cy.contains('button', 'Sign in with Google').click()
            cy.wait('@auth')
            cy.contains('Authentication failed', { timeout: 6000 }).should('be.visible')
            cy.wait('@terms')
            cy.contains('Authentication failed').should('be.visible')
            cy.contains('review and accept our terms').should('not.exist')
        })
    }
})
