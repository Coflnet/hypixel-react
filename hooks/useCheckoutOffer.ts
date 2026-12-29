import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { keepPreviousData } from '@tanstack/react-query'
import { useGetApiDiscountCode, useGetApiPremiumDiscountAuto, useGetApiPremiumSubscriptionProviders } from '../api/_generated/skyApi'
import type { AutoDiscount } from '../api/_generated/skyApi.schemas'
import {
    PaymentProvider,
    ProviderMode,
    getCodeProvider,
    getDirectProviders,
    getProviderMode,
    getNextPromotionChange,
    getPromotionFor,
    isPercentDiscount,
    isPromotionRunning,
    weighLinkCode
} from '../utils/SubscriptionCheckout'
import { getPeriodError } from './useDiscountCode'
import { useCountryDetection } from './useCountryDetection'

const PROVIDERS_STALE_TIME = 10 * 60 * 1000
/** setTimeout fires at once for longer delays; a later change is scheduled again when this one fires */
const MAX_TIMEOUT = 2 ** 31 - 1

/**
 * The payment options for `country`, limited to `productSlug` when given. A failed request keeps the Lemon Squeezy
 * fallback. While another country or product loads, the previous providers are kept to preserve applied codes.
 */
export function useSubscriptionProviders(country?: string, productSlug?: string, northernIreland?: boolean) {
    const query = useGetApiPremiumSubscriptionProviders(
        { country, productSlug, northernIreland },
        { query: { enabled: !!country, staleTime: PROVIDERS_STALE_TIME, retry: false, placeholderData: keepPreviousData } }
    )
    const response = country && query.data?.status === 200 ? query.data.data : undefined
    // An older Payments deployment or a retained response may still include direct offers for GB.
    const options = northernIreland && Array.isArray(response)
        ? response.filter(option => option.mode === 'managed' || option.provider === 'lemonsqueezy')
        : response
    const providers = getDirectProviders(options)
    const pending = !country || query.isLoading
    const loading = pending || query.isPlaceholderData
    const unavailable = !loading && !query.isError && Array.isArray(options) && options.length === 0
    return {
        providers,
        mode: getProviderMode(options),
        loading,
        unavailable,
        codeProvider: getCodeProvider(providers, pending)
    }
}

/** the current time, renewed when `promotion` starts or ends so the page stops applying it at its end */
function usePromotionClock(promotion: AutoDiscount | null): Date {
    const [now, setNow] = useState(() => new Date())
    const next = getNextPromotionChange(promotion, now)
    useEffect(() => {
        if (next === null) return
        const timer = setTimeout(() => setNow(new Date()), Math.min(Math.max(next - Date.now(), 0), MAX_TIMEOUT))
        return () => clearTimeout(timer)
        // `now` too: a timer that fired early is scheduled again
    }, [next, now])
    return now
}

/** the promotion new subscriptions from `country` get automatically while it runs; fetched once per country and page */
export function useAutoPromotion(country?: string, northernIreland?: boolean) {
    const query = useGetApiPremiumDiscountAuto(
        { country, northernIreland },
        { query: { enabled: !!country, staleTime: Infinity, retry: false, placeholderData: keepPreviousData } }
    )
    // another country's answer is kept while this country's loads: it is never shown as this country's promotion
    const loading = !country || query.isLoading || query.isPlaceholderData
    const promotion: AutoDiscount | null = !loading && query.data?.status === 200 ? query.data.data : null
    const now = usePromotionClock(promotion)
    return { promotion: isPromotionRunning(promotion, now) ? promotion : null, autoCode: promotion?.code, loading }
}

export interface CheckoutOffer {
    /** direct providers to offer, card first */
    providers: PaymentProvider[]
    /** true only when the providers API returns an empty list for the current country and product */
    unavailable: boolean
    /** the automatic promotion, only when one of `providers` honours it */
    promotion: AutoDiscount | null
    /** Also kept after the sale ends so a link to it cannot bring it back. */
    autoCode?: string | null
    /** how the providers bill: `managed` (Stripe adds the tax, the page shows net prices) or `direct`; null without providers */
    mode: ProviderMode | null
    /** the provider a discount code is checked for, regardless of availability and undefined while unknown */
    codeProvider?: PaymentProvider
    /** true until the providers of this country and product are known; no checkout may open meanwhile */
    loading: boolean
}

/** how a new subscription can be paid and which promotion it gets; without a product slug for the whole country */
export function useCheckoutOffer(country?: string, productSlug?: string, northernIreland?: boolean): CheckoutOffer {
    const providers = useSubscriptionProviders(country, productSlug, northernIreland)
    const auto = useAutoPromotion(country, northernIreland)
    return {
        providers: providers.providers,
        unavailable: providers.unavailable,
        promotion: getPromotionFor(auto.promotion, providers.providers),
        autoCode: auto.autoCode,
        mode: providers.mode,
        codeProvider: providers.codeProvider,
        loading: providers.loading || auto.loading
    }
}

export function useLinkCode() {
    const params = useSearchParams()
    return params?.get('code')?.trim() || params?.get('discount')?.trim() || null
}

/** Before checkout, show the code that wins each term. Only name a sale when it covers all the displayed prices. */
export function useDisplayedOffer(country?: string) {
    const offer = useCheckoutOffer(country)
    const code = useLinkCode()
    const enabled = !!code && !offer.loading && offer.providers.length > 0 && code.toUpperCase() !== offer.autoCode?.toUpperCase()
    const query = useGetApiDiscountCode(
        encodeURIComponent(code ?? ''),
        { isSubscription: true, provider: offer.codeProvider },
        { query: { enabled, retry: false } }
    )
    const link = enabled && query.data?.status === 200 ? query.data.data : null
    const promotion = offer.loading ? null : offer.promotion
    if (!link?.isValid || link.isLimitedToProducts || !isPercentDiscount(link)) return { ...offer, promotion, promotionFor: () => promotion }

    const promotionFor = (weeks: number): AutoDiscount | null => {
        const valid = !getPeriodError(link, weeks)
        const choice = weighLinkCode(link, valid, weeks, { promotion, planPrice: null, providers: offer.providers })
        if (choice !== 'link') return promotion
        return valid ? link : null
    }
    const first = promotionFor(4)
    const same = first === promotionFor(13) && first === promotionFor(52)
    return { ...offer, promotion: same ? first : null, promotionFor }
}

export type DisplayedOffer = ReturnType<typeof useDisplayedOffer>

/**
 * The promotion the visitor's country gets right now, for banners outside a checkout: null while it is unknown and when none runs
 * for the country's providers. `loading` is true until that is known (server-rendered page, country, providers or promotion still
 * loading); a country that cannot be detected settles on no promotion.
 */
export function useVisitorPromotion(): { promotion: AutoDiscount | null; loading: boolean } {
    const country = useCountryDetection()
    const countryCode = country.selectedCountry?.value
    const offer = useCheckoutOffer(countryCode)
    // after a country change the previous country's promotion is kept until this country's answers arrived
    const loading = country.isDetecting || (!!countryCode && offer.loading)
    return { promotion: loading ? null : offer.promotion, loading }
}
