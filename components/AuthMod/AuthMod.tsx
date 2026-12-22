'use client'

import { useEffect, useState } from 'react'
import { getURLSearchParam } from '../../utils/Parser/URLParser'
import api from '../../api/ApiHelper'
import Link from 'next/link'
import { Button } from 'react-bootstrap'
import { getLoadingElement } from '../../utils/LoadingUtils'
import { CredentialResponse, GoogleLogin } from '@react-oauth/google'

export default function AuthMod() {
    const [conId] = useState(getURLSearchParam('conId'))
    const [loginId] = useState(getURLSearchParam('loginId'))
    const [status, setStatus] = useState<'idle' | 'pending' | 'confirm' | 'authorized' | 'failed'>('idle')
    const [pendingToken, setPendingToken] = useState<string>()
    const [isSSR, setIsSSR] = useState(true)

    useEffect(() => {
        setIsSSR(false)
    }, [])

    async function authenticate(googleToken: string, confirmed = false) {
        if (!conId) return
        setStatus('pending')
        setPendingToken(undefined)
        try {
            const result = await api.authenticateModConnection(conId, googleToken, loginId, confirmed)
            if (result === 'confirmationRequired') {
                setPendingToken(googleToken)
                setStatus('confirm')
            } else {
                setStatus('authorized')
            }
        } catch {
            setStatus('failed')
        }
    }

    function onLogin(response: CredentialResponse) {
        if (response.credential) void authenticate(response.credential)
        else setStatus('failed')
    }
    return (
        <>
            {!isSSR ? (
                <div>
                    {status === 'authorized' ? (
                        <div>
                            <p style={{ color: '#40ff00' }}>Your Connection is now authorized</p>
                            <hr />
                            <p>Now that the mod is connected with the website you can change the filters/settings here:</p>
                            <Link href="/flipper" className="disableLinkStyle">
                                <Button>To the Flipper</Button>
                            </Link>
                        </div>
                    ) : null}
                    {status === 'pending' ? getLoadingElement(<p>Authorizing connection...</p>) : null}
                    {status === 'confirm' && pendingToken ? (
                        <div>
                            <p>We could not match this browser’s IP address to the mod’s. Continuing gives that mod access to your Coflnet account.</p>
                            <p>Only continue if you opened this link from your own Minecraft session.</p>
                            <Button onClick={() => void authenticate(pendingToken, true)}>Authorize my mod</Button>{' '}
                            <Button variant="secondary" onClick={() => {
                                setPendingToken(undefined)
                                setStatus('idle')
                            }}>Cancel</Button>
                        </div>
                    ) : null}
                    {status === 'failed' ? <p>Authentication failed. <Button onClick={() => setStatus('idle')}>Try again</Button></p> : null}
                    {conId === null ? <p>This is an invalid link. There is no connection id present.</p> : null}
                </div>
            ) : null}
            {!isSSR && status === 'idle' && conId ? (
                <>
                    <p>Please log in to authenticate for the mod usage:</p>
                    <div style={{ width: '250px', colorScheme: 'light', marginBottom: '15px' }}>
                        <GoogleLogin
                            onSuccess={onLogin}
                            onError={() => setStatus('failed')}
                            theme={'filled_blue'}
                            size={'large'}
                        />
                    </div>
                </>
            ) : null}
        </>
    )
}
