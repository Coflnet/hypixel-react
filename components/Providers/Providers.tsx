'use client'
import { ReactNode, useEffect } from 'react'
import { MatomoProvider, createInstance } from '@jonkoops/matomo-tracker-react'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { QueryClientProvider } from '@tanstack/react-query'
import { getQueryClient } from '../../utils/QueryUtils'
import { FavoritesProvider } from '../Favorites/FavoritesContext'
import { AdsProvider } from './AdsProvider'
import { EmotionStyleProvider } from './EmotionStyleProvider'
import { FlipSettingsProvider } from './FlipSettingsProvider'

function hasGlobalPrivacyControl() {
    return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

const matomoTrackingInstance = createInstance({
    urlBase: 'https://track.coflnet.com',
    siteId: 1,
    configurations: {
        // Nothing is sent before consent. Queued here, first: MainApp queues it again, but its effect runs after
        // the page's own effects, which may already push events (e.g. the account state on /premium).
        requireConsent: true,
        // Cookie tracking remains disabled until the CMP signals full consent.
        requireCookieConsent: true,
        // PayPal's purchase ids and discount codes; nested because the tracker spreads the outer array
        setExcludedQueryParams: [['subscription_id', 'ba_token', 'token', 'PayerID', 'code', 'discount']]
    }
})

export function Providers({ children, adsEnabled }: { children: ReactNode; adsEnabled: boolean }) {
    const queryClient = getQueryClient()
    useEffect(() => {
        if (hasGlobalPrivacyControl()) {
            document.cookie = 'nonEssentialCookiesAllowed=false; max-age=31536000; path=/; SameSite=Lax'
            document.cookie = 'CCPAOPTOUT=1; max-age=31536000; path=/; SameSite=Lax'
            ;window._paq?.push(['forgetCookieConsentGiven'])
            ;window._paq?.push(['optUserOut'])
            return
        }

        // re-apply a previously given full-cookie consent on page load
        if (document.cookie.split('; ').includes('nonEssentialCookiesAllowed=true')) {
            ;window._paq?.push(['setCookieConsentGiven'])
        }
    }, [])
    return (
        <MatomoProvider value={matomoTrackingInstance}>
            <QueryClientProvider client={queryClient}>
                <GoogleOAuthProvider clientId="570302890760-nlkgd99b71q4d61am4lpqdhen1penddt.apps.googleusercontent.com">
                    <FavoritesProvider>
                        <AdsProvider enabled={adsEnabled}>
                            <FlipSettingsProvider>
                                <EmotionStyleProvider>{children}</EmotionStyleProvider>
                            </FlipSettingsProvider>
                        </AdsProvider>
                    </FavoritesProvider>
                </GoogleOAuthProvider>
            </QueryClientProvider>
        </MatomoProvider>
    )
}
