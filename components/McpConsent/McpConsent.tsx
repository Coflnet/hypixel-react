'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { decideMcpConsent, getMcpConsentRequest, getMcpSettings, McpApiError, McpConsentRequest } from '../../api/mcpApi'
import { McpBlockedNotice } from '../AccountDetails/McpSettings/McpSettings'
import { getLoadingElement } from '../../utils/LoadingUtils'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'

/**
 * Consent page of the MCP OAuth login: an AI app (Claude, ChatGPT, Cursor ...) sent the user here to connect to their account.
 * The user logs in, picks what the app may see and change and is sent back to the app.
 */
export default function McpConsent() {
    const [requestId, setRequestId] = useState<string | null>(null)
    const [request, setRequest] = useState<McpConsentRequest>()
    const [loadError, setLoadError] = useState<string>()
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [groups, setGroups] = useState<string[]>([])
    const [isSending, setIsSending] = useState(false)
    const [decideError, setDecideError] = useState<McpApiError>()
    // why this account can't connect apps (no Premium, terms not accepted), checked after the login
    const [blocked, setBlocked] = useState<string | null>()

    function onLogin() {
        setIsLoggedIn(true)
        getMcpSettings()
            .then(settings => setBlocked(settings.blocked))
            // the consent call checks again, so a failed lookup just doesn't show the notice early
            .catch(() => setBlocked(null))
    }

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const error = params.get('error')
        if (error) {
            setLoadError(params.get('message') || error)
            return
        }
        const id = params.get('request')
        setRequestId(id)
        if (!id) {
            setLoadError('This link is incomplete. Start connecting again from the AI app.')
            return
        }
        getMcpConsentRequest(id)
            .then(setRequest)
            .catch((e: McpApiError) => setLoadError(e.message))
    }, [])

    async function decide(approve: boolean) {
        if (!requestId) return
        setIsSending(true)
        setDecideError(undefined)
        try {
            window.location.href = await decideMcpConsent(requestId, approve, groups)
        } catch (e) {
            setDecideError(e instanceof McpApiError ? e : new McpApiError('request_failed', 'Something went wrong, please try again.', 0))
            setIsSending(false)
        }
    }

    function toggleGroup(id: string, enabled: boolean) {
        setGroups(current => (enabled ? [...current, id] : current.filter(g => g !== id)))
    }

    if (loadError) {
        return (
            <Alert variant="danger">
                <p>Connecting the app failed: {loadError}</p>
                <p className="mb-0">Go back to the AI app and add the SkyCofl connection again.</p>
            </Alert>
        )
    }
    if (!request) return getLoadingElement(<p>Loading the login request...</p>)

    return (
        <Card style={{ maxWidth: '640px' }}>
            <Card.Body>
                <Card.Title as="h4">
                    <code>{request.redirectHost}</code> wants to connect to your SkyCofl account
                </Card.Title>
                <p className="text-muted">
                    The app calls itself &quot;{request.clientName}&quot;. Any app can choose this name, the address above is what identifies it. Only
                    continue if you just started connecting this app yourself.
                </p>
                <ul>
                    <li>The app can only change notifiers, goals or your flip filter if you allow that below. It can&apos;t do anything in the game.</li>
                    <li>You can change what it may do or disconnect it at any time on your account page.</li>
                </ul>
                {!isLoggedIn ? <p>Log in with the Google account you use on SkyCofl:</p> : null}
                <GoogleSignIn onAfterLogin={onLogin} onLoginFail={() => setIsLoggedIn(false)} />
                {isLoggedIn && blocked ? (
                    <>
                        <div className="mt-3">
                            <McpBlockedNotice blocked={blocked} />
                        </div>
                        <Button variant="outline-light" disabled={isSending} onClick={() => decide(false)}>
                            Cancel and go back to {request.redirectHost}
                        </Button>
                    </>
                ) : null}
                {isLoggedIn && blocked === null ? (
                    <>
                        <h5 className="mt-3">What the app may see and change</h5>
                        <Form>
                            {request.groups.map(group => (
                                <Form.Check
                                    key={group.id}
                                    id={`mcp-group-${group.id}`}
                                    type="checkbox"
                                    className="mb-2"
                                    disabled={group.alwaysOn || isSending}
                                    checked={group.alwaysOn || groups.includes(group.id)}
                                    onChange={e => toggleGroup(group.id, e.target.checked)}
                                    label={
                                        <span>
                                            <b>{group.name}</b>
                                            <br />
                                            <small className="text-muted">{group.description}</small>
                                        </span>
                                    }
                                />
                            ))}
                        </Form>
                        {decideError ? (
                            <Alert variant="danger" className="mt-3">
                                {decideError.message}{' '}
                                {decideError.slug === 'premium_required' ? <Link href="/premium">See Premium</Link> : null}
                            </Alert>
                        ) : null}
                        <div className="d-flex gap-2 mt-3">
                            <Button variant="success" disabled={isSending} onClick={() => decide(true)}>
                                Allow
                            </Button>
                            <Button variant="outline-light" disabled={isSending} onClick={() => decide(false)}>
                                Deny
                            </Button>
                        </div>
                        <p className="text-muted mt-3 mb-0">
                            <small>After this you are sent back to {request.redirectHost}.</small>
                        </p>
                    </>
                ) : null}
            </Card.Body>
        </Card>
    )
}
