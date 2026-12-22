'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { hasHighEnoughPremium, PREMIUM_RANK } from '../../utils/PremiumTypeUtils'
import { LAST_PREMIUM_PRODUCTS } from '../../utils/SettingsUtils'
import { parsePremiumProducts } from '../../utils/Parser/APIResponseParser'
import properties from '../../properties'

interface AdsContextValue {
    shouldShowAds: boolean
    // what the server rendered: content that hydrates after the premium cache check must render this to match the HTML
    serverShowsAds: boolean
    // false until the browser's premium cache has been checked after mount
    isAdsEligibilityKnown: boolean
    refreshAdsVisibility: () => void
}

const AdsContext = createContext<AdsContextValue | undefined>(undefined)

function evaluateShouldShowAds(): boolean {
    if (properties.isTestRunner) {
        return false
    }

    if (typeof window === 'undefined') {
        return true
    }

    try {
        const raw = window.localStorage.getItem(LAST_PREMIUM_PRODUCTS)
        if (!raw) {
            return true
        }

        const parsedProducts = parsePremiumProducts(JSON.parse(raw))
        const hasPremium = hasHighEnoughPremium(parsedProducts, PREMIUM_RANK.STARTER)
        return !hasPremium
    } catch (e) {
        console.warn('Failed to evaluate premium cache for ads', e)
        return true
    }
}

interface AdsProviderProps {
    children: React.ReactNode
    // decided by the server component rendering the layout, so server and browser hydrate the same tree
    enabled: boolean
}

export function AdsProvider({ children, enabled }: AdsProviderProps) {
    // The premium cache lives in the browser, so the server renders the ads whenever they are enabled. Reading the
    // cache while rendering made premium visitors hydrate a different tree than the server sent; it is read after mount.
    const [shouldShowAds, setShouldShowAds] = useState<boolean>(enabled)
    // the ad script only starts once that check has run, loading it cannot be undone for a premium visitor
    const [isAdsEligibilityKnown, setIsAdsEligibilityKnown] = useState(false)

    const refreshAdsVisibility = useCallback(() => {
        setShouldShowAds(evaluateShouldShowAds())
        setIsAdsEligibilityKnown(true)
    }, [])

    useEffect(() => {
        refreshAdsVisibility()
    }, [refreshAdsVisibility])

    useEffect(() => {
        // Listen to premium product updates (this is the ONE global notification event for ads)
        function handlePremiumUpdate() {
            refreshAdsVisibility()
        }

        // Listen to custom event from premium product updates
        window.addEventListener('premium.products.updated', handlePremiumUpdate)
        // Listen to localStorage changes from other tabs
        window.addEventListener('storage', handlePremiumUpdate)

        return () => {
            window.removeEventListener('premium.products.updated', handlePremiumUpdate)
            window.removeEventListener('storage', handlePremiumUpdate)
        }
    }, [refreshAdsVisibility])

    return <AdsContext.Provider value={{ shouldShowAds, serverShowsAds: enabled, isAdsEligibilityKnown, refreshAdsVisibility }}>{children}</AdsContext.Provider>
}

export function useAds(): AdsContextValue {
    const context = useContext(AdsContext)
    if (!context) {
        throw new Error('useAds must be used within an AdsProvider')
    }
    return context
}
