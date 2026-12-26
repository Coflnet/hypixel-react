import { useEffect, useRef } from 'react'
import { isUsableStoredToken } from '../../utils/LoginTokenUtils'
import { trackPremiumFunnelEvent } from '../../utils/PremiumTracking'

export type AccountState = 'signed_out' | 'terms_needed' | 'terms_unavailable' | 'free' | 'premium'

export interface AccountSnapshot {
    isLoggedIn: boolean
    isLoading: boolean
    /** undefined until the account's products are known */
    hasPremium?: boolean
    termsStatus?: { canStartNewContract?: boolean }
    /** a stored login the page is about to use; the visitor is not signed out then */
    hasStoredLogin: boolean
}

/** what the visitor can do on /premium, undefined while that is not known yet */
export function getAccountState(account: AccountSnapshot): AccountState | undefined {
    if (!account.isLoggedIn) return account.hasStoredLogin ? undefined : 'signed_out'
    if (account.isLoading || account.hasPremium === undefined) return undefined
    // owners see the management of their plan instead of the purchase wizard
    if (account.hasPremium) return 'premium'
    if (!account.termsStatus) return 'terms_unavailable'
    return account.termsStatus.canStartNewContract === true ? 'free' : 'terms_needed'
}

/**
 * Reports the visitor's account state and every change of it, which also shows the steps in between: `signed_out` followed by
 * another state is a completed login, `terms_needed` followed by `free` are accepted terms.
 */
export function useTrackAccountState({ isLoggedIn, isLoading, hasPremium, termsStatus }: Omit<AccountSnapshot, 'hasStoredLogin'>) {
    const reported = useRef<AccountState | undefined>(undefined)
    useEffect(() => {
        const state = getAccountState({ isLoggedIn, isLoading, hasPremium, termsStatus, hasStoredLogin: isUsableStoredToken(localStorage.getItem('googleId')) })
        if (!state || state === reported.current) return
        reported.current = state
        trackPremiumFunnelEvent('account state', { state })
    }, [isLoggedIn, isLoading, hasPremium, termsStatus])
}
