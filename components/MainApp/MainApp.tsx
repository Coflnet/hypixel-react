'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { useMatomo } from '@jonkoops/matomo-tracker-react'
import CookieConsent from 'react-cookie-consent'
import { ToastContainer, toast } from 'react-toastify'
import { OfflineBanner } from '../OfflineBanner/OfflineBanner'
import registerNotificationCallback from '../../utils/NotificationUtils'
import { getURLSearchParam } from '../../utils/Parser/URLParser'
import Cookies from 'js-cookie'
import { Button, Modal } from 'react-bootstrap'
import ReloadDialog from '../ReloadDialog/ReloadDialog'
import { startMigrations } from '../../migrations/MigrationUtils'
import { v4 as generateUUID } from 'uuid'
import { isClientSideRendering } from '../../utils/SSRUtils'
import { usePathname, useRouter } from 'next/navigation'
import Sidebar from '../NavBar/Sidebar'
import { NavProvider } from '../NavBar/NavContext'
import '../../styles/bootstrap-react.min.css'
import '../../styles/bootstrap-dark.min.css'
import '../../styles/globals.css'
import TopLoadingAnimation from '../TopLoader/TopLoadingAnimation'
import GlobalSearchShortcut from '../Search/GlobalSearchShortcut'
import { initCoflCoinManager } from '../../utils/CoflCoinsUtils'
import properties from '../../properties'
import { isStaleChunkError, recoverFromStaleChunks } from '../../utils/StaleChunkUtils'
import { claimReloadFeedbackToast, getReloadFeedbackPrompt, isReloadNavigation, ReloadFeedbackToast } from '../../utils/ReloadFeedbackUtils'
import SiteFooter from '../SiteFooter/SiteFooter'

initCoflCoinManager()

function hasGlobalPrivacyControl() {
    if (typeof navigator === 'undefined') {
        return false
    }

    return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

export function MainApp(props: { children: ReactNode }) {
    const [showRefreshFeedbackDialog, setShowRefreshFeedbackDialog] = useState(false)
    const [hasNitroCMP, setHasNitroCMP] = useState(false)
    const [privacySignal, setPrivacySignal] = useState<boolean | null>(null)
    const { trackPageView, pushInstruction } = useMatomo()
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        window.addEventListener('error', function (event) {
            // Handle hydration errors (React error #418)
            if (event.message?.includes('#418') || event.message?.includes('Hydration') || event.message?.includes('hydrat')) {
                sessionStorage.setItem('hydrationErrorDetected', 'true')
                // Don't auto-reload for hydration errors - let the banner handle it
                return
            }

            if (isStaleChunkError(event.error)) {
                if (!recoverFromStaleChunks()) {
                    alert('There is something wrong with the website-chunks. Please try Control + F5 to hard refresh the page.')
                }
            }
        })
    }, [])

    useEffect(() => {
        window.sessionStorage.setItem('sessionId', generateUUID())
        checkForReload()
        startMigrations()
    }, [])

    useEffect(() => {
        // `requireConsent` is set when the Matomo instance is created (Providers.tsx), before any event; pushing it
        // again here made Matomo log "registered more than once"
        const hasGpc = hasGlobalPrivacyControl()
        setPrivacySignal(hasGpc)

        if (hasGpc) {
            pushInstruction('forgetConsentGiven')
            pushInstruction('optUserOut')
            Cookies.set('nonEssentialCookiesAllowed', 'false')
            Cookies.set('CCPAOPTOUT', '1')
        }

        // check for tracking of old users
        const cookie = Cookies.get('nonEssentialCookiesAllowed')
        if (!hasGpc && cookie === 'true') {
            pushInstruction('rememberConsentGiven')
        }

        const refId = getURLSearchParam('refId')
        if (refId) {
            window.refId = refId
        }

        registerNotificationCallback(router)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        function onNitroOptOut() {
            try {
                pushInstruction('forgetConsentGiven')
                pushInstruction('optUserOut')
                Cookies.set('nonEssentialCookiesAllowed', 'false')
            } catch { /* Optional consent integrations must not interrupt the app. */ }
        }

        window.addEventListener('nitro.optout', onNitroOptOut as EventListener)
        return () => window.removeEventListener('nitro.optout', onNitroOptOut as EventListener)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        function onNitroOptIn() {
            try {
                if (hasGlobalPrivacyControl()) {
                    pushInstruction('forgetConsentGiven')
                    pushInstruction('optUserOut')
                    Cookies.set('nonEssentialCookiesAllowed', 'false')
                    Cookies.set('CCPAOPTOUT', '1')
                    window.nitroAds?.queue?.push(['addUserToken', ['optout']])
                    return
                }

                pushInstruction('forgetUserOptOut')
                pushInstruction('rememberConsentGiven')
                Cookies.set('nonEssentialCookiesAllowed', 'true')
            } catch { /* Optional consent integrations must not interrupt the app. */ }
        }

        window.addEventListener('nitro.optin', onNitroOptIn as EventListener)
        return () => window.removeEventListener('nitro.optin', onNitroOptIn as EventListener)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        function checkNitroCMP() {
            try {
                const banner = document.querySelector('#ncmp__tool .ncmp__banner')
                
                setHasNitroCMP(!!banner)
            } catch {
                setHasNitroCMP(false)
            }
        }

        
        checkNitroCMP()

        const obs = new MutationObserver(() => checkNitroCMP())
        obs.observe(document.body, { childList: true, subtree: true })
        window.addEventListener('nitro.cmp.ready', checkNitroCMP as EventListener)

        return () => {
            obs.disconnect()
            window.removeEventListener('nitro.cmp.ready', checkNitroCMP as EventListener)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (privacySignal === false) {
            trackPageView({})
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [privacySignal, isClientSideRendering() ? document.title : null])

    function checkForReload() {
        const prompt = getReloadFeedbackPrompt(isReloadNavigation(window.performance), Date.now(), localStorage, sessionStorage)
        if (!prompt) {
            return
        }
        setTimeout(() => {
            // the cooldown starts only now: a reload within this second must not use it up without a toast
            if (claimReloadFeedbackToast(Date.now(), localStorage)) {
                showReloadFeedbackToast(prompt)
            }
        }, 1000)
    }

    function showReloadFeedbackToast(prompt: ReloadFeedbackToast) {
        const toastId = toast.info(
            <div>
                <span>{prompt.text}</span>
                <Button
                    size="sm"
                    variant="light"
                    style={{ marginLeft: '10px' }}
                    onClick={() => {
                        toast.dismiss(toastId)
                        setShowRefreshFeedbackDialog(true)
                    }}
                >
                    {prompt.buttonLabel}
                </Button>
            </div>,
            { autoClose: prompt.autoCloseMs, role: 'status' }
        )
    }

    function setTrackingAllowed() {
        if (hasGlobalPrivacyControl()) {
            return
        }
        pushInstruction('forgetUserOptOut')
        pushInstruction('rememberConsentGiven')
        trackPageView({})
    }

    const refreshFeedbackDialog = (
        <Modal
            size={'lg'}
            show={showRefreshFeedbackDialog}
            onHide={() => {
                setShowRefreshFeedbackDialog(false)
            }}
        >
            <Modal.Header closeButton>
                <Modal.Title>Has an error occured?</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <ReloadDialog
                    onClose={() => {
                        setShowRefreshFeedbackDialog(false)
                    }}
                />
            </Modal.Body>
        </Modal>
    )

    return (
        <>
            <OfflineBanner />
            <TopLoadingAnimation />
            <GlobalSearchShortcut />
            <NavProvider>
                {pathname !== '/oauth/authorize' && pathname !== '/legal/document' && <Sidebar />}
                <div className="flex-grow-1">{props.children}</div>
                <SiteFooter />
            </NavProvider>
            {!properties.isTestRunner && !hasNitroCMP && privacySignal === false ? (
                <CookieConsent
                    enableDeclineButton
                    declineButtonStyle={{ backgroundColor: 'rgb(65, 65, 65)', borderRadius: '10px', color: 'lightgrey', fontSize: '14px' }}
                    buttonStyle={{ backgroundColor: 'green', borderRadius: '10px', color: 'white', fontSize: '20px' }}
                    contentStyle={{ marginBottom: '0px' }}
                    buttonText="Yes, I understand"
                    declineButtonText="Decline"
                    cookieName="nonEssentialCookiesAllowed"
                    data-nosnippet
                    style={{ paddingLeft: '2vw' }}
                    onAccept={() => {
                        setTrackingAllowed()
                    }}
                >
                    <span data-nosnippet>
                        <p style={{ margin: '0' }}>
                            We use cookies for analytics. By clicking the "Yes, I understand" button, you consent our use of cookies. View our{' '}
                            <a href="https://coflnet.com/privacy" style={{ backgroundColor: 'white', textDecoration: 'none', color: 'black', borderRadius: '3px' }}>
                                Privacy Policy ↗️
                            </a>
                        </p>
                    </span>
                </CookieConsent>
            ) : null}
            {refreshFeedbackDialog}
            <ToastContainer theme={'colored'} stacked />
        </>
    )
}
