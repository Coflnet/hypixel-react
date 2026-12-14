'use client'
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { useQuery, type Query } from '@tanstack/react-query'
import { getApiPremiumPaymentsReference, getApiPremiumTransactions } from '../../../api/_generated/skyApi'
import { useGoogleToken } from '../../../hooks/useGoogleToken'
import type { PlaySubscriptionSlug } from '../../../utils/PlaySubscriptions'
import {
    RETURNED_AT_PARAM,
    SLOW_CONFIRMATION_MS,
    getAttemptReference,
    getCreditKeys,
    getPollDelay,
    getPurchaseReturn,
    getServerNow,
    getServerReturnedAt
} from '../../../utils/PaymentConfirmation'
import { keepsPolling } from '../../../utils/PaymentAttempts'
import { lookUpAttempt, lookUpCredit, type LookupData } from '../../../utils/PaymentLookup'
import { refreshPremiumProducts } from '../PaymentStatusRefresh'

/** what an account's first lookup found: later lookups only accept a credit that is not among its `keys` */
interface FirstLookup {
    token: string
    returnedAt: number
    keys: string[]
}

const subscribeToNothing = () => () => {}

/** false on the server and while hydrating, so the first render matches the server's */
function useHydrated(): boolean {
    return useSyncExternalStore(
        subscribeToNothing,
        () => true,
        () => false
    )
}

/** keeps the server time of the return in the url (not on the device), so a reload still recognises a credit booked before it */
function writeReturnedAt(returnedAt: number) {
    const url = new URL(window.location.href)
    if (url.searchParams.get(RETURNED_AT_PARAM) === String(returnedAt)) return
    url.searchParams.set(RETURNED_AT_PARAM, String(returnedAt))
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}

function useReturnedAtInUrl(returnedAt: number | null | undefined) {
    useEffect(() => {
        if (returnedAt) writeReturnedAt(returnedAt)
    }, [returnedAt])
}

/** when the page loaded on the device's clock; null on the server */
function useLoadedAt(): number | null {
    const [loadedAt] = useState(() => (typeof window === 'undefined' ? null : Date.now()))
    return loadedAt
}

/** whether `deadline` (ms) has passed; false while it is null */
function useHasPassed(deadline: number | null): boolean {
    const [passed, setPassed] = useState(false)
    useEffect(() => {
        if (deadline === null) return
        const timer = window.setTimeout(() => setPassed(true), Math.max(0, deadline - Date.now()))
        return () => window.clearTimeout(timer)
    }, [deadline])
    return passed
}

/** the server time of the return, read off the response's Date header (the API is same-origin) so a wrong device clock does not matter */
function getReturnedAt(headers: Headers, loadedAt: number): number {
    const deviceNow = Date.now()
    const serverNow = getServerNow(headers.get('date'), deviceNow)
    return getServerReturnedAt(new URLSearchParams(window.location.search).get(RETURNED_AT_PARAM), loadedAt, serverNow, deviceNow)
}

async function lookUpPaymentReference(reference: string, options: RequestInit, loadedAt: number, knownReturnedAt?: number) {
    const response = await getApiPremiumPaymentsReference(reference, options).catch(error => {
        if (reference.startsWith('cs_') || options.signal?.aborted) throw error
        return null
    })
    if (!response) return null
    return lookUpAttempt(response, reference, knownReturnedAt ?? getReturnedAt(response.headers, loadedAt))
}

async function lookUpPurchase(
    token: string,
    reference: string | null,
    loadedAt: number,
    first: RefObject<FirstLookup | null>,
    signal: AbortSignal,
    playSubscription?: PlaySubscriptionSlug
): Promise<LookupData> {
    const options = { headers: { GoogleToken: token }, signal }
    const known = first.current?.token === token ? first.current : null
    if (reference) {
        const attempt = await lookUpPaymentReference(reference, options, loadedAt, known?.returnedAt)
        if (attempt) return attempt
    }

    const response = await getApiPremiumTransactions(options)
    const returnedAt = known?.returnedAt ?? getReturnedAt(response.headers, loadedAt)
    const purchase = getPurchaseReturn(window.location.search)
    if (!known && response.status === 200 && Array.isArray(response.data)) {
        first.current = { token, returnedAt, keys: getCreditKeys(response.data) }
    }
    return lookUpCredit(response, { returnedAt, baseline: known?.keys ?? null, purchase, playSubscription })
}

function isWaiting(query: Query<LookupData, Error, LookupData, readonly unknown[]>): boolean {
    const data = query.state.data
    return keepsPolling(data?.status, data?.rejection?.final)
}

/** polls the checkout or account with backoff while waiting; stops once confirmed, finally rejected, logged out or the page is left */
function usePurchaseLookup(token: string | null, reference: string | null, loadedAt: number | null, playSubscription?: PlaySubscriptionSlug) {
    const first = useRef<FirstLookup | null>(null)
    return useQuery({
        queryKey: ['paymentConfirmation', token, reference, loadedAt, playSubscription],
        queryFn: async ({ signal }) => {
            const result = await lookUpPurchase(token!, reference, loadedAt!, first, signal, playSubscription)
            if (result.status === 'confirmed') await refreshPremiumProducts().catch(() => {})
            return result
        },
        enabled: !!token && loadedAt !== null,
        staleTime: 0,
        retry: false,
        refetchInterval: query => (isWaiting(query) ? getPollDelay(Date.now() - loadedAt!) : false),
        refetchOnWindowFocus: query => isWaiting(query)
    })
}

export function usePaymentConfirmation(playSubscription?: PlaySubscriptionSlug) {
    const hydrated = useHydrated()
    const token = useGoogleToken()
    const loadedAt = useLoadedAt()
    const reference = hydrated ? getAttemptReference(window.location.search, window.location.hash) : null
    const lookup = usePurchaseLookup(token, reference, loadedAt, playSubscription)
    useReturnedAtInUrl(lookup.data?.returnedAt)
    const status = hydrated && !token ? 'loggedOut' : lookup.data?.status ?? 'waiting'
    const slow = useHasPassed(loadedAt === null ? null : loadedAt + SLOW_CONFIRMATION_MS)
    return {
        status,
        rejection: lookup.data?.rejection,
        actionRequired: lookup.data?.actionRequired,
        slow,
        reference,
        recheck: () => void lookup.refetch()
    }
}
