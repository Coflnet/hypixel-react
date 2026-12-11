'use client'
import { skipToken, useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Alert } from 'react-bootstrap'
import { getApiPremiumPaymentsReference } from '../../../api/_generated/skyApi'
import { useGoogleToken } from '../../../hooks/useGoogleToken'
import { getAttemptText, matchesCheckout } from '../../../utils/PaymentAttempts'
import { getAttemptReference } from '../../../utils/PaymentConfirmation'
import { SupportLinks, TryAgainLink } from './PaymentFailureDetails'

export default function LastPaymentFailure() {
    const token = useGoogleToken()
    const reference = token && getAttemptReference(window.location.search, window.location.hash)
    const { data } = useQuery({
        queryKey: ['canceledPayment', token, reference],
        queryFn: token && reference
            ? ({ signal }) => getApiPremiumPaymentsReference(reference, { headers: { GoogleToken: token }, signal })
            : skipToken,
        staleTime: Infinity,
        retry: false
    })
    const attempt = data?.status === 200 ? data.data : null
    if (!matchesCheckout(attempt, reference) || (attempt.state !== 'Failed' && attempt.state !== 'Expired')) {
        return <p>It seems you decided to not buy premium. We are sorry to hear that. Maybe you will change your mind in the future :)</p>
    }
    const { message, hint } = getAttemptText(attempt)
    return (
        <Alert variant="warning" data-testid="last-payment-failure">
            <p>{message} {hint}</p>
            <SupportLinks reference={reference} />
            <p>Check your <Link href="/account">payment history</Link> before starting another purchase.</p>
            <TryAgainLink>Try again</TryAgainLink>
        </Alert>
    )
}
