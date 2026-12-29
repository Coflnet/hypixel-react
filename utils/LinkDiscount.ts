import type { AutoDiscount, ValidatedDiscount } from '../api/_generated/skyApi.schemas'
import { getPeriodError } from '../hooks/useDiscountCode'
import { PaymentProvider, getPeriodPercent, isPercentDiscount, weighLinkCode } from './SubscriptionCheckout'

const BILLING_WEEKS = [4, 13, 52]

/** the discount code of a shared link: ?code=WINTER or ?discount=WINTER */
export function getLinkCode(): string | null {
    const params = new URLSearchParams(window.location.search)
    return params.get('code')?.trim() || params.get('discount')?.trim() || null
}

/**
 * The code from the link in the shape of a promotion, so prices before the checkout can show it. Null when its effect on them is not
 * certain (a fixed amount, a code limited to certain products) or when `promotion` beats it for any billing period: the checkout then
 * picks the better one per period.
 */
export function getLinkPromotion(link: ValidatedDiscount, promotion: AutoDiscount | null, providers: PaymentProvider[]): AutoDiscount | null {
    if (!link.isValid || link.isLimitedToProducts || !isPercentDiscount(link)) return null
    const periodAmounts = Object.fromEntries(BILLING_WEEKS.map(weeks => [weeks, getPeriodError(link, weeks) ? 0 : getPeriodPercent(link, weeks)]))
    const wins = BILLING_WEEKS.every(weeks => weighLinkCode(link, periodAmounts[weeks] > 0, weeks, { promotion, planPrice: null, providers }) === 'link')
    if (!wins) return null
    return { code: link.code, name: link.name || link.code, amount: link.amount, amountType: link.amountType, periodAmounts, duration: link.duration }
}
