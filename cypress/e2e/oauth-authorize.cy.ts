export {}

const credential = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoiY3lwcmVzc0BleGFtcGxlLmNvbSIsIm5hbWUiOiJDeXByZXNzIn0.signature'
const sessionToken = credential + '-site'
const clientPath = '/api/oauth/client'
const authorizePath = '/api/oauth/authorize'
const callbackPath = '/oauth-test-callback'
const state = 'state-from-app'
const writePermissions = [
    'Change settings and manage notifications and trades',
    'Send permitted commands through your connected Minecraft mod',
    'Claim benefits and assign paid slots to other users',
    'Start checkout and manage subscriptions, including cancellation'
]

function authorizeUrl(options: Record<string, string> = {}) {
    return (
        '/oauth/authorize?' +
        new URLSearchParams({
            redirect_uri: Cypress.config('baseUrl') + callbackPath,
            response_type: 'code',
            code_challenge_method: 'S256',
            code_challenge: '0123456789012345678901234567890123456789012',
            state,
            ...options
        }) +
        '&approved=false&approved=true'
    )
}

function stubDestination(scope: 'read' | 'read write' = 'read') {
    cy.intercept('POST', clientPath, request => {
        const params = new URLSearchParams(request.body)
        expect(params.has('approved')).to.be.false
        expect(params.get('scope') ?? 'read').to.equal(scope)
        request.reply({ scope, redirect_uri: params.get('redirect_uri') })
    })
    cy.intercept(
        { method: 'GET', pathname: callbackPath },
        {
            headers: { 'content-type': 'text/html' },
            body: '<!doctype html><title>Test App callback</title>'
        }
    )
}

function installSession(window: Cypress.AUTWindow) {
    window.localStorage.setItem('googleId', sessionToken)
    window.sessionStorage.setItem('googleId', sessionToken)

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
            const data = JSON.stringify(type === 'loginWithToken' ? sessionToken : '')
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
}

describe('Third-party app consent', () => {
    beforeEach(() => {
        cy.intercept('GET', '**/preScript.js', { body: '', headers: { 'content-type': 'application/javascript' } })
    })

    it('does not present consent or redirect when client verification fails', () => {
        cy.intercept('POST', clientPath, { statusCode: 400 })
        cy.visit(authorizeUrl())
        cy.contains('This connection request is invalid or could not be checked.').should('be.visible')
        cy.contains('button', 'Allow access for 24 hours').should('not.exist')
        cy.contains('button', 'Cancel').should('not.exist')
        cy.location('pathname').should('equal', '/oauth/authorize')
    })

    it('requires a new sign-in even with a stored session, and sends the original state when cancelled', () => {
        stubDestination()
        cy.intercept('POST', authorizePath, { statusCode: 400 }).as('authorize')
        cy.visit(authorizeUrl(), { onBeforeLoad: installSession })
        const callback = new URL(Cypress.config('baseUrl') + callbackPath)
        cy.contains('Local callback on this device').should('contain.text', callback.host)
        cy.contains('strong', callback.href).should('be.visible')
        cy.contains('Read only').should('be.visible')
        cy.contains('Read and write').should('not.exist')
        cy.contains('The app can read account data and transaction history.').should('be.visible')
        writePermissions.forEach(permission => cy.contains('li', permission).should('not.exist'))
        cy.contains('Sign in with Google to confirm which account to share.').should('be.visible')
        cy.contains('button', 'Allow access for 24 hours').should('not.exist')
        cy.window().then(window => window.history.replaceState(null, '', '/oauth/authorize?state=replaced'))
        cy.contains('button', 'Cancel').click()
        cy.location('pathname').should('equal', callbackPath)
        cy.location('search').should('equal', '?error=access_denied&state=' + state)
        cy.get('@authorize.all').should('have.length', 0)
    })

    it('shows the destination and write permissions for an unregistered HTTPS client', () => {
        stubDestination('read write')
        const callback = 'https://tools.example.test:8443/oauth/callback?source=skycofl'
        cy.visit(authorizeUrl({ client_id: 'unverified-remote-tool', redirect_uri: callback, scope: 'read write' }))
        cy.contains('HTTPS callback').should('contain.text', 'tools.example.test:8443')
        cy.contains('strong', callback).should('be.visible')
        cy.contains('Its identity is unverified.').should('be.visible')
        cy.contains('Read and write').should('be.visible')
        cy.contains('The app can read account data and transaction history.').should('be.visible')
        writePermissions.forEach(permission => cy.contains('li', permission).should('be.visible'))
        cy.contains('24 hours').should('be.visible')
        cy.contains('Approve only if you recognize the callback and started the connection.').should('be.visible')
        cy.contains('unverified-remote-tool').should('not.exist')
    })

    it('submits the fresh credential only after the user approves', () => {
        stubDestination()
        cy.then(() => Cypress.automation('remote:debugger:protocol', { command: 'Network.clearBrowserCache' }))
        cy.intercept('GET', '**/api/user/terms*', { required: false }).as('terms')
        cy.intercept('GET', 'https://accounts.google.com/gsi/client*', {
            headers: { 'content-type': 'application/javascript' },
            body: `window.google = { accounts: { id: {
                initialize(options) { this.options = options },
                renderButton(container) {
                    const button = document.createElement('button')
                    button.textContent = 'Sign in with Google'
                    button.onclick = () => this.options.callback({ credential: '${credential}' })
                    container.appendChild(button)
                },
                prompt() {}, cancel() {}
            } } };`
        })
        cy.intercept('POST', authorizePath, {
            redirect_uri: Cypress.config('baseUrl') + callbackPath + '?code=mock-code&state=' + state
        }).as('authorize')
        cy.visit(authorizeUrl({ client_id: 'local-mcp-tool', scope: 'read' }), { onBeforeLoad: installSession })
        cy.contains('button', /^Sign in$/).click()
        cy.contains('button', 'Sign in with Google').click()
        cy.wait('@terms').its('request.headers.googletoken').should('equal', credential)
        cy.contains('Signed in as', { timeout: 12000 }).should('contain.text', 'cypress@example.com')
        cy.get('@authorize.all').should('have.length', 0)
        cy.window().then(window => window.history.replaceState(null, '', '/oauth/authorize?state=replaced&client_id=other-app'))
        cy.contains('button', 'Allow access for 24 hours').click()
        cy.wait('@authorize').then(({ request }) => {
            expect(request.headers.authorization).to.equal('Bearer ' + credential)
            const body = new URLSearchParams(request.body)
            expect(body.getAll('approved')).to.deep.equal(['true'])
            expect(body.get('client_id')).to.equal('local-mcp-tool')
            expect(body.get('scope')).to.equal('read')
            expect(body.get('state')).to.equal(state)
        })
        cy.location('pathname').should('equal', callbackPath)
        cy.location('search').should('equal', '?code=mock-code&state=' + state)
    })
})
