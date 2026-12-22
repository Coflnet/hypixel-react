'use client'
import { skipToken, useQuery } from '@tanstack/react-query'
import { Button, Table } from 'react-bootstrap'
import { getApiPremiumPayments } from '../../api/_generated/skyApi'
import type { PaymentAttemptStatus } from '../../api/_generated/skyApi.schemas'
import { useGoogleToken } from '../../hooks/useGoogleToken'
import { getAttemptOutcome, getAttemptText, getPaymentMethodLink, getStateLabel } from '../../utils/PaymentAttempts'
import { parseServerTime } from '../../utils/PaymentConfirmation'
import { getPlaySubscriptionLabel } from '../../utils/PlaySubscriptions'
import { PREMIUM_TYPES } from '../../utils/PremiumTypeUtils'
import { formatMoney } from '../../utils/PricingUtils'
import { CopyableReference, SupportContacts } from '../Premium/PaymentConfirmation/PaymentFailureDetails'

async function loadRecentPayments(token: string, signal: AbortSignal) {
    const response = await getApiPremiumPayments({ limit: 10 }, { headers: { GoogleToken: token }, signal })
    if (response.status >= 500 && response.status < 600) throw new Error('Recent payments could not be loaded.')
    if (response.status !== 200 || !Array.isArray(response.data)) return null
    return response.data
}

function getProductName(slug: PaymentAttemptStatus['productSlug']) {
    if (!slug) return '—'
    const [productId] = slug.split('-', 1)
    if (productId === 'l_premium' || productId === 'l_prem_plus') return getPlaySubscriptionLabel(productId)
    if (/^(?:s|p|l|c|ps)_cc_\d+$/.test(productId)) return 'CoflCoins'
    return PREMIUM_TYPES.find(type => type.productId === productId)?.label ?? slug
}

function formatAmount(amount: PaymentAttemptStatus['amount'], currency: PaymentAttemptStatus['currency']) {
    if (amount == null) return '—'
    return currency ? formatMoney(amount, currency.toUpperCase()) : String(amount)
}

function formatDate(value: string) {
    const time = parseServerTime(value)
    return Number.isNaN(time) ? '—' : new Date(time).toLocaleString()
}

function RenewalHelp({ provider }: Pick<PaymentAttemptStatus, 'provider'>) {
    const link = getPaymentMethodLink(provider)
    if (link) {
        return (
            <a href={link.href} target="_blank" rel="noreferrer" data-testid="payment-manage-link">
                {link.label}
            </a>
        )
    }
    return (
        <span data-testid="payment-manage-link">
            To update the payment method, contact us on <SupportContacts />.
        </span>
    )
}

function FailureDetails({ attempt }: { attempt: PaymentAttemptStatus }) {
    const outcome = getAttemptOutcome(attempt.state)
    if (outcome !== 'rejected' && outcome !== 'refund') return null
    const { message, hint } = getAttemptText(attempt)
    return (
        <div className="small">
            <div>{message} {hint}</div>
            {attempt.reference && <div>Reference <CopyableReference reference={attempt.reference} /></div>}
            {attempt.kind === 'SubscriptionRenewal' && attempt.state === 'Failed' && <RenewalHelp provider={attempt.provider} />}
        </div>
    )
}

function PaymentRow({ attempt }: { attempt: PaymentAttemptStatus }) {
    return (
        <tr data-testid="recent-payment">
            <td>{formatDate(attempt.createdAt)}</td>
            <td>{getProductName(attempt.productSlug)}</td>
            <td>{formatAmount(attempt.amount, attempt.currency)}</td>
            <td>
                {getStateLabel(attempt.state)}
                <FailureDetails attempt={attempt} />
            </td>
        </tr>
    )
}

function PaymentHistory({ attempts }: { attempts: PaymentAttemptStatus[] }) {
    if (!attempts.length) return <p>No payments in the last 30 days.</p>
    return (
        <Table size="sm" responsive data-testid="recent-payments">
            <thead>
                <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Product</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Status</th>
                </tr>
            </thead>
            <tbody>
                {attempts.map(attempt => (
                    <PaymentRow key={`${attempt.provider}-${attempt.reference}-${attempt.createdAt}`} attempt={attempt} />
                ))}
            </tbody>
        </Table>
    )
}

export default function RecentPayments() {
    const token = useGoogleToken()
    const { data, isError, refetch } = useQuery({
        queryKey: ['recentPayments', token],
        queryFn: token ? ({ signal }) => loadRecentPayments(token, signal) : skipToken,
        retry: false
    })

    if (!data && !isError) return null
    return (
        <section aria-labelledby="recent-payments-heading">
            <h3 id="recent-payments-heading" className="h6">Recent payments</h3>
            {isError && (
                <p>
                    Recent payments could not be loaded.{' '}
                    <Button type="button" variant="link" className="p-0" onClick={() => void refetch()}>
                        Try again
                    </Button>
                </p>
            )}
            {!isError && data && <PaymentHistory attempts={data} />}
        </section>
    )
}
