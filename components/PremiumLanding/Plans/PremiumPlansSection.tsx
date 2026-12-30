'use client'
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { isAndroidApp } from '../../../utils/AndroidApp'
import { useIsMounted } from '../../../utils/Hooks'
import { parseTierFromUrl } from '../../../utils/PremiumUpgradeUtils'
import PlanReview from './PlanReview'
import { useCountryDetection } from '../../../hooks/useCountryDetection'
import { useScrollToAfterRender } from '../../../hooks/useScrollToAfterRender'
import { trackPremiumPageEvent } from '../../../utils/PremiumTracking'
import { PremiumAccount, usePremiumAccount } from '../../Premium/usePremiumAccount'
import {
    CoflCoinsPurchaseBlock,
    ExtendPremiumSection,
    PremiumSignIn,
    PurchaseWizardSection,
    SlotsLink,
    TermsAlerts
} from '../../Premium/PremiumAccountSections'
import { PremiumTier } from '../../Premium/PremiumPurchaseWizard/types'
import { PLAN_BUTTON_LABEL, PLAN_CARDS, PlanCard } from '../content/plans'
import { getPlanBilling, getPlanTaxNote, getPlanTerm } from '../content/planPricing'
import { useDisplayedOffer } from '../../../hooks/useCheckoutOffer'
import type { AutoDiscount } from '../../../api/_generated/skyApi.schemas'
import { describeBestAmount, describePromotionScope, formatPromotionEnd } from '../../../utils/SubscriptionCheckout'
import { StruckPrice } from './PlanNote'
import page from '../PremiumLanding.module.css'
import { COFLCOINS_TARGET, getSignInActionTarget, PurchaseReadiness, SIGN_IN_TARGET, SignInAction, WIZARD_TARGET } from '../../Premium/purchaseTarget'
import { useSignInPrompt } from '../../Premium/useSignInPrompt'
import styles from './PremiumPlansSection.module.css'

const CARD_STYLE: Record<PremiumTier, { card?: string; title?: string; button: string }> = {
    [PremiumTier.STARTER]: { button: styles.buttonStarter },
    [PremiumTier.PREMIUM]: { card: styles.cardPremium, title: page.tierPremium, button: styles.buttonPremium },
    [PremiumTier.PREMIUM_PLUS]: { title: page.tierPremiumPlus, button: styles.buttonPremiumPlus }
}

function CheckIcon() {
    return (
        <svg className={styles.check} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8.5l3.5 3.5L13 5" />
        </svg>
    )
}

type PlanPricing = ReturnType<typeof usePlanPricing>

/** the buyer's country, how the plan prices will be charged and the promotion they get */
function usePlanPricing() {
    const countryCode = useCountryDetection().selectedCountry?.value
    const offer = useDisplayedOffer(countryCode)
    return { countryCode, billing: getPlanBilling(offer, countryCode), ...offer }
}

function PlanPrice({ tier, pricing }: { tier: PremiumTier; pricing: PlanPricing }) {
    const price = getPlanTerm(tier, undefined, pricing.countryCode, pricing.billing, pricing.promotionFor)
    return (
        <div className={styles.price} data-testid={`plan-price-${tier}`}>
            <div className={styles.priceLine}>
                <span className={styles.amount}>{price.amount}</span>
                {price.original ? (
                    <span className={styles.original}>
                        <StruckPrice original={price.original} />
                    </span>
                ) : null}
                {price.badge ? <span className={styles.saleBadge}>{price.badge}</span> : null}
                <span className={page.muted}>{price.unit}</span>
            </div>
            {price.perFourWeeks && <strong>≈ {price.perFourWeeks} per 4 weeks</strong>}
            <span className={styles.small}>{price.note}</span>
        </div>
    )
}

/** "Blackweek sale · up to 50% off your first payment · ends November 30, 11:59 PM GMT+1 · applied automatically" */
function PlanSaleLine({ promotion }: { promotion: AutoDiscount | null }) {
    if (!promotion) return null
    const end = formatPromotionEnd(promotion.expiresAt)
    const parts = [
        promotion.name || 'Sale',
        `${describeBestAmount(promotion)} ${describePromotionScope(promotion)}`,
        end ? `ends ${end}` : null,
        'applied automatically'
    ]
    return (
        <p className={styles.saleLine} data-testid="plan-sale-line">
            {parts.filter(Boolean).join(' · ')}
        </p>
    )
}

function PlanCardView({ plan, pricing, onSelect }: { plan: PlanCard; pricing: PlanPricing; onSelect(tier: PremiumTier): void }) {
    const style = CARD_STYLE[plan.tier]
    return (
        <div className={`${page.card} ${styles.plan} ${style.card ?? ''}`} data-testid={`plan-${plan.tier}`}>
            <div className={styles.planHead}>
                <div className={styles.planTitleRow}>
                    <h3 className={`${styles.planTitle} ${style.title ?? ''}`}>{plan.title}</h3>
                    {plan.badge ? <span className={styles.popular}>{plan.badge}</span> : null}
                </div>
                <p className={page.muted}>{plan.description}</p>
            </div>
            <PlanPrice tier={plan.tier} pricing={pricing} />
            <button type="button" className={`${styles.planButton} ${style.button}`} onClick={() => onSelect(plan.tier)}>
                {PLAN_BUTTON_LABEL[plan.tier]}
            </button>
            <div className={styles.stats}>
                {plan.stats.map(stat => (
                    <div key={stat.label} className={styles.stat}>
                        <span className={styles.statValue}>{stat.value}</span>
                        <span className={styles.statLabel}>{stat.label}</span>
                    </div>
                ))}
            </div>
            <ul className={styles.bullets}>
                {plan.bullets.map(bullet => (
                    <li key={bullet}>
                        <CheckIcon />
                        <span>{bullet}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

interface ExtrasCardsProps {
    account: PremiumAccount
    onBuyCoflCoins(): void
    /** the link stays on the page: it signs in first when needed, then opens the slot wizard without a reload */
    onSlotsNeedSignIn?(): void
}

function ExtrasCards({ account, onBuyCoflCoins, onSlotsNeedSignIn }: ExtrasCardsProps) {
    const canBuyHere = account.isLoggedIn && account.canPurchase
    return (
        <div className={styles.extras}>
            <div className={`${page.card} ${styles.extra}`}>
                <h3 className={styles.extraTitle}>Premium for Friends</h3>
                <p className={page.muted}>Give your friends Premium access with a single slot or a four-slot bundle.</p>
                <SlotsLink variant="secondary" className={styles.extraButton} onSignInNeeded={onSlotsNeedSignIn}>
                    Explore Slots and Bundles
                </SlotsLink>
            </div>
            <div className={`${page.card} ${styles.extra}`}>
                <h3 className={styles.extraTitle}>CoflCoins</h3>
                <p className={page.muted}>Pay for any plan with CoflCoins instead of a subscription.</p>
                {canBuyHere ? (
                    <a href={`#${COFLCOINS_TARGET}`} className={`btn btn-secondary ${styles.extraButton}`}>
                        Buy CoflCoins
                    </a>
                ) : (
                    <button type="button" className={`btn btn-secondary ${styles.extraButton}`} onClick={onBuyCoflCoins}>
                        Buy CoflCoins
                    </button>
                )}
            </div>
        </div>
    )
}

export default function PremiumPlansSection() {
    const account = usePremiumAccount()
    const pricing = usePlanPricing()
    const params = useSearchParams()
    const tier = account.requestedTier?.tier ?? parseTierFromUrl(params?.get('tier') ?? null)
    const androidApp = useIsMounted() && isAndroidApp()
    const usesWizard = androidApp || params?.get('upgrade') === 'true'
    const reviewTier = !usesWizard && !account.showSlots && !account.hasPremium && !account.activeSubscriptions.length ? tier : null
    const scrollTo = useScrollToAfterRender(SIGN_IN_TARGET)
    const signIn = useSignInPrompt(account, continueAction)

    /** brings the action's purchase block into view, or the step that still blocks it */
    function continueAction(action: SignInAction, ready: PurchaseReadiness) {
        if (action === 'slots') account.requestSlots()
        scrollTo(getSignInActionTarget(action, ready))
    }

    function selectPlan(tier: PremiumTier) {
        trackPremiumPageEvent('plan button', { tier })
        account.requestTier(tier)
        if (!account.isLoggedIn && !usesWizard) scrollTo(WIZARD_TARGET)
        else signIn.runSignedIn('plan')
    }

    useEffect(() => {
        if (tier && !account.requestedTier && !account.showSlots) scrollTo(WIZARD_TARGET)
    }, [tier, account.requestedTier, account.showSlots])

    return (
        <section id="plans" className={page.section}>
            <div className={page.sectionInner}>
                <div className={page.sectionHead}>
                    <h1 className={page.sectionTitle}>Choose your Premium plan</h1>
                    <p className={page.muted}>
                        Get faster flips and more SkyBlock tools.{' '}
                        <a className={styles.compare} href="#compare">
                            Compare all features
                        </a>
                        {account.isLoggedIn && account.activeSubscriptions.length > 0 && (
                            <a className={`${styles.compare} ms-3`} href={`#${SIGN_IN_TARGET}`}>
                                {account.activeSubscriptions.some(subscription => subscription.providerSlug !== 'googleplay')
                                    ? 'Manage or cancel subscription'
                                    : 'Manage subscription'}
                            </a>
                        )}
                    </p>
                    <PlanSaleLine promotion={pricing.promotion} />
                </div>
                <div className={styles.plans}>
                    {PLAN_CARDS.map(plan => (
                        <PlanCardView key={plan.tier} plan={plan} pricing={pricing} onSelect={selectPlan} />
                    ))}
                </div>
                <p className={styles.small} data-testid="plan-tax-note">
                    {getPlanTaxNote(pricing.countryCode, pricing.billing)}{' '}
                    <span className={styles.profitNote}>
                        Profit figures are the median realized profit per user per day compared to free users, measured over 24 hours on 2026-11-04.
                    </span>
                </p>
                <div className={styles.account}>
                    <div hidden={!!reviewTier && !account.isLoggedIn}>
                        <PremiumSignIn account={account} dialog={signIn.dialog} />
                    </div>
                    <TermsAlerts account={account} />
                    {reviewTier ? (
                        <PlanReview
                            account={account}
                            tier={reviewTier}
                            country={pricing.countryCode}
                            offer={pricing}
                            signingIn={signIn.isSigningIn}
                            onSignIn={() => signIn.runSignedIn('plan')}
                            onGift={() => signIn.runSignedIn('slots')}
                        />
                    ) : (
                        (androidApp || account.showUpgradeWizard) && <PurchaseWizardSection account={account} />
                    )}
                    <ExtendPremiumSection account={account} />
                </div>
                {!reviewTier && (
                    <ExtrasCards
                        account={account}
                        onBuyCoflCoins={() => signIn.runSignedIn('coflcoins')}
                        onSlotsNeedSignIn={() => signIn.runSignedIn('slots')}
                    />
                )}
                <CoflCoinsPurchaseBlock account={account} />
            </div>
        </section>
    )
}
