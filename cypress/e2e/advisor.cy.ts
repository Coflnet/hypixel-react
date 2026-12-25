import { googleToken, installAuthenticatedWebSocket } from '../support/authenticatedWebSocket'

const MINER_ID = '123456781234123412341234567890ab'
const FARMER_ID = 'aaaa56781234123412341234567890ab'
const ADVISOR = /\/api\/advisor$/
const ALL_PREFERENCES = /\/api\/advisor\/preferences\?/
const FORGE_PREFERENCES = /\/api\/advisor\/preferences\/forge\?/
const TOKEN = 'eyJhbGciOiJub25lIn0.eyJlbWFpbCI6ImFkdmlzb3JAZXhhbXBsZS5jb20iLCJleHAiOjQxMDI0NDQ4MDB9.signature'
const collect = {
    kind: 'forge',
    id: 'forge:collect',
    title: 'Collect the Forge',
    onClick: '/warp mines',
    steps: [
        { text: 'Warp to the Dwarven Mines', status: 'done' },
        {
            text: 'Pick up the finished items',
            status: 'doing',
            done: 1,
            total: 3,
            onClick: '/warp forge'
        }
    ],
    value: { oneOffProfit: 1200000 }
}

function replyFor(playerName: string, plan = {}, entries: unknown[] = []) {
    return {
        playerId: playerName === 'Farmer' ? FARMER_ID : MINER_ID,
        playerName,
        plan,
        kinds: [
            {
                kind: 'forge',
                displayName: 'Forge',
                group: 'Mining',
                defaultEnabled: true
            }
        ],
        preferences: { entries }
    }
}

function visitSignedIn() {
    cy.intercept('GET', '**/api/user/terms*', { body: { required: false } })
    cy.visit('/advisor', {
        onBeforeLoad(window) {
            installAuthenticatedWebSocket(window, true, TOKEN)
            window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
        }
    })
}

describe('SkyBlock Advisor', () => {
    it('links from the tasks page and prompts for sign-in without requesting a private plan', () => {
        cy.intercept('GET', ADVISOR, () => {
            throw new Error('The anonymous page requested a private advisor plan')
        })
        cy.visit('/tasks', {
            onBeforeLoad(window) {
                window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
            }
        })
        cy.contains('Open your SkyBlock Advisor').click()
        cy.location('pathname', { timeout: 15000 }).should('equal', '/advisor')
        cy.contains('Sign in to see recommendations for your player.').should('be.visible')
    })

    it('describes the advisor to signed-out visitors and search engines only', () => {
        cy.request('/advisor').then(({ body }) => {
            const page = new DOMParser().parseFromString(body, 'text/html')
            expect(page.querySelector('meta[name="robots"][content*="noindex"]')).to.equal(null)
            expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href')).to.equal('https://sky.coflnet.com/advisor')
            expect(page.querySelector('main')?.textContent).to.contain('A Hypixel SkyBlock profit plan for your own player')
            const faq = Array.from(page.querySelectorAll('script[type="application/ld+json"]')).map(s => JSON.parse(s.textContent!)).find(d => d['@type'] === 'FAQPage')
            expect(faq.mainEntity).to.have.length(4)
            const visibleText = page.querySelector('main')?.textContent
            for (const { name, acceptedAnswer } of faq.mainEntity) {
                expect(visibleText).to.contain(name).and.to.contain(acceptedAnswer.text)
            }
        })
        cy.intercept('GET', ADVISOR, { body: replyFor('Miner', { checklist: [collect] }) })
        visitSignedIn()
        cy.contains('Plan for Miner').should('be.visible')
        cy.contains('Questions about the advisor').should('not.exist')
    })

    it('ignores a stale tab login when returning after logout elsewhere', () => {
        cy.intercept('GET', ADVISOR, () => {
            throw new Error('The previous account was used after sign-out')
        })
        cy.visit('/advisor', {
            onBeforeLoad(window) {
                window.sessionStorage.setItem('googleId', TOKEN)
                window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
            }
        })
        cy.contains('Sign in to see recommendations').should('be.visible').closest('.alert').contains('button', 'Sign in').click()
        cy.contains('.modal-title', 'Sign in to SkyCofl').should('be.visible')
    })

    it('clears private results when a remembered login is removed in another tab', () => {
        cy.intercept('GET', ADVISOR, { body: replyFor('Miner', { checklist: [collect] }) })
        visitSignedIn()
        cy.contains('Plan for Miner').should('be.visible')
        cy.window().then(window => {
            window.localStorage.removeItem('googleId')
            window.dispatchEvent(new window.StorageEvent('storage', { key: 'googleId', oldValue: TOKEN, storageArea: window.localStorage }))
        })
        cy.contains('Sign in to see recommendations').should('be.visible')
        cy.contains('Plan for Miner').should('not.exist')
        cy.contains('Collect the Forge').should('not.exist')
    })

    it('starts a new session when another tab switches accounts', () => {
        let loads = 0
        cy.on('window:before:load', window => {
            if (++loads > 1) installAuthenticatedWebSocket(window, false, googleToken)
        })
        cy.intercept('GET', ADVISOR, request => {
            request.reply({ body: replyFor(request.headers.googletoken === googleToken ? 'Farmer' : 'Miner') })
        })
        visitSignedIn()
        cy.contains('Plan for Miner').should('be.visible')
        cy.window().should(window => expect(window.sessionStorage.getItem('googleId')).to.equal(TOKEN))
        cy.window().then(window => {
            window.localStorage.setItem('googleId', googleToken)
            window.dispatchEvent(
                new window.StorageEvent('storage', { key: 'googleId', oldValue: TOKEN, newValue: googleToken, storageArea: window.localStorage })
            )
        })
        cy.wrap(null).should(() => expect(loads).to.equal(2))
        cy.window().should(window => expect(window.sessionStorage.getItem('googleId')).to.equal(googleToken))
        cy.contains('Plan for Farmer').should('be.visible')
        cy.contains('Plan for Miner').should('not.exist')
    })

    it('uses the refreshed token after a same-tab socket reconnect', () => {
        const refreshed = TOKEN + '-refreshed'
        cy.intercept('GET', ADVISOR, request => {
            request.reply({ body: replyFor(request.headers.googletoken === refreshed ? 'Farmer' : 'Miner') })
        })
        visitSignedIn()
        cy.contains('Plan for Miner').should('be.visible')
        cy.window().should(window => expect(window.sessionStorage.getItem('googleId')).to.equal(TOKEN))
        cy.window().then(window => {
            window.localStorage.setItem('googleId', refreshed)
            window.sessionStorage.setItem('googleId', refreshed)
            window.dispatchEvent(new window.CustomEvent('flip_socket_state_changed', { detail: true }))
        })
        cy.contains('Plan for Farmer').should('be.visible')
        cy.contains('Plan for Miner').should('not.exist')
    })

    it('fills in the plan when remaining providers finish', () => {
        let requests = 0
        cy.intercept('GET', ADVISOR, request => {
            expect(request.headers.googletoken).to.equal(TOKEN)
            requests += 1
            request.reply({
                body: replyFor('Miner', {
                    checklist: [collect],
                    providerStatus: [{ state: requests <= 5 ? 'pending' : 'ok' }],
                    activeTask:
                        requests <= 5
                            ? null
                            : {
                                  kind: 'active_task',
                                  id: 'active_task:mithril',
                                  title: 'Mine Mithril',
                                  value: { paybackHours: 4, paybackDays: 2, resaleValue: 50000 }
                              }
                })
            })
        })
        visitSignedIn()
        cy.contains('Plan for Miner').should('be.visible')
        cy.contains('Some recommendations are still loading.').should('be.visible')
        cy.contains('Collect the Forge').should('be.visible')
        cy.contains('Pick up the finished items (1/3)').should('be.visible')
        cy.contains('code', '/warp mines').should('be.visible')
        cy.contains('code', '/warp forge').should('be.visible')
        cy.contains('1.2M coins per cycle').should('be.visible')
        cy.contains('Mine Mithril', { timeout: 30000 }).should('be.visible')
        cy.contains('4 hours to break even after resale').should('be.visible')
        cy.contains('2 calendar days').should('be.visible')
        cy.contains('Some recommendations are still loading.').should('not.exist')
    })

    it('reloads preferences when a save finishes after a socket token refresh', () => {
        let saved = false
        let finish: (() => void) | undefined
        const fresh = TOKEN + '-rotated'
        cy.intercept('GET', ADVISOR, request => {
            if (request.headers.googletoken === fresh) request.alias = 'rotated'
            request.reply({ body: replyFor('Miner', { checklist: saved ? [] : [collect] }) })
        })
        cy.intercept(
            'PUT',
            FORGE_PREFERENCES,
            request =>
                new Promise<void>(resolve => {
                    finish = () => {
                        saved = true
                        request.reply({ body: { entries: [] } })
                        resolve()
                    }
                })
        ).as('delayedSave')
        visitSignedIn()
        cy.contains('article', 'Collect the Forge').contains('button', 'Snooze 1 hour').click()
        cy.wrap(null).should(() => expect(finish).to.be.a('function'))
        cy.window().then(window => {
            window.localStorage.setItem('googleId', fresh)
            window.sessionStorage.setItem('googleId', fresh)
            window.dispatchEvent(new window.CustomEvent('flip_socket_state_changed', { detail: true }))
        })
        cy.wait('@rotated')
        cy.contains('article', 'Collect the Forge').should('be.visible')
        cy.then(() => finish!())
        cy.wait('@delayedSave')
        cy.wait('@rotated')
        cy.contains('No recommendations are available right now.').should('be.visible')
    })

    it('refreshes a snooze that expired while the plan was in flight', () => {
        let reads = 0
        cy.intercept('GET', ADVISOR, request => {
            if (++reads === 1) {
                const snoozedUntil = new Date(Date.now() + 100).toISOString()
                request.reply({ delay: 500, body: replyFor('Miner', {}, [{ kind: collect.kind, itemId: collect.id, snoozedUntil }]) })
            } else {
                request.reply({ body: replyFor('Miner', { checklist: [collect] }) })
            }
        })
        visitSignedIn()
        cy.contains('article', 'Collect the Forge').should('be.visible')
    })

    it('saves and restores a recommendation preference for the displayed player', () => {
        let snoozedUntil: string | undefined
        cy.intercept('GET', ADVISOR, request => {
            const suppressed = snoozedUntil
                ? [
                      {
                          kind: collect.kind,
                          itemId: collect.id,
                          title: collect.title,
                          disabled: false,
                          reason: 'snoozed',
                          snoozedUntil
                      }
                  ]
                : []
            request.reply({
                body: replyFor('Miner', { checklist: snoozedUntil ? [] : [collect], suppressed }, suppressed)
            })
        })
        cy.intercept('PUT', FORGE_PREFERENCES, request => {
            expect(request.headers.googletoken).to.equal(TOKEN)
            expect(request.query).to.deep.equal({
                playerId: MINER_ID,
                itemId: 'forge:collect'
            })
            expect(request.body).to.deep.equal({ disabled: false, snoozeMinutes: 60 })
            snoozedUntil = new Date(Date.now() + 60 * 60 * 1000).toISOString()
            request.reply({
                body: {
                    entries: [{ kind: 'forge', itemId: 'forge:collect', snoozedUntil }]
                }
            })
        }).as('snooze')
        cy.intercept('DELETE', FORGE_PREFERENCES, request => {
            expect(request.query).to.deep.equal({
                playerId: MINER_ID,
                itemId: 'forge:collect'
            })
            snoozedUntil = undefined
            request.reply({ body: { entries: [] } })
        }).as('restore')
        visitSignedIn()
        cy.contains('article', 'Collect the Forge').contains('button', 'Snooze 1 hour').click()
        cy.wait('@snooze')
        cy.contains('article', 'Collect the Forge').should('not.exist')
        cy.contains('summary', 'Recommendation preferences').click()
        cy.contains('li', 'Collect the Forge').contains('button', 'Restore').click()
        cy.wait('@restore')
        cy.contains('article', 'Collect the Forge').should('be.visible')
    })

    it('uses the Derpy preference marker to hold and resume minion collection', () => {
        const marker = 'minion_collect:until_derpy'
        const endpoint = /\/api\/advisor\/preferences\/minion_collect\?/
        let waiting = false
        cy.intercept('GET', ADVISOR, request => {
            const recommendation = {
                kind: 'minion_collect',
                id: 'minion_collect:collect',
                title: waiting ? 'Make room before Derpy' : 'Collect minions',
                actions: [waiting ? { id: 'resume_collect', label: 'Collect all' } : { id: 'until_derpy', label: 'Until Derpy' }]
            }
            const entries = waiting ? [{ kind: recommendation.kind, itemId: marker, snoozedUntil: '2099-01-01T00:00:00Z' }] : []
            request.reply({ body: replyFor('Miner', { checklist: [recommendation] }, entries) })
        })
        cy.intercept('PUT', endpoint, request => {
            expect(request.query).to.deep.equal({ playerId: MINER_ID, itemId: marker })
            expect(request.body).to.deep.equal({ disabled: false, until: 'derpy' })
            waiting = true
            request.reply({ body: {} })
        }).as('waitForDerpy')
        cy.intercept('DELETE', endpoint, request => {
            expect(request.query).to.deep.equal({ playerId: MINER_ID, itemId: marker })
            waiting = false
            request.reply({ body: {} })
        }).as('collectAll')
        visitSignedIn()
        cy.contains('button', 'Until Derpy').click()
        cy.wait('@waitForDerpy')
        cy.contains('Make room before Derpy').should('be.visible')
        cy.contains('button', 'Collect all').click()
        cy.wait('@collectAll')
        cy.contains('Collect minions').should('be.visible')
    })

    it('recovers after a temporary failure and offers a Premium destination when locked', () => {
        cy.intercept('GET', ADVISOR, { statusCode: 503, body: {} }).as('unavailable')
        visitSignedIn()
        cy.wait('@unavailable')
        cy.contains('Your plan is temporarily unavailable.').should('be.visible')
        cy.intercept('GET', ADVISOR, { statusCode: 403, body: {} }).as('locked')
        cy.contains('button', 'Try again').click()
        cy.wait('@locked')
        cy.contains('SkyBlock Advisor requires Premium.').should('be.visible')
        cy.contains('a', 'Explore Premium').should('have.attr', 'href', '/premium')
    })

    it('drops the old plan and sends preference mutations with the current login', () => {
        const secondToken = `${TOKEN}-second`
        let oldRequests = 0
        cy.intercept('GET', ADVISOR, request => {
            if (request.headers.googletoken === secondToken) {
                request.reply({ body: replyFor('Farmer', {}, [{ kind: 'forge', disabled: true }]) })
            } else {
                oldRequests += 1
                request.reply(oldRequests === 1 ? { body: replyFor('Miner') } : { delay: 500, body: replyFor('Old Response') })
            }
        })
        cy.intercept('DELETE', ALL_PREFERENCES, request => {
            expect(request.headers.googletoken).to.equal(secondToken)
            expect(request.query).to.deep.equal({ playerId: FARMER_ID })
            request.reply({ body: { entries: [] } })
        }).as('reset')
        visitSignedIn()
        cy.contains('Plan for Miner').should('be.visible')
        cy.window().should(window => expect(window.sessionStorage.getItem('googleId')).to.equal(TOKEN))
        cy.contains('button', 'Refresh plan').click()
        cy.wrap(null).should(() => expect(oldRequests).to.equal(2))
        cy.window().then(window => {
            window.localStorage.setItem('googleId', secondToken)
            window.dispatchEvent(
                new window.StorageEvent('storage', { key: 'googleId', oldValue: TOKEN, newValue: secondToken, storageArea: window.localStorage })
            )
        })
        cy.contains('Plan for Farmer').should('be.visible')
        cy.window().should(window => expect(window.sessionStorage.getItem('googleId')).to.equal(secondToken))
        cy.contains('Plan for Miner').should('not.exist')
        cy.contains('summary', 'Recommendation preferences').click()
        cy.contains('button', 'Reset all preferences').click()
        cy.wait('@reset')
        cy.contains('Plan for Old Response').should('not.exist')
    })
})
