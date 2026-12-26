import React from 'react'
import { headers } from 'next/headers'
import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import PremiumLanding from '../../components/PremiumLanding/PremiumLanding'
import PremiumCheckoutSurface from '../../components/Premium/PremiumCheckoutSurface'
import { COUNTRY_HEADER, getLikelyPromotion } from '../../utils/PromotionHint'

// Rendered per request: the sale banner depends on the visitor's country, so this page must never be cached as one shared HTML.
export const dynamic = 'force-dynamic'

export default async function Page() {
    // the banner's space is reserved only where the visitor's country gets the sale
    const requestHeaders = await headers()
    const mayBePlayApp = /android/i.test(requestHeaders.get('user-agent') ?? '')
    const likelyPromotion = await getLikelyPromotion(requestHeaders.get(COUNTRY_HEADER))
    return (
        <PremiumCheckoutSurface mayBePlayApp={mayBePlayApp}>
            <PremiumLanding likelyPromotion={likelyPromotion} />
        </PremiumCheckoutSurface>
    )
}

export const metadata = getHeadMetadata(
    'Premium',
    'SkyCofl Premium for Hypixel SkyBlock: receive auction flips seconds sooner, unlock the top results of every flip finder, get Premium Bazaar flips, a personal SkyBlock Advisor, data exports and in-game mod tools. Compare Starter, Premium and Premium+.',
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/premium')
)
