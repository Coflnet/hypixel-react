import { pageText, tickUntil } from '../support/clock'
import { formatMoney } from '../../utils/PricingUtils'
import { playContext } from '../support/playContext'
import {
    googleToken,
    confirmDeclaration,
    wizardOption,
    type StubResponse,
    visitAuthenticatedPage,
    stubProducts,
    stubSubscriptions,
    activeSubscription
} from '../support/premiumAccount'

function deleteAccountButton() {
    return cy.contains('button', /^Delete account$/)
}

describe('Google Play subscription management', () => {
    const manageUrl = 'https://play.google.com/store/account/subscriptions?sku=premium_plus&package=com.coflnet.sky'
    const playSubscription = {
        ...activeSubscription, externalId: 'play-active', providerSlug: 'googleplay', manageUrl,
        canResume: true, canChangePlan: true, canExtendLongTerm: true, termWeeks: 13
    }

    for (const enabled of [true, false]) {
        it(`puts active and canceled Play subscriptions under Google Play management with the rollout ${enabled ? 'on' : 'off'}`, () => {
            stubProducts()
            stubSubscriptions({ body: [
                playSubscription,
                { ...playSubscription, externalId: 'play-canceled', endsAt: '2099-01-15T00:00:00Z' },
                activeSubscription
            ] })
            visitAuthenticatedPage('/account', window => Object.assign(window, { __playSubscriptionsEnabled: enabled }))
            for (const id of ['play-active', 'play-canceled']) {
                cy.get(`#subscription-${id}`).within(() => {
                    cy.contains('a', 'Manage in Google Play').should('be.visible').and('have.attr', 'href', manageUrl)
                    cy.get('button, [data-testid="reactivate-subscription"]').should('not.exist')
                })
            }
            cy.get('#subscription-active-subscription').contains('button', 'Cancel subscription').should('be.visible')
            cy.contains('h2', 'Danger Zone').parent().contains('p', 'Subscription #play-active').parent().within(() => {
                cy.contains('a', 'Manage in Google Play').should('be.visible').and('have.attr', 'href', manageUrl)
                cy.contains('button', 'Cancel subscription').should('not.exist')
            })
        })
    }

    for (const manageUrl of [playSubscription.manageUrl, undefined]) {
        it(`offers Play management and prepaid time on the Premium page with the rollout off ${manageUrl ? 'with' : 'without'} a management link`, () => {
            const subscription = { ...playSubscription, manageUrl }
            const expectedUrl = manageUrl ?? 'https://play.google.com/store/account/subscriptions'
            stubProducts({ body: { premium_plus: { expiresAt: '2099-02-01T00:00:00Z' } } })
            stubSubscriptions({ body: [subscription] })
            visitAuthenticatedPage('/premium', window => playContext(window, false, 'browser'))

            cy.contains('#extendPremium a', 'Manage in Google Play').should('be.visible').and('have.attr', 'href', expectedUrl)
            cy.contains('#extendPremium button', 'Extend with a subscription').should('not.exist')
            cy.get('#extendPremium').should('not.contain.text', 'billed in addition')
            cy.get('[data-testid="premium-wizard"]').should('not.exist')
            cy.contains('#extendPremium summary', 'Advanced Options').click()
            cy.contains('#extendPremium h4', /^Prepaid$/).should('be.visible')
        })
    }

    it('offers subscription extension after Play cancellation on the Premium page with the rollout off', () => {
        stubProducts({ body: { premium_plus: { expiresAt: '2099-02-01T00:00:00Z' } } })
        stubSubscriptions({ body: [{ ...playSubscription, endsAt: '2099-01-15T00:00:00Z' }] })
        visitAuthenticatedPage('/premium', window => playContext(window, false, 'browser'))

        cy.contains('#extendPremium button', 'Extend with a subscription').should('be.visible').and('be.enabled')
    })

    for (const enabled of [true, false]) {
        it(`${enabled ? 'hides' : 'keeps'} Stripe reactivation in the app with the rollout ${enabled ? 'on' : 'off'}`, () => {
            stubProducts()
            stubSubscriptions({ body: [{ ...activeSubscription, providerSlug: 'stripe', endsAt: '2099-01-15T00:00:00Z', canResume: true }] })
            visitAuthenticatedPage('/account', window => playContext(window, enabled))
            cy.get('#subscription-active-subscription').should('contain.text', 'Canceled')
                .find('[data-testid="reactivate-subscription"]').should(enabled ? 'not.exist' : 'be.visible')
        })
    }
})

describe('Notifier pricing in the app', () => {
    for (const enabled of [true, false]) {
        it(`${enabled ? 'hides' : 'keeps'} the web upgrade offer with the rollout ${enabled ? 'on' : 'off'}`, () => {
            stubProducts()
            cy.intercept('GET', '**/api/notifications/listeners', { body: [] })
            cy.intercept('GET', '**/api/notifications/targets', { body: [] })
            cy.intercept('GET', '**/api/notifications/subscriptions', { body: [1, 2, 3].map(id => ({ id, targets: [] })) })
            visitAuthenticatedPage('/subscriptions', window => playContext(window, enabled))
            cy.get('#notifier-3').should('be.visible')
            cy.contains('a', 'Upgrade Now').should(enabled ? 'not.exist' : 'be.visible')
            cy.contains('€16.69 for the first 52 weeks').should(enabled ? 'not.exist' : 'be.visible')
        })
    }
})

describe('Premium refresh after checkout', () => {
    const ownership = { premium: { expiresAt: '2099-02-01T00:00:00Z' } }
    const cacheKey = 'skycoflApiCache:premium-products:cypress%40example.com'

    for (const path of ['/premium', '/account']) {
        it(`picks up delayed payment confirmation on ${path} without reloading`, () => {
            const lookups = { products: 0, subscriptions: 0 }
            let paid = false
            cy.intercept('POST', '**/api/premium/user/owns', request => {
                lookups.products++
                request.reply({ body: paid ? ownership : {} })
            })
            cy.intercept('GET', '**/api/premium/subscription', request => {
                lookups.subscriptions++
                request.reply({ body: paid ? [{ ...activeSubscription, productName: 'premium' }] : [] })
            })
            // The page polls every 5 seconds; faked timers let the test skip that wait.
            let page: Cypress.AUTWindow
            cy.clock(Date.now(), ['setTimeout', 'clearTimeout'])
            visitAuthenticatedPage(path, window => {
                page = window
            })
            tickUntil(() => lookups.products > 0 && lookups.subscriptions > 0 && pageText(page).includes('No Premium'), 'the first lookup shows no Premium')
            cy.then(() => {
                paid = true
            })
            tickUntil(() => pageText(page).includes('Premium (Subscription)'), 'a poll picks up the payment')
            cy.contains('No Premium').should('not.exist')
            if (path === '/premium') cy.get('#extendPremium').should('be.visible')
            cy.window().then(window => {
                expect(JSON.parse(window.sessionStorage.getItem(cacheKey)!).value).to.deep.equal(ownership)
                expect(JSON.parse(window.localStorage.getItem('lastPremiumProducts')!)).to.deep.equal(ownership)
            })
        })
    }

    it('refreshes immediately on returning to the tab despite a fresh empty cache', () => {
        stubProducts()
        stubSubscriptions({ body: [] })
        visitAuthenticatedPage('/premium', window => {
            cy.spy(window, 'addEventListener').as('windowListeners')
        })
        cy.wait(['@products', '@subscriptions'])
        cy.contains('No Premium').should('be.visible')
        cy.get('@windowListeners').should('have.been.calledWith', 'focus')
        // The initial empty UI can render before the first response is applied.
        // Returning to the tab must happen after that request has filled its cache.
        cy.window().should(window => {
            expect(JSON.parse(window.sessionStorage.getItem(cacheKey) || 'null')?.value).to.deep.equal({})
        })
        cy.intercept('POST', '**/api/premium/user/owns', { body: ownership }).as('refreshedProducts')
        cy.window().then(window => window.dispatchEvent(new window.Event('focus')))
        cy.wait('@refreshedProducts')
        cy.get('#extendPremium').should('be.visible')
    })

    it('does not reset the selected purchase step when ownership is unchanged', () => {
        stubProducts({ body: ownership })
        stubSubscriptions({ body: [] })
        visitAuthenticatedPage('/premium?tier=premium_plus')
        cy.wait(['@products', '@subscriptions'])
        wizardOption(/^CoflCoins$/).click()
        cy.get('#buyPremium').contains('Choose Your Package').should('be.visible')
        cy.window().then(window => window.dispatchEvent(new window.Event('focus')))
        cy.wait('@products')
        cy.get('#buyPremium').contains('Choose Your Package').should('be.visible')
    })

    it('refreshes checkout-return caches, pauses in the background, and backs off after two minutes', () => {
        let fulfilled = false
        let updates = 0
        cy.intercept('POST', '**/api/premium/user/owns', request => request.reply({ body: fulfilled ? ownership : {} })).as('products')
        cy.clock(Date.now(), ['Date', 'setTimeout', 'clearTimeout'])
        visitAuthenticatedPage('/success', window => {
            window.sessionStorage.setItem(cacheKey, JSON.stringify({ expiresAt: Date.now() + 300000, value: {} }))
            window.addEventListener('premium.products.updated', () => { updates++ })
        })
        cy.wait('@products')
        cy.tick(0)
        cy.wrap(null).should(() => expect(updates).to.equal(1))
        // the page waits for the booked payment (cypress/e2e/payment-success.cy.ts) while the ownership cache refreshes
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.window().then(window => Object.defineProperty(window.document, 'visibilityState', { configurable: true, value: 'hidden' }))
        cy.tick(15000)
        cy.get('@products.all').should('have.length', 1)
        cy.then(() => { fulfilled = true })
        cy.window().then(window => {
            Object.defineProperty(window.document, 'visibilityState', { configurable: true, value: 'visible' })
            window.document.dispatchEvent(new window.Event('visibilitychange'))
        })
        cy.wait('@products')
        cy.wrap(null).should(() => expect(updates).to.equal(2))
        cy.window().should(window => expect(JSON.parse(window.sessionStorage.getItem(cacheKey)!).value).to.deep.equal(ownership))
        cy.tick(5000)
        cy.wait('@products')
        cy.wrap(null).should(() => expect(updates).to.equal(3))
        cy.clock().invoke('setSystemTime', Date.now() + 180000)
        cy.tick(5000)
        cy.wait('@products')
        cy.wrap(null).should(() => expect(updates).to.equal(4))
        cy.get('@products.all').then(requests => {
            const count = requests.length
            cy.tick(29000)
            cy.get('@products.all').should('have.length', count)
            cy.tick(1000)
            cy.wait('@products')
        })
        cy.get('@products.all').then(requests => {
            const count = requests.length
            cy.visit('/about')
            cy.tick(30000)
            cy.get('@products.all').should('have.length', count)
        })
    })
})

describe('Account deletion with subscription lookup', () => {
    it('shows delegated premium as owner-managed without subscription controls', () => {
        stubProducts({ statusCode: 200, body: {
            premium_plus: { expiresAt: '2099-02-01T00:00:00Z', ownerId: 'another-account', slotId: 42, canManage: false }
        } })
        stubSubscriptions({ statusCode: 200, body: [] })
        visitAuthenticatedPage()
        cy.wait(['@products', '@subscriptions'])
        cy.contains('Provided by another account. Only the purchaser can change or cancel this slot.').should('be.visible')
        cy.contains('button', 'Cancel subscription').should('not.exist')
        cy.contains('Reactivate subscription').should('not.exist')
    })

    for (const path of ['/account', '/premium']) {
        it(`refreshes assigned Premium on ${path} despite a cached empty ownership response`, () => {
            stubProducts({ body: {
                premium: { expiresAt: '2099-02-01T00:00:00Z', ownerId: '7', slotId: 1, canManage: false },
                starter_premium: { expiresAt: '2099-02-01T00:00:00Z', ownerId: '7', slotId: 1, canManage: false }
            } })
            stubSubscriptions({ body: [] })
            visitAuthenticatedPage(path, window => {
                window.sessionStorage.setItem('skycoflApiCache:premium-products:cypress%40example.com', JSON.stringify({
                    expiresAt: Date.now() + 300000, value: {}
                }))
            })
            cy.wait(['@products', '@subscriptions'])
            cy.contains('Provided by another account. Only the purchaser can change or cancel this slot.').should('be.visible')
            cy.contains('button', 'Cancel subscription').should('not.exist')
        })
    }

    it('stays disabled while subscriptions load, then preserves authenticated deletion', () => {
        stubProducts()
        stubSubscriptions({ statusCode: 200, delay: 1200, body: [] })
        cy.intercept('DELETE', '**/api/user/me', request => {
            expect(request.headers.googletoken).to.equal(googleToken)
            request.reply({ statusCode: 200, body: { message: 'Deleted' } })
        }).as('deleteAccount')

        visitAuthenticatedPage()

        deleteAccountButton().should('be.disabled')
        cy.wait('@subscriptions')
        deleteAccountButton().should('be.enabled').click()
        cy.get('#deleteAccountConfirmation').type('DELETE')
        cy.contains('button', 'Permanently delete my account').should('be.enabled').click()
        cy.wait('@deleteAccount')
    })

    it('stays disabled when subscription lookup fails', () => {
        stubProducts()
        stubSubscriptions({ forceNetworkError: true })

        visitAuthenticatedPage()

        cy.wait('@subscriptions')
        deleteAccountButton().should('be.disabled')
        cy.contains('Premium subscriptions could not be loaded').should('be.visible')
    })

    it('allows deletion when only product loading fails and there is no subscription', () => {
        stubProducts({ forceNetworkError: true })
        stubSubscriptions({ statusCode: 200, body: [] })

        visitAuthenticatedPage()

        cy.wait(['@products', '@subscriptions'])
        cy.contains('Premium products could not be loaded').should('be.visible')
        deleteAccountButton().should('be.enabled')
    })

    it('blocks an active subscription and shows a labeled cancel control without products', () => {
        stubProducts({ forceNetworkError: true })
        stubSubscriptions({ statusCode: 200, body: [activeSubscription] })
        cy.intercept('DELETE', '**/api/premium/subscription/active-subscription', { statusCode: 200 }).as('cancelSubscription')

        visitAuthenticatedPage()

        cy.wait(['@products', '@subscriptions'])
        deleteAccountButton().should('be.disabled')
        cy.contains('button', 'Cancel subscription').should('be.visible')
        cy.contains('h2', 'Danger Zone')
            .parent()
            .then(dangerZone => {
                let buttons = dangerZone.find('button').toArray()
                let cancelButtonIndex = buttons.findIndex(button => button.textContent?.includes('Cancel subscription'))
                let deleteButtonIndex = buttons.findIndex(button => button.textContent?.trim() === 'Delete account')
                expect(cancelButtonIndex).to.be.lessThan(deleteButtonIndex)
                cy.wrap(buttons[cancelButtonIndex]).click()
            })
        cy.contains('.modal-title', 'Cancel Subscription').should('be.visible')
        cy.contains('button', 'Confirm cancellation').click()
        cy.wait('@cancelSubscription')
        cy.contains('Premium products could not be loaded').should('be.visible')
    })

    it('blocks a canceled subscription until its paid period expires', () => {
        stubProducts()
        stubSubscriptions({
            statusCode: 200,
            body: [{ ...activeSubscription, externalId: 'canceled-subscription', endsAt: '2099-01-15T00:00:00Z' }]
        })

        visitAuthenticatedPage()

        cy.wait('@subscriptions')
        deleteAccountButton().should('be.disabled')
        cy.contains('Canceled').should('be.visible')
        cy.contains('button', 'Cancel subscription').should('not.exist')
    })
})

// regression: the legally required "cancel contracts here" page (§ 312k BGB) was not linked from sky.coflnet.com
describe('Contract cancellation link', () => {
    it('places the footer at the bottom of the viewport on a short page', () => {
        const height = 900
        cy.viewport(1280, height)
        cy.visit('/feedback')
        cy.get('footer[data-testid="site-footer"]').should(footer => {
            expect(footer[0].getBoundingClientRect().bottom).to.be.closeTo(height, 1)
        })
    })

    it('is in the footer of every page, in German for a German browser', () => {
        cy.visit('/about')
        cy.get('footer [data-testid="cancel-contract-link"]')
            .should('be.visible')
            .and('have.attr', 'href', 'https://coflnet.com/cancel-contract')
            .and('have.text', 'Cancel contracts here')
        cy.visit('/about', {
            onBeforeLoad(window) {
                Object.defineProperty(window.navigator, 'language', { value: 'de-DE' })
            }
        })
        cy.get('footer [data-testid="cancel-contract-link"]')
            .should('have.attr', 'href', 'https://coflnet.com/de/cancel-contract')
            .and('have.text', 'Verträge hier kündigen')
    })

    it('has a plain white withdrawal link in the footer, in German for a German browser', () => {
        cy.visit('/about')
        cy.get('footer [data-testid="withdraw-contract-link"]')
            .should('be.visible')
            .and('have.attr', 'href', 'https://coflnet.com/withdrawal#withdraw-contract')
            .and('have.attr', 'target', '_blank')
            .and('have.text', 'Withdraw from contract')
            .and('have.css', 'color', 'rgb(255, 255, 255)')
            .and('have.css', 'font-weight', '400')
            .and('have.css', 'border-width', '0px')
        cy.visit('/about', {
            onBeforeLoad(window) {
                Object.defineProperty(window.navigator, 'language', { value: 'de-DE' })
            }
        })
        cy.get('footer [data-testid="withdraw-contract-link"]')
            .should('have.attr', 'href', 'https://coflnet.com/de/withdrawal#withdraw-contract')
            .and('have.text', 'Vertrag widerrufen')
    })

    // regression: the fixed cookie banner and the anchor ad covered the footer's cancellation link
    it('stays reachable above a bar fixed at the bottom of the window', () => {
        cy.visit('/about')
        cy.document().then(document => {
            const banner = document.createElement('div')
            banner.className = 'CookieConsent'
            banner.setAttribute('style', 'position: fixed; left: 0; right: 0; bottom: 0; height: 140px; background: black; z-index: 999')
            document.body.appendChild(banner)
        })
        cy.get('footer[data-testid="site-footer"]').should('have.css', 'padding-bottom', `${16 + 140}px`)
        cy.scrollTo('bottom')
        cy.get('footer [data-testid="cancel-contract-link"]').should(link => {
            const box = link[0].getBoundingClientRect()
            const atLink = link[0].ownerDocument.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
            expect(atLink, 'the link is not covered').to.equal(link[0])
        })
        // the bar closed: the room goes away
        cy.get('.CookieConsent').invoke('remove')
        cy.get('footer[data-testid="site-footer"]').should('have.css', 'padding-bottom', '16px')
    })

    it('is in the opened sidebar on a phone, in plain white text in the footer', () => {
        cy.viewport('iphone-x')
        cy.visit('/about')
        cy.get('footer [data-testid="cancel-contract-link"]').should('have.css', 'color', 'rgb(255, 255, 255)').and('have.css', 'font-weight', '400')
        cy.get('#hamburgerIcon').click()
        // the menu scrolls on a short phone; the link sits at its end, above the cookie banner
        cy.get('#pro-sidebar [data-testid="cancel-contract-link"]')
            .scrollIntoView()
            .should('be.visible')
            .and('have.attr', 'href', 'https://coflnet.com/cancel-contract')
            .and('have.text', 'Cancel contracts here')
        cy.get('#pro-sidebar [data-testid="withdraw-contract-link"]')
            .scrollIntoView()
            .should('be.visible')
            .and('have.attr', 'href', 'https://coflnet.com/withdrawal#withdraw-contract')
            .and('have.text', 'Withdraw from contract')
            .and('have.css', 'color', 'rgb(255, 255, 255)')
            .and('have.css', 'font-weight', '400')
            .and('have.css', 'border-width', '0px')
    })

    // the account page cancels in place with its own buttons; the footer and the sidebar carry the legal link
    it('is not repeated next to the subscription cancel actions of the account page', () => {
        stubProducts()
        stubSubscriptions({ statusCode: 200, body: [activeSubscription] })
        visitAuthenticatedPage()
        cy.wait('@subscriptions')
        cy.contains('button', 'Cancel subscription').should('be.visible')
        cy.contains("You can also cancel on Coflnet's cancellation page").should('not.exist')
        cy.get('[data-testid="cancel-contract-link"]').should(links => {
            const inPage = links.toArray().filter(link => !link.closest('footer, #pro-sidebar'))
            expect(inPage, 'cancellation links outside the footer and the sidebar').to.have.length(0)
        })
        cy.contains('button', 'Cancel subscription').click()
        cy.get('.modal').should('contain.text', 'Access continues through the paid period').and('not.contain.text', 'Feedback is optional.')
        cy.get('.modal').contains('button', 'Keep subscription').should('be.visible')
        cy.get('.modal').contains('button', 'Confirm cancellation').should('be.visible')
        cy.get('.modal [data-testid="cancel-contract-link"]').should('not.exist')
        cy.get('footer [data-testid="cancel-contract-link"]').should('exist')
    })
})

describe('Subscription plan changes', () => {
    const plan = { productSlug: 'l_prem_plus-slots-4', title: 'Four Premium+ slots', price: 99.69,
        currencyCode: 'eur', ownershipSeconds: 2419200, slotCount: 4, isUpgrade: true }

    function openPlan(response: StubResponse = { statusCode: 200, body: [plan] }) {
        stubProducts()
        stubSubscriptions({ statusCode: 200, body: [activeSubscription] })
        cy.intercept('GET', '**/api/premium/subscription/active-subscription/plans', response).as('plans')
        visitAuthenticatedPage()
        cy.wait('@subscriptions')
        cy.contains('button', 'Change subscription plan').click()
        cy.wait('@plans')
    }

    it('shows the price, authenticates the change, and prevents duplicate submission', () => {
        cy.intercept('PUT', '**/api/premium/subscription/active-subscription/switch*', request => {
            expect(request.headers.googletoken).to.equal(googleToken)
            expect(request.query.targetProductSlug).to.equal(plan.productSlug)
            request.reply({ statusCode: 200, delay: 700, body: { status: 'completed' } })
        }).as('changePlan')
        openPlan()
        cy.contains('Four Premium+ slots').should('contain', '99.69')
        cy.contains('button', 'Upgrade and pay difference').click().should('be.disabled')
        cy.wait('@changePlan')
        cy.contains('Your subscription plan has been updated.').should('be.visible')
        cy.get('@changePlan.all').should('have.length', 1)
    })

    it('explains that downgrades preserve the paid tier until renewal', () => {
        cy.intercept('PUT', '**/api/premium/subscription/active-subscription/switch*', { statusCode: 200, body: { status: 'completed' } }).as('changePlan')
        openPlan({ statusCode: 200, body: [{ ...plan, productSlug: 'l_premium-slots-4', title: 'Four Premium slots', price: 29.69, isUpgrade: false }] })
        cy.contains('Your current paid tier stays active until renewal.').should('be.visible')
        cy.contains('Four Premium slots').should('contain', '29.69')
        cy.contains('button', 'Change next renewal').click()
        cy.wait('@changePlan')
    })

    it('provides the PayPal confirmation link without claiming completion', () => {
        const portal = 'https://test.lemonsqueezy.com/billing/subscription/update'
        cy.intercept('PUT', '**/api/premium/subscription/active-subscription/switch*', { statusCode: 200, body: { status: 'redirect', redirectUrl: portal } })
        openPlan()
        cy.contains('button', 'Upgrade and pay difference').click()
        cy.contains('a', 'Continue in Lemon Squeezy').should('have.attr', 'href', portal)
        cy.contains('Your subscription plan has been updated.').should('not.exist')
    })

    it('shows agreement errors without claiming the plan changed', () => {
        cy.intercept('PUT', '**/api/premium/subscription/active-subscription/switch*', { statusCode: 428, body: {} })
        openPlan()
        cy.contains('button', 'Upgrade and pay difference').click()
        cy.get('[role="alert"]').should('contain', 'agreement')
        cy.contains('a', 'Review agreement').should('have.attr', 'href', '/premium')
    })
})

describe('Premium page upgrade button', () => {
    const upgrade = { productSlug: 'l_prem_plus-slots-4', title: 'Four Premium+ slots', price: 99.69,
        currencyCode: 'eur', ownershipSeconds: 2419200, slotCount: 4, isUpgrade: true }
    const downgrade = { ...upgrade, productSlug: 'l_premium-slots-4', title: 'Four Premium slots', price: 29.69, isUpgrade: false }

    function visitPremium(subscriptions: StubResponse, path = '/premium') {
        stubProducts({ statusCode: 200, body: { premium: { expiresAt: '2099-02-01T00:00:00Z' } } })
        stubSubscriptions(subscriptions)
        visitAuthenticatedPage(path)
        cy.wait(['@products', '@subscriptions'])
    }

    // regression: existing Premium users got hard-coded net prices ("8.69 Euro (+VAT) / 4 weeks") that started a Lemon Squeezy
    // checkout past the provider routing and the promotion; they now extend through the purchase wizard
    it("extends Premium through the purchase wizard with the buyer's providers", () => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'DE' } })
        cy.intercept('GET', '**/api/premium/subscription/providers*', { body: [{ provider: 'stripe' }, { provider: 'paypal' }] }).as('providers')
        cy.intercept('POST', '**/api/topup/rates', {
            body: { products: [{ productSlug: 'l_premium', discountPercent: 0, providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: 9.69, discountedPrice: 9.69 }] }] }
        })
        visitPremium({ statusCode: 200, body: [] }, '/premium')
        cy.get('#extendPremium').should('not.contain.text', 'Euro').and('not.contain.text', '+VAT')
        cy.contains('#extendPremium button', 'Extend with a subscription').click()
        cy.get('#buyPremium').should('be.visible').and('contain.text', 'Extend Premium').and('contain.text', 'Choose Your Plan Type')
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^4 weeks$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        // the exact German charge every 4 weeks, not the old hard-coded net price
        cy.get('#buyPremium').should('contain.text', formatMoney(11.53, 'EUR')).and('contain.text', 'per 4 weeks').and('not.contain.text', '8.69')
        cy.intercept('POST', /\/api\/premium\/subscription\/l_premium(\?|$)/, { body: { directLink: 'https://checkout.stripe.com/c/pay/test' } }).as('checkout')
        cy.window().then(window => cy.stub(window, 'open'))
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.include', { provider: 'stripe', country: 'DE' })
    })

    it('extends Premium Plus with a Premium Plus subscription, not Premium', () => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'DE' } })
        cy.intercept('GET', '**/api/premium/subscription/providers*', { body: [{ provider: 'stripe' }, { provider: 'paypal' }] })
        cy.intercept('POST', '**/api/topup/rates', {
            body: { products: [{ productSlug: 'l_prem_plus', discountPercent: 0, providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: 35.69, discountedPrice: 35.69 }] }] }
        })
        stubProducts({ statusCode: 200, body: { premium_plus: { expiresAt: '2099-02-01T00:00:00Z' } } })
        stubSubscriptions({ statusCode: 200, body: [] })
        visitAuthenticatedPage('/premium')
        cy.wait(['@products', '@subscriptions'])
        cy.contains('#extendPremium button', 'Extend with a subscription').click()
        cy.get('#buyPremium').should('contain.text', 'Extend Premium')
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^4 weeks$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('#buyPremium').should('contain.text', 'Premium Plus').and('contain.text', formatMoney(42.47, 'EUR'))
        cy.intercept('POST', /\/api\/premium\/subscription\/l_prem_plus(\?|$)/, { body: { directLink: 'https://checkout.stripe.com/c/pay/test' } }).as('checkout')
        cy.window().then(window => cy.stub(window, 'open'))
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.include', { provider: 'stripe', country: 'DE' })
    })

    it('upgrades the existing subscription instead of opening a purchase wizard', () => {
        cy.intercept('GET', '**/api/premium/subscription/active-subscription/plans', { statusCode: 200, body: [downgrade, upgrade] }).as('plans')
        cy.intercept('PUT', '**/api/premium/subscription/active-subscription/switch*', request => {
            expect(request.headers.googletoken).to.equal(googleToken)
            expect(request.query.targetProductSlug).to.equal(upgrade.productSlug)
            request.reply({ statusCode: 200, body: { status: 'completed' } })
        }).as('upgrade')
        visitPremium({ statusCode: 200, body: [{ ...activeSubscription, productName: 'premium' }] })
        cy.contains('button', 'Upgrade to Higher Tier').click()
        cy.wait('@plans')
        cy.contains('.modal-title', 'Upgrade subscription').should('be.visible')
        cy.contains('Four Premium+ slots').should('contain', '99.69')
        cy.get('.modal input[type="radio"]').should('have.length', 1)
        cy.contains('The upgrade applies after payment.').should('be.visible')
        cy.get('#buyPremium').should('not.exist')
        cy.contains('button', 'Upgrade and pay difference').click()
        cy.wait('@upgrade')
        cy.contains('Your subscription plan has been updated.').should('be.visible')
    })

    it('does not offer downgrades or a new purchase when no higher tier is available', () => {
        cy.intercept('GET', '**/api/premium/subscription/active-subscription/plans', { statusCode: 200, body: [downgrade] }).as('plans')
        visitPremium({ statusCode: 200, body: [activeSubscription] })
        cy.contains('button', 'Upgrade to Higher Tier').click()
        cy.wait('@plans')
        cy.contains('No higher-tier plan is available for this subscription.').should('be.visible')
        cy.contains('button', 'Change next renewal').should('not.exist')
        cy.contains('button', 'Upgrade and pay difference').should('not.exist')
        cy.get('#buyPremium').should('not.exist')
    })

    it('keeps the purchase wizard for prepaid accounts without a subscription', () => {
        visitPremium({ statusCode: 200, body: [] })
        cy.contains('button', 'Upgrade to Higher Tier').click()
        cy.get('#buyPremium').should('be.visible').and('contain', 'Upgrade Premium')
        cy.contains('.modal-title', 'Upgrade subscription').should('not.exist')
    })

    it('disables upgrading when subscription lookup fails', () => {
        visitPremium({ forceNetworkError: true })
        cy.contains('Premium subscriptions could not be loaded').should('be.visible')
        cy.contains('button', 'Upgrade to Higher Tier').should('be.disabled')
        cy.get('#buyPremium').should('not.exist')

        let releaseSubscriptions: () => void
        const pending = new Promise<void>(resolve => { releaseSubscriptions = resolve })
        cy.intercept('GET', '**/api/premium/subscription', request =>
            pending.then(() => request.reply({ body: [activeSubscription] }))
        ).as('refreshedSubscriptions')
        cy.window().then(window => window.dispatchEvent(new window.Event('focus')))
        cy.contains('Premium subscriptions could not be loaded').should('be.visible')
        cy.contains('button', 'Upgrade to Higher Tier').should('be.disabled')
        cy.then(() => releaseSubscriptions())
        cy.wait('@refreshedSubscriptions')
        cy.contains('Premium subscriptions could not be loaded').should('not.exist')
        cy.contains('button', 'Upgrade to Higher Tier').should('be.enabled')
    })

    it('keeps each active subscription separate and excludes canceled subscriptions', () => {
        cy.intercept('GET', '**/api/premium/subscription/active-subscription/plans', { statusCode: 200, body: [upgrade] }).as('plans')
        visitPremium({ statusCode: 200, body: [
            { ...activeSubscription, externalId: 'canceled-subscription', endsAt: '2099-01-15T00:00:00Z' },
            { ...activeSubscription, externalId: 'plus-subscription', productName: 'premium_plus' },
            { ...activeSubscription, productName: 'premium' }
        ] })
        cy.contains('h2', 'Extend Premium').parent().find('button').should('have.length', 2)
        cy.contains('span', /^Premium — renews/).parent().contains('button', 'Upgrade to Higher Tier').click()
        cy.wait('@plans')
        cy.contains('.modal-title', 'Upgrade subscription').should('be.visible')
    })

    it('can keep a renewing subscription or confirm cancellation from the Premium page management link', () => {
        let canceled = false
        cy.intercept('DELETE', '**/api/premium/subscription/active-subscription', request => {
            expect(request.headers.googletoken).to.equal(googleToken)
            canceled = true
            request.reply({ statusCode: 200 })
        }).as('cancelSubscription')
        stubProducts({ body: { premium: { expiresAt: '2099-02-01T00:00:00Z' } } })
        cy.intercept('GET', '**/api/premium/subscription', request => request.reply({ body: [
            { ...activeSubscription, productName: 'premium', endsAt: canceled ? activeSubscription.renewsAt : null }
        ] }))
        visitAuthenticatedPage('/premium')
        cy.contains('a', 'Manage or cancel subscription').should('have.attr', 'href', '#premium-sign-in').click()
        const cancel = () => cy.get('#subscription-active-subscription').contains('button', 'Cancel subscription')
        cancel().click()
        cy.get('.modal').should('contain.text', 'Access continues through the paid period').and('not.contain.text', 'Feedback is optional.')
        cy.get('.modal input, .modal textarea, .modal [data-testid="cancel-contract-link"]').should('not.exist')
        cy.get('.modal').contains('button', 'Keep subscription').click()
        cy.get('.modal').should('not.exist')
        cy.get('@cancelSubscription.all').should('have.length', 0)
        cancel().click()
        cy.get('.modal').contains('button', 'Confirm cancellation').click()
        cy.wait('@cancelSubscription')
        cy.get('.modal').should('not.exist')
        cy.get('#subscription-active-subscription').should('contain.text', 'Canceled')
        cy.contains('a', 'Manage or cancel subscription').should('not.exist')
        cy.location('pathname').should('eq', '/premium')
    })

    // regression: an owner whose subscription still renews could start a second one of the same tier and be billed twice
    it('asks before starting another subscription of the tier that already renews', () => {
        visitPremium({ statusCode: 200, body: [{ ...activeSubscription, productName: 'premium' }] })
        cy.get('[data-testid="renewing-subscription-notice"]')
            .should('contain.text', 'You already have a renewing Premium subscription')
            .and('contain.text', 'It renews on')
            .and('contain.text', '2099')
            .and('contain.text', 'billed in addition')
        cy.contains('#extendPremium button', 'Extend with a subscription').click()
        cy.get('#buyPremium').should('not.exist')
        cy.contains('button', 'Keep only my current subscription').click()
        cy.contains('button', 'Yes, start another subscription').should('not.exist')
        cy.get('#buyPremium').should('not.exist')
        cy.contains('#extendPremium button', 'Extend with a subscription').click()
        cy.contains('button', 'Yes, start another subscription').click()
        cy.get('#buyPremium').should('be.visible').and('contain.text', 'Extend Premium').and('contain.text', 'Choose Your Plan Type')
    })

    it('does not warn about a subscription of another tier or one that was canceled', () => {
        visitPremium({ statusCode: 200, body: [
            { ...activeSubscription, externalId: 'plus-subscription', productName: 'premium_plus' },
            { ...activeSubscription, externalId: 'canceled', productName: 'premium', endsAt: '2099-01-15T00:00:00Z' }
        ] })
        cy.contains('#extendPremium button', 'Extend with a subscription').click()
        cy.get('[data-testid="renewing-subscription-notice"]').should('not.exist')
        cy.get('#buyPremium').should('be.visible').and('contain.text', 'Extend Premium')
    })

    // regression: after choosing "Extend" and then a higher tier the heading still said "Extend Premium"
    it('calls it an upgrade once the owner goes back and picks a higher tier', () => {
        visitPremium({ statusCode: 200, body: [] })
        cy.contains('#extendPremium button', 'Extend with a subscription').click()
        cy.contains('#buyPremium h2', 'Extend Premium').should('be.visible')
        cy.get('[data-testid="premium-wizard"]').contains('button', /^Back$/).click()
        wizardOption(/^Premium Plus$/).click()
        cy.contains('#buyPremium h2', 'Upgrade Premium').should('be.visible')
        cy.contains('#buyPremium h2', 'Extend Premium').should('not.exist')
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^4 weeks$/).click()
        cy.contains('#buyPremium h3', 'Complete Upgrade').should('be.visible')
        cy.contains('#buyPremium h2', 'Upgrade Premium').should('be.visible')
    })
})

describe('Discount codes at the subscription checkout', () => {
    const save20 = { code: 'SAVE20', amount: 20, amountType: 'percent', name: 'Spring', isValid: true, durationInMonths: 0 }
    const yearly20 = { code: 'YEARLY20', amount: 20, amountType: 'percent', name: 'Yearly Deal', isValid: true, durationInMonths: 0 }

    beforeEach(() => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'US' } })
        cy.intercept('POST', '**/api/topup/rates', {
            body: {
                products: [['l_premium', 9.69], ['l_premium-year', 96.69]].map(([slug, amount]) => ({
                    productSlug: slug,
                    discountPercent: 0,
                    providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: Number(amount), discountedPrice: Number(amount) }]
                }))
            }
        })
        cy.intercept('GET', '**/api/discount/SAVE20*', { body: save20 }).as('save20')
        cy.intercept('GET', '**/api/discount/YEARLY20*', { body: yearly20 }).as('yearly20')
        stubProducts()
        stubSubscriptions({ body: [] })
    })

    function openCheckout(path = '/premium?tier=premium') {
        visitAuthenticatedPage(path)
        cy.contains('#buyPremium h2', 'Personal subscription').should('be.visible')
        cy.get('#subscription-early-start-declaration').should('exist')
        cy.contains('#buyPremium fieldset label', '4 weeks').find('input').should('be.checked')
    }

    function discountInput() {
        return cy.get('#buyPremium input[placeholder="Enter discount code"]')
    }

    function discountAction(label: 'Apply' | 'Clear') {
        return discountInput().closest('div').parent().contains('button', label)
    }

    /** the buyer comes back from the payment provider (back/forward cache): the checkout is usable again */
    function returnFromCheckout() {
        cy.window().then(window => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true })))
    }

    function applyDiscount(code: string) {
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        discountInput().type(code)
        discountAction('Apply').click()
    }

    it('applies a valid code to the price and sends it with the checkout', () => {
        cy.intercept('POST', /\/api\/premium\/subscription\/l_premium\?/, request => {
            expect(request.query.discountcode).to.equal('SAVE20')
            // the Lemon Squeezy checkout is requested as before
            expect(request.query).not.to.have.property('provider')
            request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/premium' } })
        }).as('checkout')
        openCheckout()
        applyDiscount('SAVE20')
        cy.wait('@save20')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', '7.76')
        cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
        confirmDeclaration()
        cy.contains('button', 'Continue to our secure payment processor').click()
        cy.wait('@checkout')
    })

    // regression: the switch only changed the code check, the price and the checkout stayed monthly and sent the yearly-only code
    it('holds a yearly-only code back on monthly billing until the visitor opts in, bills yearly after the switch, and clears it again', () => {
        cy.intercept('POST', '**/api/premium/subscription/l_premium*', request => {
            request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/premium' } })
        }).as('checkout')
        openCheckout()
        applyDiscount('YEARLY20')
        cy.wait('@yearly20')
        cy.get('#buyPremium').should('contain.text', 'only valid for yearly billing').and('not.contain.text', 'Discount code valid!')
        cy.get('#buyPremium').contains('button', 'Switch to yearly and apply discount').click()
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('not.contain.text', 'only valid for yearly billing')
        cy.contains('#buyPremium fieldset label', '52 weeks').find('input').should('be.checked')
        cy.get('#buyPremium [class*="totalUnit"]').should('contain.text', 'every 52 weeks').and('not.contain.text', 'per 4 weeks')
        cy.get('#buyPremium').should('contain.text', formatMoney(77.36, 'EUR')).and('contain.text', formatMoney(96.69, 'EUR'))
        cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
        confirmDeclaration()
        cy.contains('button', 'Continue to our secure payment processor').click()
        cy.wait('@checkout').then(({ request }) => {
            expect(new URL(request.url).pathname).to.match(/\/l_premium-year$/)
            expect(request.query.discountcode).to.equal('YEARLY20')
        })
        returnFromCheckout()
        discountAction('Clear').click()
        discountInput().should('have.value', '')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!')
        discountAction('Apply').should('be.disabled')
    })

    it('prefills and validates the code from the page URL', () => {
        openCheckout('/premium?tier=premium&code=SAVE20')
        cy.wait('@save20')
        discountInput().should('have.value', 'SAVE20')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', '7.76')
    })
})

describe('PayPal subscriptions in the account', () => {
    const paypalSubscription = { ...activeSubscription, externalId: 'paypal-subscription', providerSlug: 'paypal', canResume: false, canChangePlan: false }

    it('offers no resume or plan change for PayPal and keeps them for Lemon Squeezy', () => {
        stubProducts()
        stubSubscriptions({ body: [
            { ...paypalSubscription, externalId: 'paypal-canceled', endsAt: '2099-01-15T00:00:00Z' },
            { ...activeSubscription, externalId: 'ls-canceled', endsAt: '2099-01-15T00:00:00Z', providerSlug: 'lemonsqueezy', canResume: true, canChangePlan: true }
        ] })
        visitAuthenticatedPage()
        cy.wait('@subscriptions')
        cy.get('[data-testid="reactivate-subscription"]').should('have.length', 1)
    })

    it('does not promise resuming when a PayPal subscription is canceled', () => {
        stubProducts()
        stubSubscriptions({ body: [paypalSubscription] })
        visitAuthenticatedPage()
        cy.wait('@subscriptions')
        cy.contains('button', 'Change subscription plan').should('not.exist')
        cy.contains('button', 'Cancel subscription').click()
        cy.get('.modal').should('contain.text', 'Access continues through the paid period')
            .and('contain.text', 'PayPal ends the subscription right away, so it cannot be resumed later')
    })

    it('keeps plan changes for subscriptions from an older backend without the new fields', () => {
        stubProducts()
        stubSubscriptions({ body: [activeSubscription] })
        visitAuthenticatedPage()
        cy.wait('@subscriptions')
        cy.contains('button', 'Change subscription plan').should('be.visible')
        cy.contains('button', 'Cancel subscription').click()
        cy.get('.modal').should('not.contain.text', 'cannot be resumed')
    })
})
