'use client'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { Button, Spinner } from 'react-bootstrap'
import Confetti from '../../Confetti/Confetti'
import GoogleSignIn from '../../GoogleSignIn/GoogleSignIn'
import NavBar from '../../NavBar/NavBar'
import { usePaymentConfirmation } from './usePaymentConfirmation'
import { usePlaySubscriptionResult } from '../../../hooks/usePlaySubscriptionResult'
import { ACTION_REQUIRED_MESSAGE, type AttemptFailure } from '../../../utils/PaymentAttempts'
import { FailureReason, SupportContacts, TryAgainLink, SupportLinks, CopyableReference } from './PaymentFailureDetails'
import { getPlaySubscriptionLabel, type PlaySubscriptionSlug } from '../../../utils/PlaySubscriptions'

// The success page after a payment provider sent the buyer back: it waits for Payments to confirm the purchase instead of
// claiming success while the provider is still confirming the payment.

function Title({ children, color }: { children: ReactNode; color?: string }) {
    return (
        <h2>
            <NavBar />
            <span style={{ color }}>{children}</span>
        </h2>
    )
}

function SupportHint({ reference }: { reference: string | null }) {
    return (
        <p data-testid="payment-slow">
            Some payment methods take longer to confirm, for example bank transfers or crypto payments. You can keep this page open or come back
            later: your purchase is added to your account automatically once the payment is confirmed. If your Premium isn&apos;t active within a
            few minutes (or your CoflCoins haven&apos;t arrived after your bank transfer or crypto payment went through), please reach out to us on{' '}
            <SupportContacts /> and quote{' '}
            {reference ? (
                <>
                    the reference <CopyableReference reference={reference} />
                </>
            ) : (
                'the email address of your account and the time of your purchase'
            )}
            .
        </p>
    )
}

function Waiting({ slow, actionRequired, reference }: { slow: boolean; actionRequired?: boolean; reference: string | null }) {
    return (
        <>
            <Title>
                <Spinner animation="border" size="sm" aria-hidden="true" /> Waiting for payment confirmation…
            </Title>
            <p>Thank you for your purchase! Your payment provider is confirming the payment. This page updates on its own as soon as it is confirmed.</p>
            {actionRequired ? <p data-testid="payment-action-required">{ACTION_REQUIRED_MESSAGE}</p> : null}
            {slow ? <SupportHint reference={reference} /> : null}
        </>
    )
}

function Confirmed() {
    return (
        <>
            <Title color="lime">Payment confirmed</Title>
            <p>Thank you for your purchase! Your payment is confirmed and your purchase has been added to your account.</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link href="/premium" className="disableLinkStyle">
                    <Button>Go to the Premium page</Button>
                </Link>
                <Link href="/account" className="disableLinkStyle">
                    <Button variant="secondary">Go to your account</Button>
                </Link>
            </div>
            <Confetti recycle={false} />
        </>
    )
}

function Rejected({ rejection, reference }: { rejection: AttemptFailure; reference: string | null }) {
    const title = rejection.refunding ? 'Payment will be refunded' : 'Payment not completed'
    return (
        <>
            <Title color={rejection.final ? 'red' : 'darkorange'}>{rejection.final ? title : 'Payment not completed yet'}</Title>
            <FailureReason text={rejection} />
            {!rejection.final ? (
                <p data-testid="payment-still-watching">
                    <Spinner animation="border" size="sm" aria-hidden="true" /> This page updates if a retry succeeds.
                    Please check your account before paying again.
                </p>
            ) : null}
            <SupportLinks reference={reference} />
            {rejection.canRetry ? (
                <TryAgainLink>{rejection.final ? 'Try again' : 'Start a new purchase instead'}</TryAgainLink>
            ) : (
                <Link href="/account">Go to your account</Link>
            )}
        </>
    )
}

function LoggedOut({ onLogin }: { onLogin(): void }) {
    return (
        <>
            <Title>Thank you for your purchase!</Title>
            <p>Please log in with the account you made the purchase with to see the status of your payment.</p>
            <p>
                The purchase is added to that account as soon as your payment provider confirms the payment. For some payment methods, such as bank
                transfers or crypto payments, this can take longer.
            </p>
            <GoogleSignIn onAfterLogin={onLogin} />
        </>
    )
}

function Confirmation({ playSubscription }: { playSubscription?: PlaySubscriptionSlug }) {
    const { status, rejection, actionRequired, slow, reference, recheck } = usePaymentConfirmation(playSubscription)
    if (status === 'loggedOut') return <LoggedOut onLogin={recheck} />
    if (status === 'confirmed') return <Confirmed />
    if (status === 'rejected' && rejection) return <Rejected rejection={rejection} reference={reference} />
    return <Waiting slow={slow} actionRequired={actionRequired} reference={reference} />
}

export default function PaymentConfirmation() {
    const result = usePlaySubscriptionResult(false)
    return (
        <>
            {result ? <p>{getPlaySubscriptionLabel(result.slug)} subscription through Google Play</p> : null}
            <Confirmation key={result?.slug} playSubscription={result?.slug} />
        </>
    )
}
