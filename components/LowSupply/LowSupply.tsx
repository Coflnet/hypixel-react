'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Button } from 'react-bootstrap'
import api from '../../api/ApiHelper'
import { getGoogleToken } from '../../api/NotificationApi'
import type { GeneratedApiError } from '../../utils/GeneratedApiResponseUtils'
import { getLoadingElement } from '../../utils/LoadingUtils'
import LowSupplyList from '../LowSupplyList/LowSupplyList'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'

type View =
    | { kind: 'signedOut' | 'loading' | 'premiumRequired' | 'invalidToken' }
    | { kind: 'error'; message: string }
    | { kind: 'ready'; items: LowSupplyItem[] }

export default function LowSupply() {
    const [view, setView] = useState<View>({ kind: 'signedOut' })
    const request = useRef<AbortController | null>(null)

    useEffect(() => () => request.current?.abort(), [])

    async function loadItems(token: string) {
        request.current?.abort()
        const controller = new AbortController()
        request.current = controller
        setView({ kind: 'loading' })
        try {
            const items = await api.getLowSupplyItems(token, controller.signal)
            if (!controller.signal.aborted) setView({ kind: 'ready', items })
        } catch (error) {
            if (controller.signal.aborted) return
            const apiError = error as GeneratedApiError
            if (apiError.status === 401) setView({ kind: 'invalidToken' })
            else if (apiError.slug === 'premium_required') setView({ kind: 'premiumRequired' })
            else setView({ kind: 'error', message: apiError.status ? apiError.message : 'Low-supply items could not be loaded.' })
        }
    }

    function reset(kind: 'signedOut' | 'loading') {
        request.current?.abort()
        setView({ kind })
    }

    function retry() {
        const token = getGoogleToken()
        if (token) void loadItems(token)
        else reset('signedOut')
    }

    return (
        <>
            {view.kind === 'loading' && getLoadingElement()}
            {view.kind === 'signedOut' && <p>Sign in with a Premium or Premium+ account to view low-supply items.</p>}
            {view.kind === 'invalidToken' && <p>Your sign-in has expired. Sign out and sign in again to view low-supply items.</p>}
            {view.kind === 'premiumRequired' && (
                <p>
                    Low-supply items require <Link href="/premium">Premium or Premium+</Link>.
                </p>
            )}
            {view.kind === 'error' && (
                <div role="alert">
                    <p>{view.message}</p>
                    <Button variant="outline-secondary" onClick={retry}>
                        Try again
                    </Button>
                </div>
            )}
            {view.kind === 'ready' && (
                <div>
                    <p>These are low supply items. Strong price fluctuations may occur.</p>
                    <LowSupplyList lowSupplyItems={view.items} />
                </div>
            )}
            <GoogleSignIn onLoginStart={() => reset('loading')} onAuthenticated={loadItems} onLoginFail={() => reset('signedOut')} />
        </>
    )
}
