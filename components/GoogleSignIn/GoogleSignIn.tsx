'use client'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import api from '../../api/ApiHelper'
import { USER_CHANGED_SLUG, websocketHelper } from '../../api/WebsocketHelper'
import { useMatomo } from '@jonkoops/matomo-tracker-react'
import { useForceUpdate } from '../../utils/Hooks'
import { isClientSideRendering } from '../../utils/SSRUtils'
import { CUSTOM_EVENTS } from '../../api/ApiTypes.d'
import { GoogleLogin } from '@react-oauth/google'
import styles from './GoogleSignIn.module.css'
import { GOOGLE_EMAIL, GOOGLE_NAME, GOOGLE_PROFILE_PICTURE_URL, setSetting } from '../../utils/SettingsUtils'
import { atobUnicode } from '../../utils/Base64Utils'
import { Button, Modal } from 'react-bootstrap'
import AgreementDocumentList from '../Legal/AgreementDocumentList'
import { isTermsReminderPostponed, postponeTermsReminder } from '../../utils/TermsReminderUtils'
import { usePremiumVariant } from '../Premium/PremiumVariantContext'
import { formatEventName } from '../../utils/PremiumTracking'
import { isTokenUnexpired, userFromToken } from '../../utils/LoginTokenUtils'
import { isRefusedTokenError, showSignedOutNotice } from '../../utils/RefusedSessionUtils'

const USER_CHANGED_RELOAD_KEY = 'userChangedReload'
// a closing dialog gives the focus back to the control that opened it; without preventScroll the browser scrolls
// there and undoes a scroll the page made meanwhile (e.g. to the purchase an action continued with)
const RESTORE_FOCUS_WITHOUT_SCROLL = { preventScroll: true }

interface Props {
    onAfterLogin?(): void
    onAuthenticated?(token: string): void
    /** For consent only. Require new Google sign-in and return the site credential after the agreement check. */
    onFreshSignIn?(credential: string): void
    /** the login was rejected (invalid or expired token, failed agreement check); the visitor is logged out */
    onLoginFail?(): void
    onManualLoginClick?(): void
    rerenderFlip?: number
    /**
     * Opens the sign-in dialog from outside, e.g. for an action that needs a signed in account. The dialog shows
     * while this is true or the own "Sign in" button opened it; the parent sets it back to false in
     * `onDialogClose` (dismissed) or `onLoginStart` (Google returned a credential).
     */
    showDialog?: boolean
    /** the visitor closed the sign-in dialog without signing in */
    onDialogClose?(): void
    /** a login has started: with a stored token on mount, or after Google returned a credential */
    onLoginStart?(): void
}

function GoogleSignIn(props: Props) {
    const [wasAlreadyLoggedInThisSession, setWasAlreadyLoggedInThisSession] = useState(
        !props.onFreshSignIn && isClientSideRendering() ? isValidTokenAvailable(localStorage.getItem('googleId')) : false
    )

    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [isSSR, setIsSSR] = useState(true)
    const [showSignInModal, setShowSignInModal] = useState(false)
    const [showTermsModal, setShowTermsModal] = useState(false)
    const [termsStatus, setTermsStatus] = useState<TermsStatus>()
    const [termsLoading, setTermsLoading] = useState(false)
    const [pendingLoginToken, setPendingLoginToken] = useState<string>()
    const rememberedLogin = useRef<string | null>(null)
    const completedLogin = useRef(false)
    const legalLocale = typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'
    const { trackEvent } = useMatomo()
    const premiumVariant = usePremiumVariant()
    const forceUpdate = useForceUpdate()

    useEffect(() => {
        setIsSSR(false)
        if (wasAlreadyLoggedInThisSession) {
            const token = localStorage.getItem('googleId')!
            const userObject = JSON.parse(atobUnicode(token.split('.')[1]))
            setSetting(GOOGLE_EMAIL, userObject.email)
            onLoginSucces(token, false)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (wasAlreadyLoggedInThisSession) {
            setIsLoggedIn(true)
        }
    }, [wasAlreadyLoggedInThisSession])

    useEffect(() => {
        forceUpdate()
        if (!props.onFreshSignIn) setIsLoggedIn(isValidTokenAvailable(localStorage.getItem('googleId')) === true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.rerenderFlip])

    function completeLogin() {
        if (completedLogin.current) return
        completedLogin.current = true
        setShowTermsModal(false)
        document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.GOOGLE_LOGIN))
        props.onAfterLogin?.()
    }

    /** forgets the rejected token and tells the parent, which shows the logged out state again */
    function failLogin() {
        setIsLoggedIn(false)
        setWasAlreadyLoggedInThisSession(false)
        sessionStorage.removeItem('googleId')
        localStorage.removeItem('googleId')
        props.onLoginFail?.()
    }

    // A terms prompt or a pending socket reply can outlive a logout or account change in another tab.
    function superseded(loginToken: string): boolean {
        const current = localStorage.getItem('googleId')
        if (rememberedLogin.current !== loginToken || current === loginToken) return false
        setShowTermsModal(false)
        setPendingLoginToken(undefined)
        const account = userFromToken(loginToken)
        if (current && account && userFromToken(current) === account && isValidTokenAvailable(current)) {
            void requestTermsAcceptance(current, false)
        } else {
            setWasAlreadyLoggedInThisSession(false)
            setIsLoggedIn(false)
            props.onLoginFail?.()
        }
        return true
    }

    async function finishLogin(loginToken: string): Promise<void> {
        if (superseded(loginToken)) return
        setTermsLoading(true)
        try {
            const token = await api.loginWithToken(loginToken)
            if (superseded(loginToken)) return
            localStorage.setItem('googleId', token)
            sessionStorage.setItem('googleId', token)
            sessionStorage.removeItem(USER_CHANGED_RELOAD_KEY)
            const refId = window.refId
            if (refId) api.setRef(refId, 'new-user-100-v1', document.documentElement.lang || navigator.language || 'en')
            props.onAuthenticated?.(token)
            props.onFreshSignIn?.(loginToken)
            completeLogin()
        } catch (error) {
            if (superseded(loginToken)) return
            const slug = error && typeof error === 'object' && 'slug' in error ? error.slug : undefined
            if (slug === USER_CHANGED_SLUG && sessionStorage.getItem(USER_CHANGED_RELOAD_KEY) === null) {
                // The socket is bound to the previously logged in account and components hold that account's state.
                // Store the new token and reload (like onLogout) so the page logs in as the new account on a fresh
                // socket. The marker allows this once; it is cleared by the next successful login.
                sessionStorage.setItem(USER_CHANGED_RELOAD_KEY, '1')
                sessionStorage.setItem('googleId', loginToken)
                localStorage.setItem('googleId', loginToken)
                websocketHelper.disconnect()
                location.reload()
                return
            }
            sessionStorage.removeItem(USER_CHANGED_RELOAD_KEY)
            if (slug === 'terms_acceptance_required') {
                setTermsStatus(status => (status ? { ...status, canContinueWithoutAccepting: false } : status))
                setShowTermsModal(true)
                return
            }
            if (isRefusedTokenError(error)) showSignedOutNotice()
            else toast.error(`An error occoured while trying to sign in with Google. ${error ? slug || JSON.stringify(error) : null}`)
            failLogin()
        } finally {
            setTermsLoading(false)
        }
    }

    async function requestTermsAcceptance(loginToken: string, forceRefresh: boolean) {
        rememberedLogin.current = forceRefresh ? null : loginToken
        setPendingLoginToken(loginToken)
        setTermsLoading(true)
        try {
            const status = await api.getTermsStatus(legalLocale, loginToken, forceRefresh)
            if (superseded(loginToken)) return
            setTermsStatus(status)
            if (status.required && !(status.canContinueWithoutAccepting && isTermsReminderPostponed(status.agreementHash, loginToken))) setShowTermsModal(true)
            else await finishLogin(loginToken)
        } catch (error) {
            if (superseded(loginToken)) return
            if (isRefusedTokenError(error)) showSignedOutNotice()
            else
                toast.error(
                    legalLocale === 'de'
                        ? 'Die aktuellen Vertragsbedingungen konnten nicht geprüft werden. Bitte versuchen Sie es erneut.'
                        : 'The current agreement could not be checked. Please try again.'
                )
            failLogin()
        } finally {
            setTermsLoading(false)
        }
    }

    async function acceptTerms() {
        if (!termsStatus || !pendingLoginToken || superseded(pendingLoginToken)) return
        setTermsLoading(true)
        try {
            const status = await api.acceptTerms(termsStatus.version, termsStatus.agreementHash, `web-login-${legalLocale}`, legalLocale, pendingLoginToken)
            if (superseded(pendingLoginToken)) return
            setTermsStatus(status)
            if (status.required) {
                toast.error(legalLocale === 'de' ? 'Der Vertrag hat sich geändert. Bitte erneut prüfen.' : 'The agreement changed. Please review it again.')
                return
            }
            await finishLogin(pendingLoginToken)
        } catch {
            if (superseded(pendingLoginToken)) return
            toast.error(legalLocale === 'de' ? 'Die Annahme konnte nicht gespeichert werden.' : 'The acceptance could not be saved.')
            if (termsStatus.canContinueWithoutAccepting) {
                postponeTermsReminder(termsStatus.agreementHash, pendingLoginToken)
                await finishLogin(pendingLoginToken)
            }
        } finally {
            setTermsLoading(false)
        }
    }

    function onLoginSucces(token: string, forceRefresh = true) {
        setShowSignInModal(false)
        setIsLoggedIn(true)
        props.onLoginStart?.()
        void requestTermsAcceptance(token, forceRefresh)
    }

    function closeSignInDialog() {
        setShowSignInModal(false)
        props.onDialogClose?.()
    }

    function continueUnderPreviousTerms() {
        if (!termsStatus || !pendingLoginToken || superseded(pendingLoginToken)) return
        postponeTermsReminder(termsStatus.agreementHash, pendingLoginToken)
        void finishLogin(pendingLoginToken)
    }

    /** the Google button reported an error; the dialog stays open for another try */
    function onGoogleError() {
        toast.error('Something went wrong, please try again.', { autoClose: 20000 })
    }

    function onLoginClick() {
        setShowSignInModal(true)
        if (props.onManualLoginClick) {
            props.onManualLoginClick()
        }
        // on /premium the A/B variant is added, so sign-in clicks can be compared between the variants
        trackEvent({
            category: 'login',
            action: 'click',
            name: formatEventName({ variant: premiumVariant })
        })
    }

    if (isSSR) {
        return null
    }

    return (
        <>
            {!isLoggedIn && !wasAlreadyLoggedInThisSession ? (
                <Button className="px-4 py-2" onClick={onLoginClick} aria-haspopup="dialog">
                    Sign in
                </Button>
            ) : null}
            <Modal
                show={showSignInModal || props.showDialog === true}
                onHide={closeSignInDialog}
                centered
                contentClassName={styles.agreementModal}
                restoreFocusOptions={RESTORE_FOCUS_WITHOUT_SCROLL}
            >
                <Modal.Header closeButton>
                    <Modal.Title>Sign in to SkyCofl</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className={styles.googleButton}>
                        <GoogleLogin
                            onSuccess={response => {
                                try {
                                    const userObject = JSON.parse(atobUnicode(response.credential!.split('.')[1]))
                                    setSetting(GOOGLE_PROFILE_PICTURE_URL, userObject.picture)
                                    setSetting(GOOGLE_EMAIL, userObject.email)
                                    setSetting(GOOGLE_NAME, userObject.name)
                                } catch {
                                    toast.warn('Parsing issue with the google token. There might be issues when displaying details on the account page!')
                                }
                                onLoginSucces(response.credential!)
                            }}
                            onError={onGoogleError}
                            theme="filled_blue"
                            size="large"
                            shape="pill"
                        />
                    </div>
                    <p className={styles.signInNotice}>
                        Read our{' '}
                        <a href="https://coflnet.com/privacy" target="_blank" rel="noreferrer">
                            Privacy Policy
                        </a>{' '}
                        and{' '}
                        <a href="https://coflnet.com/terms-of-service" target="_blank" rel="noreferrer">
                            Terms of Service
                        </a>
                        . We’ll ask you to accept the current terms after signing in, if needed.
                    </p>
                    <details className={styles.signInHelp}>
                        <summary>Google button not showing?</summary>
                        <p>Your browser, an extension or antivirus software may be blocking Google sign-in. Check your blocking settings and try again.</p>
                    </details>
                </Modal.Body>
            </Modal>
            {termsLoading && !showTermsModal ? (
                <span className={styles.progress} role="status">
                    {legalLocale === 'de' ? 'Anmeldung wird abgeschlossen…' : 'Finishing sign-in…'}
                </span>
            ) : null}
            <Modal
                show={showTermsModal}
                backdrop="static"
                keyboard={false}
                centered
                contentClassName={styles.agreementModal}
                restoreFocusOptions={RESTORE_FOCUS_WITHOUT_SCROLL}
            >
                <Modal.Header>
                    <div>
                        <span className={styles.eyebrow}>{legalLocale === 'de' ? 'BEDINGUNGEN & DATENSCHUTZ' : 'TERMS & PRIVACY'}</span>
                        <Modal.Title>{legalLocale === 'de' ? 'SkyCofl-Vertrag prüfen' : 'Review the SkyCofl agreement'}</Modal.Title>
                    </div>
                </Modal.Header>
                <Modal.Body>
                    <p>
                        {termsStatus?.canContinueWithoutAccepting === false
                            ? legalLocale === 'de'
                                ? 'Bitte prüfen Sie das vollständige Vertragspaket. Die Annahme ist erforderlich, um die Registrierung abzuschließen.'
                                : 'Please review the complete agreement package. Acceptance is required to finish creating your account.'
                            : legalLocale === 'de'
                              ? 'Bitte prüfen Sie das vollständige Vertragspaket. Sie können unter den zuvor angenommenen Bedingungen fortfahren; neue Käufe erfordern die aktuelle Annahme.'
                              : 'Please review the complete agreement package. You may continue under previously accepted terms; new purchases require current acceptance.'}
                    </p>
                    {termsStatus ? <AgreementDocumentList documents={termsStatus.documents} locale={legalLocale} /> : null}
                    <p className={styles.legalNotice}>
                        {legalLocale === 'de'
                            ? 'Mit „Vertragspaket annehmen“ stimmen Sie den oben aufgeführten Bedingungen zu. Informationen zur Verarbeitung Ihrer Daten finden Sie in unserer '
                            : 'Selecting “Accept agreement package” confirms your acceptance of the terms listed above. Learn how we handle your data in our '}
                        <a href="https://coflnet.com/privacy" target="_blank" rel="noreferrer">
                            {legalLocale === 'de' ? 'Datenschutzerklärung' : 'Privacy Policy'}
                        </a>
                        .
                    </p>
                    {termsStatus ? (
                        <a className={styles.agreementDetails} href={termsStatus.agreementUrl} target="_blank" rel="noreferrer">
                            {legalLocale === 'de' ? 'Details zur Vertragsversion' : 'Agreement version details'}
                        </a>
                    ) : null}
                </Modal.Body>
                <Modal.Footer className={styles.agreementActions}>
                    {termsStatus?.canContinueWithoutAccepting !== false && pendingLoginToken ? (
                        <Button variant="secondary" disabled={termsLoading} onClick={continueUnderPreviousTerms}>
                            {legalLocale === 'de' ? 'Unter bisherigen Bedingungen fortfahren' : 'Continue under previous terms'}
                        </Button>
                    ) : null}
                    <Button variant="primary" disabled={termsLoading || !termsStatus || !pendingLoginToken} onClick={() => void acceptTerms()}>
                        {legalLocale === 'de' ? 'Vertragspaket annehmen' : 'Accept agreement package'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default GoogleSignIn

export function isValidTokenAvailable(token?: string | null) {
    if (!token || token === 'null') {
        return
    }
    try {
        return isTokenUnexpired(token)
    } catch {
        toast.warn("Parsing issue with the google token. Can't automatically login!")
        return false
    }
}
