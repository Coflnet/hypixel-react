'use client'
import { useEffect, useRef, useState } from 'react'
import { DisplayedOffer, useLinkCode } from '../../../hooks/useCheckoutOffer'
import { getPeriodError } from '../../../hooks/useDiscountCode'
import type { ValidatedDiscount } from '../../../api/_generated/skyApi.schemas'
import { getBillingWeeks, getTermPrices, isPercentDiscount } from '../../../utils/SubscriptionCheckout'
import { trackPremiumFunnelEvent } from '../../../utils/PremiumTracking'
import { useTrackCheckoutProblem } from '../../Premium/Checkout/useTrackCheckoutProblem'
import CountrySelect from '../../CountrySelect/CountrySelect'
import BuySubscription from '../../Premium/BuySubscription/BuySubscription'
import BuyPremium from '../../Premium/BuyPremium/BuyPremium'
import { CheckoutButton, CheckoutLayout, SubscriptionUnavailable, SummaryNote, SummaryTotal } from '../../Premium/Checkout/CheckoutParts'
import { CheckoutCodes, Duration, getDurationOptions, getTierDisplayName, PremiumTier, PurchaseType } from '../../Premium/PremiumPurchaseWizard/types'
import { STEP } from '../../Premium/PremiumPurchaseWizard/wizardFlow'
import type { PremiumAccount } from '../../Premium/usePremiumAccount'
import { TERMS_TARGET, WIZARD_TARGET } from '../../Premium/purchaseTarget'
import { getPlanBilling, getPlanTaxNote, getPlanTerm } from '../content/planPricing'
import styles from './PlanReview.module.css'

interface Props {
    account: PremiumAccount
    tier: PremiumTier
    country?: string
    offer: DisplayedOffer
    signingIn: boolean
    onSignIn(): void
    onGift(): void
}

/** Public prices until login. Only the existing authenticated checkouts can start an order. */
export default function PlanReview({ account, tier, country, offer, signingIn, onSignIn, onGift }: Props) {
    const title = useRef<HTMLHeadingElement>(null)
    const [chosenDuration, setDuration] = useState(Duration.MONTHLY)
    const duration = tier === PremiumTier.STARTER ? Duration.YEARLY : chosenDuration
    const [coinPeriod, setCoinPeriod] = useState(Duration.MONTHLY)
    const coinOptions = getDurationOptions(tier, PurchaseType.COFLCOINS)
    const coinDuration = coinOptions.some(option => option.value === coinPeriod) ? coinPeriod : coinOptions[0].value
    const [prepaid, setPrepaid] = useState(false)
    const [codes, setCodes] = useState<CheckoutCodes>()
    const linkCode = useLinkCode()
    const billing = getPlanBilling(offer, country)
    const type = prepaid ? PurchaseType.COFLCOINS : PurchaseType.SUBSCRIPTION
    const accountError =
        account.isLoggedIn && !account.isLoading && (account.hasPremium === undefined || account.hasSubscriptionLoadingError || !account.termsStatus)
    const ready = account.isLoggedIn && !account.isLoading && !accountError && account.canPurchase
    const selected = getPlanTerm(tier, getBillingWeeks(duration), country, billing, offer.promotionFor)

    useEffect(() => {
        title.current?.focus({ preventScroll: true })
    }, [account.requestedTier])

    useEffect(() => {
        trackPremiumFunnelEvent('review opened', { tier, type })
    }, [tier, type])

    useTrackCheckoutProblem('account_unavailable', accountError)
    useTrackCheckoutProblem('no_payment_option', !ready && !prepaid && offer.unavailable)

    useEffect(() => {
        if (ready) trackPremiumFunnelEvent('wizard step', { step: STEP.PURCHASE, tier, type })
    }, [ready, tier, type])

    function selectDuration(value: Duration) {
        setDuration(value)
        trackPremiumFunnelEvent('billing period selected', { tier, weeks: getBillingWeeks(value) })
    }

    function billingChoices(busy = false, selectedPrice?: ReturnType<typeof getTermPrices> & { badge: string | null }, manualCode?: ValidatedDiscount | null) {
        const canCompareCode = manualCode && !manualCode.isLimitedToProducts && isPercentDiscount(manualCode) && (billing.exact || billing.net)
        function promotionFor(weeks: number) {
            if (manualCode === undefined) return offer.promotionFor(weeks)
            return canCompareCode && !getPeriodError(manualCode, weeks) ? manualCode : null
        }
        return (
            <fieldset className={styles.periods} disabled={busy}>
                <legend>Billing period</legend>
                {getDurationOptions(tier, PurchaseType.SUBSCRIPTION).map(({ value }) => {
                    const price =
                        duration === value && selectedPrice ? selectedPrice : getPlanTerm(tier, getBillingWeeks(value), country, billing, promotionFor)
                    return (
                        <label key={value} className={styles.period}>
                            <input type="radio" name="billing-period" checked={duration === value} onChange={() => selectDuration(value)} />
                            <span>{getBillingWeeks(value)} weeks</span>
                            {price.badge && <span className={styles.discount}>{price.badge}</span>}
                            {price.perFourWeeks && <small data-testid="four-week-share">≈ {price.perFourWeeks} per 4 weeks</small>}
                            <strong>{price.amount}</strong>
                        </label>
                    )
                })}
                {manualCode !== undefined && !canCompareCode && tier !== PremiumTier.STARTER && (
                    <small>Other periods show regular prices. Select one to check your code.</small>
                )}
            </fieldset>
        )
    }

    function alternatives(applied?: CheckoutCodes) {
        function switchPayment() {
            if (applied) setCodes(applied)
            setPrepaid(!prepaid)
        }
        return (
            <div className={styles.alternatives}>
                <button type="button" onClick={switchPayment}>
                    {prepaid ? 'Switch to subscription' : 'Pay with CoflCoins'}
                </button>
                {tier !== PremiumTier.STARTER && (
                    <button
                        type="button"
                        onClick={() => {
                            trackPremiumFunnelEvent('slots click', { source: 'review', tier })
                            onGift()
                        }}
                    >
                        Buy for a friend
                    </button>
                )}
            </div>
        )
    }

    function checkout() {
        if (!ready)
            return (
                <CheckoutLayout
                    summary={
                        prepaid ? (
                            <p>Pay once with your CoflCoins balance. Choose your access period after signing in.</p>
                        ) : (
                            <>
                                {billingChoices()}
                                <SummaryTotal
                                    label={billing.net ? 'Subtotal before tax' : billing.exact ? 'Total today' : 'Estimated total'}
                                    amount={selected.amount}
                                    original={selected.original}
                                    unit={selected.unit}
                                >
                                    <SummaryNote>
                                        {selected.note} {getPlanTaxNote(country, billing)}
                                    </SummaryNote>
                                </SummaryTotal>
                            </>
                        )
                    }
                    actions={
                        <>
                            {offer.unavailable && !prepaid ? (
                                <SubscriptionUnavailable countryCode={country} />
                            ) : signingIn || account.isLoading ? (
                                <p role="status">Loading your account…</p>
                            ) : accountError ? (
                                <>
                                    <p>We couldn’t verify your current Premium access.</p>
                                    <CheckoutButton tier={tier} onClick={() => void account.onLogin().catch(() => {})}>
                                        Try again
                                    </CheckoutButton>
                                </>
                            ) : account.isLoggedIn ? (
                                <a href={`#${TERMS_TARGET}`}>Review the agreement to continue</a>
                            ) : (
                                <>
                                    <h3>Continue with Google</h3>
                                    <p>Sign in to choose a payment method. You won’t be charged yet.</p>
                                    <CheckoutButton tier={tier} onClick={onSignIn}>
                                        Sign in to continue
                                    </CheckoutButton>
                                </>
                            )}
                            {alternatives()}
                        </>
                    }
                />
            )
        if (prepaid)
            return (
                <>
                    {alternatives()}
                    <label>
                        Access period
                        <select className="form-select" value={coinDuration} onChange={event => setCoinPeriod(event.target.value as Duration)}>
                            {coinOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <BuyPremium
                        key={tier}
                        selectedTier={tier}
                        selectedDuration={coinDuration}
                        onUpgradeTier={account.requestTier}
                        activePremiumProduct={account.activePremiumProduct!}
                        premiumSubscriptions={account.premiumSubscriptions}
                        onNewActivePremiumProduct={() => {
                            account.returnToPremiumManagement()
                            void account.loadPremiumProducts()
                        }}
                    />
                </>
            )
        return (
            <BuySubscription
                key={tier}
                selectedTier={tier}
                selectedDuration={duration}
                countryCode={country}
                initialDiscountCode={codes?.discountCode ?? linkCode}
                initialCreatorCode={codes?.creatorCode}
                onSelectDuration={selectDuration}
                onUpgradeTier={(next, applied) => {
                    setCodes(applied)
                    setDuration(duration)
                    account.requestTier(next)
                }}
                review={{ billing: billingChoices, alternatives }}
            />
        )
    }

    return (
        <section id={WIZARD_TARGET} className={styles.review} aria-labelledby="review-title">
            <div className={styles.head}>
                <div>
                    <span className={styles.eyebrow}>Review &amp; pay</span>
                    <h2 id="review-title" ref={title} tabIndex={-1}>
                        {getTierDisplayName(tier)} <span>{prepaid ? 'Prepaid' : 'Personal subscription'}</span>
                    </h2>
                </div>
                <a href="#plans">Change plan</a>
            </div>
            {!prepaid && <CountrySelect />}
            {checkout()}
        </section>
    )
}
