export {}

const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoibm90aWZpZXJzQGV4YW1wbGUuY29tIn0.signature'
const targets = [
    { id: 1, name: 'First channel', type: 'DiscordWebhook', target: 'https://discord.com/api/webhooks/111/first', when: 'ALWAYS', useCount: 0 },
    { id: 2, name: 'Second channel', type: 'DiscordWebhook', target: 'https://discord.com/api/webhooks/222/second', when: 'AfterFail', useCount: 0 }
]

function editChannel(name: string) {
    cy.get('[role="dialog"] tr').contains('td', name).parent().find('[aria-label="Edit channel"]').click()
}

beforeEach(() => {
    cy.intercept('GET', '**/api/user/terms*', { body: { required: false, canContinueWithoutAccepting: true } })
    cy.intercept('POST', '**/api/premium/user/owns', { body: {} })
    cy.intercept('GET', '**/api/notifications/listeners', { body: [] })
    cy.intercept('GET', '**/api/notifications/subscriptions', { body: [] })
    cy.intercept('GET', '**/api/notifications/targets', { body: targets }).as('targets')
    cy.intercept('PUT', '**/api/notifications/targets', request => request.reply({ body: request.body })).as('update')
    cy.intercept('POST', '**/api/notifications/targets', request => request.reply({ body: { ...request.body, id: 3 } })).as('create')
    cy.intercept('GET', '**/preScript.js', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.visit('/subscriptions', {
        onBeforeLoad(window) {
            class AuthenticatedWebSocket {
                static OPEN = 1
                readyState = 1
                onopen: (() => void) | null = null
                onmessage: ((event: MessageEvent) => void) | null = null
                constructor() { window.setTimeout(() => this.onopen?.(), 0) }
                send(value: string) {
                    const request = JSON.parse(value)
                    const response = request.type === 'loginWithToken' ? googleToken : ''
                    window.setTimeout(() => this.onmessage?.(new MessageEvent('message', {
                        data: JSON.stringify({ mId: request.mId, type: request.type, data: JSON.stringify(response), maxAge: 0 })
                    })), 0)
                }
                close() {}
            }
            window.WebSocket = new Proxy(window.WebSocket, {
                construct(original, args) {
                    return new URL(args[0], window.location.href).pathname.endsWith('/_next/webpack-hmr')
                        ? Reflect.construct(original, args)
                        : new AuthenticatedWebSocket()
                }
            })
            window.localStorage.clear()
            window.sessionStorage.clear()
            window.localStorage.setItem('googleId', googleToken)
            window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
        }
    })
})

describe('Notification channel forms', () => {
    beforeEach(() => {
        cy.contains('button', /^Channels$/).click()
        cy.get('[role="dialog"] tr').contains('td', 'First channel').should('be.visible')
    })
    it('creates a fresh channel after editing an existing one', () => {
        editChannel('First channel')
        cy.get('[placeholder="Enter name"]').clear().type('Renamed channel')
        cy.contains('[role="dialog"] button', /^Update$/).click()
        cy.wait('@update').its('request.body').should('include', { id: 1, name: 'Renamed channel' })
        cy.contains('[role="dialog"] button', /^Add channel$/).click()
        cy.get('[placeholder="Enter name"]').should('have.value', '').type('New channel')
        cy.get('[role="dialog"] select').first().select('DiscordWebhook')
        cy.get('[placeholder^="Discord Webhook Url"]').type('https://discord.com/api/webhooks/333/new')
        cy.contains('[role="dialog"] button', /^Add$/).click()
        cy.wait('@create').its('request.body').should(body => {
            expect(body).to.include({ name: 'New channel', target: 'https://discord.com/api/webhooks/333/new', type: 'DiscordWebhook' })
            expect(body).not.to.have.property('id')
        })
    })

    it('loads the selected channel when switching edits with the form open', () => {
        editChannel('First channel')
        cy.get('[placeholder="Enter name"]').clear().type('Unsaved first edit')
        editChannel('Second channel')
        cy.get('[placeholder="Enter name"]').should('have.value', 'Second channel')
        cy.get('[placeholder^="Discord Webhook Url"]').should('have.value', targets[1].target)
        cy.get('[role="dialog"] select').last().should('have.value', 'AfterFail')
        cy.contains('[role="dialog"] button', /^Update$/).click()
        cy.wait('@update').its('request.body').should('include', targets[1])
    })
})

describe('Notifier quota errors', () => {
    const player = { id: 'b876ec32e396476ba1158438d83c67d4', name: 'Technoblade', type: 'player' }

    for (const { stage, limit } of [
        { stage: 'subscription', limit: 3 },
        { stage: 'subscription', limit: 10 },
        { stage: 'listener', limit: 10 }
    ]) {
        it(`displays the server's ${limit}-subscription limit at the ${stage} step`, () => {
            const message = `You have reached the limit of ${limit} subscriptions. Please upgrade to ${limit === 3 ? '(starter) Premium' : 'Premium'} to add more.`
            const rejected = { statusCode: 400, body: { slug: 'subscription_limit_reached', message } }
            cy.intercept('POST', '**/api/notifications/listeners', stage === 'listener' ? rejected : { body: { id: 17 } }).as('listener')
            cy.intercept('POST', '**/api/notifications/subscriptions', rejected).as('subscription')
            cy.intercept('DELETE', '**/api/notifications/listeners', { statusCode: 204 }).as('rollback')
            cy.intercept('GET', '**/api/item/search/technoblade*', { body: [] })
            cy.intercept('GET', '**/api/search/technoblade*', { body: [player] })

            cy.contains('button', 'New notifier').click()
            cy.get('[role="dialog"] input[placeholder="Search item or player..."]').type(player.name.toLowerCase())
            cy.get('[role="dialog"]').contains(player.name).click()
            cy.get('#isPlayerAuctionCreation').check()
            cy.contains('button', 'Create notifier').click()
            cy.wait('@listener')

            if (stage === 'subscription') {
                cy.wait(['@subscription', '@rollback'])
            }
            cy.get('.Toastify__toast--error').should('have.length', 1).within(() => {
                cy.contains(message).should('be.visible')
                cy.contains('a', 'View plans').should('have.attr', 'href', '/premium')
            })
            if (stage === 'listener') {
                cy.get('@subscription.all').should('have.length', 0)
                cy.get('@rollback.all').should('have.length', 0)
            }
        })
    }
})
