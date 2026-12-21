'use client'

import { useEffect, useState } from 'react'
import { Alert, Button, Card, Container } from 'react-bootstrap'
import GoogleSignIn from '../../../components/GoogleSignIn/GoogleSignIn'
import { userFromToken } from '../../../utils/LoginTokenUtils'

// Public clients, including local MCP tools, intentionally connect without registration.
interface App {
    redirect_uri: string
    scope: 'read' | 'read write'
    request: string
}

export default function Authorize() {
    const [app, setApp] = useState<App>()
    const [login, setLogin] = useState<string>()
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const destination = app && new URL(app.redirect_uri)
    const writeAccess = app?.scope === 'read write'

    useEffect(() => {
        const abort = new AbortController()
        const params = new URLSearchParams(location.search)
        params.delete('approved')
        const request = params.toString()
        fetch('/api/oauth/client', { method: 'POST', body: params, signal: abort.signal })
            .then(async response => {
                if (!response.ok) throw new Error()
                const verifiedApp = await response.json()
                if (!abort.signal.aborted) setApp({ ...verifiedApp, request })
            })
            .catch(() => {
                if (!abort.signal.aborted) setError('This connection request is invalid or could not be checked. Try again or restart from the app.')
            })
        return () => abort.abort()
    }, [])

    function cancel() {
        if (!app) return
        const callback = new URL(app.redirect_uri)
        callback.searchParams.set('error', 'access_denied')
        callback.searchParams.set('state', new URLSearchParams(app.request).get('state')!)
        location.replace(callback.href)
    }

    async function approve() {
        if (!app || !login || busy) return
        setBusy(true)
        setError('')
        try {
            const body = new URLSearchParams(app.request)
            body.set('approved', 'true')
            const response = await fetch('/api/oauth/authorize', { method: 'POST', body, headers: { Authorization: 'Bearer ' + login } })
            if (response.status === 401) {
                setLogin(undefined)
                setError('Your sign-in expired. Sign in again to continue.')
                return
            }
            if (!response.ok) throw new Error()
            location.replace((await response.json()).redirect_uri)
        } catch {
            setError('We could not complete authorization. Try again or cancel to return to the app.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <Container className="py-5" style={{ maxWidth: 560 }}>
            <Card body>
                <h1 className="h3">Connect an app to SkyCofl</h1>
                {error && <Alert variant="warning">{error}</Alert>}
                {!app && (error ? <Button onClick={() => location.reload()}>Retry</Button> : <p role="status">Checking connection request…</p>)}
                {app && destination && (
                    <>
                        <p>
                            This app is requesting access for <strong>24 hours</strong>. Its identity is unverified.
                        </p>
                        <p className="text-break">
                            {destination.protocol === 'http:' ? 'Local callback on this device' : 'HTTPS callback'} at <strong>{destination.host}</strong>
                            <br />
                            <strong>{app.redirect_uri}</strong>
                        </p>
                        <p>
                            <strong>{writeAccess ? 'Read and write' : 'Read only'}</strong>. The app can read account data and transaction history.
                        </p>
                        {writeAccess && (
                            <ul>
                                <li>Change settings and manage notifications and trades</li>
                                <li>Send permitted commands through your connected Minecraft mod</li>
                                <li>Claim benefits and assign paid slots to other users</li>
                                <li>Start checkout and manage subscriptions, including cancellation</li>
                            </ul>
                        )}
                        <p>Approve only if you recognize the callback and started the connection.</p>
                        {login ? (
                            <p>
                                Signed in as <strong>{userFromToken(login)}</strong>
                            </p>
                        ) : (
                            <p>Sign in with Google to confirm which account to share.</p>
                        )}
                        <div className="d-flex gap-2">
                            <Button variant="outline-secondary" disabled={busy} onClick={cancel}>
                                Cancel
                            </Button>
                            {login ? (
                                <Button disabled={busy} onClick={approve}>
                                    {busy ? 'Connecting…' : 'Allow access for 24 hours'}
                                </Button>
                            ) : (
                                <GoogleSignIn onFreshSignIn={setLogin} />
                            )}
                        </div>
                    </>
                )}
            </Card>
        </Container>
    )
}
