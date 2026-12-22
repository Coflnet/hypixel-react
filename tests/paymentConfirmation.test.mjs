import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { URL, URLSearchParams } from 'node:url'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path, base = import.meta.url) {
    const url = new URL(path, base)
    const source = ts.transpileModule(readFileSync(url, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    // relative imports are loaded as the modules they are, everything else (type imports are erased) is empty
    const require = spec => (spec.startsWith('.') ? loadModule(`${spec}.ts`, url) : {})
    const context = { exports: {}, Date, Number, URLSearchParams, Intl, require }
    runInNewContext(source, context)
    return context.exports
}

const confirmation = loadModule('../utils/PaymentConfirmation.ts')
const attempts = loadModule('../utils/PaymentAttempts.ts')
const { lookUpAttempt, lookUpCredit } = loadModule('../utils/PaymentLookup.ts')
const { getAttemptReference, getPurchaseReturn, getServerNow, getServerReturnedAt, parseServerTime, getCreditKeys, hasRecentPaymentCredit, getPollDelay, RECENT_CREDIT_MS } = confirmation
const { getFailureText, getAttemptText, getAttemptOutcome, getStateLabel, getPaymentMethodLink, getCountryName } = attempts

const MINUTE = 60 * 1000
// the PayPal subscription of the report: back on the page at 15:06:32 UTC, the period booked at 15:07:11
const RETURNED_AT = Date.UTC(2026, 10, 19, 15, 6, 32)
const iso = ms => new Date(ms).toISOString().replace('Z', '')
/** what Payments books for a paid subscription period: the plan's coins credited (`…-topup`) and spent on it */
const grant = (ms, reference = 'paypal-sale-1') => [
    { productId: 'l_premium', reference, amount: -1800, timeStamp: iso(ms) },
    { productId: 'l_premium', reference: `${reference}-topup`, amount: 1800, timeStamp: iso(ms) }
]
const topUp = (ms, productId = 's_cc_1800', reference = 'pi_1') => ({ productId, reference, amount: 1800, timeStamp: iso(ms) })
const firstLookup = { returnedAt: RETURNED_AT, baseline: null, purchase: 'unknown' }
const credits = (data, lookup = firstLookup) => lookUpCredit({ status: 200, data }, lookup)

test('non-200 PayPal responses fall back to matching credits for the returned order or subscription', () => {
    const order = '?token=ORDER123'
    const subscription = '?subscription_id=I-TEST123&ba_token=BA-1&token=EC-1'
    for (const search of [order, subscription]) {
        for (const status of [204, 400, 401, 403, 404, 429, 500, 503]) {
            assert.equal(lookUpAttempt({ status }, getAttemptReference(search), RETURNED_AT), null)
        }
    }

    const orderLookup = { ...firstLookup, purchase: getPurchaseReturn(order) }
    const subLookup = { ...firstLookup, purchase: getPurchaseReturn(subscription) }
    const capture = [topUp(RETURNED_AT, 'p_cc_1800', 'capture')]
    const period = grant(RETURNED_AT + 39000)
    assert.equal(credits(capture, orderLookup).status, 'confirmed')
    assert.equal(credits(period, orderLookup).status, 'waiting')
    assert.equal(credits(period, subLookup).status, 'confirmed')
    assert.equal(credits(capture, subLookup).status, 'waiting')
    assert.equal(getPurchaseReturn('?ba_token=BA-1&token=EC-1'), 'paypalSubscription')
    for (const lookup of [orderLookup, subLookup]) {
        assert.equal(credits([topUp(RETURNED_AT)], lookup).status, 'waiting')
        assert.equal(credits([...capture, ...period], { ...lookup, baseline: getCreditKeys([...capture, ...period]) }).status, 'waiting')
    }
})

test('a bare return accepts any new payment credit and a Play subscription requires the returned plan', () => {
    for (const product of ['s_cc_1800', 'l_cc_1800', 'c_cc_1800']) {
        const result = credits([topUp(RETURNED_AT, product)])
        assert.equal(result.status, 'confirmed')
        assert.equal(result.returnedAt, RETURNED_AT)
    }
    const play = grant(RETURNED_AT, 'googleplay-order-GPA.1')
    assert.equal(credits(play).status, 'confirmed')
    assert.equal(credits(play, { ...firstLookup, playSubscription: 'l_prem_plus' }).status, 'waiting')
    assert.equal(credits(play, { ...firstLookup, playSubscription: 'l_premium' }).status, 'confirmed')
})

test('named attempts stay authoritative, including mismatches, renewals and missing Stripe sessions', () => {
    const reference = 'ORDER123'
    const attempt = { reference, provider: 'paypal', state: 'Succeeded' }
    const read = extra => lookUpAttempt({ status: 200, data: { ...attempt, ...extra } }, reference, RETURNED_AT)
    assert.equal(read({}).status, 'confirmed')
    assert.equal(read({ state: 'Failed' }).status, 'rejected')
    assert.equal(read({ state: 'ActionRequired' }).actionRequired, true)
    for (const extra of [{ reference: 'OTHER123' }, { provider: 'stripe' }, { kind: 'SubscriptionRenewal' }, { state: 'Processing' }]) {
        assert.equal(read(extra).status, 'waiting')
    }
    for (const status of [400, 404, 429, 500, 503]) {
        assert.equal(lookUpAttempt({ status }, 'cs_live_missing', RETURNED_AT).status, 'waiting')
    }
})

test('expired logins stop Stripe and transaction lookups, and transaction errors cannot confirm', () => {
    for (const status of [401, 403]) {
        assert.equal(lookUpAttempt({ status }, 'cs_live_missing', RETURNED_AT).status, 'loggedOut')
        assert.equal(lookUpCredit({ status }, firstLookup).status, 'loggedOut')
    }
    assert.equal(lookUpCredit({ status: 500 }, firstLookup).status, 'waiting')
    assert.equal(credits({ state: 'Succeeded' }).status, 'waiting')
})

test('a Play subscription return only recognizes a Play credit for that plan', () => {
    const lookup = { ...firstLookup, playSubscription: 'l_premium' }
    assert.equal(hasRecentPaymentCredit(grant(RETURNED_AT, 'stripe-invoice-1'), lookup), false)
    assert.equal(hasRecentPaymentCredit([topUp(RETURNED_AT, 'ps_cc_1800', 'play-coin-order')], lookup), false)
    assert.equal(hasRecentPaymentCredit([
        { ...grant(RETURNED_AT, 'googleplay-order-GPA.1')[1], productId: 'l_prem_plus' }
    ], lookup), false)
    assert.equal(hasRecentPaymentCredit(grant(RETURNED_AT, 'googleplay-order-GPA.2'), lookup), true)
})

test('a Google Play CoflCoins return confirms a new credit immediately or while polling', () => {
    const url = new URL('/success#billing_success_ps_cc_1800', 'https://sky.coflnet.com')
    assert.equal(getAttemptReference(url.search, url.hash), null)
    const lookup = { ...firstLookup, purchase: getPurchaseReturn(url.search) }
    const play = [topUp(RETURNED_AT, 'ps_cc_1800', 'googleplay-order-GPA.1')]
    assert.equal(credits(play, lookup).status, 'confirmed')
    assert.equal(credits(play, { ...lookup, baseline: [] }).status, 'confirmed')
    assert.equal(credits(play, { ...lookup, baseline: getCreditKeys(play) }).status, 'waiting')
})

test('Play billing hashes take precedence over web checkout references', () => {
    assert.equal(getAttemptReference('?token=ORDER123', '#billing_success_l_premium'), null)
    assert.equal(getAttemptReference('?session_id=cs_live_1234', '#billing_error_l_prem_plus_canceled'), null)
})

test("the server's time comes from the Date header, the device's without a readable one", () => {
    assert.equal(getServerNow('Thu, 19 Nov 2026 15:06:33 GMT', 1), Date.UTC(2026, 10, 19, 15, 6, 33))
    assert.equal(getServerNow(null, 42), 42)
    assert.equal(getServerNow('not a date', 42), 42)
})

test('the return time is the page load on the server clock, or the url time of a reload', () => {
    const fast = 10 * MINUTE
    // loaded at 15:06:32 server time on a device 10 minutes fast, answered a second later
    assert.equal(getServerReturnedAt(null, RETURNED_AT + fast, RETURNED_AT + 1000, RETURNED_AT + fast + 1000), RETURNED_AT)
    assert.equal(getServerReturnedAt(String(RETURNED_AT), 1, RETURNED_AT + 30 * MINUTE, 1), RETURNED_AT)
    assert.equal(getServerReturnedAt('soon', RETURNED_AT, RETURNED_AT + 1000, RETURNED_AT + 1000), RETURNED_AT)
    assert.equal(getServerReturnedAt('-5', RETURNED_AT, RETURNED_AT + 1000, RETURNED_AT + 1000), RETURNED_AT)
    // never after the server's now
    assert.equal(getServerReturnedAt(String(RETURNED_AT + MINUTE), 1, RETURNED_AT, 1), RETURNED_AT)
})

test('server timestamps without a zone are UTC', () => {
    assert.equal(parseServerTime('2026-11-19T15:07:11'), Date.UTC(2026, 10, 19, 15, 7, 11))
    assert.equal(parseServerTime('2026-11-19T15:07:11.5Z'), Date.UTC(2026, 10, 19, 15, 7, 11, 500))
    assert.equal(parseServerTime('2026-11-19T16:07:11+01:00'), Date.UTC(2026, 10, 19, 15, 7, 11))
    assert.ok(Number.isNaN(parseServerTime(undefined)))
})

test('a credit booked shortly before the return still counts (a webhook beating the redirect), an older one does not', () => {
    assert.equal(hasRecentPaymentCredit([topUp(RETURNED_AT - 30000)], firstLookup), true)
    assert.equal(RECENT_CREDIT_MS, 2 * MINUTE)
    assert.equal(hasRecentPaymentCredit([topUp(RETURNED_AT - RECENT_CREDIT_MS - 1000)], firstLookup), false)
})

test('regression: a device clock 10 minutes fast still confirms a credit booked before the first lookup', () => {
    const fast = 10 * MINUTE
    const loadedAt = RETURNED_AT + fast
    const returnedAt = getServerReturnedAt(null, loadedAt, getServerNow('Thu, 19 Nov 2026 15:06:33 GMT', 0), loadedAt + 1000)
    const transactions = [topUp(RETURNED_AT - 30000)]
    assert.equal(hasRecentPaymentCredit(transactions, { returnedAt, baseline: null }), true)
})

test('regression: a payment of an earlier checkout more than two minutes ago does not confirm a crypto top-up', () => {
    const premiumBefore = grant(RETURNED_AT - 4 * MINUTE, 'stripe-invoice-in_1')
    assert.equal(hasRecentPaymentCredit(premiumBefore, firstLookup), false)
})

test('regression: credits that are not payments never confirm it', () => {
    for (const productId of ['revert', 'compensation', 'transfer', 'advent-reward', 'verify_mc', 'referal_bonus', 'config-sell', 'some-future-reward']) {
        const credit = { productId, reference: 'other', amount: 100, timeStamp: iso(RETURNED_AT + 1000) }
        assert.equal(hasRecentPaymentCredit([credit], firstLookup), false, productId)
        assert.equal(hasRecentPaymentCredit([credit], { ...firstLookup, baseline: [] }), false, productId)
    }
})

test('web provider products count as payment credits', () => {
    for (const productId of ['s_cc_1800', 'p_cc_1800', 'l_cc_1800', 'c_cc_1800', 'l_premium', 'l_prem_plus-slots-4']) {
        assert.equal(hasRecentPaymentCredit([topUp(RETURNED_AT + 1000, productId)], firstLookup), true, productId)
    }
})

test('later lookups accept only a credit missing from the first one, whatever any clock says', () => {
    const old = topUp(Date.UTC(2026, 9, 1), 'l_cc_1800', 'old')
    const recentBefore = topUp(RETURNED_AT - 30000, 's_cc_1800', 'pi_before')
    const baseline = getCreditKeys([old, recentBefore, ...grant(Date.UTC(2026, 9, 1), 'old-sale')])
    assert.equal(baseline.length, 3)
    const later = { returnedAt: RETURNED_AT, baseline }
    assert.equal(hasRecentPaymentCredit([recentBefore, old], later), false)
    assert.equal(hasRecentPaymentCredit([...grant(RETURNED_AT - 10 * MINUTE, 'paypal-sale-new'), old], later), true)
})

test('polling backs off from 3 s to 10 s after a minute and 30 s after five minutes', () => {
    assert.equal(getPollDelay(0), 3000)
    assert.equal(getPollDelay(59999), 3000)
    assert.equal(getPollDelay(60000), 10000)
    assert.equal(getPollDelay(5 * 60000 - 1), 10000)
    assert.equal(getPollDelay(5 * 60000), 30000)
})

test('the attempt reference comes from the return url per provider', () => {
    assert.equal(getAttemptReference('?token=5O190127TN364715T&PayerID=X'), '5O190127TN364715T')
    assert.equal(getAttemptReference('?subscription_id=I-BW452GLLEP1G&ba_token=BA-1&token=EC-1'), 'I-BW452GLLEP1G')
    assert.equal(getAttemptReference('?session_id=cs_live_a1B2c3D4e5F6'), 'cs_live_a1B2c3D4e5F6')
    assert.equal(getAttemptReference('?success=1'), null)
    assert.equal(getAttemptReference(''), null)
    assert.equal(getAttemptReference('?subscription_id=bad&token=ORDER123'), null)
})

test('regression: a value that is no attempt reference is never used as one', () => {
    const bad = [
        '?token=..%2F..%2Fpremium%2Ftransactions%3F&PayerID=P',
        '?token=ORDER1%2Fx&PayerID=P',
        '?token=a%20b%20c%20d&PayerID=P',
        '?token=ABC&PayerID=P',
        `?token=${'X'.repeat(41)}&PayerID=P`,
        '?subscription_id=I-..%2F..%2Fx',
        '?subscription_id=notasubscription',
        `?subscription_id=I-${'A'.repeat(61)}`,
        '?session_id=../../x',
        '?session_id=pi_123456',
        `?session_id=cs_${'a'.repeat(200)}`
    ]
    for (const search of bad) assert.equal(getAttemptReference(search), null, search)
    // a subscription return's billing agreement `token` is no order
    assert.equal(getAttemptReference('?ba_token=BA-1&token=EC1234567'), null)
    // an oversized value is not shown as a reference either
    assert.equal(getAttemptReference(`?token=${'X'.repeat(200)}`), null)
})

// objects of the module's own realm differ in prototype from the test's
const plain = value => JSON.parse(JSON.stringify(value))
test('a state decides the outcome only when it is a known one: unknown, missing and open states keep waiting', () => {
    assert.equal(getAttemptOutcome('Succeeded'), 'confirmed')
    for (const state of ['Failed', 'Expired', 'Canceled']) assert.equal(getAttemptOutcome(state), 'rejected', state)
    assert.equal(getAttemptOutcome('RefundPending'), 'refund')
    assert.equal(getAttemptOutcome('ActionRequired'), 'actionRequired')
    for (const state of ['Started', 'Processing', 'SomethingNew', 'succeeded', '', null, undefined]) assert.equal(getAttemptOutcome(state), 'pending', String(state))
})

const REASONS = [
    'Declined',
    'InsufficientFunds',
    'CardExpired',
    'IncorrectDetails',
    'AuthenticationFailed',
    'PaymentMethodNotSupported',
    'TryAgainLater',
    'CountryNotSupported',
    'PurchaseLimitReached',
    'CryptoUnderpaid',
    'CheckoutExpired',
    'ProviderError',
    'Unknown'
]

test('every failure reason has its own short text and hint, never a raw code', () => {
    const seen = new Set()
    for (const reason of REASONS) {
        const { message, hint } = getFailureText(reason, 'PE')
        assert.ok(message && hint, reason)
        // "Declined" is also a plain word of its own text
        if (reason !== 'Declined') assert.ok(!message.includes(reason) && !hint.includes(reason), `${reason} must not leak into its text`)
        if (reason !== 'Unknown') seen.add(message)
    }
    assert.equal(seen.size, REASONS.length - 1, 'one text per reason')
    assert.deepEqual(plain(getFailureText('Declined')), { message: 'Declined by your bank or payment provider.', hint: 'Contact them or use another payment method.' })
    assert.equal(getFailureText('CardExpired').hint, 'Use a valid card.')
})

test('an unknown or missing reason reads like a decline', () => {
    const declined = getFailureText('Declined')
    for (const reason of ['Unknown', 'SomethingNew', '', null, undefined]) assert.deepEqual(plain(getFailureText(reason)), plain(declined), String(reason))
})

test('an unsupported country is named, or "your region" without one', () => {
    assert.equal(getFailureText('CountryNotSupported', 'PE').message, "We can't sell to Peru with this payment method.")
    assert.equal(getCountryName('pe'), 'Peru')
    assert.equal(getFailureText('CountryNotSupported', 'Atlantis').message, "We can't sell to Atlantis with this payment method.")
    for (const country of [null, undefined, '', '  ']) assert.equal(getFailureText('CountryNotSupported', country).message, "We can't sell to your region with this payment method.")
    assert.equal(getFailureText('CountryNotSupported', 'PE').hint, 'Try another payment method.')
})

test('a payment that will be refunded never says the buyer was not charged', () => {
    const text = getAttemptText({ state: 'RefundPending', reason: 'Declined' })
    assert.match(text.message, /refunded/)
    assert.doesNotMatch(`${text.message} ${text.hint}`, /not charged/i)
    for (const reason of REASONS) {
        const { message, hint } = getFailureText(reason, 'PE')
        assert.doesNotMatch(`${message} ${hint}`, /not charged/i, reason)
    }
})

test('a canceled or expired attempt without a reason of its own says so instead of claiming a decline', () => {
    assert.equal(getAttemptText({ state: 'Canceled' }).message, 'The payment was canceled.')
    assert.equal(getAttemptText({ state: 'Expired', reason: 'Unknown' }).message, 'The checkout expired.')
    assert.equal(getAttemptText({ state: 'Failed', reason: 'CardExpired' }).message, 'The card has expired.')
    assert.equal(getAttemptText({ state: 'Failed' }).message, getFailureText('Declined').message)
})

test('the payments list names states and where a failed renewal is fixed', () => {
    assert.equal(getStateLabel('Succeeded'), 'Paid')
    assert.equal(getStateLabel('RefundPending'), 'Being refunded')
    assert.equal(getStateLabel('SomethingNew'), 'Processing')
    assert.equal(getStateLabel(undefined), 'Processing')
    assert.match(getPaymentMethodLink('PayPal').href, /^https:\/\/www\.paypal\.com\//)
    assert.match(getPaymentMethodLink('googleplay').href, /play\.google\.com/)
    for (const provider of ['stripe', 'lemonsqueezy', null, undefined]) assert.equal(getPaymentMethodLink(provider), null, String(provider))
})

const { readAttempt, keepsPolling } = attempts
const RETURN = Date.UTC(2026, 11, 8, 12, 0, 0)
const at = (offsetMs, extra = {}) => ({ kind: 'TopUp', state: 'Failed', reason: 'CardExpired', reference: 'cs_live_x', createdAt: iso(RETURN + offsetMs), updatedAt: iso(RETURN + offsetMs), ...extra })
/** whether the page keeps polling after a reading, as the hook decides it */
const polls = reading => keepsPolling(reading.status, reading.rejection?.final)

test('regression: a Stripe decline from before the return was retried past, the page keeps waiting without it', () => {
    const reading = readAttempt(at(-30 * 1000), 'cs_live_x', RETURN)
    assert.equal(reading.status, 'waiting')
    assert.equal(reading.rejection, undefined)
    assert.equal(polls(reading), true)
})

test('a failure after the return is shown but not final: polling goes on and a later success confirms', () => {
    const reading = readAttempt(at(5000), 'cs_live_x', RETURN)
    assert.equal(reading.status, 'rejected')
    assert.equal(reading.rejection.final, false)
    assert.equal(reading.rejection.canRetry, true)
    assert.equal(polls(reading), true)
    const paypal = readAttempt(at(-30000, { reference: 'I-ABCDE12345' }), 'I-ABCDE12345', RETURN)
    assert.equal(paypal.status, 'rejected', 'only a Stripe session is known to be retried past')
    assert.equal(paypal.rejection.final, false)
    assert.equal(readAttempt(at(10000, { state: 'Succeeded' }), 'cs_live_x', RETURN).status, 'confirmed')
})

test('expired, canceled and refunded attempts of the named reference settle the page', () => {
    for (const state of ['Expired', 'Canceled', 'RefundPending']) {
        const reading = readAttempt(at(-60 * 1000, { state, reason: 'Unknown' }), 'cs_live_x', RETURN)
        assert.equal(reading.status, 'rejected', state)
        assert.equal(reading.rejection.final, true, state)
        assert.equal(reading.rejection.canRetry, state !== 'RefundPending', state)
        assert.equal(polls(reading), false, state)
    }
    assert.equal(readAttempt(at(0, { state: 'RefundPending' }), 'cs_live_x', RETURN).rejection.title, 'Payment will be refunded')
    assert.equal(keepsPolling('confirmed', undefined), false)
    assert.equal(keepsPolling('loggedOut', undefined), false)
    assert.equal(keepsPolling(undefined, undefined), true)
})

test('a completed refund is labeled correctly and settles the purchase without a retry', () => {
    const reference = 'cs_live_refund'
    const result = readAttempt(at(0, { reference, state: 'Refunded', reason: 'Declined' }), reference, RETURN)
    assert.equal(getStateLabel('Refunded'), 'Refunded')
    assert.equal(result.status, 'rejected')
    assert.equal(result.rejection.title, 'Payment refunded')
    assert.match(result.rejection.message, /has been refunded/)
    assert.equal(result.rejection.canRetry, false)
    assert.equal(keepsPolling(result.status, result.rejection.final), false)
})

test('a recent attempt cannot decide a different checkout or a return without a reference', () => {
    for (const state of ['Succeeded', 'Failed', 'ActionRequired', 'Expired', 'RefundPending', 'Refunded']) {
        const attempt = at(1000, { state })
        for (const reference of [null, 'cs_live_other']) {
            assert.deepEqual(plain(readAttempt(attempt, reference, RETURN)), { status: 'waiting' })
        }
        for (const extra of [{ reference: null }, { provider: 'googleplay' }, { kind: 'SubscriptionRenewal' }]) {
            assert.deepEqual(plain(readAttempt({ ...attempt, ...extra }, attempt.reference, RETURN)), { status: 'waiting' })
        }
    }
})

test('only a matching checkout can ask the buyer to confirm with the provider', () => {
    const action = at(0, { state: 'ActionRequired', provider: 'Stripe' })
    assert.deepEqual(plain(readAttempt(action, action.reference, RETURN)), { status: 'waiting', actionRequired: true })
    for (const pending of [null, undefined, at(0, { state: 'Processing' }), at(0, { state: 'Mystery' })]) {
        assert.deepEqual(plain(readAttempt(pending, action.reference, RETURN)), { status: 'waiting' })
    }
})
