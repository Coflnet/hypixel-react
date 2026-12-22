'use client'
import { useState } from 'react'
import api from '../../api/ApiHelper'
import { getLoadingElement } from '../../utils/LoadingUtils'
import { useWasAlreadyLoggedIn } from '../../utils/Hooks'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import { useRouter } from 'next/navigation'
import { AUTO_REDIRECT_FROM_LINKVERTISE_EXPLANATION, LAST_AD_TASK_PROVIDER, getSetting, setSetting } from '../../utils/SettingsUtils'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'

export default function AdTask() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const wasAlreadyLoggedIn = useWasAlreadyLoggedIn()
    const [isRedirecting, setIsRedirecting] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [autoredirect, setAutoRedirect] = useState(!!getSetting(AUTO_REDIRECT_FROM_LINKVERTISE_EXPLANATION))
    const router = useRouter()

    function onLogin() {
        const googleId = sessionStorage.getItem('googleId')
        if (googleId) {
            setIsLoggedIn(true)

            if (autoredirect) {
                loadRedirectLink(getSetting(LAST_AD_TASK_PROVIDER, 'linkvertise'))
            }
        }
    }

    function loadRedirectLink(provider: string) {
        setSetting(LAST_AD_TASK_PROVIDER, provider)
        setIsRedirecting(true)
        setErrorMessage(null)
        api.getLinkvertiseLink(provider)
            .then(link => {
                router.push(link)
            })
            .catch(error => {
                setErrorMessage(error?.message || 'Could not start the task. Please try again later.')
            })
            .finally(() => {
                setIsRedirecting(false)
            })
    }

    function onLoginFail() {
        setIsLoggedIn(false)
    }

    return (
        <>
            <Container className="mt-4">
                <Card className="mb-4">
                    <Card.Header>
                        <Card.Title>What are ad tasks?</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <Card.Text>
                            Linkvertise and LootLabs are services we use to offer our users a way to access the Starter Premium plan for free by completing
                            simple tasks (mostly visiting websites of their partners). Instead of paying with money, you can unlock premium content by following
                            a few steps on the provider's platform. This is a great way for you to enjoy additional features without any direct cost while
                            supporting our website. Both providers grant the same reward, so you can pick whichever one you prefer.
                        </Card.Text>
                    </Card.Body>
                </Card>
                <Card className="mb-4">
                    <Card.Header>
                        <Card.Title>How Does It Work?</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <Card.Text>
                            <ol>
                                <li>
                                    <strong>Click one of the buttons below to get redirected to Linkvertise or LootLabs</strong>
                                </li>
                                <li>
                                    <strong>Follow the steps on the provider's page (on Linkvertise, click the orange "Get Website")</strong>
                                </li>
                                <li>
                                    <strong>Choose one of the presented tasks and complete it (by visiting that website)</strong>
                                </li>
                                <li>
                                    <strong>
                                        After you have completed the task, you get the option to be redirected back to our website and receive 1 hour of Starter
                                        Premium
                                    </strong>
                                </li>
                            </ol>
                        </Card.Text>
                    </Card.Body>
                </Card>
                <p>Thank you for your support and enjoy your premium experience!</p>
            </Container>
            <hr />
            {errorMessage && (
                <Alert variant="danger" dismissible onClose={() => setErrorMessage(null)}>
                    {errorMessage}
                </Alert>
            )}
            {!isLoggedIn && !wasAlreadyLoggedIn && <p>To start an ad task, please login with Google: </p>}
            <GoogleSignIn onAfterLogin={onLogin} onLoginFail={onLoginFail} />
            {isLoggedIn && (
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexDirection: 'row', gap: 10 }}>
                        <Button onClick={() => loadRedirectLink('linkvertise')}>Get redirected to Linkvertise</Button>
                        <Button variant="secondary" onClick={() => loadRedirectLink('lootlabs')}>
                            Get redirected to LootLabs
                        </Button>
                    </div>
                    <Form.Group>
                        <Form.Label htmlFor="autoRedirect" style={{ marginRight: 5 }}>
                            Next time automatically redirect to the provider I last used
                        </Form.Label>
                        <Form.Check
                            id="autoRedirect"
                            inline
                            onChange={() => {
                                setSetting(AUTO_REDIRECT_FROM_LINKVERTISE_EXPLANATION, !autoredirect)
                                setAutoRedirect(!autoredirect)
                            }}
                            checked={autoredirect}
                            type="checkbox"
                        />
                    </Form.Group>
                </div>
            )}
            {isRedirecting && getLoadingElement(<span>Redirecting...</span>)}
        </>
    )
}
