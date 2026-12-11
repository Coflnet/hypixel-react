import { RETURNED_AT_PARAM } from '../../utils/PaymentConfirmation'
import { pageText, tickUntil } from '../support/clock'

// The success page after a payment provider: it waits for Payments to book the purchase before it says so.

const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsImVtYWlsIjoiY3lwcmVzc0BleGFtcGxlLmNvbSIsIm5hbWUiOiJDeXByZXNzIn0.signature'

// the PayPal purchase of the report: back on the page at 15:06:32 UTC, the period booked at 15:07:11
const RETURNED_AT = Date.UTC(2026, 10, 19, 15, 6, 32)
const OLD_TOPUP = { productId: 'p_cc_1800', reference: 'old-capture', amount: 1800, timeStamp: '2026-10-01T10:00:00' }
// a PayPal subscription period: the plan's coins credited and spent on it
const BOOKED_PERIOD = [
    { productId: 'l_premium', reference: 'paypal-sale-1', amount: -1800, timeStamp: '2026-11-19T15:07:11' },
    { productId: 'l_premium', reference: 'paypal-sale-1-topup', amount: 1800, timeStamp: '2026-11-19T15:07:11' }
]

beforeEach(() => {
    cy.intercept('GET', '**/command/version/**', { body: 'cypress-version' })
    cy.intercept('GET', 'https://track.coflnet.com/matomo.js*', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.intercept('GET', 'https://accounts.google.com/gsi/client*', {
        headers: { 'content-type': 'application/javascript' },
        body: 'window.google = { accounts: { id: { initialize() {}, renderButton(container) { container.textContent = "Google sign in" }, prompt() {}, cancel() {} } } };'
    })
    cy.intercept('GET', '**/preScript.js', { headers: { 'content-type': 'application/javascript' }, body: '' })
    cy.intercept('GET', '**/api/user/terms*', { body: { required: false, canContinueWithoutAccepting: true, canStartNewContract: true } })
    cy.intercept('POST', '**/api/premium/user/owns', { body: {} }).as('owns')
})

/** answers the socket requests a logged in page makes: the token login and the CoflCoins balance */
function installAuthenticatedWebSocket(window: Cypress.AUTWindow) {
    class AuthenticatedWebSocket {
        static OPEN = 1
        readyState = AuthenticatedWebSocket.OPEN
        onopen: ((event: Event) => void) | null = null
        onmessage: ((event: MessageEvent) => void) | null = null
        onclose: ((event: CloseEvent) => void) | null = null
        onerror: ((event: Event) => void) | null = null

        constructor() {
            window.setTimeout(() => this.onopen?.(new Event('open')), 0)
        }

        send(value: string) {
            const request = JSON.parse(value)
            const response = request.type === 'loginWithToken' ? googleToken : request.type === 'getCoflBalance' ? '30000' : ''
            const data = JSON.stringify({ mId: request.mId, type: request.type, data: JSON.stringify(response), maxAge: 0 })
            window.setTimeout(() => this.onmessage?.(new MessageEvent('message', { data })), 0)
        }

        addEventListener() {}
        removeEventListener() {}
        close() {}
    }
    window.WebSocket = AuthenticatedWebSocket as unknown as typeof WebSocket
}

function visitSuccess(path: string, loggedIn: boolean, onLoad?: (window: Cypress.AUTWindow) => void) {
    cy.visit(path, {
        onBeforeLoad(window) {
            installAuthenticatedWebSocket(window)
            window.localStorage.clear()
            window.sessionStorage.clear()
            if (loggedIn) window.localStorage.setItem('googleId', googleToken)
            window.document.cookie = 'nonEssentialCookiesAllowed=false; path=/'
            onLoad?.(window)
        }
    })
}

/** fakes the page's clock (react-query polls with setInterval), starting when the buyer came back */
function fakeClock() {
    cy.clock(RETURNED_AT, ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'])
}

function stubAttempt(reference: string, body: () => object, page: () => Cypress.AUTWindow | undefined) {
    const lookups: number[] = []
    cy.intercept('GET', `**/api/premium/payments/${reference}`, request => {
        expect(request.headers.googletoken).to.equal(googleToken)
        lookups.push(page()?.Date.now() ?? NaN)
        request.reply({ body: { reference, ...body() } })
    }).as('attempt')
    return lookups
}

function expectConfirmedLinks() {
    cy.contains('a', 'Go to the Premium page').should('have.attr', 'href', '/premium')
    cy.contains('a', 'Go to your account').should('have.attr', 'href', '/account')
}

const SLOW_HINT = '[data-testid="payment-slow"]'

describe('Payment success page', () => {
    it('waits for the payment confirmation, then shows the success state and stops polling', () => {
        let page: Cypress.AUTWindow | undefined
        let booked = false
        const ownership = { premium: { expiresAt: '2099-02-01T00:00:00Z' } }
        cy.intercept('POST', '**/api/premium/user/owns', request => request.reply({ body: booked ? ownership : {} })).as('owns')
        const lookups = stubAttempt('I-TEST123', () => ({ provider: 'paypal', kind: 'SubscriptionCheckout', state: booked ? 'Succeeded' : 'Processing' }), () => page)
        fakeClock()
        visitSuccess('/success?subscription_id=I-TEST123&ba_token=BA-1&token=EC-1', true, window => {
            page = window
        })
        cy.wait('@attempt')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.contains('Your payment provider is confirming the payment.').should('be.visible')
        // react-query hands the answer to the page in a (faked) timeout; the attempts are cross-origin here, so their Date
        // header is unreadable and the return time is the page load on the device clock
        tickUntil(() => page!.location.search.includes(`${RETURNED_AT_PARAM}=`), 'the return time is kept in the url')
        cy.location('search').should('contain', `${RETURNED_AT_PARAM}=${RETURNED_AT}`)
        tickUntil(() => lookups.length >= 2, 'the next lookup')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.contains('Payment confirmed').should('not.exist')

        cy.then(() => {
            booked = true
        })
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the booked payment is confirmed')
        cy.contains('Waiting for payment confirmation').should('not.exist')
        // the premium and account pages read the refreshed ownership the success state links to
        cy.window().should(window => {
            const cached = window.sessionStorage.getItem('skycoflApiCache:premium-products:cypress%40example.com')
            expect(JSON.parse(cached || 'null')?.value).to.deep.equal(ownership)
        })
        cy.get('canvas').should('exist')
        expectConfirmedLinks()

        cy.then(() => {
            const count = lookups.length
            cy.tick(120000)
            cy.wait(300)
            cy.then(() => expect(lookups).to.have.length(count))
        })
    })

    it('confirms a bare return on reload from a credit booked just before the redirect', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/transactions', { body: [...BOOKED_PERIOD, OLD_TOPUP] })
        // reloaded half an hour later: the return time in the url still recognises the payment booked 1 s before the return
        // (a Stripe webhook can be faster than the redirect)
        cy.clock(RETURNED_AT + 30 * 60 * 1000, ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'])
        visitSuccess(`/success?returnedAt=${RETURNED_AT + 40000}`, true, window => {
            page = window
        })
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the credit confirms the payment')
        expectConfirmedLinks()
    })

    it('reads the return time off the server clock when the device clock is fast', () => {
        let page: Cypress.AUTWindow | undefined
        const serverNow = RETURNED_AT + 1000
        // a card payment booked 30 s before the return, before the first lookup
        const cardTopUp = { productId: 's_cc_1800', reference: 'pi_1', amount: 1800, timeStamp: '2026-11-19T15:06:02' }
        cy.intercept('GET', '**/api/premium/transactions', {
            headers: { date: new Date(serverNow).toUTCString(), 'access-control-expose-headers': 'date' },
            body: [cardTopUp, OLD_TOPUP]
        }).as('transactions')
        cy.clock(RETURNED_AT + 10 * 60 * 1000, ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'])
        visitSuccess('/success', true, window => {
            page = window
        })
        cy.wait('@transactions')
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the card credit confirms the payment')
        // the page load moved onto the server clock: the server's now less the (fake) time the device spent until the answer,
        // which depends on how many clock steps ran before the response arrived; far from the device's 10 minutes ahead
        cy.location('search').should(search => {
            const returnedAt = Number(new URLSearchParams(search).get(RETURNED_AT_PARAM))
            expect(returnedAt).to.be.within(serverNow - 5000, serverNow)
        })
    })

    it('explains after a minute without confirmation that some payment methods take longer, then polls less often', () => {
        let page: Cypress.AUTWindow | undefined
        const lookups = stubAttempt('5O190127TN364715T', () => ({ state: 'Processing' }), () => page)
        fakeClock()
        visitSuccess('/success?token=5O190127TN364715T&PayerID=X', true, window => {
            page = window
        })
        cy.wait('@attempt')
        tickUntil(() => page!.Date.now() >= RETURNED_AT + 59000, 'just before a minute passed')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.get(SLOW_HINT).should('not.exist')

        tickUntil(() => !!page!.document.querySelector(SLOW_HINT), 'the hint about slower payment methods')
        cy.get(SLOW_HINT).should('contain.text', 'Some payment methods take longer to confirm').and('contain.text', 'support@coflnet.com')
        cy.get('[data-testid="payment-reference"]').should('have.text', '5O190127TN364715T')
        cy.get(SLOW_HINT).contains('a', 'Discord').should('have.attr', 'href').and('include', 'discord.gg')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')

        tickUntil(() => page!.Date.now() >= RETURNED_AT + 120000, 'two minutes passed', 1000)
        cy.then(() => {
            const gaps = lookups.slice(1).map((time, index) => ({ after: lookups[index] - RETURNED_AT, gap: time - lookups[index] }))
            // every 3 s in the first minute (a lookup still in flight when the next is due is skipped), every 10 s after it
            expect(lookups.filter(time => time < RETURNED_AT + 60000).length, 'lookups in the first minute').to.be.at.least(10)
            const late = gaps.filter(({ after }) => after >= 60000)
            expect(late.length, 'lookups in the second minute').to.be.within(3, 6)
            late.forEach(({ gap }) => expect(gap).to.be.at.least(10000))
            gaps.forEach(({ gap }) => expect(gap).to.be.at.least(3000))
        })
    })

    it('asks for the account details when the return url has no reference', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/transactions', { body: [] }).as('transactions')
        fakeClock()
        visitSuccess('/success', true, window => {
            page = window
        })
        cy.wait('@transactions')
        tickUntil(() => !!page!.document.querySelector(SLOW_HINT), 'the hint about slower payment methods', 1000)
        cy.get(SLOW_HINT).should('contain.text', 'the email address of your account and the time of your purchase')
        cy.get('[data-testid="payment-reference"]').should('not.exist')
    })

    it('asks a logged out visitor to log in instead of polling', () => {
        cy.intercept('GET', '**/api/premium/transactions', cy.spy().as('transactions'))
        visitSuccess('/success?token=EC-1', false)
        cy.contains('h2', 'Thank you for your purchase!').should('be.visible')
        cy.contains('Please log in with the account you made the purchase with to see the status of your payment.').should('be.visible')
        cy.contains('bank transfers or crypto payments').should('be.visible')
        cy.contains('Waiting for payment confirmation').should('not.exist')
        cy.contains('Payment confirmed').should('not.exist')
        cy.get('@transactions').should('not.have.been.called')
    })

    it('asks to log in again when the stored login is rejected', () => {
        cy.intercept('GET', '**/api/premium/transactions', { statusCode: 401, body: { message: 'no googletoken header' } }).as('transactions')
        visitSuccess('/success', true)
        cy.wait('@transactions')
        cy.contains('Please log in with the account you made the purchase with').should('be.visible')
    })

    it('shows a declined PayPal order with its reason but keeps watching for a payment that goes through after all', () => {
        let page: Cypress.AUTWindow | undefined
        let paid = false
        // An unrelated PayPal credit must not override this order, even while the buyer retries.
        cy.intercept('GET', '**/api/premium/transactions', {
            body: [{ ...OLD_TOPUP, timeStamp: '2026-11-19T15:06:30' }]
        }).as('unrelatedCredit')
        const lookups = stubAttempt('5O190127TN364715T', () => ({
            provider: 'paypal', kind: 'TopUp', state: paid ? 'Succeeded' : 'Failed', reason: 'InsufficientFunds'
        }), () => page)
        fakeClock()
        visitSuccess('/success?token=5O190127TN364715T&PayerID=X', true, window => {
            page = window
        })
        cy.wait('@attempt').its('request.headers').should('have.property', 'googletoken', googleToken)
        tickUntil(() => pageText(page!).includes('Payment not completed yet'), 'the failure is shown')
        cy.get('[data-testid="payment-rejected"]').should('contain.text', 'Not enough funds or a spending limit was reached.').and('contain.text', 'Top up the account or use another card.')
        cy.get('[data-testid="payment-reference"]').should('have.text', '5O190127TN364715T')
        cy.get('[data-testid="payment-support"]').contains('a', 'Discord').should('have.attr', 'href').and('include', 'discord.gg')
        cy.get('[data-testid="payment-still-watching"]').should('be.visible')
        cy.contains('You were not charged').should('not.exist')
        cy.get('@unrelatedCredit.all').should('have.length', 0)
        cy.get('[data-testid="payment-support"] button[aria-label="copy to clipboard"]').should('be.visible')
        cy.then(() => {
            const count = lookups.length
            paid = true
            tickUntil(() => lookups.length > count, 'another lookup after the failure')
        })
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the same order succeeds')
    })

    for (const failure of [{ statusCode: 404 }, { forceNetworkError: true }]) {
        it(`confirms a PayPal order from its credit in the same poll after a ${failure.statusCode ?? 'network error'}`, () => {
            let page: Cypress.AUTWindow | undefined
            cy.intercept('GET', '**/api/premium/payments/ORDER123', failure).as('attempt')
            cy.intercept('GET', '**/api/premium/transactions', { body: [
                { ...OLD_TOPUP, timeStamp: '2026-11-19T15:06:30' }
            ] }).as('transactions')
            fakeClock()
            visitSuccess('/success?token=ORDER123', true, window => { page = window })
            cy.wait('@attempt')
            cy.wait('@transactions').its('request.headers').should('have.property', 'googletoken', googleToken)
            tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the PayPal order is confirmed')
            expectConfirmedLinks()
        })
    }

    it('waits for a PayPal subscription grant after an attempt server error', () => {
        let page: Cypress.AUTWindow | undefined
        let booked = false
        cy.intercept('GET', '**/api/premium/payments/I-TEST123', { statusCode: 503 }).as('unavailable')
        cy.intercept('GET', '**/api/premium/transactions', request => request.reply({ body: booked ? BOOKED_PERIOD : [
            { ...OLD_TOPUP, timeStamp: '2026-11-19T15:06:30' }
        ] })).as('transactions')
        fakeClock()
        visitSuccess('/success?subscription_id=I-TEST123&token=EC-1', true, window => { page = window })
        cy.wait('@unavailable')
        cy.wait('@transactions')
        tickUntil(() => page!.location.search.includes(RETURNED_AT_PARAM), 'the first credit lookup completes')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.then(() => { booked = true })
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the subscription grant is confirmed')
        expectConfirmedLinks()
    })

    it('does not fall back to a different Stripe payment when the named session is missing', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/payments/cs_live_missing', { statusCode: 404 }).as('missing')
        cy.intercept('GET', '**/api/premium/transactions', { body: [
            { productId: 's_cc_1800', reference: 'pi_other', amount: 1800, timeStamp: '2026-11-19T15:06:30' }
        ] }).as('credits')
        fakeClock()
        visitSuccess('/success?session_id=cs_live_missing', true, window => {
            page = window
        })
        cy.wait('@missing')
        tickUntil(() => !!page!.document.querySelector(SLOW_HINT), 'the slow payment hint', 1000)
        cy.get('[data-testid="payment-reference"]').should('have.text', 'cs_live_missing')
        cy.contains('Payment confirmed').should('not.exist')
        cy.get('@credits.all').should('have.length', 0)
    })

    it('treats a Stripe decline from before the return as retried past and keeps the normal waiting state', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/payments/cs_live_retried1', {
            body: { provider: 'stripe', reference: 'cs_live_retried1', kind: 'TopUp', state: 'Failed', reason: 'CardExpired', failedTries: 1, createdAt: '2026-11-19T15:05:00', updatedAt: '2026-11-19T15:06:00' }
        }).as('attempt')
        fakeClock()
        visitSuccess('/success?session_id=cs_live_retried1', true, window => {
            page = window
        })
        cy.wait('@attempt')
        tickUntil(() => page!.Date.now() >= RETURNED_AT + 10000, 'a few lookups passed')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.contains('Payment not completed').should('not.exist')
    })

    it('ends the wait for an expired checkout with the reason and a way to try again', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/payments/cs_live_expired1', {
            body: { provider: 'stripe', reference: 'cs_live_expired1', kind: 'TopUp', state: 'Expired', reason: 'CheckoutExpired', failedTries: 0, createdAt: '2026-11-19T15:00:00', updatedAt: '2026-11-19T15:06:00' }
        }).as('attempt')
        fakeClock()
        visitSuccess('/success?session_id=cs_live_expired1', true, window => {
            page = window
        })
        cy.wait('@attempt')
        tickUntil(() => pageText(page!).includes('Payment not completed'), 'the expiry is shown')
        cy.get('[data-testid="payment-rejected"]').should('contain.text', 'The checkout expired.').and('contain.text', 'Start a new purchase.')
        cy.get('[data-testid="payment-try-again"]').should('contain.text', 'Try again')
        cy.get('[data-testid="payment-reference"]').should('have.text', 'cs_live_expired1')
    })

    it('confirms a Google Play CoflCoins return from the first transaction lookup', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/transactions', { body: [
            { productId: 'ps_cc_1800', reference: 'googleplay-order-GPA.1', amount: 1800, timeStamp: '2026-11-19T15:06:31' }
        ] }).as('transactions')
        fakeClock()
        visitSuccess('/success#billing_success_ps_cc_1800', true, window => { page = window })
        cy.wait('@transactions')
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the Play credit confirms the payment')
        cy.get('@transactions.all').should('have.length', 1)
        expectConfirmedLinks()
    })

    it('does not use a recent failure for a return without a reference', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/transactions', { body: [] }).as('transactions')
        cy.intercept('GET', '**/api/premium/payments*', { body: [
            { provider: 'stripe', reference: 'cs_live_new', kind: 'TopUp', state: 'Failed', reason: 'CardExpired', updatedAt: '2026-11-19T15:06:31' }
        ] }).as('history')
        fakeClock()
        visitSuccess('/success', true, window => {
            page = window
        })
        cy.wait('@transactions')
        tickUntil(() => page!.Date.now() >= RETURNED_AT + 10000, 'a few lookups passed')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.contains('The card has expired.').should('not.exist')
        cy.get('@history.all').should('have.length', 0)
    })

    it('keeps Google Play separate from a web checkout and other subscription plans', () => {
        let page: Cypress.AUTWindow | undefined
        let matchingPlan = false
        cy.intercept('GET', '**/api/premium/payments/**', { body: { reference: 'ORDER123', state: 'Failed' } }).as('web')
        cy.intercept('GET', '**/api/premium/transactions', request => request.reply({ body: [
            ...BOOKED_PERIOD,
            { ...BOOKED_PERIOD[1], productId: 'l_prem_plus', reference: 'googleplay-order-GPA.1-topup' },
            ...(matchingPlan ? [{ ...BOOKED_PERIOD[1], reference: 'googleplay-order-GPA.2-topup' }] : [])
        ] })).as('transactions')
        fakeClock()
        visitSuccess('/success?token=ORDER123#billing_success_l_premium', true, window => {
            page = window
            Object.assign(window, { __playSubscriptionsEnabled: true })
        })
        cy.wait('@transactions')
        tickUntil(() => page!.Date.now() >= RETURNED_AT + 10000, 'a few lookups passed')
        cy.contains('Premium subscription through Google Play').should('be.visible')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
        cy.get('@web.all').should('have.length', 0)
        cy.then(() => { matchingPlan = true })
        tickUntil(() => pageText(page!).includes('Payment confirmed'), 'the Play plan credit arrives')
        expectConfirmedLinks()
    })

    it('says a payment that will be refunded is refunded, never that nothing was charged', () => {
        let page: Cypress.AUTWindow | undefined
        cy.intercept('GET', '**/api/premium/payments/cs_live_refund1', {
            body: { provider: 'stripe', reference: 'cs_live_refund1', kind: 'TopUp', state: 'RefundPending', reason: 'ProviderError', failedTries: 0, createdAt: '2026-11-19T15:00:00', updatedAt: '2026-11-19T15:06:00' }
        }).as('attempt')
        fakeClock()
        visitSuccess('/success?session_id=cs_live_refund1', true, window => {
            page = window
        })
        cy.wait('@attempt')
        tickUntil(() => pageText(page!).includes('Payment will be refunded'), 'the refund notice is shown')
        cy.get('[data-testid="payment-rejected"]').should('contain.text', 'refunded').and('not.contain.text', 'not charged')
    })

    it('asks for confirmation only for the named checkout', () => {
        let page: Cypress.AUTWindow | undefined
        stubAttempt('cs_live_action', () => ({ provider: 'stripe', state: 'ActionRequired' }), () => page)
        fakeClock()
        visitSuccess('/success?session_id=cs_live_action', true, window => {
            page = window
        })
        cy.wait('@attempt')
        tickUntil(() => !!page!.document.querySelector('[data-testid="payment-action-required"]'), 'the confirmation step is mentioned')
        cy.contains('h2', 'Waiting for payment confirmation…').should('be.visible')
    })
})

describe('Payment cancel page', () => {
    const declined = { provider: 'stripe', reference: 'cs_live_declined', kind: 'TopUp', state: 'Failed', reason: 'AuthenticationFailed' }

    it('explains a decline for the canceled checkout and links to try again', () => {
        cy.intercept('GET', '**/api/premium/payments/cs_live_declined', { body: declined }).as('payments')
        visitSuccess('/cancel?session_id=cs_live_declined', true)
        cy.wait('@payments').its('request.headers').should('have.property', 'googletoken', googleToken)
        cy.get('[data-testid="last-payment-failure"]')
            .should('contain.text', 'The bank confirmation (3-D Secure) was not completed. Confirm the payment in your bank app, then try again.')
            .and('not.contain.text', 'The card has expired.')
        cy.get('[data-testid="last-payment-failure"] [data-testid="payment-reference"]').should('have.text', 'cs_live_declined')
        cy.get('[data-testid="payment-try-again"]').should('have.attr', 'href', '/premium')
        cy.contains('a', 'payment history').should('have.attr', 'href', '/account')
        cy.contains('You canceled the payment process').should('be.visible')
    })

    it('keeps the original cancellation message when the checkout endpoint is missing', () => {
        cy.intercept('GET', '**/api/premium/payments/ORDER123', { statusCode: 404 }).as('missing')
        visitSuccess('/cancel?token=ORDER123', true)
        cy.wait('@missing')
        cy.contains('Maybe you will change your mind in the future').should('be.visible')
        cy.contains('a', 'payment history').should('not.exist')
        cy.get('[data-testid="last-payment-failure"]').should('not.exist')
    })

    it('does not attribute a recent decline to an unnamed or different checkout', () => {
        cy.intercept('GET', '**/api/premium/payments*', { body: [declined] }).as('history')
        visitSuccess('/cancel', true)
        cy.contains('Maybe you will change your mind in the future').should('be.visible')
        cy.contains('a', 'payment history').should('not.exist')
        cy.get('[data-testid="last-payment-failure"]').should('not.exist')
        cy.get('@history.all').should('have.length', 0)

        cy.intercept('GET', '**/api/premium/payments/cs_live_other', { body: declined }).as('payments')
        visitSuccess('/cancel?session_id=cs_live_other', true)
        cy.wait('@payments')
        cy.contains('You canceled the payment process').should('be.visible')
        cy.get('[data-testid="last-payment-failure"]').should('not.exist')

        cy.intercept('GET', '**/api/premium/payments/**', cy.spy().as('loggedOutPayments'))
        visitSuccess('/cancel?session_id=cs_live_declined', false)
        cy.contains('You canceled the payment process').should('be.visible')
        cy.get('@loggedOutPayments').should('not.have.been.called')
    })
})
