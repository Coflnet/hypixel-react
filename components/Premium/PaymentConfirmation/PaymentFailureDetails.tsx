'use client'
import Link from 'next/link'
import { CopyButton } from '../../CopyButton/CopyButton'
import type { FailureText } from '../../../utils/PaymentAttempts'

const DISCORD_URL = 'https://discord.gg/wvKXfTgCfb'
const SUPPORT_EMAIL = 'support@coflnet.com'

/** the id of a payment to quote to support, with a button to copy it */
export function CopyableReference({ reference }: { reference: string }) {
    return (
        <span className="text-nowrap">
            <code data-testid="payment-reference">{reference}</code>{' '}
            <CopyButton copyValue={reference} buttonVariant="outline-secondary" buttonClass="btn-sm py-0 px-1" />
        </span>
    )
}

export function SupportContacts() {
    return (
        <>
            <a href={DISCORD_URL} target="_blank" rel="noreferrer">
                Discord
            </a>{' '}
            or at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </>
    )
}

export function SupportLinks({ reference }: { reference: string | null }) {
    return (
        <p data-testid="payment-support">
            If you think this is a mistake, please reach out to us on{' '}
            <SupportContacts />
            {reference ? (
                <>
                    {' '}
                    and quote the reference <CopyableReference reference={reference} />
                </>
            ) : null}
            .
        </p>
    )
}

/** why a payment did not go through, in the words of the failure reason */
export function FailureReason({ text }: { text: FailureText }) {
    return (
        <p data-testid="payment-rejected">
            {text.message} {text.hint}
        </p>
    )
}

export function TryAgainLink({ children }: { children: string }) {
    return (
        <Link href="/premium" className="btn btn-primary" data-testid="payment-try-again">
            {children}
        </Link>
    )
}
