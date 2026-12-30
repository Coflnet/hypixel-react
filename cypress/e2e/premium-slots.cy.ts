import {
    BAZAAR_ARCHIVE_BULLET,
    SCREENSHOTS,
    googleToken,
    OPTION_TITLE,
    confirmDeclaration,
    wizardOption,
    visitAuthenticatedPage,
    stubProducts,
    stubSubscriptions,
    responseGate,
    activeSubscription,
    slotCatalog,
    slotPricing,
    directProviders,
    stubProviders,
    stubPromotion
} from '../support/premiumAccount'

function waitForDialogTransition() {
    // Cypress actionability does not wait for opacity transitions. Let the dialog
    // finish entering before an immediate fixture response starts its exit.
    cy.get('[role="dialog"]').should('be.visible').then(dialog =>
        Cypress.Promise.all(dialog[0].getAnimations({ subtree: true }).map(animation => animation.finished))
    )
}

const purchasedSlot: {
    id: string
    tier: string
    expires: string
    version: number
    assigned?: boolean
    assignedUserId?: string
    minecraftUuid: string | null
    recipientEmail?: string
    minecraftName: string | null
} = {
    id: '9007199254740993',
    tier: 'premium_plus',
    expires: '2099-02-01T00:00:00Z',
    version: 7,
    minecraftUuid: null,
    minecraftName: null
}

function visitSlots() {
    stubProducts()
    stubSubscriptions({ statusCode: 200, body: [] })
    visitAuthenticatedPage()
    cy.wait('@slots')
}

describe('Purchased slot assignments', () => {
    for (const slotCount of [1, 4]) {
        it(`cancels the selected ${slotCount}-slot subscription while keeping other subscriptions and assignments`, () => {
            const subscription = { ...activeSubscription, externalId: 'slot-subscription', productName: `Premium+ ${slotCount} slot`, slotCount }
            let canceled = false
            stubProducts()
            cy.intercept('GET', '**/api/premium/subscription', request => request.reply({ body: [
                activeSubscription, { ...subscription, endsAt: canceled ? subscription.renewsAt : null }
            ] })).as('subscriptions')
            cy.intercept('GET', '**/api/premium/slots', { body: [
                { ...purchasedSlot, subscriptionId: subscription.externalId, recipientEmail: 'friend@example.com', assignedUserId: 'friend' }
            ] }).as('slots')
            cy.intercept('DELETE', '**/api/premium/subscription/*', request => {
                expect(request.url).to.contain('/subscription/slot-subscription')
                expect(request.headers.googletoken).to.equal(googleToken)
                canceled = true
                request.reply({ statusCode: 200 })
            }).as('cancelSlot')
            visitAuthenticatedPage()
            cy.get('#purchased-slots').should('contain.text', 'keeps billing active')
            cy.get('[data-testid="tier-slot"]').contains('button', slotCount === 1 ? 'Cancel slot subscription' : 'Cancel 4-slot subscription').click()
            cy.get('.modal').should('contain.text', 'Subscription #slot-subscription')
                .and('contain.text', slotCount === 1 ? 'this single slot only' : 'all 4 slots')
                .and('contain.text', 'Access continues through the paid period')
            waitForDialogTransition()
            cy.contains('button', 'Confirm cancellation').click()
            cy.wait('@cancelSlot')
            cy.get('.modal').should('not.exist')
            cy.get('[data-testid="tier-slot"]').should('contain.text', 'Canceled · access until').and('contain.text', 'Assigned')
                .and('not.contain.text', 'friend@example.com').and('not.contain.text', 'Account #friend')
            cy.get('[data-testid="tier-slot"]').contains('button', 'Cancel').should('not.exist')
            cy.contains('button', 'Cancel subscription').should('be.visible')
        })
    }

    it('keeps a failed cancellation open and allows retry without claiming success', () => {
        const subscription = { ...activeSubscription, externalId: 'single-slot', productName: 'Premium+ single slot', slotCount: 1 }
        stubProducts()
        stubSubscriptions({ body: [subscription] })
        cy.intercept('GET', '**/api/premium/slots', { body: [{ ...purchasedSlot, subscriptionId: subscription.externalId }] })
        cy.intercept('DELETE', '**/api/premium/subscription/single-slot', { statusCode: 503, delay: 500, body: { message: 'Try again' } }).as('failedCancel')
        visitAuthenticatedPage()
        cy.get('[data-testid="tier-slot"]').contains('button', 'Cancel slot subscription').click()
        cy.contains('button', 'Confirm cancellation').click()
        cy.contains('button', 'Canceling…').should('be.disabled')
        cy.wait('@failedCancel')
        cy.get('.modal').should('contain.text', 'Could not confirm cancellation')
        cy.contains('Subscription cancelled').should('not.exist')
        stubSubscriptions({ body: [{ ...subscription, endsAt: subscription.renewsAt }] })
        cy.intercept('DELETE', '**/api/premium/subscription/single-slot', { statusCode: 200 }).as('retryCancel')
        cy.contains('button', 'Confirm cancellation').click()
        cy.wait('@retryCancel')
        cy.get('.modal').should('not.exist')
        cy.get('[data-testid="tier-slot"]').should('contain.text', 'Canceled · access until')
    })

    it('assigns by email without rounding the slot ID and shows assignment status after reloading', () => {
        let slot = { ...purchasedSlot }
        const remaining = ['9007199254740994', '9007199254740995', '9007199254740996'].map(id => ({ ...purchasedSlot, id }))
        cy.intercept('GET', '**/api/premium/slots', request => request.reply({ statusCode: 200, body: [slot, ...remaining] })).as('slots')
        cy.intercept('PUT', `**/api/premium/slots/${slot.id}/assignment`, request => {
            expect(request.headers.googletoken).to.equal(googleToken)
            expect(request.body).to.deep.equal({ email: 'friend@example.com', version: 7 })
            slot = { ...slot, assigned: true, version: 8 }
            request.reply({ statusCode: 204 })
        }).as('assignSlot')
        visitSlots()
        cy.get('[data-testid="tier-slot"]').should('have.length', 4).first().contains('button', 'Assign slot').click()
        waitForDialogTransition()
        cy.get('#slot-recipient').type('friend@example.com')
        cy.contains('button', 'Save assignment').click()
        cy.wait('@assignSlot')
        cy.get('[data-testid="tier-slot"]').first().should('contain.text', 'Assigned').and('not.contain.text', 'friend@example.com')
        cy.get('[data-testid="tier-slot"]').filter(':contains("Unassigned")').should('have.length', 3)
        cy.get('[role="dialog"]').should('not.exist')
        cy.contains('button', 'Refresh slots').click()
        cy.wait('@slots')
        cy.get('[data-testid="tier-slot"]').first().contains('button', 'Release slot').should('be.visible')
    })

    it('assigns by Minecraft name to the account that verified it', () => {
        let slot: typeof purchasedSlot = { ...purchasedSlot }
        cy.intercept('GET', '**/api/premium/slots', request => request.reply({ body: [slot] })).as('slots')
        cy.intercept('PUT', '**/api/premium/slots/*/assignment', request => {
            expect(request.body).to.deep.equal({ minecraftAccount: 'Notch', version: 7 })
            slot = { ...purchasedSlot, version: 8, assigned: true }
            request.reply({ statusCode: 204 })
        }).as('assignSlot')
        visitSlots()
        cy.contains('button', 'Assign slot').click()
        cy.get('#slot-recipient-type').select('minecraft')
        cy.contains('verified this Minecraft account').should('be.visible')
        cy.get('#slot-recipient').type('Notch')
        cy.contains('button', 'Save assignment').click()
        cy.wait('@assignSlot')
        cy.get('[data-testid="tier-slot"]').should('contain.text', 'Assigned')
        // Close the confirmation instead of waiting for its auto-close, it would cover the screenshot.
        cy.contains('.Toastify__toast', 'Slot assigned').should('be.visible')
        cy.get('.Toastify__close-button').click({ multiple: true })
        cy.get('.Toastify__toast').should('not.exist')
        if (SCREENSHOTS) cy.get('#purchased-slots').screenshot('purchased-slot-management')
    })

    it('tells the purchaser when no account has verified the Minecraft name', () => {
        cy.intercept('GET', '**/api/premium/slots', request => request.reply({ body: [purchasedSlot] })).as('slots')
        cy.intercept('PUT', '**/api/premium/slots/*/assignment', request =>
            request.reply({
                statusCode: 400,
                body: 'No SkyCofl account has verified Notch yet. They need to connect with the mod and verify that Minecraft account, then assign the slot again.'
            })
        ).as('assignSlot')
        visitSlots()
        cy.contains('button', 'Assign slot').click()
        cy.get('#slot-recipient-type').select('minecraft')
        cy.get('#slot-recipient').type('Notch')
        cy.contains('button', 'Save assignment').click()
        cy.wait('@assignSlot')
        cy.get('[role="dialog"]').should('contain.text', 'No SkyCofl account has verified Notch yet.')
    })

    it('marks a slot still assigned to a Minecraft account as moving on the next connection', () => {
        const slot = { ...purchasedSlot, minecraftUuid: '069a79f444e94726a5befca90e38aaf5', minecraftName: 'Notch' }
        cy.intercept('GET', '**/api/premium/slots', request => request.reply({ body: [slot] })).as('slots')
        visitSlots()
        cy.get('[data-testid="tier-slot"]').should('contain.text', 'Notch (moves to their SkyCofl account when they next connect with the mod)')
    })

    it('can use the current account and release an assignment without retaining either recipient field', () => {
        let slot: typeof purchasedSlot = {
            ...purchasedSlot,
            assignedUserId: '123',
            recipientEmail: 'friend@example.com'
        }
        cy.intercept('GET', '**/api/premium/slots', request => request.reply({ body: [slot] })).as('slots')
        cy.intercept('PUT', '**/api/premium/slots/*/assignment', request => {
            slot = { ...purchasedSlot, version: slot.version + 1, assigned: Boolean(request.body.email) }
            request.reply({ statusCode: 204 })
        }).as('assignSlot')
        visitSlots()
        cy.contains('button', 'Reassign').click()
        waitForDialogTransition()
        cy.get('.modal').should('contain.text', 'Currently: Assigned').and('not.contain.text', 'friend@example.com').and('not.contain.text', 'Account #123')
        cy.get('#slot-recipient-type').should('have.value', 'email')
        cy.get('#slot-recipient').should('have.value', '')
        cy.contains('button', 'Save assignment').should('be.disabled')
        cy.contains('button', 'Use my email').click()
        cy.get('#slot-recipient').should('have.value', 'cypress@example.com')
        cy.contains('button', 'Save assignment').click()
        cy.wait('@assignSlot').its('request.body').should('deep.equal', { email: 'cypress@example.com', version: 7 })
        cy.get('[data-testid="tier-slot"]').should('contain.text', 'Assigned').and('not.contain.text', 'cypress@example.com')
        cy.get('[role="dialog"]').should('not.exist')
        cy.get('[data-testid="tier-slot"]').contains('button', 'Release slot').click()
        cy.wait('@assignSlot').its('request.body').should('deep.equal', { version: 8 })
        cy.get('[data-testid="tier-slot"]').should('contain.text', 'Unassigned')
    })

    it('refreshes a stale assignment before allowing a retry and prevents duplicate submissions', () => {
        cy.intercept('GET', '**/api/premium/slots', { body: [purchasedSlot] }).as('slots')
        cy.intercept('PUT', '**/api/premium/slots/*/assignment', {
            statusCode: 400,
            delay: 600,
            body: { Message: 'Slot changed; review the current assignment before trying again.' }
        }).as('conflict')
        visitSlots()
        cy.contains('button', 'Assign slot').click()
        cy.get('#slot-recipient').type('friend@example.com')
        cy.intercept('GET', '**/api/premium/slots', { body: [{ ...purchasedSlot, assigned: true, version: 8 }] }).as(
            'slots'
        )
        cy.contains('button', 'Save assignment').click()
        cy.contains('button', 'Saving…').should('be.disabled')
        cy.wait('@conflict')
        cy.get('.modal').should('contain.text', 'Slot changed').and('contain.text', 'Currently: Assigned')
        cy.intercept('PUT', '**/api/premium/slots/*/assignment', { statusCode: 204 }).as('retry')
        cy.contains('button', 'Save assignment').click()
        cy.wait('@retry').its('request.body').should('deep.equal', { email: 'friend@example.com', version: 8 })
    })

    it('keeps the form and recipient error visible when the email has no account', () => {
        cy.intercept('GET', '**/api/premium/slots', { body: [purchasedSlot] }).as('slots')
        cy.intercept('PUT', '**/api/premium/slots/*/assignment', {
            statusCode: 400,
            body: 'The recipient must first sign in to SkyCofl with that email.',
            headers: { 'content-type': 'text/plain' }
        }).as('invalidRecipient')
        visitSlots()
        cy.contains('button', 'Assign slot').click()
        cy.get('#slot-recipient').type('unknown@example.com')
        cy.contains('button', 'Save assignment').click()
        cy.wait('@invalidRecipient')
        cy.get('.modal [role="alert"]').should('contain.text', 'must first sign in')
        cy.get('#slot-recipient').should('have.value', 'unknown@example.com')
    })

    it('disables assignment for expired slots and shows an empty state only after a successful load', () => {
        cy.intercept('GET', '**/api/premium/slots', { body: [{ ...purchasedSlot, expires: '2020-01-01T00:00:00Z' }] }).as('slots')
        visitSlots()
        cy.contains('button', 'Assign slot').should('be.disabled')
        cy.intercept('GET', '**/api/premium/slots', { statusCode: 503, body: {} }).as('slots')
        cy.contains('button', 'Refresh slots').click()
        cy.wait('@slots')
        cy.contains('Could not load purchased slots').should('be.visible')
        cy.contains('You don’t own any slots yet').should('not.exist')
        cy.intercept('GET', '**/api/premium/slots', { body: [] }).as('slots')
        cy.contains('button', 'Refresh slots').click()
        cy.wait('@slots')
        cy.contains('You don’t own any slots yet').should('be.visible')
    })
})

describe('Slot subscriptions with Stripe, PayPal and the promotion', () => {
    beforeEach(() => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'US' } })
        cy.intercept('GET', '**/api/premium/slots/products', { body: slotCatalog }).as('slotProducts')
        cy.intercept('POST', '**/api/topup/rates', request => request.reply({ body: slotPricing() })).as('slotPrices')
        stubProducts()
        stubSubscriptions({ body: [] })
    })

    it('shows the promotion on the offer and opens the PayPal checkout with its code', () => {
        stubProviders(directProviders)
        stubPromotion()
        cy.intercept('POST', '**/api/premium/subscription/l_premium-slots-4?*', {
            statusCode: 200, body: { directLink: 'https://www.paypal.com/checkoutnow?token=test' }
        }).as('slotCheckout')
        visitAuthenticatedPage('/premium?slots=true#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').click()
        cy.wait('@promotionCode')
        cy.get('[data-testid="slot-offer"]').should('contain.text', '-25%').and('contain.text', '22.27').and('contain.text', 'First 4 weeks, then')
        cy.get('[data-testid="slot-offer"] s').should('contain.text', '29.69')
        cy.contains('button', 'Continue with subscription').click()
        cy.get('.modal').should('contain.text', '22.27').and('contain.text', 'for the first 4 weeks, then').and('contain.text', 'Black Friday: 25% off')
        cy.get('.modal').contains('button', 'Pay with card').scrollIntoView().should('be.visible')
        cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
        confirmDeclaration()
        cy.get('.modal button[aria-label="Pay with PayPal"]').click()
        cy.wait('@slotCheckout').its('request.query').should('deep.equal', {
            assignSlots: 'true', discountcode: 'BF2026', provider: 'paypal', country: 'US'
        })
        cy.get('@checkoutNavigation').should('have.been.calledOnceWithExactly', 'https://www.paypal.com/checkoutnow?token=test', '_self')
    })

    const test90 = { code: 'TEST90', amount: 90, amountType: 'percent', duration: 'once', isValid: true, isLimitedToProducts: false, isSubscriptionOnly: true, durationInMonths: 0 }

    function openSlotOffers(slotCount: 'One assignable slot' | 'Package of 4' = 'One assignable slot') {
        visitAuthenticatedPage('/premium?slots=true#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, slotCount).click()
        cy.get('[data-testid="slot-offer"]').should('have.length', 1)
    }

    it('offers no payment buttons when the reviewed slot bundle has no providers', () => {
        stubProviders(directProviders)
        cy.intercept({ method: 'GET', url: '**/api/premium/subscription/providers*', query: { productSlug: 'l_premium-slots-4' } }, { body: [] }).as('unavailableSlotProviders')
        openSlotOffers('Package of 4')
        cy.get('[data-testid="slot-offer"]').contains('button', 'Continue with subscription').click()
        cy.wait('@unavailableSlotProviders')
        cy.get('.modal').contains('Premium subscriptions are not available for buyers in').should('be.visible')
        cy.get('.modal').should('not.contain.text', 'You can still pay once with CoflCoins: go back and choose CoflCoins.')
        cy.get('.modal-footer button').should('have.length', 1).and('have.text', 'Back')
    })

    // regression: a code could only be entered after "Continue with subscription" opened the review, nothing on the offers said so
    it('takes a discount code on the offers and reduces their price', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90 }).as('test90')
        openSlotOffers('Package of 4')
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        cy.get('#buyPremium input[placeholder="Enter discount code"]').type('TEST90')
        cy.get('#buyPremium input[placeholder="Enter discount code"]').closest('div').parent().contains('button', 'Apply').click()
        cy.wait('@test90').its('request.query').should('deep.equal', { isSubscription: 'true', provider: 'stripe' })
        cy.get('[data-testid="slot-offer"]').should('contain.text', '-90%').and('contain.text', '2.97').and('contain.text', 'First 4 weeks, then')
        cy.get('[data-testid="slot-offer"] s').should('contain.text', '29.69')
    })

    it('suggests the 4-slot bundle and Premium+ slots with prices, and the applied code saving on them', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90 }).as('test90')
        visitAuthenticatedPage('/premium?slots=true&code=TEST90#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'One assignable slot').click()
        cy.wait('@test90')
        cy.get('[data-testid="slot-upsell"]').should('have.length', 2)
        cy.get('[data-testid="slot-upsell"]').eq(0).should('contain.text', 'Step up to 4 slots').and('not.contain.text', '29.69 every 4 weeks for all 4 slots').and('contain.text', '7.42 per slot instead of')
        cy.get('[data-testid="slot-upsell-savings"]').eq(0).should('contain.text', 'With TEST90: €2.97 for the first 4 weeks instead of €29.69 (you save €26.72)')
        // with a code the savings line states the price, the full price is not repeated above it
        cy.get('[data-testid="slot-upsell"]').eq(1).should('contain.text', 'Step up to Premium+').and('not.contain.text', '35.69 every 4 weeks for this slot').and('contain.text', BAZAAR_ARCHIVE_BULLET)
        cy.get('[data-testid="slot-upsell-savings"]').eq(1).should('contain.text', 'With TEST90: €3.57 for the first 4 weeks instead of €35.69 (you save €32.12)')
        cy.get('[data-testid="slot-upsell"]').eq(1).contains('button', 'Upgrade to Premium+').click()
        cy.get('[data-testid="slot-offer"]').should('contain.text', '35.69')
        cy.get('[data-testid="slot-upsell"]').should('have.length', 1).and('contain.text', 'Step up to 4 slots')
    })

    it('shows no code saving on the upsell for a code limited to products, and only the tier upsell for a Premium bundle of 4', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/discount/TEST90*', { body: { ...test90, isLimitedToProducts: true } })
        visitAuthenticatedPage('/premium?slots=true&code=TEST90#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'One assignable slot').click()
        cy.get('[data-testid="slot-upsell"]').should('have.length', 2)
        cy.get('[data-testid="slot-upsell-savings"]').should('not.exist')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').click()
        cy.get('[data-testid="slot-upsell"]').should('have.length', 1).and('contain.text', 'Step up to Premium+')
    })

    // regression: the upsell prices named no tax; Managed Payments shows net prices, an estimate says so
    it('names the tax of the slot upsell prices like the offer cards', () => {
        stubProviders([{ provider: 'stripe', mode: 'managed' }])
        openSlotOffers()
        cy.get('[data-testid="slot-upsell"]').first().should('contain.text', '(+tax)')
    })

    it('says tax is calculated at checkout on the slot upsell while only Lemon Squeezy takes payments', () => {
        stubProviders({}, 404)
        openSlotOffers()
        cy.get('[data-testid="slot-offer"]').invoke('text').should('contain', 'Tax calculated at checkout')
        cy.get('[data-testid="slot-upsell"]').first().should('contain.text', 'Tax calculated at checkout')
    })

    // regression: a 52 week bundle continues every 4 weeks after its first term, the upsell said it renewed every 52 weeks
    it('words a 52 week upsell bundle as its first term', () => {
        const yearSingle = { slug: 'l_premium-slots-year', slotTier: 'premium', slotCount: 1, cost: 18000, ownershipSeconds: 52 * 7 * 24 * 3600 }
        const yearBundle = { slug: 'l_premium-slots-4-year', slotTier: 'premium', slotCount: 4, cost: 72000, ownershipSeconds: 52 * 7 * 24 * 3600 }
        const fourWeek = slotCatalog.filter(product => !product.slug.startsWith('l_'))
        cy.intercept('GET', '**/api/premium/slots/products', { body: [...fourWeek, yearSingle, yearBundle] })
        cy.intercept('POST', '**/api/topup/rates', request => {
            const prices: Record<string, number> = { 'l_premium-slots-year': 90, 'l_premium-slots-4-year': 300 }
            request.reply({ body: { products: (request.body.productSlugs as string[]).map(productSlug => ({ productSlug, providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: prices[productSlug], discountedPrice: prices[productSlug] }] })) } })
        })
        stubProviders(directProviders)
        openSlotOffers()
        cy.get('[data-testid="slot-upsell"]').first().should('contain.text', '300.00 for the first 52 weeks for all 4 slots').and('not.contain.text', 'every 52 weeks')
    })

    // regression: the creator and discount fields of the offers and of the review dialog kept separate state
    it('keeps one code form while the review dialog is open', () => {
        stubProviders(directProviders)
        openSlotOffers()
        cy.get('[data-testid="slot-offer"]').contains('button', 'Continue with subscription').click()
        cy.get('input[placeholder="Enter discount code"]').should('have.length', 1)
        cy.get('.modal').contains('button', 'Back').click()
        cy.get('input[placeholder="Enter discount code"]').should('have.length.at.most', 1)
    })

    describe('a 52 week bundle', () => {
        const yearBundle = { slug: 'l_premium-slots-4-year', slotTier: 'premium', slotCount: 4, cost: 72000, ownershipSeconds: 52 * 7 * 24 * 3600 }

        beforeEach(() => {
            cy.intercept('GET', '**/api/premium/slots/products', { body: [...slotCatalog, yearBundle] })
            cy.intercept('POST', '**/api/topup/rates', request => {
                const { products } = slotPricing()
                const year = { productSlug: yearBundle.slug, providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: 300, discountedPrice: 300 }] }
                request.reply({ body: { products: [...products, year] } })
            })
        })

        function openYearBundle() {
            visitAuthenticatedPage('/premium?slots=true#buyPremium')
            wizardOption(/^Premium$/).click()
            wizardOption(/^Subscription$/).click()
            cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').click()
            cy.get('[data-testid="slot-offer"]').should('have.length', 2)
        }

        it('continues every 4 weeks at the 4-week bundle price after the first 52 weeks', () => {
            stubProviders(directProviders)
            openYearBundle()
            cy.get('[data-testid="slot-offer"]').eq(1).should('contain.text', 'First 52 weeks, then €29.69 every 4 weeks until cancelled').and('not.contain.text', 'Every 52 weeks')
            cy.get('[data-testid="slot-offer"]').eq(1).contains('button', 'Continue with subscription').click()
            cy.get('.modal').should('contain.text', 'for the first 52 weeks for the whole bundle')
                .and('contain.text', 'Then €29.69 every 4 weeks after the first 52 weeks, until cancelled. Cancel anytime.')
        })

        // a code for the first payment only does not change the renewal
        it('says a first-payment promotion covers the first 52 weeks and the renewal stays at the full 4-week price', () => {
            stubProviders(directProviders)
            stubPromotion()
            openYearBundle()
            cy.wait('@promotionCode')
            cy.get('[data-testid="slot-offer"]').eq(1).should('contain.text', '-50%').and('contain.text', 'First 52 weeks, then €29.69 every 4 weeks')
            cy.get('[data-testid="slot-offer"]').eq(1).contains('button', 'Continue with subscription').click()
            cy.get('.modal').should('contain.text', '€150.00').and('contain.text', 'for the first 52 weeks for the whole bundle. Then €29.69 every 4 weeks. Cancel anytime.')
            cy.get('.modal').should('not.contain.text', 'after the first 52 weeks')
            // the promotion is read for the bundle's 52 weeks (50%), not for 4 weeks (25%)
            cy.get('.modal').should('contain.text', '50% off your first payment (the first year)').and('not.contain.text', '25% off')
        })

        // the package card is keyed by slot count and period: the 52 week bundle does not replace the 4-week price
        it('keeps the 4-week price on the package card', () => {
            stubProviders(directProviders)
            openYearBundle()
            cy.get('#buyPremium').contains('button', 'Back').click()
            cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').closest('label').should('contain.text', '~€7.42 per slot · every 4 weeks').and('not.contain.text', '52 weeks')
        })

        it('keeps the Lemon Squeezy wording', () => {
            stubProviders({}, 404)
            openYearBundle()
            cy.get('[data-testid="slot-offer"]').eq(1).should('not.contain.text', 'until cancelled')
        })
    })

    // regression: the Back button sat squeezed beside the stacked provider buttons
    it('stacks the provider buttons full width with Back on its own row under them', () => {
        stubProviders(directProviders)
        stubPromotion()
        visitAuthenticatedPage('/premium?slots=true#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').click()
        cy.contains('button', 'Continue with subscription').click()
        cy.get('.modal').contains('button', 'Pay with card').scrollIntoView().should('be.visible')
        cy.get('.modal .modal-footer').then(footer => {
            const box = (selector: string) => footer.find(selector)[0].getBoundingClientRect()
            const footerBox = footer[0].getBoundingClientRect()
            const card = footer.find('button:contains("Pay with card")')[0].getBoundingClientRect()
            const paypal = box('button[aria-label="Pay with PayPal"]')
            const back = footer.find('button:contains("Back")')[0].getBoundingClientRect()
            expect(card.width).to.be.closeTo(paypal.width, 1)
            expect(card.width).to.be.greaterThan(footerBox.width * 0.8)
            expect(back.top).to.be.at.least(paypal.bottom)
            expect(back.left).to.be.closeTo(card.left, 1)
        })
        cy.get('.modal-footer').scrollIntoView()
        if (SCREENSHOTS) cy.get('.modal').screenshot('slot-review-providers')
    })

    // regression: after another country (or product) was chosen the previous answer's provider buttons stayed usable until
    // the new one arrived, so a checkout could open with a provider the buyer's country does not have
    it('shows no provider buttons while the providers of another country load', () => {
        const germanProviders = responseGate()
        cy.intercept('GET', '**/api/premium/subscription/providers*', request => {
            if (request.query.country === 'DE') return germanProviders.hold(request, { body: [{ provider: 'lemonsqueezy', mode: 'direct' }] })
            request.reply({ body: directProviders })
        }).as('providers')
        visitAuthenticatedPage('/premium?slots=true#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').click()
        cy.get('[data-testid="slot-offer"]').should('have.length.at.least', 1)
        cy.contains('label', 'Your Country:').parent().find('input').filter(':visible').first().focus().type('Germany')
        cy.contains('[role="option"]', 'Germany').click()
        cy.contains('button', 'Continue with subscription').click()
        cy.get('.modal').contains('button', 'Loading payment options…').should('be.disabled')
        cy.get('.modal').contains('button', 'Pay with card').should('not.exist')
        germanProviders.release()
        cy.get('.modal').contains('button', 'Continue to checkout').scrollIntoView().should('be.visible')
        cy.get('.modal button[aria-label="Pay with PayPal"]').should('not.exist')
    })
})

describe('Slot subscriptions for a buyer without a detected country', () => {
    beforeEach(() => {
        cy.intercept('GET', '**/api/premium/country', { forceNetworkError: true })
        cy.intercept('GET', '**/api/premium/slots/products', { body: slotCatalog }).as('slotProducts')
        cy.intercept('POST', '**/api/topup/rates', request => request.reply({ body: slotPricing() })).as('slotPrices')
        stubProducts()
        stubSubscriptions({ body: [] })
    })

    // regression: the slot checkout said "Includes estimated tax" for the exact charge of a direct checkout, and an unknown
    // country was quoted as the US
    it('needs the country for a price and says "Includes VAT" for the exact charge', () => {
        stubProviders(directProviders)
        visitAuthenticatedPage('/premium?slots=true#buyPremium')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').closest('label').should('contain.text', 'Choose your country at checkout')
        cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, 'Package of 4').click()
        cy.get('[data-testid="slot-offer"]').should('contain.text', 'Choose your country to see the price').and('contain.text', 'Plus VAT where applicable')
        cy.contains('button', 'Continue with subscription').should('be.disabled')
        cy.get('@slotPrices.all').should('have.length', 0)
        cy.contains('label', 'Your Country:').parent().find('input').filter(':visible').first().click().type('Germany')
        cy.contains('[role="option"]', 'Germany').click()
        cy.wait('@providers')
        cy.get('[data-testid="slot-offer"]').should('contain.text', '35.33').and('contain.text', 'Includes VAT').and('not.contain.text', 'estimated')
        cy.get('@slotPrices.all').each(call => expect((call as unknown as { request: { body: { countryCode: string } } }).request.body.countryCode).to.equal('DE'))
        cy.contains('button', 'Continue with subscription').click()
        cy.get('.modal').should('contain.text', 'Includes VAT. Checkout confirms the final price.')
    })
})
