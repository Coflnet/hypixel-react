import { googleToken } from '../support/authenticatedWebSocket'
import { recordHydrationErrors } from '../support/hydrationErrors'

function visitFlipper(
    options: {
        resumeEvents?: boolean
        filter?: Record<string, unknown>
        dropFirstHandshake?: boolean
        authenticated?: boolean
        dropReconnectLogin?: boolean
        failCountdown?: boolean
        settings?: Record<string, string>
    } = {}
) {
    const token = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxNDI0NDQ4MDAsImVtYWlsIjoidGVybXNAZXhhbXBsZS5jb20ifQ.signature'
    cy.intercept('GET', '**/api/user/terms*', { required: false })
    cy.intercept('POST', '**/api/premium/user/owns', { premium: { expiresAt: new Date(Date.now() + 86400000).toISOString() } })
    cy.intercept('GET', '**/api/referral/info*', { oldInfo: {} })
    cy.intercept('GET', '**/api/flip/update/when', options.failCountdown ? { forceNetworkError: true } : { body: new Date().toISOString() }).as('updateTime')
    // Prevent the Nitro ad-consent banner from loading and covering the controls under test.
    cy.intercept('GET', '**/s.nitropay.com/**', '')
    cy.visit('/flipper', {
        onBeforeLoad(window) {
            // Synthetic online events also wake notification background sync, disabled in Cypress.
            if (options.resumeEvents && (window as any).SyncManager) {
                cy.stub((window as any).SyncManager.prototype, 'register').resolves()
            }
            window.localStorage.clear()
            window.sessionStorage.clear()
            window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
            window.localStorage.setItem(
                'userSettings',
                JSON.stringify({
                    flipperFilters: JSON.stringify(options.filter ?? { minProfit: 10_000_000 }),
                    ...options.settings
                })
            )

            if (options.authenticated) window.localStorage.setItem('googleId', token)
            let droppedHandshake = false
            ;(window as any).flipSockets = []

            class FlipWebSocket {
                static OPEN = 1
                static CONNECTING = 0
                readyState = 1
                onopen: ((event: Event) => void) | null = null
                onclose: ((event: Event) => void) | null = null
                onmessage: ((event: MessageEvent) => void) | null = null
                subscriptionId?: number
                sent: { type: string; mId: number; data: unknown }[] = []

                constructor() {
                    ;(window as any).flipSockets.push(this)
                    window.setTimeout(() => this.onopen?.(new Event('open')), 0)
                }

                send(value: string) {
                    const request = JSON.parse(value)
                    this.sent.push({ ...request, data: JSON.parse(window.atob(request.data)) })
                    if (options.dropFirstHandshake && !droppedHandshake && request.type === 'setConId') {
                        droppedHandshake = true
                        return
                    }
                    if (options.dropReconnectLogin && request.type === 'loginWithToken' && (window as any).flipSockets.length === 2) return
                    if (request.type === 'subFlipAnonym' || request.type === 'subFlip') this.subscriptionId = request.mId
                    window.setTimeout(
                        () =>
                            this.onmessage?.(
                                new MessageEvent('message', {
                                    data: JSON.stringify({
                                        mId: request.mId,
                                        type: 'ok',
                                        data: JSON.stringify(request.type === 'loginWithToken' ? token : ''),
                                        maxAge: 0
                                    })
                                })
                            ),
                        0
                    )
                }

                close() {
                    this.readyState = 3
                    this.onclose?.(new Event('close'))
                }
            }
            window.WebSocket = FlipWebSocket as unknown as typeof WebSocket
        }
    })
    cy.wait('@updateTime')
    cy.contains('Clear flips!').click()
}

function emitFlip(name: string, sold = false) {
    cy.window().then(window => {
        const socket = (window as any).websocket
        socket.onmessage(
            new MessageEvent('message', {
                data: JSON.stringify({
                    mId: socket.subscriptionId,
                    type: 'flip',
                    data: JSON.stringify({
                        uuid: name,
                        name,
                        tag: 'STONE',
                        tier: 'COMMON',
                        cost: 100,
                        median: 200,
                        lowestBin: 200,
                        secondLowestBin: 210,
                        sellerName: 'TestSeller',
                        finder: 1,
                        Profit: 100,
                        volume: 10,
                        bin: true,
                        sold
                    })
                })
            })
        )
    })
}

function clearFlipCache() {
    // A clock advanced into the future must not leave apparently valid login replies for later tests.
    cy.window().then(window => new Cypress.Promise<void>((resolve, reject) => {
        const request = window.indexedDB.open('keyval-store')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
            const database = request.result
            const transaction = database.transaction('keyval', 'readwrite')
            transaction.objectStore('keyval').clear()
            transaction.oncomplete = () => {
                database.close()
                resolve()
            }
            transaction.onerror = () => reject(transaction.error)
        }
    }))
}

function expectSubscriptionCount(count: number, type = 'subFlipAnonym') {
    cy.window().should(window => {
        expect((window as any).websocket.sent.filter(request => request.type === type)).to.have.length(count)
    })
}

describe('Flipper recovery', () => {
    it('hydrates with the stored profit calculation and advanced filter settings', () => {
        const hydrationErrors = recordHydrationErrors()
        visitFlipper({ settings: { flipCustomizing: JSON.stringify({ finders: [1] }), itemFilterShowAdvanced: 'true' } })
        cy.contains('button', 'Median').should('be.visible')
        cy.wrap(hydrationErrors).should('be.empty')
    })

    it('does not request published configs for a visitor who is not logged in', () => {
        visitFlipper()
        cy.contains('span', /^Settings$/).click()
        // the customize dialog is a lazily loaded chunk, a freshly started server needs a moment to serve it
        cy.contains('.modal-title', 'Customize the style of flips', { timeout: 15000 }).should('be.visible')
        expectSubscriptionCount(0, 'publishedConfigs')
    })

    it('requests published configs once the login is done', () => {
        visitFlipper({ authenticated: true })
        expectSubscriptionCount(1, 'subFlip')
        cy.contains('span', /^Settings$/).click()
        cy.contains('.modal-title', 'Customize the style of flips', { timeout: 15000 }).should('be.visible')
        cy.window().should(window => {
            const types = (window as any).websocket.sent.map(request => request.type)
            expect(types).to.include('publishedConfigs')
            expect(types.indexOf('loginWithToken')).to.be.at.least(0).and.lessThan(types.indexOf('publishedConfigs'))
        })
    })

    it('receives anonymous flips after reconnecting even when the countdown request fails', () => {
        visitFlipper({ failCountdown: true })
        cy.window().its('websocket.subscriptionId').should('be.a', 'number')
        cy.window().then(window => (window as any).websocket.close())
        cy.window().its('websocket.readyState', { timeout: 10000 }).should('equal', 1)
        cy.window().its('websocket.subscriptionId', { timeout: 10000 }).should('be.a', 'number')
        emitFlip('Reconnected Test Flip')
        cy.contains('Reconnected Test Flip').should('be.visible')
        cy.contains('Waiting for new auctions').should('not.exist')
        // Both countdown requests failed long before the flip showed; the countdown shows "..." instead of an error toast.
        cy.contains('.Toastify__toast', 'Request-Type: flip/update/when').should('not.exist')
    })

    it('keeps an anonymous tab open when another tab signs in', () => {
        visitFlipper({ filter: {} })
        expectSubscriptionCount(1)
        cy.window().then(window => {
            window.localStorage.setItem('googleId', googleToken)
            window.dispatchEvent(new window.StorageEvent('storage', { key: 'googleId', newValue: googleToken, storageArea: window.localStorage }))
            expect((window as any).websocket.readyState).to.equal(1)
        })
        emitFlip('Still connected')
        cy.contains('Still connected').should('be.visible')
    })

    it('replaces the server subscription when anonymous filters are cleared', () => {
        visitFlipper({ filter: { onlyBin: true } })
        expectSubscriptionCount(1)
        cy.get('#onlyBinCheckbox').should('be.checked').uncheck()
        expectSubscriptionCount(2)
        cy.window().should(window => {
            const subscriptions = (window as any).websocket.sent.filter(request => request.type === 'subFlipAnonym')
            expect(subscriptions[1].data.onlyBin).to.equal(false)
            expect(subscriptions[1].data.minProfit).to.equal(0)
            expect(subscriptions[1].data.blacklist).to.deep.equal([])
        })
        cy.window().then(window => (window as any).websocket.close())
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        expectSubscriptionCount(1)
        emitFlip('Unfiltered Flip')
        cy.contains('Unfiltered Flip').should('be.visible')
    })

    it('uses the current sold filter and can show a cleared flip again', () => {
        visitFlipper({ filter: { onlyUnsold: true } })
        expectSubscriptionCount(1)
        cy.contains('Advanced').click()
        cy.get('#onlyUnsoldCheckbox').uncheck()
        expectSubscriptionCount(2)
        emitFlip('Previously Hidden Flip', true)
        cy.contains('Previously Hidden Flip').should('be.visible')
        emitFlip('Previously Hidden Flip', true)
        cy.contains('Total flips received:').should('contain.text', '1')
        cy.contains('Clear flips!').click()
        emitFlip('Previously Hidden Flip', true)
        cy.contains('Previously Hidden Flip').should('be.visible')
        cy.get('#onlyUnsoldCheckbox').check()
        emitFlip('Still Hidden Flip', true)
        cy.contains('Still Hidden Flip').should('not.exist')
    })

    it('resumes a stalled feed immediately on online and refreshes the countdown', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ filter: {}, failCountdown: true, authenticated: true, resumeEvents: true })
        expectSubscriptionCount(1, 'subFlip')
        cy.intercept('GET', '**/api/flip/update/when', { body: new Date().toISOString() }).as('recoveredCountdown')
        cy.tick(61_000)
        cy.window().then(window => window.dispatchEvent(new Event('online')))
        cy.window().its('flipSockets', { timeout: 2000 }).should('have.length', 2)
        expectSubscriptionCount(1, 'subFlip')
        cy.wait('@recoveredCountdown')
        cy.window().then(window => {
            const types = (window as any).websocket.sent.map(request => request.type)
            expect(types.indexOf('loginWithToken')).to.be.lessThan(types.indexOf('subFlip'))
        })
        emitFlip('Recovered Online Feed')
        cy.contains('Recovered Online Feed').should('be.visible')
        cy.contains('[role="status"]', 'Reconnecting').should('not.exist')
        clearFlipCache()
    })

    it('resumes after a long hidden interval but preserves healthy and connecting sockets', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ filter: {}, resumeEvents: true })
        expectSubscriptionCount(1)
        const visibility = (hidden: boolean) => cy.document().then(document => {
            Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
            document.dispatchEvent(new Event('visibilitychange'))
        })
        visibility(true)
        cy.tick(6000)
        visibility(false)
        cy.window().its('flipSockets').should('have.length', 1)
        cy.window().then(window => {
            const socket = (window as any).websocket
            socket.readyState = 0
            window.dispatchEvent(new Event('online'))
        })
        cy.window().its('flipSockets').should('have.length', 1)
        cy.window().then(window => { (window as any).websocket.readyState = 1 })
        visibility(true)
        cy.tick(61_000)
        visibility(false)
        cy.window().its('flipSockets', { timeout: 2000 }).should('have.length', 2)
        expectSubscriptionCount(1)
        emitFlip('Recovered Visible Feed')
        cy.contains('Recovered Visible Feed').should('be.visible')
    })

    it('shows reconnecting while offline and bypasses pending backoff on online', () => {
        visitFlipper({ filter: {}, resumeEvents: true })
        expectSubscriptionCount(1)
        cy.window().then(window => {
            cy.stub(window.Math, 'random').returns(0.99)
            ;(window as any).websocket.close()
        })
        cy.contains('[role="status"]', 'Reconnecting').should('be.visible')
        cy.window().then(window => window.dispatchEvent(new Event('online')))
        cy.window().its('flipSockets', { timeout: 2000 }).should('have.length', 2)
        expectSubscriptionCount(1)
        emitFlip('Recovered Closed Feed')
        cy.contains('Recovered Closed Feed').should('be.visible')
        cy.contains('[role="status"]', 'Reconnecting').should('not.exist')
    })

    it('reconnects a silent socket even when the browser still reports it open', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ filter: {} })
        expectSubscriptionCount(1)
        cy.tick(95_000)
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        expectSubscriptionCount(1)
        emitFlip('Recovered Silent Feed')
        cy.contains('Recovered Silent Feed').should('be.visible')
    })

    it('keeps a healthy quiet feed connected when server heartbeats arrive', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ filter: {} })
        expectSubscriptionCount(1)
        for (let minute = 0; minute < 4; minute++) {
            cy.tick(60_000)
            cy.window().then(window => {
                const socket = (window as any).websocket
                socket.onmessage(
                    new MessageEvent('message', {
                        data: JSON.stringify({ mId: socket.subscriptionId, type: 'ping', data: 'null' })
                    })
                )
            })
        }
        cy.window().its('flipSockets').should('have.length', 1)
        emitFlip('Healthy Quiet Feed')
        cy.contains('Healthy Quiet Feed').should('be.visible')
    })

    it('recovers when the connection setup reply never arrives', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ dropFirstHandshake: true, filter: {} })
        cy.window().should(window => {
            expect((window as any).websocket.sent.some(request => request.type === 'setConId')).to.equal(true)
        })
        cy.tick(20_000)
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        expectSubscriptionCount(1)
        emitFlip('Recovered Setup')
        cy.contains('Recovered Setup').should('be.visible')
    })

    it('restores only the authenticated feed after reconnecting', () => {
        visitFlipper({ authenticated: true, filter: {} })
        expectSubscriptionCount(1, 'subFlip')
        cy.window().then(window => {
            const oldValue = window.sessionStorage.getItem('googleId')!
            const newValue = oldValue + '-rotated'
            window.localStorage.setItem('googleId', newValue)
            window.dispatchEvent(new window.StorageEvent('storage', { key: 'googleId', oldValue, newValue, storageArea: window.localStorage }))
            expect(window.sessionStorage.getItem('googleId')).to.equal(newValue)
        })
        cy.window().then(window => (window as any).websocket.close())
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        expectSubscriptionCount(1, 'subFlip')
        expectSubscriptionCount(0)
        cy.window().should(window => {
            const sent = (window as any).websocket.sent.map(request => request.type)
            expect(sent.indexOf('loginWithToken')).to.be.lessThan(sent.indexOf('subFlip'))
        })
        emitFlip('Authenticated Reconnected Flip')
        cy.contains('Authenticated Reconnected Flip').should('be.visible')
    })

    it('uses the rotated token when reconnecting before the storage event arrives', () => {
        visitFlipper({ authenticated: true, filter: {} })
        expectSubscriptionCount(1, 'subFlip')
        const rotatedToken = googleToken + '-rotated'
        cy.window().then(window => {
            window.localStorage.setItem('googleId', rotatedToken)
            expect(window.sessionStorage.getItem('googleId')).to.equal(googleToken)
            ;(window as any).websocket.close()
        })
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        expectSubscriptionCount(1, 'subFlip')
        expectSubscriptionCount(0)
        cy.window().should(window => {
            const sent = (window as any).websocket.sent
            const loginIndex = sent.findIndex(request => request.type === 'loginWithToken')
            expect(loginIndex).to.be.at.least(0).and.lessThan(sent.findIndex(request => request.type === 'subFlip'))
            expect(sent[loginIndex].data).to.equal(rotatedToken)
        })
    })

    it('retries a lost login reply before restoring the account subscription', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ authenticated: true, dropReconnectLogin: true, filter: {} })
        expectSubscriptionCount(1, 'subFlip')
        cy.window().then(window => (window as any).websocket.close())
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        cy.window().should(window => {
            expect((window as any).websocket.sent.some(request => request.type === 'loginWithToken')).to.equal(true)
        })
        expectSubscriptionCount(0, 'subFlip')
        cy.tick(20_000)
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 3)
        expectSubscriptionCount(1, 'subFlip')
        expectSubscriptionCount(0)
        emitFlip('Recovered Account Login')
        cy.contains('Recovered Account Login').should('be.visible')
    })

    it('does not resurrect the flipper subscription after leaving the page', () => {
        visitFlipper({ filter: {} })
        expectSubscriptionCount(1)
        cy.get('#onlyBinCheckbox').check()
        cy.get('a[href="/premium"]:visible').first().click()
        cy.location('pathname').should('equal', '/premium')
        cy.window().should(window => {
            expect((window as any).websocket.sent.some(request => request.type === 'unsubFlip')).to.equal(true)
        })
        cy.window().then(window => (window as any).websocket.close())
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        cy.window().should(window => {
            expect((window as any).websocket.sent.some(request => request.type === 'setConId')).to.equal(true)
        })
        expectSubscriptionCount(0)
    })

    it('does not let an offline unsubscribe stop a newly mounted feed', () => {
        cy.clock(Date.now(), ['Date', 'setInterval', 'clearInterval'])
        visitFlipper({ dropFirstHandshake: true, filter: {} })
        cy.get('a[href="/premium"]:visible').first().click()
        cy.location('pathname').should('equal', '/premium')
        cy.go('back')
        cy.location('pathname').should('equal', '/flipper')
        cy.contains('Clear flips!').click()
        cy.tick(20_000)
        cy.window().its('flipSockets', { timeout: 10000 }).should('have.length', 2)
        expectSubscriptionCount(1)
        cy.window().should(window => {
            expect((window as any).websocket.sent.filter(request => request.type === 'unsubFlip')).to.have.length(0)
        })
        emitFlip('Returned While Offline')
        cy.contains('Returned While Offline').should('be.visible')
    })

    it('refreshes visible account filters even when restriction lists do not change', () => {
        visitFlipper({ authenticated: true, filter: {} })
        expectSubscriptionCount(1, 'subFlip')
        cy.window().then(window => {
            const socket = (window as any).websocket
            socket.onmessage(
                new MessageEvent('message', {
                    data: JSON.stringify({
                        mId: socket.subscriptionId,
                        type: 'flipSettings',
                        data: JSON.stringify({
                            minProfit: 25000000,
                            onlyBin: true,
                            blacklist: [],
                            whitelist: []
                        })
                    })
                })
            )
        })
        cy.get('#onlyBinCheckbox').should('be.checked')
        cy.get('#min-profit')
            .invoke('val')
            .should(value => expect(String(value).replace(/\D/g, '')).to.equal('25000000'))
        cy.get('#min-profit').clear().type('0')
        cy.get('#onlyBinCheckbox').uncheck()
        cy.window().should(window => {
            const filter = JSON.parse(JSON.parse(window.localStorage.getItem('userSettings')!).flipperFilters)
            expect(filter.minProfit).to.equal(0)
            expect(filter.onlyBin).to.equal(false)
        })
        emitFlip('Cleared Account Filters')
        cy.contains('Cleared Account Filters').should('be.visible')
    })

    for (const width of [1280, 375]) {
        it(`allows loosening filters without an overlapping list at ${width}px`, () => {
            cy.viewport(width, 900)
            visitFlipper()
            cy.contains('button', 'Loosen limiting filters').should('be.visible').click()
            cy.window().should(window => {
                const settings = JSON.parse(window.localStorage.getItem('userSettings')!)
                expect(JSON.parse(settings.flipperFilters).minProfit).to.equal(3_000_000)
            })
        })
    }

    it('prefills the restriction filter when a filter search result is picked', () => {
        cy.intercept('GET', '**/command/flipFilters/*', [])
        cy.intercept('GET', '**/api/filter/options*', [
            { name: 'sharpness', options: ['None', '1', '2', '3', '4', '5', '6', '7'], type: 16, longType: 'NUMERICAL', description: null }
        ])
        cy.intercept('GET', '**/api/item/search/hyperion%20sharp%207*', [
            {
                name: 'Hyperion · Sharpness 7',
                id: 'HYPERION?sharpness=7',
                type: 'filter',
                iconUrl: 'https://sky.coflnet.com/static/icon/HYPERION',
                img: null,
                tier: 'MYTHIC',
                tag: 'HYPERION'
            }
        ]).as('itemSearch')
        visitFlipper({ authenticated: true, filter: {} })
        cy.contains('Filter Rules').click()
        cy.contains('Add new restriction').click()
        cy.get('.rbt-input-main').first().type('hyperion sharp 7')
        cy.wait('@itemSearch')
        cy.contains('.dropdown-item', 'Hyperion · Sharpness 7').click()
        // the item chip carries the plain item name, the filter is applied in the ItemFilter below
        cy.get('.rbt-token').should('contain.text', 'Hyperion').and('not.contain.text', 'Sharpness')
        cy.contains('form', /sharpness/i).find('input').should($inputs => {
            expect(Array.from($inputs).map(i => (i as HTMLInputElement).value)).to.include('7')
        })
    })
})
