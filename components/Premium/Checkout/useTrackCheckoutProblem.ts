import { useEffect } from 'react'
import { CheckoutProblem, trackPremiumFunnelEvent } from '../../../utils/PremiumTracking'

/** reports a problem the purchase wizard shows while `isShown`, once per appearance and product (unknown before the checkout) */
export function useTrackCheckoutProblem(reason: CheckoutProblem, isShown: boolean, product?: string | null) {
    useEffect(() => {
        if (isShown) trackPremiumFunnelEvent('checkout problem', { reason, product })
    }, [reason, isShown, product])
}
