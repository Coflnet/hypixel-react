import {
    formatArchiveExportTimeLeft,
    getArchiveExportDownloadUrl,
    getArchiveExportOptionLabels,
    isArchiveExportWebhookUrl
} from '../../utils/ArchiveExportUtils'

const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoiY3lwcmVzc0BleGFtcGxlLmNvbSIsIm5hbWUiOiJDeXByZXNzIn0.signature'
const hour = 60 * 60 * 1000
const day = 24 * hour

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

function exportJob(overrides: Record<string, unknown>) {
    return {
        jobId: '00000000-0000-0000-0000-000000000001',
        itemTag: 'GYROKINETIC_WAND',
        start: '2019-07-01T00:00:00Z',
        end: '2026-12-01T00:00:00Z',
        requestedAt: new Date(Date.now() - hour).toISOString(),
        completedAt: null,
        status: 'Pending',
        rowCount: 0,
        error: null,
        downloadUrl: null,
        expiresAt: null,
        filters: {},
        fullAuctions: false,
        onlyLastSale: false,
        ...overrides
    }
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

describe('Archive export helpers', () => {
    it('offers the download only while the file is available', () => {
        const now = Date.parse('2026-12-09T12:00:00Z')
        const done = exportJob({ status: 'Done', downloadUrl: 'https://bucket/signed', expiresAt: '2026-12-15T12:00:00Z' })
        expect(getArchiveExportDownloadUrl(done as any, now)).to.equal('https://bucket/signed')
        expect(getArchiveExportDownloadUrl(done as any, Date.parse('2026-12-15T12:00:01Z'))).to.equal(undefined)
        expect(getArchiveExportDownloadUrl(exportJob({ status: 'Failed', downloadUrl: 'x', expiresAt: '2027-01-01T00:00:00Z' }) as any, now)).to.equal(undefined)
    })

    it('describes the time left', () => {
        const now = Date.parse('2026-12-09T12:00:00Z')
        expect(formatArchiveExportTimeLeft(new Date(now + 6 * day + hour).toISOString(), now)).to.equal('6 days')
        expect(formatArchiveExportTimeLeft(new Date(now + day).toISOString(), now)).to.equal('1 day')
        expect(formatArchiveExportTimeLeft(new Date(now + 5 * hour).toISOString(), now)).to.equal('5 hours')
        expect(formatArchiveExportTimeLeft(new Date(now + 60_000).toISOString(), now)).to.equal('less than an hour')
        expect(formatArchiveExportTimeLeft(new Date(now - 1).toISOString(), now)).to.equal('expired')
        expect(formatArchiveExportTimeLeft(null, now)).to.equal('')
    })

    it('names the export options', () => {
        expect(getArchiveExportOptionLabels(exportJob({ fullAuctions: true, onlyLastSale: true }) as any)).to.deep.equal(['Sold only', 'Full auctions', 'Only last sale'])
        expect(getArchiveExportOptionLabels(exportJob({}) as any)).to.deep.equal(['Sold only'])
        expect(getArchiveExportOptionLabels(exportJob({ filters: { Sold: 'false' } }) as any)).to.deep.equal(['Unsold only'])
        expect(getArchiveExportOptionLabels(exportJob({ filters: { Sold: 'all' } }) as any)).to.deep.equal(['All ended auctions'])
    })

    it('accepts only Discord webhooks the export service calls', () => {
        expect(isArchiveExportWebhookUrl('https://discord.com/api/webhooks/1/abc')).to.equal(true)
        expect(isArchiveExportWebhookUrl(' https://discordapp.com/api/v10/webhooks/1/abc ')).to.equal(true)
        expect(isArchiveExportWebhookUrl('https://discord.com/api/v10/channels/1')).to.equal(false)
        expect(isArchiveExportWebhookUrl('http://discord.com/api/webhooks/1/abc')).to.equal(false)
        expect(isArchiveExportWebhookUrl('https://discord.com.evil.example/api/webhooks/1/abc')).to.equal(false)
    })
})

describe('Exports page', () => {
    it('lists ready, failed and running exports and stops a running one', () => {
        const expiresAt = new Date(Date.now() + 6 * day + hour).toISOString()
        let aborted = false
        cy.intercept('GET', '**/api/auctions/archive/exports', request => {
            request.reply({
                body: [
                    exportJob({
                        jobId: '00000000-0000-0000-0000-00000000000a',
                        status: 'Done',
                        rowCount: 4600000,
                        downloadUrl: 'https://bucket.example/exports/a.csv?X-Amz-Signature=abc',
                        expiresAt,
                        fullAuctions: true,
                        filters: { Rarity: 'LEGENDARY', Sold: 'all' }
                    }),
                    exportJob({ jobId: '00000000-0000-0000-0000-00000000000b', status: 'Failed', error: 'End time may not be in the future' }),
                    exportJob({ jobId: '00000000-0000-0000-0000-00000000000c', status: aborted ? 'Aborted' : 'InProgress' })
                ]
            })
        }).as('list')
        cy.intercept('POST', '**/api/auctions/archive/exports/00000000-0000-0000-0000-00000000000c/abort', request => {
            aborted = true
            request.reply({ statusCode: 200 })
        }).as('abort')

        cy.visit('/exports', { onBeforeLoad: installAuthenticatedWebSocket })
        cy.wait('@list').its('request.headers').should('have.property', 'googletoken', googleToken)

        cy.get('[data-testid="archive-export"]').should('have.length', 3)
        cy.get('[data-testid="archive-export"]').eq(0).within(() => {
            cy.contains('Ready')
            cy.contains('Full auctions')
            cy.contains('All ended auctions')
            cy.contains('Sold:').should('not.exist')
            cy.contains('rows')
            cy.contains('a', 'Download CSV').should('have.attr', 'href', 'https://bucket.example/exports/a.csv?X-Amz-Signature=abc')
            cy.contains('Available for 6 days')
        })
        cy.get('[data-testid="archive-export"]').eq(1).within(() => {
            cy.contains('Failed')
            cy.contains('End time may not be in the future')
            cy.contains('Download CSV').should('not.exist')
        })
        cy.get('[data-testid="archive-export"]').eq(2).within(() => {
            cy.contains('Running')
            cy.contains('button', 'Stop').click()
        })
        cy.wait('@abort')
        cy.wait('@list')
        cy.get('[data-testid="archive-export"]').eq(2).contains('Stopped')
    })

    it('explains how to start an export when there is none', () => {
        cy.intercept('GET', '**/api/auctions/archive/exports', { body: [] }).as('list')
        cy.visit('/exports', { onBeforeLoad: installAuthenticatedWebSocket })
        cy.wait('@list')
        cy.contains('You have no exports from the last 7 days')
        cy.contains('a', 'Hyperion archive').should('have.attr', 'href', '/item/HYPERION/archive')
    })
})

describe('Export dialog', () => {
    it('starts a full auction export without a webhook and points to the exports page', () => {
        cy.intercept('POST', '**/api/premium/user/owns', { body: { premium_plus: { expiresAt: '2099-12-31T00:00:00Z' } } })
        cy.intercept('POST', '**/api/auctions/tag/GYROKINETIC_WAND/archive/export', { body: exportJob({}) }).as('export')
        cy.visit('/item/GYROKINETIC_WAND/archive', { onBeforeLoad: installAuthenticatedWebSocket })

        cy.contains('a', 'Your exports').should('have.attr', 'href', '/exports')
        cy.contains('button', 'Export Data').click()
        cy.get('#auctionOutcome').should('have.value', 'true')
        cy.get('#fullAuctions').check()
        cy.get('input[placeholder^="Discord Webhook Url"]').type('https://discord.com/api/v10/channels/1')
        cy.contains('The Discord Webhook URL has to look like').should('be.visible')
        cy.contains('button', 'Start Export').should('be.disabled')
        cy.get('input[placeholder^="Discord Webhook Url"]').clear()
        cy.contains('button', 'Start Export').should('be.enabled').click()
        cy.contains('button', 'Confirm').click()
        cy.wait('@export').then(({ request }) => {
            const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
            expect(body.fullAuctions).to.equal(true)
            expect(body.discordWebhookUrl).to.equal(undefined)
            expect(body.flags).to.equal('UniqueItems')
            expect(body.filters).not.to.have.property('Sold')
        })
        cy.contains('a', 'your exports').should('have.attr', 'href', '/exports')
    })

    for (const [outcome, label] of [['false', 'Unsold only'], ['all', 'All ended auctions']]) {
        it(`starts an export for ${label.toLowerCase()} without limiting it to last sales`, () => {
            cy.intercept('POST', '**/api/premium/user/owns', { body: { premium_plus: { expiresAt: '2099-12-31T00:00:00Z' } } })
            cy.intercept('GET', '**/api/filter/options*', { body: [{ name: 'Sold', options: ['true', 'false'], type: 256, description: null }] })
            cy.intercept('POST', '**/api/auctions/tag/GYROKINETIC_WAND/archive/export', { body: exportJob({}) }).as('export')
            cy.visit('/item/GYROKINETIC_WAND/archive?Sold=false', { onBeforeLoad: installAuthenticatedWebSocket })

            cy.contains('button', 'Export Data').click()
            cy.get('#auctionOutcome').should('have.value', 'false')
            cy.get('#auctionOutcome').select(label).should('have.value', outcome)
            cy.get('#uniqueItems').should('not.be.visible')
            cy.contains('button', 'Start Export').click()
            cy.contains('button', 'Confirm').click()
            cy.wait('@export').then(({ request }) => {
                const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
                expect(body.filters.Sold).to.equal(outcome)
                expect(body.flags).to.equal(undefined)
            })
        })
    }
})
