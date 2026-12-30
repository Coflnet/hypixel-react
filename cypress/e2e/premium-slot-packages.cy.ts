import { formatMoney } from '../../utils/PricingUtils'
import { playContext } from '../support/playContext'
import {
    SCREENSHOTS,
    googleToken,
    OPTION_TITLE,
    confirmDeclaration,
    wizardOption,
    installAuthenticatedWebSocket,
    visitAuthenticatedPage,
    stubProducts,
    stubSubscriptions,
    responseGate,
    activeSubscription,
    slotCatalog,
    slotPricing
} from '../support/premiumAccount'

describe('Slot packages in the Premium wizard', () => {
    beforeEach(() => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'US' } })
        cy.intercept('GET', '**/api/premium/slots/products', { body: slotCatalog }).as('slotProducts')
        cy.intercept('POST', '**/api/topup/rates', request => request.reply({ body: slotPricing() })).as('slotPrices')
        stubProducts()
        stubSubscriptions({ body: [] })
    })

    function visitShop(path = '/premium?slots=true#buyPremium') {
        visitAuthenticatedPage(path)
        cy.contains('Choose the tier your friends will receive.').should('be.visible')
        cy.get(`#buyPremium ${OPTION_TITLE}`).should('have.length', 2)
    }

    function packageButton(count: number) {
        return cy.get('[data-testid="premium-package"]').contains(OPTION_TITLE, count === 0 ? 'Just for me' : count === 1 ? 'One assignable slot' : 'Package of 4')
    }

    function choosePackage(tier = 'Premium+', count = 4, payment = 'CoflCoins') {
        wizardOption(tier === 'Premium+' ? /^Premium Plus$/ : /^Premium$/).click()
        wizardOption(payment).click()
        packageButton(count).click()
    }

    function confirmCoins() {
        cy.contains('button', 'Confirm Google identity').click()
        cy.get('#premium-early-start-declaration').check()
        cy.contains('button', 'Buy now for').click()
    }

    // regression: the wizard only renders after the account loaded, so the browser's hash scroll to #buyPremium ran too early
    it('opens the slot path scrolled to the wizard when the link has the #buyPremium hash', () => {
        cy.viewport(1280, 700)
        visitAuthenticatedPage('/premium?slots=true#buyPremium')
        cy.contains('Choose the tier your friends will receive.').should('be.visible')
        cy.get('[data-testid="premium-wizard"]').should($wizard => {
            const { top, bottom } = $wizard[0].getBoundingClientRect()
            expect(top, 'wizard starts above the bottom edge').to.be.lessThan(700)
            expect(bottom, 'wizard ends below the top edge').to.be.greaterThan(0)
        })
        cy.get(`#buyPremium ${OPTION_TITLE}`).should('have.length', 2)
    })

    it('offers all three packages between payment and duration and skips duration for assignable slots', () => {
        cy.viewport(1280, 1300)
        visitAuthenticatedPage('/premium?upgrade=true')
        wizardOption(/^Premium Plus$/).click()
        cy.contains('Step 2 of 5').should('be.visible')
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        cy.get('[data-testid="premium-package"]').should('not.exist')
        wizardOption(/^CoflCoins$/).click()
        cy.contains('Choose Your Package').should('be.visible')
        cy.contains('Step 3 of 5').should('be.visible')
        cy.get('[data-testid="premium-package"] input').should('have.length', 3).and('be.enabled')
        packageButton(0).should('be.visible')
        packageButton(1).closest('label').should('contain.text', '9,000 CoflCoins per slot · 4 weeks')
        packageButton(4).closest('label').should('contain.text', '6,750 CoflCoins per slot · 4 weeks')
        cy.get('[data-testid="slot-offer"]').should('not.exist')
        cy.get('#buyPremium input[placeholder="Select your country"]').should('not.exist')
        if (SCREENSHOTS) cy.contains('#buyPremium h3', 'Choose Your Package').closest('[data-testid="premium-wizard"]').screenshot('package-before-duration')
        packageButton(4).click()
        cy.contains('Step 4 of 4').should('be.visible')
        cy.contains('h3', 'Select Duration').should('not.exist')
        cy.get('[data-testid="slot-offer"]').should('have.length', 1).and('contain.text', '27,000 CoflCoins').and('not.contain.text', 'Subscription')
        if (SCREENSHOTS) cy.get('#buyPremium').screenshot('package-checkout')
        cy.get('#buyPremium').contains('button', 'Back').click()
        packageButton(1).click()
        cy.contains('Step 4 of 4').should('be.visible')
        cy.get('[data-testid="slot-offer"]').should('have.length', 1).and('contain.text', '9,000 CoflCoins')
        cy.get('#buyPremium').contains('button', 'Back').click()
        packageButton(0).click()
        cy.contains('h3', 'Select Duration').should('be.visible')
        cy.contains('Step 4 of 5').should('be.visible')
        wizardOption('4 Weeks').click()
        cy.contains('Step 5 of 5').should('be.visible')
        cy.contains('h3', 'Complete Purchase').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.contains('Step 4 of 5').should('be.visible')
    })

    it('keeps both friends choices selectable with an empty catalog', () => {
        cy.intercept('GET', '**/api/premium/slots/products', { body: [] }).as('slotProducts')
        visitShop()
        wizardOption(/^Premium Plus$/).click()
        wizardOption(/^CoflCoins$/).click()
        cy.get('[data-testid="premium-package"] input').should('have.length', 2).and('be.enabled')
        cy.contains('No slots are currently available').should('not.exist')
        packageButton(4).closest('label').should('contain.text', 'Price unavailable').find('input').should('be.enabled')
        packageButton(4).click()
        cy.contains('This package is currently unavailable').should('be.visible')
        cy.get('[data-testid="slot-offer"]').should('not.exist')
        cy.get('#buyPremium').contains('button', 'Back').click()
        packageButton(0).should('not.exist')
        packageButton(1).click()
        cy.contains('This package is currently unavailable').should('be.visible')
        cy.contains('h3', 'Select Duration').should('not.exist')
    })

    // regression: plan type and duration were <div onClick> cards that keyboard users could not reach
    it('lets keyboard-only users choose the plan type and duration with arrow keys and Continue', () => {
        visitAuthenticatedPage('/premium?upgrade=true&tier=premium')
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        cy.get('#buyPremium input[type="radio"]').first().focus()
        cy.press(Cypress.Keyboard.Keys.DOWN)
        cy.get('#buyPremium input[value="coflcoins"]').should('be.checked').and('be.focused')
        cy.press(Cypress.Keyboard.Keys.UP)
        cy.get('#buyPremium input[value="subscription"]').should('be.checked').and('be.focused')
        // arrow keys only select: the visitor stays on the step until Continue
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        cy.contains('Step 1 of 4').should('be.visible')
        cy.press(Cypress.Keyboard.Keys.TAB)
        cy.focused().should('have.text', 'Back')
        cy.press(Cypress.Keyboard.Keys.TAB)
        cy.focused().should('have.text', 'Continue')
        cy.press(Cypress.Keyboard.Keys.SPACE)
        cy.contains('#buyPremium h3', 'Choose Your Package').should('be.focused')
        cy.get('#buyPremium input:checked').should('have.value', '0').focus()
        cy.press(Cypress.Keyboard.Keys.DOWN)
        cy.get('#buyPremium input:checked').should('have.value', '1')
        cy.press(Cypress.Keyboard.Keys.UP)
        cy.get('#buyPremium input:checked').should('have.value', '0')
        cy.contains('#buyPremium h3', 'Choose Your Package').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Continue').focus()
        cy.press(Cypress.Keyboard.Keys.SPACE)
        cy.contains('#buyPremium h3', 'Select Duration').should('be.focused')
        cy.get('#buyPremium').contains('button', 'Continue').should('be.disabled')
        cy.get('#buyPremium input[type="radio"]').first().focus()
        cy.press(Cypress.Keyboard.Keys.DOWN)
        cy.get('#buyPremium input[value="quarter"]').should('be.checked')
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Continue').should('be.enabled').focus()
        cy.press(Cypress.Keyboard.Keys.SPACE)
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.focused')
        cy.get('#buyPremium [aria-label="Change plan type: Subscription"]').should('be.visible')
        cy.get('#buyPremium [aria-label="Change package: Just for me"]').should('be.visible')
        cy.get('#buyPremium [aria-label="Change duration: Quarterly"]').should('be.visible')
    })

    it('advances on a pointer click and jumps back to a step from its summary chip', () => {
        visitAuthenticatedPage('/premium?upgrade=true&tier=premium')
        wizardOption(/^Subscription$/).click()
        cy.contains('#buyPremium h3', 'Choose Your Package').should('be.visible')
        wizardOption('Just for me').click()
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.contains('Step 4 of 4').should('be.visible')
        cy.get('#buyPremium [data-testid="premium-wizard"] > div').first().should('contain.text', 'Premium').and('contain.text', 'Yearly')
        // regression: the total read "96.69 Euro" (number, then the currency name)
        cy.get('#buyPremium').should('contain.text', formatMoney(96.69, 'EUR')).and('not.contain.text', 'Euro')
        cy.get('#buyPremium [aria-label="Change plan type: Subscription"]').click()
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.focused')
        cy.contains('Step 1 of 4').should('be.visible')
        cy.get('#buyPremium input[value="subscription"]').should('be.checked')
        // coming back, the earlier answers stay and Continue walks forward again
        cy.get('#buyPremium').contains('button', 'Continue').click()
        cy.contains('#buyPremium h3', 'Choose Your Package').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Continue').click()
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
        cy.get('#buyPremium input[value="yearly"]').should('be.checked')
        cy.get('#buyPremium [aria-label="Change package: Just for me"]').click()
        cy.contains('#buyPremium h3', 'Choose Your Package').should('be.visible')
        cy.contains('Step 2 of 4').should('be.visible')
    })

    // regression: a Premium Plus holder asking for Premium kept Premium Plus checked (disabled, "Cannot downgrade") and Continue bought it
    it('never offers the active tier as a choice when an upgrade link asks for a lower tier', () => {
        stubProducts({ body: { premium_plus: { expiresAt: '2099-02-01T00:00:00Z' } } })
        visitAuthenticatedPage('/premium?tier=premium')
        cy.contains('#buyPremium h3', 'Upgrade Your Premium Plus').should('be.visible')
        cy.get('#buyPremium input[type="radio"]').should('have.length', 3).and('be.disabled')
        cy.get('#buyPremium input:checked').should('not.exist')
        cy.get('#buyPremium').contains('label', 'Premium Plus').should('contain.text', 'Cannot downgrade')
        cy.get('#buyPremium').contains('button', 'Continue').should('be.disabled')
    })

    // card/PayPal first-term wording is the default until the checkout offer settles
    it('says how the tier prices are billed, and does not say a plan renews every 52 weeks while the payment providers are unknown', () => {
        const providers = responseGate()
        cy.intercept('GET', '**/api/premium/subscription/providers*', request => providers.hold(request, { statusCode: 404, body: {} })).as('slowProviders')
        visitAuthenticatedPage('/premium?upgrade=true')
        const plus = () => wizardOption(/^Premium Plus$/).closest('label')
        plus().should('contain.text', '€354.20 for the first 52 weeks, then every 4 weeks until cancelled').and('not.contain.text', 'every 52 weeks')
        providers.release()
        cy.wait('@slowProviders')
        plus().should('contain.text', '€99.69 every 13 weeks, €354.20 every 52 weeks').and('not.contain.text', 'then every 4 weeks until cancelled')
        plus().should('contain.text', 'every 4 weeks').and('not.contain.text', 'month').find('[class*="amount"]').should('have.text', '€35.69')
        // Starter is only sold for 52 weeks
        wizardOption(/^Starter$/).closest('label').should('contain.text', 'every 52 weeks only').and('contain.text', '€16.69').and('contain.text', 'every 52 weeks')
    })

    // regression: back from the payment provider (back/forward cache) the button stayed disabled on "Redirecting…"
    it('enables the checkout button again when the page comes back from the back/forward cache', () => {
        cy.intercept('POST', '**/api/premium/subscription/l_premium-year*', { statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/premium' } }).as('checkout')
        visitAuthenticatedPage('/premium?tier=premium')
        cy.contains('#buyPremium label', '52 weeks').click()
        cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
        confirmDeclaration()
        cy.contains('button', 'Continue to our secure payment processor').click()
        cy.wait('@checkout')
        cy.get('@checkoutNavigation').should('have.been.calledOnce')
        cy.contains('button', 'Redirecting to payment provider...').should('be.disabled').and('have.attr', 'aria-busy', 'true')
        cy.window().then(window => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: false })))
        cy.contains('button', 'Redirecting to payment provider...').should('be.disabled')
        cy.window().then(window => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true })))
        cy.contains('button', 'Continue to our secure payment processor').should('be.enabled').and('not.have.attr', 'aria-busy')
        cy.get('[data-testid="lemonsqueezy-shutdown-note"]').should('contain.text', 'stops processing payments in 2027')
    })

    // regression: upgrading Starter in place added a "Just for me" chip and a Back path through a package step never shown
    it('keeps the steps the visitor saw after upgrading Starter in place at the checkout', () => {
        visitAuthenticatedPage('/premium?upgrade=true&tier=starter')
        wizardOption(/^Subscription$/).click()
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.contains('Step 3 of 3').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium').click()
        cy.contains('Step 3 of 3').should('be.visible')
        cy.get('#buyPremium [aria-label^="Change package"]').should('not.exist')
        cy.get('#buyPremium [aria-label="Change duration: Yearly"]').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        // from the plan type on, the upgraded tier offers its packages again
        cy.get('#buyPremium').contains('button', 'Continue').click()
        cy.contains('#buyPremium h3', 'Choose Your Package').should('be.visible')
    })

    it('hides Back on the first step instead of disabling it and needs a choice before Continue', () => {
        visitAuthenticatedPage('/premium?upgrade=true')
        cy.contains('#buyPremium h3', 'Choose Your Premium Tier').should('be.visible')
        cy.contains('Step 1 of 5').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').should('not.exist')
        cy.get('#buyPremium').contains('button', 'Continue').should('be.disabled')
        cy.get('#buyPremium input[value="starter"]').focus()
        cy.press(Cypress.Keyboard.Keys.DOWN)
        cy.get('#buyPremium input[value="premium"]').should('be.checked')
        cy.contains('#buyPremium h3', 'Choose Your Premium Tier').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Continue').should('be.enabled').click()
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').should('be.visible').click()
        cy.get('#buyPremium').contains('button', 'Back').should('not.exist')
        cy.get('#buyPremium input[value="premium"]').should('be.checked')
    })

    it('keeps Starter on its four-step personal flow and skips unsupported slot packages', () => {
        visitAuthenticatedPage('/premium?upgrade=true')
        wizardOption(/^Starter$/).click()
        cy.contains('Step 2 of 4').should('be.visible')
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        cy.get('[data-testid="premium-package"]').should('not.exist')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.contains('Choose Your Premium Tier').should('be.visible')
        cy.contains('Step 1 of 4').should('be.visible')
    })

    it('opens payment for a preselected tier, then shows packages before duration', () => {
        visitAuthenticatedPage('/premium?upgrade=true&tier=premium_plus')
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        // the tier was chosen before the wizard opened, so its step is skipped and not counted
        cy.contains('Step 1 of 4').should('be.visible')
        wizardOption(/^Subscription$/).click()
        cy.contains('Choose Your Package').should('be.visible')
        cy.contains('Step 2 of 4').should('be.visible')
        packageButton(0).should('be.visible')
        cy.get('[data-testid="premium-package"]').should('have.length', 3)
        cy.get('#buyPremium').contains(OPTION_TITLE, 'One assignable slot').should('be.visible')
        packageButton(4).closest('label').should('contain.text', '~€24.92 per slot · every 4 weeks')
    })

    it('makes bundles reachable for an existing subscriber without entering the upgrade dialog', () => {
        stubProducts({ body: { premium_plus: { expiresAt: '2099-02-01T00:00:00Z' } } })
        stubSubscriptions({ body: [activeSubscription] })
        visitAuthenticatedPage('/premium')
        cy.on('window:before:load', installAuthenticatedWebSocket)
        cy.contains('a', 'Explore Slots and Bundles').click()
        cy.location('search').should('contain', 'slots=true')
        cy.contains('h2', 'Get slots').should('be.visible')
        cy.get(`#buyPremium ${OPTION_TITLE}`).should('have.length', 2)
        cy.contains('.modal-title', 'Upgrade subscription').should('not.exist')
    })

    it('explains an existing Google Play subscription in slot checkout with the rollout off', () => {
        cy.intercept('POST', '**/api/premium/subscription/l_premium-slots-4?*', {
            statusCode: 400,
            body: { slug: 'active_play_subscription' }
        }).as('slotCheckout')
        visitAuthenticatedPage('/premium?slots=true#buyPremium', window => playContext(window, false, 'browser'))
        choosePackage('Premium', 4, 'Subscription')
        cy.contains('button', 'Continue with subscription').click()
        confirmDeclaration()
        cy.contains('.modal button', 'Continue to checkout').click()
        cy.wait('@slotCheckout')
        cy.get('.modal').contains(/^You already subscribe through Google Play\. Manage your subscription in Google Play\.$/).should('be.visible')
        cy.get('#slot-subscription-early-start-declaration').should('be.checked')
    })

    for (const [index, slug, count, amount] of [[0, 'l_premium-slots', 1, '9.69'], [1, 'l_prem_plus-slots', 1, '35.69'], [0, 'l_premium-slots-4', 4, '29.69'], [1, 'l_prem_plus-slots-4', 4, '99.69']] as const) {
        it(`reviews and opens the correct ${slug} checkout with assignment as the return destination`, () => {
            cy.intercept('POST', `**/api/premium/subscription/${slug}?*`, request => {
                expect(request.query.assignSlots).to.equal('true')
                expect(request.headers.googletoken).to.equal(googleToken)
                // the Lemon Squeezy checkout carries the early start declaration too
                expect(request.body).to.include({ immediatePerformanceRequested: true, withdrawalConsequenceAcknowledged: true, declarationVersion: 'test-declaration', legalLocale: 'en' })
                expect(request.body.declarationRequestId).to.be.a('string').and.not.be.empty
                request.reply({ statusCode: 200, delay: 500, body: { directLink: 'https://test.lemonsqueezy.com/checkout/slot-bundle' } })
            }).as('slotCheckout')
            visitShop()
            choosePackage(index === 0 ? 'Premium' : 'Premium+', count, 'Subscription')
            cy.get('[data-testid="slot-offer"]').should('contain.text', amount)
            if (count === 1) cy.contains('Same price as a normal subscription.').should('be.visible')
            cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
            cy.contains('button', 'Continue with subscription').click()
            cy.contains('.modal-title', 'Review your slot subscription').should('be.visible')
            cy.get('.modal [data-testid="lemonsqueezy-shutdown-note"]').scrollIntoView().should('be.visible')
            cy.get('.modal').should('contain.text', 'new subscription').and('contain.text', 'assign the slots')
            if (count === 1) cy.get('.modal').should('contain.text', 'Cancel slot subscription').and('contain.text', 'Only this slot subscription')
            cy.get('#slot-subscription-early-start-declaration').should('not.be.checked')
            cy.contains('button', 'Continue to checkout').should('be.disabled')
            confirmDeclaration()
            cy.contains('button', 'Continue to checkout').click()
            cy.contains('button', 'Opening checkout…').should('be.disabled')
            cy.get('#buyPremium').contains('button', 'Back').should('be.disabled')
            cy.wait('@slotCheckout')
            cy.get('@checkoutNavigation').should('have.been.calledOnceWithExactly', 'https://test.lemonsqueezy.com/checkout/slot-bundle', '_self')
            cy.contains('Your 4 slots are ready').should('not.exist')
        })
    }

    describe('creator and discount codes on a slot subscription', () => {
        const checkoutUrl = '**/api/premium/subscription/l_premium-slots-4?*'

        function stubCreatorPricing() {
            cy.intercept('POST', '**/api/topup/rates', request => {
                const discounted = request.body.creatorCode === 'friend'
                request.reply({
                    body: {
                        products: slotPricing().products.map(product => {
                            const original = product.providers[0].originalPrice
                            return {
                                ...product,
                                discountPercent: discounted ? 10 : 0,
                                providers: [{ ...product.providers[0], discountedPrice: discounted ? Math.round(original * 90) / 100 : original }]
                            }
                        })
                    }
                })
            }).as('slotPrices')
        }

        function openReview(path?: string) {
            visitShop(path)
            choosePackage('Premium', 4, 'Subscription')
            cy.contains('button', 'Continue with subscription').click()
            cy.contains('.modal-title', 'Review your slot subscription').should('be.visible')
        }

        function openCodes() {
            cy.get('.modal').contains('button', 'Have a discount or creator code?').click()
        }

        it('sends the creator code and shows the reduced price', () => {
            stubCreatorPricing()
            cy.intercept('POST', checkoutUrl, request => {
                expect(request.query.creatorCode).to.equal('friend')
                expect(request.query.assignSlots).to.equal('true')
                expect(request.query).not.to.have.property('discountcode')
                request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/slot-bundle' } })
            }).as('slotCheckout')
            openReview()
            cy.get('.modal').should('contain.text', '29.69')
            openCodes()
            cy.get('.modal input[placeholder="Enter creator code"]').type('friend')
            cy.get('.modal input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.get('@slotPrices.all').should(calls => expect(calls[calls.length - 1].request.body.creatorCode).to.equal('friend'))
            cy.get('.modal').should('contain.text', '26.72').and('contain.text', 'Creator code applied! You get 10% off').and('contain.text', 'You save')
            cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
            confirmDeclaration()
            cy.contains('button', 'Continue to checkout').click()
            cy.wait('@slotCheckout')
        })

        it('validates a discount code, shows the discounted price and sends it', () => {
            cy.intercept('GET', '**/api/discount/SAVE20*', { body: { code: 'SAVE20', amount: 20, amountType: 'percent', name: 'Spring', isValid: true, durationInMonths: 0 } }).as('discount')
            cy.intercept('POST', checkoutUrl, request => {
                expect(request.query.discountcode).to.equal('SAVE20')
                expect(request.query).not.to.have.property('creatorCode')
                request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/slot-bundle' } })
            }).as('slotCheckout')
            openReview()
            openCodes()
            cy.get('.modal input[placeholder="Enter discount code"]').type('SAVE20')
            cy.get('.modal input[placeholder="Enter discount code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.wait('@discount')
            cy.get('.modal').should('contain.text', '23.76').and('contain.text', 'Discount code valid!').and('contain.text', 'You save')
            cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
            confirmDeclaration()
            cy.contains('button', 'Continue to checkout').click()
            cy.wait('@slotCheckout')
        })

        it('prefills and validates the discount code from the page URL', () => {
            cy.intercept('GET', '**/api/discount/SAVE20*', { body: { code: 'SAVE20', amount: 20, amountType: 'percent', name: 'Spring', isValid: true, durationInMonths: 0 } }).as('discount')
            openReview('/premium?slots=true&code=SAVE20#buyPremium')
            cy.wait('@discount')
            cy.get('.modal').should('contain.text', '23.76').and('contain.text', 'Discount code valid!')
            cy.get('.modal input[placeholder="Enter discount code"]').should('have.value', 'SAVE20')
        })

        // regression: a discount code entered as creator code was refused instead of being applied as discount code
        it('moves a discount code entered as creator code to the discount field', () => {
            cy.intercept('POST', '**/api/topup/rates', request => {
                if (request.body.creatorCode) return request.reply({ statusCode: 400, body: { error: 'Invalid or expired creator code' } })
                request.reply({ body: slotPricing() })
            }).as('slotPrices')
            cy.intercept('GET', '**/api/discount/SAVE20*', { body: { code: 'SAVE20', amount: 20, amountType: 'percent', name: 'Spring', isValid: true, durationInMonths: 0 } }).as('discount')
            cy.intercept('POST', checkoutUrl, request => {
                expect(request.query.discountcode).to.equal('SAVE20')
                expect(request.query).not.to.have.property('creatorCode')
                request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/slot-bundle' } })
            }).as('slotCheckout')
            openReview()
            openCodes()
            cy.get('.modal input[placeholder="Enter creator code"]').type('SAVE20')
            cy.get('.modal input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.wait('@discount')
            cy.get('.modal input[placeholder="Enter discount code"]').should('have.value', 'SAVE20')
            cy.get('.modal input[placeholder="Enter creator code"]').should('have.value', '')
            cy.get('.modal [data-testid="moved-code"]').should('have.text', 'SAVE20 is a discount code, so we moved it here.')
            cy.get('.modal').should('contain.text', '23.76').and('contain.text', 'Discount code valid!').and('not.contain.text', 'could not be applied')
            cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
            confirmDeclaration()
            cy.contains('button', 'Continue to checkout').click()
            cy.wait('@slotCheckout')
        })

        // regression: the code was lost without a message when the visitor left the package step while it was checked
        it('reports the code as refused when the visitor goes back while it is checked as discount code', () => {
            cy.intercept('POST', '**/api/topup/rates', request => {
                if (request.body.creatorCode) return request.reply({ statusCode: 400, body: { error: 'Invalid or expired creator code' } })
                request.reply({ body: slotPricing() })
            })
            cy.intercept('GET', '**/api/discount/SAVE20*', { delay: 1500, body: { code: 'SAVE20', amount: 20, amountType: 'percent', name: 'Spring', isValid: true, durationInMonths: 0 } }).as('discount')
            visitShop()
            choosePackage('Premium', 4, 'Subscription')
            cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
            cy.get('#buyPremium input[placeholder="Enter creator code"]').type('SAVE20')
            cy.get('#buyPremium input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.get('@discount.all').should('have.length', 1)
            cy.get('#buyPremium').contains('button', 'Back').click()
            cy.wait('@discount')
            packageButton(4).click()
            cy.get('#buyPremium').should('contain.text', 'The creator code SAVE20 could not be applied')
        })

        // regression: a creator code the quote failed for blocked every subscription price and could not be removed
        it('drops a creator code the prices cannot be loaded with and keeps the checkout usable', () => {
            cy.intercept('POST', '**/api/topup/rates', request => {
                if (request.body.creatorCode === 'typo') return request.reply({ statusCode: 400, body: { error: 'Invalid or expired creator code' } })
                request.reply({ body: slotPricing() })
            }).as('slotPrices')
            cy.intercept('GET', '**/api/discount/typo*', { body: { code: 'typo', amount: 0, isValid: false } })
            cy.intercept('POST', checkoutUrl, request => {
                expect(request.query).not.to.have.property('creatorCode')
                request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/slot-bundle' } })
            }).as('slotCheckout')
            openReview()
            openCodes()
            cy.get('.modal input[placeholder="Enter creator code"]').type('typo')
            cy.get('.modal input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.get('.modal').should('contain.text', 'The creator code typo could not be applied').and('contain.text', '29.69')
            cy.get('.modal').should('not.contain.text', 'Creator code applied')
            cy.get('[data-testid="slot-offer"]').should('contain.text', '29.69')
            cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
            confirmDeclaration()
            cy.contains('button', 'Continue to checkout').should('be.enabled').click()
            cy.wait('@slotCheckout')
        })

        // regression: a yearly-only code was accepted (and its discount shown) for a slot subscription that renews every 4 weeks
        it('rejects an invalid discount code and holds back a yearly-only one because slot subscriptions renew every 4 weeks', () => {
            cy.intercept('GET', '**/api/discount/NOPE*', { body: { code: 'NOPE', amount: 0, isValid: false } })
            cy.intercept('GET', '**/api/discount/YEARLY20*', { body: { code: 'YEARLY20', amount: 20, amountType: 'percent', name: 'Yearly Deal', isValid: true, durationInMonths: 0 } }).as('discount')
            cy.intercept('POST', checkoutUrl, request => {
                expect(request.query).not.to.have.property('discountcode')
                request.reply({ statusCode: 200, body: { directLink: 'https://test.lemonsqueezy.com/checkout/slot-bundle' } })
            }).as('slotCheckout')
            openReview()
            openCodes()
            cy.get('.modal input[placeholder="Enter discount code"]').type('NOPE')
            cy.get('.modal input[placeholder="Enter discount code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.get('.modal').should('contain.text', 'This discount code is not valid').and('contain.text', '29.69')
            cy.get('.modal input[placeholder="Enter discount code"]').clear()
            cy.get('.modal input[placeholder="Enter discount code"]').type('YEARLY20')
            cy.get('.modal input[placeholder="Enter discount code"]').closest('div').parent().contains('button', 'Apply').click()
            cy.wait('@discount')
            cy.get('.modal').should('contain.text', 'only valid for yearly billing').and('contain.text', '29.69')
            cy.get('.modal').should('not.contain.text', '23.76').and('not.contain.text', 'Switch to yearly')
            cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
            confirmDeclaration()
            cy.contains('button', 'Continue to checkout').click()
            cy.wait('@slotCheckout')
        })
    })

    it('purchases one four-slot package for 27,000 coins with the existing declaration and identity confirmation', () => {
        cy.intercept('POST', '**/api/service/purchase', request => {
            expect(request.headers.googletoken).to.equal(googleToken)
            expect(request.body).to.include({ slug: 'premium_plus-slots-4', count: 1, immediatePerformanceRequested: true, withdrawalConsequenceAcknowledged: true, declarationVersion: 'test-declaration', legalLocale: 'en' })
            expect(request.body.declarationRequestId).to.be.a('string').and.not.be.empty
            expect(request.body).not.to.have.property('slotIds')
            request.reply({ statusCode: 200 })
        }).as('buySlots')
        visitShop()
        choosePackage()
        cy.get('[data-testid="slot-offer"]').filter(':contains("CoflCoins · pay once")').should('have.length', 1).and('contain.text', '27,000 CoflCoins').and('contain.text', 'Save 25%')
        if (SCREENSHOTS) cy.get('#buyPremium').screenshot('four-slot-coflcoin-bundle')
        cy.contains('button', 'Buy with CoflCoins').click()
        cy.get('.modal').should('contain.text', '4 Premium+ slots').and('contain.text', '4 weeks').and('not.contain.text', 'cannot ordinarily be moved')
        cy.contains('button', 'Buy now for').should('be.disabled')
        confirmCoins()
        cy.wait('@buySlots')
        cy.contains('Your 4 slots are ready').should('be.visible')
        cy.contains('a', 'Assign your slots').should('have.attr', 'href', '/account#purchased-slots')
    })

    it('offers individual slots with their actual durations and purchases the single-slot product', () => {
        cy.intercept('POST', '**/api/service/purchase', { statusCode: 200 }).as('buySlots')
        visitShop()
        choosePackage('Premium', 1)
        cy.get('[data-testid="slot-offer"]').first().should('contain.text', '1,800 CoflCoins').and('contain.text', '30 days')
        cy.get('[data-testid="slot-offer"]').first().contains('button', 'Buy with CoflCoins').click()
        confirmCoins()
        cy.wait('@buySlots').its('request.body').should('include', { slug: 'premium-slots', count: 1 })
        cy.contains('Your slot is ready').should('be.visible')
    })

    it('routes an insufficient balance to top-up instead of attempting a purchase', () => {
        let purchaseAttempts = 0
        cy.intercept('POST', '**/api/service/purchase', request => { purchaseAttempts++; request.reply({ statusCode: 400 }) })
        visitShop()
        choosePackage()
        cy.window().then(window => window.document.dispatchEvent(new CustomEvent('coflCoinRefresh', { detail: { coflCoins: 1000 } })))
        cy.contains('Add 26,000 CoflCoins').should('be.visible')
        cy.contains('button', 'Top up CoflCoins').click()
        cy.get('.modal').should('not.exist')
        cy.then(() => expect(purchaseAttempts).to.equal(0))
    })

    it('blocks subscription checkout when prices fail and allows going back to CoflCoins', () => {
        cy.intercept('POST', '**/api/topup/rates', { statusCode: 503, body: {} }).as('slotPrices')
        visitShop()
        choosePackage('Premium+', 4, 'Subscription')
        cy.contains('Could not load subscription prices').should('be.visible')
        cy.contains('button', 'Continue with subscription').should('be.disabled')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.get('#buyPremium').contains('button', 'Back').click()
        wizardOption(/^CoflCoins$/).click()
        packageButton(4).click()
        cy.contains('button', 'Buy with CoflCoins').should('be.enabled')
        cy.contains('button', 'Continue with subscription').should('not.exist')
    })

    // regression: a preselected tier still opened the tier step
    it('skips the tier step for a preselected upgrade link and lets Back change the tier', () => {
        visitAuthenticatedPage('/premium?upgrade=true&tier=premium')
        cy.contains('#buyPremium h3', 'Choose Your Plan Type').should('be.visible')
        cy.contains('Step 1 of 4').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').click()
        cy.contains('Choose Your Premium Tier').should('be.visible')
        cy.contains('Step 1 of 5').should('be.visible')
        wizardOption(/^Premium Plus$/).click()
        cy.contains('Step 2 of 5').should('be.visible')
    })

    it('hides personal access in slot mode for subscriptions and CoflCoins', () => {
        visitShop()
        cy.contains('Step 1 of 4').should('be.visible')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        cy.get('[data-testid="premium-package"]').should('have.length', 2)
        packageButton(0).should('not.exist')
        packageButton(4).should('be.visible')
        cy.contains('Step 3 of 4').should('be.visible')
        cy.get('#buyPremium').contains(OPTION_TITLE, 'One assignable slot').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Back').click()
        wizardOption(/^CoflCoins$/).click()
        cy.get('[data-testid="premium-package"]').should('have.length', 2)
        packageButton(0).should('not.exist')
        packageButton(4).should('be.visible')
        packageButton(1).click()
        cy.contains('Step 4 of 4').should('be.visible')
        cy.contains('h3', 'Select Duration').should('not.exist')
        cy.get('[data-testid="slot-offer"]').should('contain.text', '1,800 CoflCoins')
    })

    it('preloads the catalog and quotes once and reuses them across steps', () => {
        let catalogs = 0
        let quotes = 0
        cy.intercept('GET', '**/api/premium/slots/products', request => {
            catalogs++
            request.reply({ body: slotCatalog })
        }).as('preloadCatalog')
        cy.intercept('POST', '**/api/topup/rates', request => {
            if (request.body.productSlugs.includes('l_premium-slots-4')) quotes++
            request.reply({ body: slotPricing() })
        }).as('preloadQuotes')
        visitShop()
        cy.wait('@preloadCatalog')
        cy.wait('@preloadQuotes')
        choosePackage('Premium', 4, 'Subscription')
        cy.get('[data-testid="slot-offer"]').should('contain.text', '29.69')
        cy.get('#buyPremium').contains('button', 'Back').click()
        packageButton(4).closest('label').should('contain.text', '~€7.42 per slot')
        if (SCREENSHOTS) cy.contains('#buyPremium h3', 'Choose Your Package').closest('[data-testid="premium-wizard"]').screenshot('subscription-package-options')
        packageButton(4).click()
        cy.contains('Renews automatically. Cancel anytime.').trigger('mouseover')
        cy.get('[role="tooltip"]').should('contain.text', 'account page').and('contain.text', 'time you have already paid for')
        cy.then(() => { expect(catalogs).to.equal(1); expect(quotes).to.equal(1) })
    })

    it('purchases four Premium slots for 6,000 CoflCoins and shows their per-slot cost', () => {
        cy.intercept('POST', '**/api/service/purchase', { statusCode: 200 }).as('buySlots')
        visitShop()
        wizardOption(/^Premium$/).click()
        wizardOption(/^CoflCoins$/).click()
        packageButton(4).closest('label').should('contain.text', '1,500 CoflCoins per slot · 30 days')
        packageButton(4).click()
        cy.get('[data-testid="slot-offer"]').should('contain.text', '6,000 CoflCoins').and('contain.text', '1,500 CoflCoins')
        cy.contains('button', 'Buy with CoflCoins').click()
        cy.get('.modal').should('contain.text', '4 Premium slots').and('contain.text', '30 days')
        confirmCoins()
        cy.wait('@buySlots').its('request.body').should('include', { slug: 'premium-slots-4', count: 1 })
        cy.contains('Your 4 slots are ready').should('be.visible')
    })

    it('recovers from catalog errors and does not show invented offers', () => {
        cy.intercept('GET', '**/api/premium/slots/products', { statusCode: 503, body: {} }).as('slotProducts')
        visitShop()
        choosePackage()
        cy.contains('Could not load slot options').should('be.visible')
        cy.get('[data-testid="slot-offer"]').should('not.exist')
        cy.intercept('GET', '**/api/premium/slots/products', { body: slotCatalog }).as('slotProducts')
        cy.contains('button', 'Try again').click()
        cy.get('[data-testid="slot-offer"]').should('have.length', 1)
    })

    it('does not keep old tax-inclusive prices available while another country is loading', () => {
        cy.intercept('POST', '**/api/topup/rates', request => {
            request.reply({ body: slotPricing(), delay: request.body.countryCode === 'DE' ? 1000 : 0 })
        })
        visitShop()
        choosePackage('Premium', 4, 'Subscription')
        cy.contains('button', 'Continue with subscription').should('be.enabled')
        cy.get('#buyPremium input[placeholder="Select your country"]').click().type('Germany')
        cy.get('.rbt-menu').contains('Germany').click()
        cy.contains('button', 'Continue with subscription').should('be.disabled')
        cy.get('[data-testid="slot-offer"]').should('not.contain.text', '29.69')
        cy.get('#buyPremium input[placeholder="Select your country"]').clear().type('France')
        cy.get('.rbt-menu').contains('France').click()
        cy.get('[data-testid="slot-offer"]').should('contain.text', '35.63')
        cy.contains('button', 'Continue with subscription').should('be.enabled')
        cy.get('#buyPremium').contains('button', 'Back').click()
        packageButton(4).closest('label').should('contain.text', '~€8.91 per slot')
    })

    it('keeps the cards usable on a phone and confirms price changes when the country changes', () => {
        cy.viewport(390, 844)
        visitShop()
        choosePackage('Premium', 4, 'Subscription')
        cy.get('[data-testid="slot-offer"]').first().should('contain.text', '29.69')
        cy.get('#buyPremium input[placeholder="Select your country"]').click().type('Germany')
        cy.get('.rbt-menu').contains('Germany').click()
        cy.get('[data-testid="slot-offer"]').first().should('contain.text', '35.33')
        cy.get('#buyPremium').contains('button', 'Back').click()
        packageButton(4).closest('label').should('contain.text', '~€8.83 per slot · every 4 weeks')
        cy.document().then(document => expect(document.documentElement.scrollWidth).to.be.at.most(390))
        packageButton(4).click()
        cy.get('[data-testid="slot-offer"]').first().should('contain.text', '35.33')
        cy.contains('button', 'Continue with subscription').click()
        cy.get('.modal').should('contain.text', '35.33').and('contain.text', 'Includes estimated tax')
        cy.get('.modal').contains('button', 'Back').click()
        cy.document().then(document => expect(document.documentElement.scrollWidth).to.be.at.most(390))
        cy.get('[data-testid="slot-offer"]').first().scrollIntoView()
        if (SCREENSHOTS) cy.screenshot('slot-bundles-mobile', { capture: 'viewport', blackout: ['#nprogress'] })
    })
})
