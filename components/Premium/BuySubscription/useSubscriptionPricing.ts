'use client'
import { useEffect, useRef, useState } from 'react'
import { trackPremiumFunnelEvent } from '../../../utils/PremiumTracking'
import { postApiTopupRates } from '../../../api/_generated/skyApi'
import { BatchProductPricingResponse } from '../../../api/_generated/skyApi.schemas'

const PRICING_ERROR = 'Failed to load pricing information'

export async function requestPricing(productSlug: string, countryCode: string, creatorCode: string): Promise<BatchProductPricingResponse> {
    const googleToken = sessionStorage.getItem('googleId')
    const response = await postApiTopupRates(
        { productSlugs: [productSlug], countryCode, creatorCode: creatorCode || null },
        { headers: googleToken ? { GoogleToken: googleToken } : {} }
    )
    if (response.status !== 200) throw new Error(PRICING_ERROR, { cause: response.status })
    return response.data
}

/**
 * The quoted price of one subscription product for the buyer's country, with the creator code applied.
 * Nothing is requested while the country is unknown: the checkout then shows the list price before tax.
 * `initialCreatorCode` is applied with the first quote (a creator code carried over from another tier's checkout).
 * `applyCreatorCode` hands a code the quote failed for to `onRejected`; when that takes it over (a discount code entered in the
 * wrong field) the quote is loaded again with the creator code applied before.
 * A newer request (another product, country or code) wins over an older one still on its way.
 */
export function useSubscriptionPricing(productSlug: string, countryCode?: string, initialCreatorCode?: string | null) {
    const [pricingData, setPricingData] = useState<BatchProductPricingResponse | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [appliedCreatorCode, setAppliedCreatorCode] = useState<string | null>(null)
    const latestRequest = useRef(0)

    async function load(creatorCode: string, onRejected?: (code: string) => Promise<boolean>) {
        if (!countryCode) return
        const request = ++latestRequest.current
        setIsLoading(true)
        setError(null)
        try {
            const data = await requestPricing(productSlug, countryCode, creatorCode)
            if (request !== latestRequest.current) return
            setPricingData(data)
            setAppliedCreatorCode(creatorCode || null)
        } catch (error) {
            if (request !== latestRequest.current) return
            if (error instanceof Error && error.cause === 401) {
                trackPremiumFunnelEvent('checkout problem', { reason: 'pricing_unauthorized', product: productSlug })
            }
            const takenOver = !!creatorCode && !!(await onRejected?.(creatorCode))
            if (request !== latestRequest.current) return
            if (takenOver) return load(appliedCreatorCode ?? '')
            setError(PRICING_ERROR)
        } finally {
            if (request === latestRequest.current) setIsLoading(false)
        }
    }

    // the yearly switch and the tier upgrade at the checkout change the product: it has its own price
    useEffect(() => {
        void load(appliedCreatorCode ?? initialCreatorCode ?? '')
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [productSlug, countryCode])

    function applyCreatorCode(code: string, onRejected?: (code: string) => Promise<boolean>) {
        void load(code.trim(), onRejected)
    }

    return { pricingData, isLoading, error, appliedCreatorCode, applyCreatorCode }
}
