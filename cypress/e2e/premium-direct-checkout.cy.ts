import { pageText, tickUntil } from '../support/clock'
import { formatMoney } from '../../utils/PricingUtils'
import { DETECTION_TIMEOUT_MS } from '../../utils/CountryDetection'
import {
    BAZAAR_ARCHIVE_BULLET,
    SCREENSHOTS,
    OPTION_TITLE,
    confirmDeclaration,
    wizardOption,
    visitAuthenticatedPage,
    stubProducts,
    stubSubscriptions,
    blackFriday,
    blackFridayCode,
    directProviders,
    stubProviders,
    stubPromotion
} from '../support/premiumAccount'

/** the browser's time zone, so dates shown in the viewer's zone are known; '' restores the system's */
function setTimeZone(timezoneId: string) {
    return cy.then(() => Cypress.automation('remote:debugger:protocol', { command: 'Emulation.setTimezoneOverride', params: { timezoneId } }))
}

/** the checkout asked for the providers of `query`; the sale banner also asks for the whole country (no product), in any order */
function expectProvidersRequested(query: object) {
    cy.get('@providers.all').should(calls => {
        expect(calls.map(call => (call as unknown as { request: { query: object } }).request.query)).to.deep.include(query)
    })
}

describe('Stripe and PayPal checkout with the automatic promotion', () => {
    beforeEach(() => {
        setTimeZone('Europe/Berlin')
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'US' } })
        cy.intercept('POST', '**/api/topup/rates', {
            body: {
                products: [['l_premium', 9.69], ['l_premium-quarter', 27.69], ['l_premium-year', 96.69]].map(([slug, amount]) => ({
                    productSlug: slug,
                    discountPercent: 0,
                    providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: Number(amount), discountedPrice: Number(amount) }]
                }))
            }
        })
        stubProducts()
        stubSubscriptions({ body: [] })
    })

    afterEach(() => {
        setTimeZone('')
    })

    function openDurations() {
        visitAuthenticatedPage('/premium?tier=premium')
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
    }

    function openCheckout(duration: '4 weeks' | 'Yearly') {
        openDurations()
        wizardOption(new RegExp(`^${duration}$`)).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
    }

    /** like openCheckout while the page's timers are faked: every step advances the clock until its option is rendered */
    function openCheckoutOnClock(duration: '4 weeks' | 'Yearly') {
        const holder: { page?: Cypress.AUTWindow } = {}
        visitAuthenticatedPage('/premium?tier=premium', window => {
            holder.page = window
        })
        for (const title of [/^Subscription$/, /^Just for me$/, new RegExp(`^${duration}$`)]) {
            tickUntil(() => optionRendered(holder.page!, title), `the option ${title} is rendered`)
            wizardOption(title).click()
        }
        tickUntil(() => pageText(holder.page!).includes('Complete Purchase'), 'the checkout is open')
        // React Query delivers results through setTimeout, which cy.clock fakes.
        // The page receives the provider list only after the clock ticks.
        tickUntil(() => !pageText(holder.page!).includes('Loading payment options'), 'the payment options are loaded')
        return holder as { page: Cypress.AUTWindow }
    }

    function optionRendered(page: Cypress.AUTWindow, title: RegExp) {
        return Array.from(page.document.querySelectorAll(`#buyPremium ${OPTION_TITLE}`)).some(option => title.test(option.textContent ?? ''))
    }

    function durationRow(title: string) {
        return wizardOption(new RegExp(`^${title}$`)).closest('label')
    }

    function stubCheckout(slug: string) {
        cy.intercept('POST', new RegExp(`/api/premium/subscription/${slug}(\\?|$)`), {
            statusCode: 200, body: { directLink: 'https://checkout.stripe.com/c/pay/test' }
        }).as('checkout')
        cy.window().then(window => cy.stub(window, 'open').as('checkoutNavigation'))
    }

    it('offers card and PayPal and opens the chosen provider for the buyer country', () => {
        stubProviders(directProviders)
        openCheckout('4 weeks')
        cy.get('@providers.all').should(calls => {
            expect(calls.map(call => (call as unknown as { request: { query: object } }).request.query)).to.deep.include({ country: 'US', productSlug: 'l_premium' })
        })
        cy.contains('button', 'Continue to our secure payment processor').should('not.exist')
        cy.get('[data-testid="checkout-payment"] button').should('have.length', 2)
        cy.get('[data-testid="checkout-payment"]').should('contain.text', 'Secure checkout by Stripe')
        if (SCREENSHOTS) cy.get('#buyPremium').screenshot('checkout-provider-buttons')
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.get('button[aria-label="Pay with PayPal"]').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { provider: 'paypal', country: 'US' })
        cy.get('@checkoutNavigation').should('have.been.calledOnceWithExactly', 'https://checkout.stripe.com/c/pay/test', '_self')
        cy.contains('button', 'Redirecting to PayPal...').should('be.disabled').and('have.attr', 'aria-busy', 'true')
        cy.contains('button', 'Pay with card').should('be.disabled')
        // back from PayPal (back/forward cache) both buttons work again
        cy.window().then(window => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true })))
        confirmDeclaration()
        cy.contains('button', 'Pay with card').should('be.enabled').click()
        cy.wait('@checkout').its('request.query').should('deep.include', { provider: 'stripe', country: 'US' })
    })

    const winterCode = {
        code: 'WINTER', name: 'Winter holiday', amountType: 'percent', amount: 20, periodAmounts: { 4: 20, 13: 30, 52: 50 }, duration: 'once',
        isValid: true, isLimitedToProducts: false, isSubscriptionOnly: true, durationInMonths: 0
    }

    // regression: ?discount= was ignored and a code from the link only lowered the price at the checkout
    for (const param of ['discount', 'code']) {
        it(`shows the prices with the code from ?${param}= before the checkout`, () => {
            stubProviders(directProviders)
            cy.intercept('GET', '**/api/premium/discount/auto*', { statusCode: 204 })
            cy.intercept('GET', '**/api/discount/winter*', { body: winterCode }).as('winter')
            visitAuthenticatedPage(`/premium?${param}=winter`)
            cy.wait('@winter').its('request.query').should('deep.equal', { isSubscription: 'true', provider: 'stripe' })
            cy.get('[data-testid="plan-price-premium"]').should('contain.text', '€7.75').and('contain.text', '-20%').and('contain.text', '€48.34')
            cy.get('[data-testid="plan-sale-line"]').should('contain.text', 'Winter holiday').and('contain.text', 'up to 50% off your first payment')
            wizardOption(/^Premium$/).closest('label').should('contain.text', '€7.75').and('contain.text', '-20%')
            wizardOption(/^Premium$/).click()
            wizardOption(/^Subscription$/).click()
            wizardOption('Just for me').click()
            durationRow('Yearly').should('contain.text', '€48.34').and('contain.text', '-50%')
            wizardOption(/^Yearly$/).click()
            discountInput().should('have.value', 'winter')
            cy.get('#buyPremium').should('contain.text', '€48.34').and('contain.text', '-50%')
        })
    }

    it('keeps the sale prices when the sale beats the code from the link', () => {
        stubProviders(directProviders)
        stubPromotion()
        stubLinkCode('SMALL', { 4: 20, 13: 30, 52: 40 })
        visitAuthenticatedPage('/premium?discount=SMALL')
        cy.wait('@linkCode')
        cy.get('[data-testid="plan-price-premium"]').should('contain.text', '€7.27').and('contain.text', '-25%')
        cy.get('[data-testid="plan-sale-line"]').should('contain.text', 'Black Friday')
    })

    it('shows the winning code and its own renewal price for each billing period', () => {
        stubProviders(directProviders)
        stubPromotion()
        stubLinkCode('LOYAL', { 4: 10, 13: 10, 52: 60 }, { duration: 'forever' })
        visitAuthenticatedPage('/premium?discount=LOYAL')
        cy.get('[data-testid="plan-price-premium"]').should('contain.text', '€7.27').and('contain.text', '€13.84')
            .and('contain.text', '€38.68').and('contain.text', 'then €8.72 every 4 weeks')
        cy.get('[data-testid="plan-sale-line"]').should('not.exist')
        wizardOption(/^Premium$/).closest('label').should('contain.text', '€38.68').and('contain.text', '-60%')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        durationRow('Quarterly').should('contain.text', '€13.84').and('contain.text', 'then €9.69 every 4 weeks')
        durationRow('Yearly').should('contain.text', '€38.68').and('contain.text', 'then €8.72 every 4 weeks')
        wizardOption(/^Yearly$/).click()
        discountInput().should('have.value', 'LOYAL')
        cy.get('#buyPremium').should('contain.text', '€38.68').and('contain.text', '€8.72')
    })

    it('keeps the regular prices for an invalid code from the link', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/premium/discount/auto*', { statusCode: 204 })
        cy.intercept('GET', '**/api/discount/nope*', { body: { ...winterCode, isValid: false } }).as('nope')
        visitAuthenticatedPage('/premium?discount=nope')
        cy.wait('@nope')
        cy.get('[data-testid="plan-price-premium"]').should('contain.text', '€9.69').and('not.contain.text', '%')
        cy.get('[data-testid="plan-sale-line"]').should('not.exist')
    })

    // the tier step used a hard-coded sale ("-30% with code FALL"); it shows the promotion of the buyer's providers, no code needed
    it('shows the sale prices of the promotion on the tier step', () => {
        stubProviders(directProviders)
        stubPromotion()
        visitAuthenticatedPage('/premium')
        const tierRow = (title: string) => wizardOption(new RegExp(`^${title}$`)).closest('label')
        tierRow('Premium').should('contain.text', '-25%').and('contain.text', '€7.27').and('contain.text', 'for the first 4 weeks').and('contain.text', 'Sale price, applied automatically')
        // the price's struck original follows the struck prices of the note in the row
        tierRow('Premium').find('s').last().should('have.text', '€9.69')
        tierRow('Premium Plus').should('contain.text', '-25%').and('contain.text', 'for the first 4 weeks').and('contain.text', '€177.10')
        tierRow('Premium Plus').find('[class*="amount"]').should('have.text', '€26.77 instead of €35.69')
        cy.get('[data-testid="tier-promotion-note"]').should('contain.text', 'Black Friday: up to 50% off your first payment.').and('contain.text', 'Applied automatically at checkout.')
        cy.get('#buyPremium').should('not.contain.text', 'with code')
    })

    it('offers no subscription durations when the country has no providers', () => {
        stubProviders([])
        visitAuthenticatedPage('/premium')
        cy.get('#buyPremium').contains('You can still pay once with CoflCoins: go back and choose CoflCoins.').should('be.visible')
        wizardOption(/^Premium$/).click()
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        cy.contains('#buyPremium h3', 'Select Duration').should('be.visible')
        cy.get('#buyPremium').contains('Premium subscriptions are not available for buyers in United States yet. We can only sell where our payment providers handle the local tax.').should('be.visible')
        cy.get('#buyPremium').contains('You can still pay once with CoflCoins: go back and choose CoflCoins.').should('be.visible')
        cy.get('#buyPremium').contains('If this is the wrong country, use the country selector to correct it.').should('be.visible')
        cy.get('#buyPremium').find(OPTION_TITLE).should('not.exist')
        cy.get('#buyPremium').contains('button', /^Continue$/).should('not.exist')
    })

    it('offers no checkout when the product has no subscription providers', () => {
        stubProviders(directProviders)
        cy.intercept({ method: 'GET', url: '**/api/premium/subscription/providers*', query: { country: 'US', productSlug: 'l_premium' } }, { body: [] }).as('unavailableProviders')
        openCheckout('4 weeks')
        cy.wait('@unavailableProviders').its('request.query').should('deep.equal', { country: 'US', productSlug: 'l_premium' })
        cy.get('#buyPremium').contains('Premium subscriptions are not available for buyers in United States yet. We can only sell where our payment providers handle the local tax.').should('be.visible')
        cy.get('#buyPremium').should('not.contain.text', 'You can still pay once with CoflCoins: go back and choose CoflCoins.')
        cy.get('#buyPremium').find('[data-testid="checkout-payment"] button').should('not.exist')
        cy.contains('button', 'Continue to our secure payment processor').should('not.exist')
    })

    it('keeps the single Lemon Squeezy button when the providers cannot be loaded', () => {
        stubProviders({}, 404)
        stubPromotion()
        openCheckout('4 weeks')
        cy.wait('@providers')
        cy.contains('button', 'Pay with card').should('not.exist')
        cy.get('button[aria-label="Pay with PayPal"]').should('not.exist')
        cy.get('[data-testid="promotion-note"]').should('not.exist')
        cy.get('#buyPremium input[placeholder="Enter discount code"]').should('have.value', '')
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Continue to our secure payment processor').click()
        cy.wait('@checkout').its('request.query').should('not.have.any.keys', 'provider', 'country', 'discountcode')
    })

    it('shows the promotion per billing period and applies its code at the card checkout', () => {
        stubProviders(directProviders)
        stubPromotion()
        openDurations()
        // regression: the end was formatted in UTC; a Berlin visitor's offer runs until 00:59 on December 1
        cy.get('[data-testid="promotion-note"]').invoke('text').should('match', /^Black Friday: up to 50% off your first payment\. Offer ends December 1, 12:59\sAM GMT\+1\./)
        durationRow('4 weeks').should('contain.text', '-25%').find('s').should('have.text', '€9.69')
        // regression: the badge sat beside the title and wrapped onto its own line next to "Recommended"; it belongs to the price
        for (const [title, badge] of [['4 weeks', '-25%'], ['Quarterly', '-50%'], ['Yearly', '-50%']]) {
            durationRow(title).contains('span', badge).parent().find('s').should('exist')
        }
        // A 4-week plan leads with the charge. Longer plans lead with an approximate share and show the charge below it.
        durationRow('4 weeks').should('contain.text', '€7.27').and('contain.text', 'for the first 4 weeks, then €9.69 every 4 weeks').and('not.contain.text', '~')
        durationRow('4 weeks').find('[data-testid="four-week-share"], [data-testid="subscription-total"]').should('not.exist')
        durationRow('Quarterly').should('contain.text', 'per 4 weeks in the first 13 weeks')
            .find('[data-testid="four-week-share"]').closest('[class*="amount"]').should('have.text', '≈ €4.26 instead of €8.52')
        durationRow('Quarterly').find('[data-testid="subscription-total"]')
            .should('have.text', '€13.84 instead of €27.69').find('s').should('have.text', '€27.69')
        durationRow('Quarterly').should('contain.text', 'for the first 13 weeks, then €9.69 every 4 weeks')
        durationRow('Yearly').should('contain.text', 'per 4 weeks in year 1')
            .find('[data-testid="four-week-share"]').closest('[class*="amount"]').should('have.text', '≈ €3.72 instead of €7.44')
        durationRow('Yearly').find('[data-testid="subscription-total"]')
            .should('have.text', '€48.34 instead of €96.69').find('s').should('have.text', '€96.69')
        durationRow('Yearly').should('contain.text', 'for the first 52 weeks, then €9.69 every 4 weeks')
        cy.get('#buyPremium').should('not.contain.text', 'month')
        if (SCREENSHOTS) cy.get('#buyPremium').screenshot('promotion-durations')
        wizardOption(/^Yearly$/).click()
        cy.wait('@promotionCode').its('request.query').should('deep.equal', { isSubscription: 'true', provider: 'stripe' })
        cy.get('#buyPremium input[placeholder="Enter discount code"]').should('have.value', 'BF2026')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', 'Black Friday: 50% off the first year')
        cy.get('#buyPremium').should('contain.text', formatMoney(48.34, 'EUR'))
        cy.get('#buyPremium s').should('contain.text', formatMoney(96.69, 'EUR'))
        // a code for the first payment only does not touch the renewal: the 4-week plan's full price, no matter how long the first term is
        cy.get('#buyPremium').should('contain.text', '€48.34 for the first 52 weeks, then €9.69 every 4 weeks. Cancel anytime.').and('contain.text', 'per 52 weeks')
        cy.get('#buyPremium').should('contain.text', '52 weeks, then every 4 weeks until cancelled').and('not.contain.text', 'Renews every 52 weeks')
        cy.get('[data-testid="promotion-note"]').invoke('text').should('match', /50% off your first payment \(the first year\)\. Offer ends December 1, 12:59\sAM GMT\+1\./)
        if (SCREENSHOTS) cy.get('#buyPremium').screenshot('promotion-checkout')
        // back and forward again: the promotion is already loaded and still applied
        cy.get('#buyPremium').contains('button', 'Back').click()
        wizardOption(/^Yearly$/).click()
        cy.get('#buyPremium input[placeholder="Enter discount code"]').should('have.value', 'BF2026')
        cy.get('#buyPremium').should('contain.text', formatMoney(48.34, 'EUR'))
        stubCheckout('l_premium-year')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { discountcode: 'BF2026', provider: 'stripe', country: 'US' })
    })

    const forever13 = { code: 'FOREVER13', name: 'Loyal', amountType: 'percent', amount: 25, periodAmounts: { 4: 10, 13: 25, 52: 25 }, duration: 'forever', isValid: true, durationInMonths: 0 }

    // the renewal is the 4-week plan (9.69) with the code's 4-week percent (10), not the 13-week plan with the 13-week percent
    it('continues a 13 week plan with a forever code every 4 weeks at the discounted 4-week price', () => {
        cy.intercept('GET', '**/api/discount/FOREVER13*', { body: forever13 }).as('forever')
        stubProviders(directProviders)
        openDurations()
        wizardOption(/^Quarterly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        discountInput().type('FOREVER13')
        discountInput().closest('div').parent().contains('button', 'Apply').click()
        cy.wait('@forever')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', formatMoney(20.77, 'EUR'))
        cy.get('#buyPremium').should('contain.text', '13 weeks, then every 4 weeks until cancelled')
        cy.get('#buyPremium').should('contain.text', `Then ${formatMoney(8.72, 'EUR')} every 4 weeks after the first 13 weeks, until cancelled. Cancel anytime.`)
        cy.get('#buyPremium').should('not.contain.text', 'Renews every 13 weeks').and('not.contain.text', 'every 13 weeks')
    })

    it('continues a 52 week plan without a code every 4 weeks at the 4-week price', () => {
        stubProviders(directProviders)
        openCheckout('Yearly')
        cy.get('#buyPremium').should('contain.text', `Then ${formatMoney(9.69, 'EUR')} every 4 weeks after the first 52 weeks, until cancelled. Cancel anytime.`)
        cy.get('#buyPremium').should('not.contain.text', 'every 52 weeks')
    })

    // the upsell names what the applied code saves on Premium+ at the same billing period and provider
    it('names what a first payment code saves on the Premium+ upgrade of a yearly checkout', () => {
        const prices: Record<string, number> = { l_premium: 9.69, 'l_premium-year': 96.69, 'l_prem_plus-year': 354.2 }
        cy.intercept('POST', '**/api/topup/rates', request => {
            request.reply({
                body: {
                    products: (request.body.productSlugs as string[]).map(slug => ({
                        productSlug: slug, discountPercent: 0,
                        providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: prices[slug], discountedPrice: prices[slug] }]
                    }))
                }
            })
        })
        cy.intercept('GET', '**/api/discount/TEST90*', {
            body: { code: 'TEST90', amount: 90, amountType: 'percent', duration: 'once', isValid: true, isLimitedToProducts: false, isSubscriptionOnly: true, durationInMonths: 0 }
        })
        stubProviders(directProviders)
        visitAuthenticatedPage('/premium?tier=premium&code=TEST90')
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('[data-testid="upsell-code-savings"]').should(
            'have.text',
            `With TEST90: ${formatMoney(35.42, 'EUR')} for the first 52 weeks instead of ${formatMoney(354.2, 'EUR')} (you save ${formatMoney(318.78, 'EUR')})`
        )
        // the bullets are the /premium plan card's features of the tier the upgrade adds
        cy.get('#buyPremium').should('contain.text', BAZAAR_ARCHIVE_BULLET)
        cy.get('#buyPremium').should('contain.text', 'In-game lowball helper').and('not.contain.text', 'Up to 1s slower')
    })

    const test90Code = { code: 'TEST90', amount: 90, amountType: 'percent', duration: 'once', isValid: true, isLimitedToProducts: false, isSubscriptionOnly: true, durationInMonths: 0 }

    /** quotes with the creator code `friend` taking 10% off */
    function stubUpgradeRates(extra: Record<string, number> = {}) {
        const prices: Record<string, number> = { l_premium: 9.69, 'l_premium-year': 96.69, 'l_prem_plus-year': 354.2, ...extra }
        cy.intercept('POST', '**/api/topup/rates', request => {
            const creator = request.body.creatorCode === 'friend'
            if (request.body.creatorCode && !creator) return request.reply({ statusCode: 400, body: { error: 'Invalid or expired creator code' } })
            request.reply({
                body: {
                    products: (request.body.productSlugs as string[]).map(slug => ({
                        productSlug: slug, discountPercent: creator ? 10 : 0,
                        providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: prices[slug], discountedPrice: creator ? Math.round(prices[slug] * 90) / 100 : prices[slug] }]
                    }))
                }
            })
        })
    }

    function openYearlyPremium(path = '/premium?tier=premium') {
        visitAuthenticatedPage(path)
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
    }

    // regression: the upgrade remounted the checkout, a code typed in (not from the link) and the creator code were lost
    it('carries a typed discount code and the creator code into the upgraded checkout', () => {
        stubUpgradeRates()
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90Code }).as('test90')
        stubProviders(directProviders)
        openYearlyPremium()
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        cy.get('#buyPremium input[placeholder="Enter creator code"]').type('friend')
        cy.get('#buyPremium input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
        cy.get('#buyPremium').should('contain.text', 'Creator code applied')
        discountInput().type('TEST90')
        discountInput().closest('div').parent().contains('button', 'Apply').click()
        cy.wait('@test90')
        // regression: the full price was stated twice, above and inside the code's savings line
        cy.get('[data-testid="upsell-price"]').should('not.exist')
        cy.get('[data-testid="upsell-code-savings"]').should('have.text', `With TEST90: ${formatMoney(31.88, 'EUR')} for the first 52 weeks instead of ${formatMoney(318.78, 'EUR')} (you save ${formatMoney(286.9, 'EUR')})`)
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        cy.get('#buyPremium').should('contain.text', 'Creator code applied').and('contain.text', 'Discount code valid!')
        discountInput().should('have.value', 'TEST90')
        // the price is the panel's: 10% creator code, then the 90% code on the first term
        cy.get('#buyPremium').should('contain.text', formatMoney(31.88, 'EUR')).and('contain.text', '-10%').and('contain.text', '-90%')
    })

    function applyAsCreatorCode(code: string) {
        cy.get('#buyPremium input[placeholder="Enter creator code"]').clear().type(code)
        cy.get('#buyPremium input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
    }

    // regression: a discount code entered as creator code was refused instead of being applied as discount code
    it('moves a discount code entered as creator code and keeps the creator code applied before', () => {
        stubUpgradeRates()
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90Code }).as('test90')
        stubProviders(directProviders)
        openYearlyPremium()
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        applyAsCreatorCode('friend')
        cy.get('#buyPremium').should('contain.text', 'Creator code applied')
        applyAsCreatorCode('TEST90')
        cy.wait('@test90')
        discountInput().should('have.value', 'TEST90')
        cy.get('#buyPremium input[placeholder="Enter creator code"]').should('have.value', 'friend')
        cy.get('#buyPremium [data-testid="moved-code"]').should('have.text', 'TEST90 is a discount code, so we moved it here.')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', '-10%').and('contain.text', '-90%')
        cy.get('#buyPremium').should('not.contain.text', 'Failed to load pricing information')
        stubCheckout('l_premium-year')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('include', { discountcode: 'TEST90', creatorCode: 'friend' })
    })

    it('keeps the applied discount code when a refused creator code is no discount code either', () => {
        stubUpgradeRates()
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90Code }).as('test90')
        cy.intercept('GET', '**/api/discount/typo*', { body: { code: 'typo', amount: 0, isValid: false } }).as('typo')
        cy.intercept('GET', '**/api/discount/MONTHLY*', { body: { ...test90Code, code: 'MONTHLY', amount: 0, periodAmounts: { 4: 20 } } }).as('monthly')
        stubProviders(directProviders)
        openYearlyPremium()
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        discountInput().type('TEST90')
        discountInput().closest('div').parent().contains('button', 'Apply').click()
        cy.wait('@test90')
        applyAsCreatorCode('typo')
        cy.wait('@typo')
        cy.get('#buyPremium').should('contain.text', 'Failed to load pricing information').and('contain.text', 'Discount code valid!')
        discountInput().should('have.value', 'TEST90')
        // a valid code for another billing period does not push out the applied one
        applyAsCreatorCode('MONTHLY')
        cy.wait('@monthly')
        cy.get('#buyPremium').should('contain.text', 'Failed to load pricing information').and('contain.text', 'Discount code valid!')
        discountInput().should('have.value', 'TEST90')
        cy.get('[data-testid="moved-code"]').should('not.exist')
    })

    it('offers the next tier with its price on a checkout without any code', () => {
        stubUpgradeRates()
        stubProviders(directProviders)
        openYearlyPremium()
        cy.get('[data-testid="upsell-price"]').should('have.text', `${formatMoney(354.2, 'EUR')} for the first 52 weeks, then every 4 weeks`)
        cy.get('[data-testid="upsell-code-savings"]').should('not.exist')
        cy.get('#buyPremium').should('contain.text', 'Step up to Premium Plus').and('contain.text', BAZAAR_ARCHIVE_BULLET)
        // the lower tier says it includes the one below, from its plan card
        cy.get('#buyPremium').should('contain.text', 'All Starter features plus advanced tools:')
    })

    // regression: opening slots in place kept the personal plan's choices, the slot heading sat over a personal checkout with pay buttons
    it('starts the slot flow fresh when slots are opened from a personal checkout', () => {
        stubUpgradeRates()
        stubProviders(directProviders)
        openYearlyPremium('/premium?tier=premium')
        cy.get('[data-testid="checkout-payment"]').should('exist')
        cy.contains('a', 'Explore Slots and Bundles').click()
        cy.contains('Choose the tier your friends will receive.').should('be.visible')
        cy.get('[data-testid="checkout-payment"]').should('not.exist')
        cy.contains('#buyPremium h3', 'Complete Purchase').should('not.exist')
    })

    // regression: the upsell said "per 52 weeks" although card and PayPal plans continue every 4 weeks; Lemon Squeezy renews every 52 weeks
    function openYearlyStarter(path: string) {
        visitAuthenticatedPage(path)
        wizardOption(/^Subscription$/).click()
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
    }

    const starterPrices = { 'l_starter_premium-year': 16.69, l_starter_premium: 2.69 }

    // regression: the second upgrade passed "no preference" and the link's code came back on Premium+
    it('keeps a cleared link code cleared through two upgrades', () => {
        stubUpgradeRates(starterPrices)
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90Code }).as('test90')
        stubProviders(directProviders)
        openYearlyStarter('/premium?tier=starter&code=TEST90')
        cy.wait('@test90')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!')
        discountInput().closest('div').parent().contains('button', 'Clear').click()
        cy.get('#buyPremium').contains('button', /^Upgrade to Premium$/).click()
        discountInput().should('have.value', '')
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        discountInput().should('have.value', '')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!')
    })

    // regression: the remounted checkout applied the running promotion again after the buyer cleared it
    it('keeps a cleared automatic promotion cleared after an upgrade', () => {
        stubUpgradeRates()
        stubPromotion()
        stubProviders(directProviders)
        openYearlyPremium()
        cy.wait('@promotionCode')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!')
        discountInput().closest('div').parent().contains('button', 'Clear').click()
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        cy.contains('#buyPremium', 'Premium Plus').should('be.visible')
        // give the remounted checkout the time to apply the promotion again, were it going to
        cy.wait(1500)
        discountInput().should('have.value', '')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!')
        cy.get('@promotionCode.all').should('have.length', 1)
    })

    // regression: an upgrade while the link's code was still being checked dropped it
    it('carries a link code that is still being checked into the upgraded checkout', () => {
        stubUpgradeRates()
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90Code, delay: 2500 }).as('test90')
        stubProviders(directProviders)
        openYearlyPremium('/premium?tier=premium&code=TEST90')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!')
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        discountInput().should('have.value', 'TEST90')
        cy.get('#buyPremium', { timeout: 10000 }).should('contain.text', 'Discount code valid!')
    })

    // regression: the next tier's quote kept the carried creator code after the main quote had dropped it
    it('quotes the next tier without a creator code whose quote failed after the upgrade', () => {
        const prices: Record<string, number> = { ...starterPrices, 'l_premium-year': 96.69, 'l_prem_plus-year': 354.2 }
        cy.intercept('POST', '**/api/topup/rates', request => {
            const slugs = request.body.productSlugs as string[]
            const creator = request.body.creatorCode === 'friend'
            if (creator && slugs.includes('l_premium-year')) return request.reply({ statusCode: 400, body: { error: 'Invalid or expired creator code' } })
            request.reply({
                body: {
                    products: slugs.map(slug => ({
                        productSlug: slug, discountPercent: creator ? 10 : 0,
                        providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: prices[slug], discountedPrice: creator ? Math.round(prices[slug] * 90) / 100 : prices[slug] }]
                    }))
                }
            })
        })
        stubProviders(directProviders)
        openYearlyStarter('/premium?tier=starter')
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        cy.get('#buyPremium input[placeholder="Enter creator code"]').type('friend')
        cy.get('#buyPremium input[placeholder="Enter creator code"]').closest('div').parent().contains('button', 'Apply').click()
        cy.get('#buyPremium').should('contain.text', 'Creator code applied')
        cy.get('#buyPremium').contains('button', /^Upgrade to Premium$/).click()
        cy.get('#buyPremium').should('contain.text', 'Failed to load pricing information')
        cy.get('[data-testid="upsell-price"]').should('have.text', `${formatMoney(354.2, 'EUR')} for the first 52 weeks, then every 4 weeks`)
    })

    it('keeps "per 52 weeks" on the upsell price while only Lemon Squeezy takes payments', () => {
        stubUpgradeRates()
        stubProviders({}, 404)
        openYearlyPremium()
        cy.get('[data-testid="upsell-price"]').should('contain.text', 'per 52 weeks').and('not.contain.text', 'for the first')
    })

    // regression: Premium's 3 months matched the "3 weeks" option of Premium+ by its raw value, 8,100 CoflCoins for 3 weeks
    it('offers the 11 week Premium+ option next to 3 months of Premium paid with CoflCoins, and preselects it', () => {
        stubUpgradeRates()
        visitAuthenticatedPage('/premium?tier=premium')
        wizardOption(/^CoflCoins$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^3 Months$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('[data-testid="upsell-price"]').should('have.text', '21,600 CoflCoins for 11 weeks, paid once')
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        cy.get('#buyPremium').should('contain.text', '11 weeks').and('not.contain.text', '3 weeks')
        cy.get('[data-testid="upsell-price"]').should('not.exist')
    })

    // regression: an upgrade brought the link's code back after the buyer cleared it
    it('does not bring back a code from the link that the buyer cleared before upgrading', () => {
        stubUpgradeRates()
        cy.intercept('GET', '**/api/discount/TEST90*', { body: test90Code }).as('test90')
        stubProviders(directProviders)
        openYearlyPremium('/premium?tier=premium&code=TEST90')
        cy.wait('@test90')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!')
        discountInput().closest('div').parent().contains('button', 'Clear').click()
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!')
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        discountInput().should('have.value', '')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!')
    })

    // Starter is sold for 52 weeks only; the year continues every 4 weeks at the 4-week price of l_starter_premium
    it('continues a yearly Starter every 4 weeks at the Starter 4-week price', () => {
        const prices: Record<string, number> = { 'l_starter_premium': 2.69, 'l_starter_premium-quarter': 9.69, 'l_starter_premium-year': 16.69 }
        cy.intercept('POST', '**/api/topup/rates', request => {
            request.reply({
                body: {
                    products: (request.body.productSlugs as string[]).map(slug => ({
                        productSlug: slug, discountPercent: 0,
                        providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: prices[slug], discountedPrice: prices[slug] }]
                    }))
                }
            })
        }).as('starterRates')
        stubProviders(directProviders)
        visitAuthenticatedPage('/premium?tier=starter')
        wizardOption(/^Subscription$/).click()
        durationRow('Yearly').should('contain.text', 'First 52 weeks, then every 4 weeks until cancelled').and('contain.text', '€16.69').and('contain.text', 'for the first 52 weeks, then €2.69 every 4 weeks')
        durationRow('Yearly').should('contain.text', 'then €2.69 every 4 weeks').and('not.contain.text', 'renews every 52')
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('#buyPremium').should('contain.text', formatMoney(16.69, 'EUR'))
        cy.get('#buyPremium').should('contain.text', `Then ${formatMoney(2.69, 'EUR')} every 4 weeks after the first 52 weeks, until cancelled. Cancel anytime.`)
        cy.get('#buyPremium').should('contain.text', '52 weeks, then every 4 weeks until cancelled').and('not.contain.text', 'every 52 weeks')
        cy.get('@starterRates.all').should(calls => {
            const slugs = calls.flatMap(call => (call as unknown as { request: { body: { productSlugs: string[] } } }).request.body.productSlugs)
            expect(slugs).to.include('l_starter_premium')
        })
    })

    // Stripe Managed Payments adds the tax itself: net prices with "(+tax)", never a VAT estimate
    it('shows net prices with (+tax) when Stripe Managed Payments bills the buyer', () => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'BR' } })
        stubProviders([{ provider: 'stripe', mode: 'managed' }])
        openDurations()
        durationRow('Yearly').should('contain.text', '(+tax)').and('contain.text', 'then €9.69 every 4 weeks').and('not.contain.text', 'VAT')
        wizardOption(/^Yearly$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('#buyPremium').should('contain.text', formatMoney(96.69, 'EUR')).and('contain.text', 'Tax is added at checkout.')
        cy.get('#buyPremium').should('contain.text', `Then ${formatMoney(9.69, 'EUR')} (+tax) every 4 weeks after the first 52 weeks, until cancelled.`)
        cy.get('#buyPremium').should('not.contain.text', 'Includes').and('not.contain.text', 'estimated')
    })

    // a fixed amount code states cents; the backend takes it off every renewal of a forever code
    it('takes a fixed forever code off the renewal', () => {
        const fixed = { code: 'FIVE', name: 'Five off', amountType: 'fixed', amount: 100, periodAmounts: { 4: 100, 52: 100 }, duration: 'forever', isValid: true, durationInMonths: 0 }
        cy.intercept('GET', '**/api/discount/FIVE*', { body: fixed }).as('fixed')
        stubProviders(directProviders)
        openCheckout('Yearly')
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        discountInput().type('FIVE')
        discountInput().closest('div').parent().contains('button', 'Apply').click()
        cy.wait('@fixed')
        cy.get('#buyPremium').should('contain.text', `Then ${formatMoney(8.69, 'EUR')} every 4 weeks after the first 52 weeks, until cancelled.`)
    })

    // the page charges what the backend does: discount rounded half to even on the net, then German VAT rounded to the cent
    it('shows the exact charge of a German buyer, without rounding the discounted gross up', () => {
        cy.intercept('GET', '**/api/premium/country', { body: { country: 'DE' } })
        stubProviders(directProviders)
        stubPromotion()
        openCheckout('Yearly')
        cy.wait('@promotionCode')
        cy.get('#buyPremium').should('contain.text', `${formatMoney(57.52, 'EUR')}${formatMoney(115.06, 'EUR')}per 52 weeks`).and('contain.text', `You save ${formatMoney(57.54, 'EUR')}`)
        cy.get('#buyPremium s').should('contain.text', formatMoney(115.06, 'EUR'))
        cy.get('#buyPremium').should('not.contain.text', '(+VAT)').and('contain.text', 'Includes VAT.')
    })

    // regression: a failed country detection priced the buyer as the US and opened the checkout with country US
    it('prices an unknown country before VAT and needs the country before any payment button works', () => {
        cy.intercept('GET', '**/api/premium/country', { forceNetworkError: true })
        stubProviders(directProviders)
        openDurations()
        durationRow('4 weeks').should('contain.text', '~€9.69').and('contain.text', 'every 4 weeks, plus VAT where applicable')
        wizardOption(/^4 weeks$/).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
        cy.get('#buyPremium').should('contain.text', formatMoney(9.69, 'EUR')).and('contain.text', 'per 4 weeks, plus VAT where applicable')
        cy.get('[data-testid="checkout-country-required"]').should('be.visible')
        cy.get('[data-testid="checkout-payment"]').find('button').should('not.exist')
        cy.get('@providers.all').should('have.length', 0)
        cy.get('#buyPremium input[placeholder="Select your country"]').click().type('Germany')
        cy.get('.rbt-menu').contains('Germany').click()
        expectProvidersRequested({ country: 'DE', productSlug: 'l_premium' })
        cy.get('[data-testid="checkout-country-required"]').should('not.exist')
        cy.get('#buyPremium').should('contain.text', formatMoney(11.53, 'EUR')).and('not.contain.text', 'plus VAT where applicable')
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { provider: 'stripe', country: 'DE' })
        // regression: the detected country was kept on the device without consent (purchase and referral country)
        cy.window().then(window => {
            expect(window.localStorage.getItem('userCountryCode')).to.equal(null)
            expect(window.localStorage.getItem('referralRewardsCountry')).to.equal(null)
        })
    })

    // regression: a country detection that never answered kept the country select disabled ("Loading...") and the checkout blocked
    it('lets the buyer choose the country when the detection does not answer', () => {
        // the detection gives up after DETECTION_TIMEOUT_MS of the page's clock, which the test advances
        cy.intercept('GET', '**/api/premium/country', { delay: 30000, body: { country: 'US' } })
        cy.clock(Date.now(), ['setTimeout', 'clearTimeout'])
        stubProviders(directProviders)
        openCheckoutOnClock('4 weeks')
        cy.tick(DETECTION_TIMEOUT_MS)
        cy.get('[data-testid="checkout-country-required"] input[placeholder="Select your country"]').should('not.be.disabled').click().type('Germany')
        cy.get('.rbt-menu').contains('Germany').click()
        expectProvidersRequested({ country: 'DE', productSlug: 'l_premium' })
        cy.contains('button', 'Pay with card').should('be.visible')
    })

    // regression: the US direct checkout said VAT "is added at checkout in the US" although nothing is added there
    it('shows a US direct checkout without VAT and without the (+VAT) note', () => {
        stubProviders(directProviders)
        openCheckout('4 weeks')
        cy.wait('@providers')
        cy.get('#buyPremium').should('contain.text', formatMoney(9.69, 'EUR')).and('not.contain.text', '(+VAT)')
        cy.get('#buyPremium').should('contain.text', 'No tax added.').and('not.contain.text', 'added at checkout')
    })

    it('lets the buyer remove the promotion code', () => {
        stubProviders(directProviders)
        stubPromotion()
        openCheckout('4 weeks')
        cy.wait('@promotionCode')
        cy.get('#buyPremium').should('contain.text', formatMoney(7.27, 'EUR')).and('contain.text', 'The discount covers the first 4 weeks')
        cy.get('#buyPremium input[placeholder="Enter discount code"]').closest('div').parent().contains('button', 'Clear').click()
        cy.get('#buyPremium input[placeholder="Enter discount code"]').should('have.value', '')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!').and('not.contain.text', formatMoney(7.27, 'EUR'))
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('not.have.property', 'discountcode')
    })

    it('shows no promotion while only Lemon Squeezy takes payments', () => {
        stubProviders([{ provider: 'lemonsqueezy', mode: 'direct' }])
        stubPromotion()
        openDurations()
        cy.wait('@providers')
        cy.get('[data-testid="promotion-note"]').should('not.exist')
        durationRow('Yearly').find('s').should('not.exist')
        durationRow('Yearly').should('contain.text', 'per 4 weeks').and('not.contain.text', 'in year 1').and('not.contain.text', '-50%')
            .find('[data-testid="four-week-share"]').should('have.text', '≈ €7.44')
        durationRow('Yearly').find('[data-testid="subscription-total"]').should('have.text', '~€96.69')
        durationRow('Yearly').should('contain.text', 'every 52 weeks (+VAT)')
        wizardOption(/^Yearly$/).click()
        cy.contains('button', 'Continue to our secure payment processor').should('be.visible')
        cy.get('#buyPremium input[placeholder="Enter discount code"]').should('have.value', '')
        cy.get('#buyPremium').should('not.contain.text', 'Black Friday')
        cy.get('@promotionCode.all').should('have.length', 0)
    })

    function discountInput(options?: Partial<Cypress.Timeoutable>) {
        return cy.get('#buyPremium input[placeholder="Enter discount code"]', options)
    }

    // regression: with only Lemon Squeezy the code was checked without a provider, so a local code (the promotion) was shown
    // as a discount that the Lemon Squeezy checkout then rejects
    it('checks a typed code for Lemon Squeezy while it is the only checkout, and keeps its wording of a 52 week plan', () => {
        stubProviders({}, 404)
        cy.intercept('GET', '**/api/discount/BF2026*', request => {
            request.reply({ body: request.query.provider === 'lemonsqueezy' ? { code: 'BF2026', isValid: false, amount: 0 } : blackFridayCode })
        }).as('typedCode')
        openCheckout('4 weeks')
        // the single Lemon Squeezy button shows once the checkout's providers settled (a response alone may not be rendered yet)
        cy.contains('button', 'Continue to our secure payment processor').should('be.visible')
        cy.get('#buyPremium').contains('button', 'Have a discount or creator code?').click()
        discountInput().type('BF2026')
        discountInput().closest('div').parent().contains('button', 'Apply').click()
        cy.wait('@typedCode').its('request.query').should('deep.equal', { isSubscription: 'true', provider: 'lemonsqueezy' })
        cy.get('#buyPremium').should('contain.text', 'This discount code is not valid').and('not.contain.text', formatMoney(7.27, 'EUR'))
        cy.get('#buyPremium button[aria-label^="Change duration"]').click()
        wizardOption(/^Yearly$/).click()
        cy.get('#buyPremium').should('contain.text', 'Renews every 52 weeks').and('not.contain.text', 'until cancelled')
    })

    // regression: an invalid code from the link (e.g. a Lemon Squeezy code at the Stripe checkout) kept the promotion out, and a
    // check of it still running when the providers arrived was not repeated for them, so it stayed "valid"
    it('applies the promotion in place of a code from the link the card checkout does not accept', () => {
        cy.intercept('GET', '**/api/premium/subscription/providers*', { body: directProviders, delay: 300 }).as('providers')
        stubPromotion()
        cy.intercept('GET', '**/api/discount/SUMMER*', request => {
            // valid for Lemon Squeezy (checked without a provider), not for Stripe; the first answer arrives after the providers
            if (request.query.provider === 'stripe') return request.reply({ body: { code: 'SUMMER', isValid: false, amount: 0 } })
            request.reply({ delay: 2000, body: { code: 'SUMMER', name: 'Summer', amount: 20, amountType: 'percent', isValid: true, durationInMonths: 0 } })
        }).as('linkCode')
        visitAuthenticatedPage('/premium?tier=premium&code=SUMMER')
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(/^4 weeks$/).click()
        cy.wait('@promotionCode')
        discountInput().should('have.value', 'BF2026')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', formatMoney(7.27, 'EUR'))
        cy.wait(2500)
        discountInput().should('have.value', 'BF2026')
        cy.get('#buyPremium').should('not.contain.text', 'Summer').and('contain.text', formatMoney(7.27, 'EUR'))
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { discountcode: 'BF2026', provider: 'stripe', country: 'US' })
    })

    /** a valid code from a partner link with `periodAmounts` per billing period (percent, or cents for a fixed amount) */
    function stubLinkCode(code: string, periodAmounts: Record<number, number>, terms: { amountType?: string; duration?: string } = {}) {
        const amount = Math.max(...Object.values(periodAmounts))
        const { amountType = 'percent', duration = 'once' } = terms
        cy.intercept('GET', `**/api/discount/${code}*`, {
            body: { code, name: 'Partner', amount, amountType, periodAmounts, duration, isValid: true, durationInMonths: 0 }
        }).as('linkCode')
    }

    function payWithCard() {
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        return cy.wait('@checkout').its('request.query')
    }

    function openLinkCheckout(code: string, duration: '4 weeks' | 'Yearly') {
        visitAuthenticatedPage(`/premium?tier=premium&code=${code}`)
        wizardOption(/^Subscription$/).click()
        wizardOption('Just for me').click()
        wizardOption(new RegExp(`^${duration}$`)).click()
        cy.contains('#buyPremium h3', 'Complete Purchase').should('be.visible')
    }

    // regression: a partner link's code held the promotion back even when the promotion gave more
    it('charges the sale price when the code from the link gives less, and keeps the code where it gives more', () => {
        stubProviders(directProviders)
        stubPromotion()
        // 10% on 4 weeks (the sale gives 25%), 60% on 52 weeks (the sale gives 50%)
        stubLinkCode('PARTNER', { 4: 10, 13: 10, 52: 60 })
        openLinkCheckout('PARTNER', '4 weeks')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'BF2026')
        cy.get('#buyPremium').should('contain.text', formatMoney(7.27, 'EUR'))
        cy.get('[data-testid="link-code-replaced"]').should(
            'have.text',
            "For 4-week billing the Black Friday (25% off your first payment) saves more on this payment than code PARTNER (10% off your first payment), so the sale applies. Codes can't be combined; enter PARTNER again to use it instead."
        )
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { discountcode: 'BF2026', provider: 'stripe', country: 'US' })
        // yearly the code gives more: it is weighed again for the new period and kept (60% of €96.69)
        cy.window().then(window => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true })))
        cy.get('#buyPremium [aria-label="Change duration: 4 weeks"]').click()
        wizardOption(/^Yearly$/).click()
        discountInput().should('have.value', 'PARTNER')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', formatMoney(38.68, 'EUR'))
        cy.get('[data-testid="link-code-replaced"]').should('not.exist')
    })

    it('keeps the code from the link when it gives at least as much as the sale', () => {
        stubProviders(directProviders)
        stubPromotion()
        stubLinkCode('BIG60', { 4: 60, 13: 60, 52: 60 })
        openLinkCheckout('BIG60', '4 weeks')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'BIG60')
        // 60% of €9.69 (US, no tax)
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!').and('contain.text', formatMoney(3.88, 'EUR')).and('not.contain.text', formatMoney(7.27, 'EUR'))
        cy.get('[data-testid="link-code-replaced"]').should('not.exist')
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { discountcode: 'BIG60', provider: 'stripe', country: 'US' })
    })

    // regression: a fixed amount code from the link was always kept, also where the sale saved more on the payment
    it('weighs a fixed amount code from the link by what it saves on this payment', () => {
        stubProviders(directProviders)
        stubPromotion()
        // €2.00 off; 25% of €9.69 saves €2.42
        stubLinkCode('FIXED2', { 4: 200, 13: 200, 52: 200 }, { amountType: 'fixed' })
        openLinkCheckout('FIXED2', '4 weeks')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'BF2026')
        cy.get('[data-testid="link-code-replaced"]').should('contain.text', 'than code FIXED2 (€2.00 off your first payment)')
        payWithCard().should('deep.equal', { discountcode: 'BF2026', provider: 'stripe', country: 'US' })
    })

    it('keeps a fixed amount code from the link that saves more on this payment', () => {
        stubProviders(directProviders)
        stubPromotion()
        stubLinkCode('FIXED5', { 4: 500, 13: 500, 52: 500 }, { amountType: 'fixed' })
        openLinkCheckout('FIXED5', '4 weeks')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'FIXED5')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!')
        cy.get('[data-testid="link-code-replaced"]').should('not.exist')
        payWithCard().should('deep.equal', { discountcode: 'FIXED5', provider: 'stripe', country: 'US' })
    })

    // regression: the sale replaced the link's code although the card checkout does not honour the sale, so neither code applied
    it('keeps the code from the link when not every payment provider honours the sale', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/premium/discount/auto*', { body: { ...blackFriday, providers: ['paypal'] } }).as('promotion')
        cy.intercept('GET', '**/api/discount/BF2026*', { body: blackFridayCode }).as('promotionCode')
        stubLinkCode('PARTNER', { 4: 10, 13: 10, 52: 10 })
        openLinkCheckout('PARTNER', '4 weeks')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'PARTNER')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!')
        cy.get('[data-testid="link-code-replaced"]').should('not.exist')
        payWithCard().should('deep.equal', { discountcode: 'PARTNER', provider: 'stripe', country: 'US' })
    })

    // the note says when the replaced code applies to every payment: it may save more over time
    it('says that a code for every payment can save more over time when the sale replaces it', () => {
        stubProviders(directProviders)
        stubPromotion()
        stubLinkCode('LOYAL', { 4: 10, 13: 10, 52: 10 }, { duration: 'forever' })
        openLinkCheckout('LOYAL', 'Yearly')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'BF2026')
        cy.get('[data-testid="link-code-replaced"]').should(
            'have.text',
            "For 52-week billing the Black Friday (50% off your first payment) saves more on this payment than code LOYAL (10% off every payment), so the sale applies. Code LOYAL applies to every payment, so over time it can save more. Codes can't be combined; enter LOYAL again to use it instead."
        )
    })

    // regression: the sale's code carried in from the link was accepted again after the sale ended
    it('drops the sale code from the link when the sale ends while the checkout is open', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/premium/discount/auto*', request => {
            request.reply({ body: { ...blackFriday, expiresAt: new Date(Date.now() + 12000).toISOString() } })
        }).as('promotion')
        cy.intercept('GET', '**/api/discount/BF2026*', { body: blackFridayCode }).as('promotionCode')
        openLinkCheckout('BF2026', '4 weeks')
        cy.wait('@promotionCode')
        cy.get('[data-testid="plan-sale-line"]').should('contain.text', 'ends')
        discountInput().should('have.value', 'BF2026')
        cy.get('#buyPremium').should('contain.text', formatMoney(7.27, 'EUR'))
        discountInput({ timeout: 20000 }).should('have.value', '')
        cy.get('[data-testid="plan-sale-line"]').should('not.exist')
        cy.get('[data-testid="plan-price-premium"]').should('contain.text', '€9.69').and('not.contain.text', '%')
        cy.get('#buyPremium').should('not.contain.text', 'Discount code valid!').and('not.contain.text', formatMoney(7.27, 'EUR'))
        payWithCard().should('not.have.property', 'discountcode')
    })

    // regression: a check that never answered kept the code field and the payment buttons blocked
    it('lets the buyer clear a code while it is checked and gives up on a check that does not answer', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/discount/HANGS*', { delay: 20000, body: { code: 'HANGS', amount: 50, amountType: 'percent', isValid: true, durationInMonths: 0 } })
        openLinkCheckout('HANGS', '4 weeks')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').should('be.disabled')
        cy.get('#buyPremium input[placeholder="Enter discount code"]').closest('div').parent().contains('button', 'Clear').should('be.enabled')
        // no answer within the time limit: the check gives up and the checkout is usable again
        cy.get('#buyPremium', { timeout: 12000 }).should('contain.text', 'Failed to validate discount code')
        cy.contains('button', 'Pay with card').should('be.enabled')
    })

    // regression: a payment button clicked while a code was still being checked opened the checkout without the code
    it('keeps the payment buttons disabled while a discount code is being checked', () => {
        stubProviders(directProviders)
        cy.intercept('GET', '**/api/discount/SLOW60*', {
            delay: 2500,
            body: { code: 'SLOW60', name: 'Partner', amount: 60, amountType: 'percent', duration: 'once', isValid: true, durationInMonths: 0 }
        }).as('slowCode')
        openLinkCheckout('SLOW60', '4 weeks')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').should('be.disabled')
        cy.wait('@slowCode')
        cy.get('#buyPremium').should('contain.text', 'Discount code valid!')
        cy.contains('button', 'Pay with card').should('be.enabled')
    })

    // regression: a link code that does not cover the chosen period only showed its error and the sale was not applied either
    it('applies the sale when the code from the link does not cover the billing period', () => {
        stubProviders(directProviders)
        stubPromotion()
        // periods a code does not cover say 0 (a missing period falls back to its amount)
        stubLinkCode('YEARONLY', { 4: 0, 13: 0, 52: 30 })
        openLinkCheckout('YEARONLY', '4 weeks')
        cy.wait(['@linkCode', '@promotion'])
        discountInput().should('have.value', 'BF2026')
        cy.get('#buyPremium').should('contain.text', formatMoney(7.27, 'EUR')).and('not.contain.text', 'does not apply to the selected billing period')
        cy.get('[data-testid="link-code-replaced"]').should(
            'have.text',
            "Code YEARONLY does not apply to 4-week billing, so the Black Friday (25% off your first payment) applies. Codes can't be combined."
        )
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('deep.equal', { discountcode: 'BF2026', provider: 'stripe', country: 'US' })
    })

    // regression: an open checkout kept showing the promotion price and sending its code after the promotion ended
    it('stops applying the promotion when it ends while the checkout is open', () => {
        stubProviders(directProviders)
        // the page's clock is faked, so the promotion ends by ticking it instead of by waiting
        const pageStart = Date.now()
        cy.clock(pageStart, ['Date', 'setTimeout', 'clearTimeout'])
        cy.intercept('GET', '**/api/premium/discount/auto*', request => {
            request.reply({ body: { ...blackFriday, expiresAt: new Date(pageStart + 12000).toISOString() } })
        }).as('promotion')
        cy.intercept('GET', '**/api/discount/BF2026*', { body: blackFridayCode }).as('promotionCode')
        const checkout = openCheckoutOnClock('4 weeks')
        // React Query hands the providers answer to the page on a (faked) timer, and the code is checked only once they are known
        tickUntil(() => checkout.page.document.querySelectorAll('[data-testid="checkout-payment"] button').length === 2, 'the payment options are loaded')
        cy.wait('@promotionCode')
        cy.get('#buyPremium').should('contain.text', formatMoney(7.27, 'EUR'))
        discountInput().should('have.value', 'BF2026')
        tickUntil(() => checkout.page.document.querySelector<HTMLInputElement>('#buyPremium input[placeholder="Enter discount code"]')?.value === '', 'the promotion code is cleared', 1000)
        cy.get('[data-testid="promotion-note"]').should('not.exist')
        cy.get('#buyPremium').should('not.contain.text', formatMoney(7.27, 'EUR')).and('not.contain.text', 'Discount code valid!')
        stubCheckout('l_premium')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.query').should('not.have.property', 'discountcode')
    })

    // regression: upgrading the tier at the checkout kept the old tier's prices, so the summary fell back to built-in prices
    it('loads the Premium+ price after upgrading the tier at the checkout', () => {
        stubProviders(directProviders)
        const prices: Record<string, number> = { 'l_premium-year': 96.69, 'l_prem_plus-year': 300 }
        cy.intercept('POST', '**/api/topup/rates', request => {
            request.reply({
                body: {
                    products: (request.body.productSlugs as string[]).map(slug => ({
                        productSlug: slug,
                        discountPercent: 0,
                        providers: [{ providerSlug: 'lemonsqueezy', currencyCode: 'EUR', originalPrice: prices[slug], discountedPrice: prices[slug] }]
                    }))
                }
            })
        }).as('rates')
        openCheckout('Yearly')
        cy.get('#buyPremium').should('contain.text', formatMoney(96.69, 'EUR'))
        cy.get('#buyPremium').contains('button', 'Upgrade to Premium Plus').click()
        // the slot catalog asks for its own prices too
        cy.get('@rates.all').should(calls => {
            const slugs = calls.map(call => (call as unknown as { request: { body: { productSlugs: string[] } } }).request.body.productSlugs)
            expect(slugs).to.deep.include(['l_prem_plus-year'])
        })
        cy.get('#buyPremium').should('contain.text', formatMoney(300, 'EUR'))
    })

    const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

    function returnFromProvider() {
        cy.window().then(window => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true })))
    }

    // the early start declaration and withdrawal instructions of the prepaid purchase are part of every subscription checkout
    it('waits for the early start declaration and sends it, one request id per plan and payment provider, and asks again when it is refused or the plan changes', () => {
        stubProviders(directProviders)
        openCheckout('4 weeks')
        stubCheckout('l_premium')
        cy.get('[data-testid="purchase-declaration"]')
            .should('contain.text', 'Start my purchased access immediately.')
            .find('a')
            .should('have.attr', 'href', 'https://coflnet.com/withdrawal#withdraw-contract')
        cy.get('#subscription-early-start-declaration').should('not.be.checked')
        cy.contains('button', 'Pay with card').should('be.disabled')
        cy.get('button[aria-label="Pay with PayPal"]').should('be.disabled')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@checkout').its('request.body').then(body => {
            expect(body).to.include({
                immediatePerformanceRequested: true,
                withdrawalConsequenceAcknowledged: true,
                declarationVersion: 'test-declaration',
                legalLocale: 'en'
            })
            expect(body.declarationRequestId).to.match(GUID)
            // a retry with the same provider is the same attempt, another provider a new one
            returnFromProvider()
            cy.contains('button', 'Pay with card').click()
            cy.wait('@checkout').its('request.body.declarationRequestId').should('equal', body.declarationRequestId)
            returnFromProvider()
            cy.get('button[aria-label="Pay with PayPal"]').click()
            cy.wait('@checkout').its('request.body.declarationRequestId').should('match', GUID).and('not.equal', body.declarationRequestId)
        })
        returnFromProvider()
        expectRefusedDeclarationExplained()
        expectDeclarationUntickedForAnotherPeriod()
    })

    // the server refuses a missing or outdated declaration; the buyer is told what to do instead of "try again"
    function expectRefusedDeclarationExplained() {
        cy.intercept('POST', /\/api\/premium\/subscription\/l_premium(\?|$)/, {
            statusCode: 400,
            body: { slug: 'invalid_service_performance_declaration', message: 'invalid_service_performance_declaration' }
        }).as('refused')
        cy.intercept('GET', '**/api/user/terms*').as('termsReload')
        confirmDeclaration()
        cy.contains('button', 'Pay with card').click()
        cy.wait('@refused')
        cy.get('#buyPremium').should('contain.text', 'The early start declaration has changed or could not be verified')
        cy.wait('@termsReload')
        cy.get('#subscription-early-start-declaration').should('not.be.checked')
        cy.contains('button', 'Pay with card').should('be.disabled')
    }

    function expectDeclarationUntickedForAnotherPeriod() {
        confirmDeclaration()
        cy.contains('button', 'Pay with card').should('be.enabled')
        cy.get('#buyPremium button[aria-label^="Change duration"]').click()
        wizardOption(/^Yearly$/).click()
        cy.get('#subscription-early-start-declaration').should('not.be.checked')
        cy.contains('button', 'Pay with card').should('be.disabled')
    }

    // SkyApi before the rollout of GET /api/premium/country: the country stays unknown and no third party is asked
    it('leaves the country to the buyer while SkyApi does not know the country endpoint', () => {
        cy.intercept('GET', '**/api/premium/country', { statusCode: 404, body: 'Not Found' }).as('country')
        cy.intercept('GET', 'https://api.country.is*', cy.spy().as('thirdParty'))
        stubProviders(directProviders)
        openCheckout('4 weeks')
        cy.get('[data-testid="checkout-country-required"]').should('be.visible')
        cy.get('@country.all').should('have.length', 1)
        cy.get('@thirdParty').should('not.have.been.called')
    })
})
