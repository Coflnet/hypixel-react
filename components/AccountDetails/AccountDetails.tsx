'use client'
import { useMatomo } from '@jonkoops/matomo-tracker-react'
import { googleLogout } from '@react-oauth/google'
import Cookies from 'js-cookie'
import Image from 'next/image'
import { ChangeEvent, useEffect, useState, type JSX } from 'react'
import { Alert, Button, Form, Modal } from 'react-bootstrap'
import { toast } from 'react-toastify'
import api from '../../api/ApiHelper'
import { websocketHelper } from '../../api/WebsocketHelper'
import cacheUtils from '../../utils/CacheUtils'
import { useCoflCoins } from '../../utils/Hooks'
import { getLoadingElement } from '../../utils/LoadingUtils'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import NavBar from '../NavBar/NavBar'
import Number from '../Number/Number'
import CancelSubscriptionFeedbackDialog from '../Premium/CancelSubscriptionFeedbackDialog/CancelSubscriptionFeedbackDialog'
import PremiumStatus from '../Premium/PremiumStatus/PremiumStatus'
import Tooltip from '../Tooltip/Tooltip'
import styles from './AccountDetails.module.css'
import PrivacySettings from './PrivacySettings/PrivacySettings'
import { GOOGLE_EMAIL, GOOGLE_NAME, GOOGLE_PROFILE_PICTURE_URL, getSetting, removeSettings } from '../../utils/SettingsUtils'
import TransactionHistory from './TransactionHistory/TransactionHistory'
import TierSlots from './TierSlots/TierSlots'
import McpSettings from './McpSettings/McpSettings'
import usePremiumRefresh from '../../hooks/usePremiumRefresh'
import { useExtensionLinks } from '../../hooks/useExtensionLinks'
import { PLAY_SUBSCRIPTION_MANAGEMENT } from '../../utils/PlaySubscriptions'

function AccountDetails() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [rerenderGoogleSignIn, setRerenderGoogleSignIn] = useState(0)
    const [products, setProducts] = useState<PremiumProduct[]>([])
    const [premiumSubscriptions, setPremiumSubscriptions] = useState<PremiumSubscription[]>([])
    const [hasLoadingPremiumProductsError, setHasLoadingPremiumProductsError] = useState(false)
    const [subscriptionLookupStatus, setSubscriptionLookupStatus] = useState<'loading' | 'succeeded' | 'failed'>('loading')
    const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false)
    const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('')
    const [isDeletingAccount, setIsDeletingAccount] = useState(false)
    const [subscriptionToCancel, setSubscriptionToCancel] = useState<PremiumSubscription>()
    const coflCoins = useCoflCoins()
    const { pushInstruction } = useMatomo()

    usePremiumRefresh(isLoggedIn, () =>
        Promise.all([
            loadPremiumProducts()
                .then(() => setHasLoadingPremiumProductsError(false))
                .catch(() => setHasLoadingPremiumProductsError(true)),
            loadPremiumSubscriptions()
                .then(() => setSubscriptionLookupStatus('succeeded'))
                .catch(() => setSubscriptionLookupStatus('failed'))
        ])
    )

    const subscriptionsLoaded = isLoggedIn && !isLoading && subscriptionLookupStatus === 'succeeded'
    const extensionLinks = useExtensionLinks(subscriptionsLoaded)

    useEffect(() => {
        if (sessionStorage.getItem('googleId') === null) {
            setIsLoading(false)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    function getAccountElement(): JSX.Element {
        const picture = getSetting(GOOGLE_PROFILE_PICTURE_URL)
        const email = getSetting(GOOGLE_EMAIL)
        const name = getSetting(GOOGLE_NAME)

        const imageElement = picture ? <Image src={picture} height={24} width={24} alt="" /> : <span />
        return (
            <span>
                {imageElement} {`${name} (${email})`}
            </span>
        )
    }

    function loadPremiumProducts(): Promise<void> {
        return api.getPremiumProducts(true).then(products => {
            setProducts(products.filter(product => product.expires.getTime() > Date.now()))
        })
    }

    function loadPremiumSubscriptions(): Promise<void> {
        return new Promise((resolve, reject) => {
            api.getPremiumSubscriptions()
                .then(subscriptions => {
                    subscriptions = subscriptions.filter(subscription => !subscription.endsAt || subscription.endsAt.getTime() > new Date().getTime())
                    setPremiumSubscriptions([...subscriptions])
                    resolve()
                })
                .catch(() => {
                    reject()
                })
        })
    }

    function onLogout() {
        setIsLoggedIn(false)
        setIsLoading(false)
        googleLogout()
        websocketHelper.disconnect()
        sessionStorage.removeItem('googleId')
        localStorage.removeItem('googleId')
        removeSettings([GOOGLE_EMAIL, GOOGLE_NAME, GOOGLE_PROFILE_PICTURE_URL])
        setRerenderGoogleSignIn(rerenderGoogleSignIn + 1)
        toast.warn('Successfully logged out')
        setTimeout(() => {
            location.reload()
        }, 1000)
    }

    function onLogin() {
        const googleId = sessionStorage.getItem('googleId')
        setIsLoading(true)
        if (googleId) {
            setHasLoadingPremiumProductsError(false)
            setSubscriptionLookupStatus('loading')
            const productsRequest = loadPremiumProducts().catch(() => {
                setHasLoadingPremiumProductsError(true)
                toast.error('Error loading premium products')
            })
            const subscriptionsRequest = loadPremiumSubscriptions()
                .then(() => setSubscriptionLookupStatus('succeeded'))
                .catch(() => {
                    setSubscriptionLookupStatus('failed')
                    toast.error('Error loading premium subscriptions')
                })
            Promise.all([productsRequest, subscriptionsRequest]).then(() => setIsLoading(false))
            setIsLoggedIn(true)
        }
    }

    function onLoginFail() {
        setIsLoggedIn(false)
        setRerenderGoogleSignIn(rerenderGoogleSignIn + 1)
    }

    function deleteCaches() {
        cacheUtils.clearAll()
        document.cookie = ''
        localStorage.clear()
        sessionStorage.clear()
        window.location.reload()
    }

    function setTrackingAllowed(event: ChangeEvent<HTMLInputElement>) {
        const val = event.target.checked
        if (val && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true) {
            event.target.checked = false
            pushInstruction('forgetConsentGiven')
            pushInstruction('optUserOut')
            Cookies.set('nonEssentialCookiesAllowed', 'false')
            return
        }
        if (val) {
            pushInstruction('forgetUserOptOut')
            pushInstruction('rememberConsentGiven')
            Cookies.set('nonEssentialCookiesAllowed', 'true')
        } else {
            pushInstruction('forgetConsentGiven')
            pushInstruction('optUserOut')
            Cookies.set('nonEssentialCookiesAllowed', 'false')
        }
    }

    function isTrackingAllowed() {
        if (
            typeof navigator !== 'undefined' &&
            (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
        ) {
            return false
        }
        const cookie = Cookies.get('nonEssentialCookiesAllowed')
        return cookie === 'true'
    }

    function deleteGoogleToken() {
        // a socket stays bound to the account it logged in as, and components keep that account's state,
        // so drop the socket and reload (like onLogout). Without a stored token the sign-in button shows again.
        websocketHelper.disconnect()
        sessionStorage.removeItem('googleId')
        localStorage.removeItem('googleId')
        removeSettings([GOOGLE_EMAIL, GOOGLE_NAME, GOOGLE_PROFILE_PICTURE_URL])
        setIsLoggedIn(false)
        setRerenderGoogleSignIn(rerenderGoogleSignIn + 1)
        location.reload()
    }

    function onSubscriptionCancel(subscription: PremiumSubscription) {
        return api.cancelPremiumSubscription(subscription.externalId).then(() => {
            toast.success('Subscription cancelled')
            return loadPremiumSubscriptions()
        })
    }

    function closeDeleteAccountModal() {
        setShowDeleteAccountModal(false)
        setDeleteConfirmationInput('')
    }

    function onDeleteAccount() {
        if (!canDeleteAccount) {
            toast.error('Your subscription status must be loaded and have no active subscriptions before deleting your account.')
            return
        }
        setIsDeletingAccount(true)
        api.deleteAccount()
            .then(result => {
                setIsDeletingAccount(false)
                closeDeleteAccountModal()
                toast.success(result?.message || 'Your account deletion request has been processed.')
                onLogout()
            })
            .catch(() => {
                setIsDeletingAccount(false)
                toast.error('Failed to delete your account. Please try again or contact support.')
            })
    }

    const canDeleteAccount = subscriptionLookupStatus === 'succeeded' && premiumSubscriptions.length === 0

    return (
        <>
            <h2 style={{ marginBottom: '30px' }}>
                <NavBar />
                Account details
            </h2>
            {!isLoading && isLoggedIn ? (
                <div>
                    <p>
                        <span className={styles.label}>Account:</span> {getAccountElement()}
                    </p>
                    <PremiumStatus
                        products={products}
                        subscriptions={premiumSubscriptions}
                        onSubscriptionCancel={onSubscriptionCancel}
                        labelStyle={{ width: '300px', fontWeight: 'bold' }}
                        hasProductLoadingError={hasLoadingPremiumProductsError}
                        hasSubscriptionLoadingError={subscriptionLookupStatus === 'failed'}
                        linkedSubscriptionId={extensionLinks.extendId}
                        linkedSwitchSubscriptionId={extensionLinks.switchId}
                        onSubscriptionsChanged={loadPremiumSubscriptions}
                    />
                    {extensionLinks.paypalReturned && (
                        <Alert variant="info" dismissible onClose={extensionLinks.dismissPaypalReturned} data-testid="extended-paypal-notice">
                            Thanks — PayPal confirmed your approval. The renewal shows here once PayPal notifies us (usually within a minute).
                        </Alert>
                    )}
                    {extensionLinks.switchReturned && (
                        <Alert variant="info" dismissible onClose={extensionLinks.dismissSwitchReturned} data-testid="switched-notice">
                            Thanks — your payment for the longer term was received. The new term shows here once the payment provider confirms it
                            (usually within a minute).
                        </Alert>
                    )}
                    <TierSlots subscriptions={premiumSubscriptions} onCancelSubscription={setSubscriptionToCancel} />
                    <p>
                        <span className={styles.label}>CoflCoins:</span>{' '}
                        {coflCoins === -1 ? (
                            <Tooltip
                                type="hover"
                                content={<span style={{ color: 'red' }}>Failed to load</span>}
                                tooltipContent={
                                    <span>
                                        The CoflCoins amount could currently not be loaded. If this keeps happening for a while, a system may be
                                        down &ndash; please reach out to support. Don't worry: your coins are stored 3x replicated so none are lost,
                                        and the balance should be available again soon.
                                    </span>
                                }
                            />
                        ) : (
                            <Number number={coflCoins} />
                        )}
                    </p>
                    <p>
                        <span className={styles.label}>Transaction history:</span>
                        <Tooltip
                            type="click"
                            content={<span className={styles.link}>View transactions</span>}
                            tooltipContent={<TransactionHistory />}
                            tooltipTitle={<span>Transaction History</span>}
                        />
                    </p>
                </div>
            ) : null}
            {isLoading ? getLoadingElement() : null}
            <GoogleSignIn onAfterLogin={onLogin} onLoginFail={onLoginFail} rerenderFlip={rerenderGoogleSignIn} />
            {isLoggedIn ? (
                <div style={{ marginTop: '20px' }}>
                    <Button onClick={onLogout}>Logout</Button>
                </div>
            ) : null}
            {isLoggedIn ? (
                <>
                    <hr />
                    <h2 style={{ marginBottom: '30px' }} id="ai-assistants">
                        AI assistants
                    </h2>
                    <McpSettings />
                </>
            ) : null}
            <hr />
            <h2 style={{ marginBottom: '30px' }}>Settings</h2>
            <div style={{ paddingBottom: '1rem' }}>
                <div>
                    <span className={styles.label}>Allow cookies for analytics: </span>
                    <Form.Check onChange={setTrackingAllowed} defaultChecked={isTrackingAllowed()} type="checkbox" />
                </div>
            </div>
            <div style={{ paddingBottom: '1rem' }}>
                <span className={styles.label}>Login problems?</span>
                <div>
                    <Tooltip
                        type="hover"
                        content={
                            <Button variant="danger" onClick={deleteGoogleToken}>
                                Reset Google login
                            </Button>
                        }
                        tooltipContent={<span>Make sure your browser doesn't block popups. Otherwise use this button to reset your Google login</span>}
                    />
                </div>
            </div>
            {isLoggedIn ? (
                <div style={{ paddingBottom: '1rem' }}>
                    <div style={{ display: 'inline-block' }}>
                        <span className={styles.label}>Mod data settings: </span>
                        <Tooltip
                            type="click"
                            content={<span className={styles.link}>Open settings</span>}
                            tooltipContent={<PrivacySettings />}
                            tooltipTitle={<span>Mod data settings</span>}
                        />
                    </div>
                </div>
            ) : null}
            <div style={{ paddingBottom: '1rem' }}>
                <span className={styles.label}>Delete Caches/Cookies and hard refresh:</span>
                <Tooltip
                    type="click"
                    content={<span className={styles.link}>Delete</span>}
                    tooltipContent={
                        <div>
                            <p>Warning: Deleting your Caches/Cookies will delete all your settings and log you out.</p>
                            <Button variant="danger" onClick={deleteCaches}>
                                Confirm deletion
                            </Button>
                        </div>
                    }
                    tooltipTitle={<span>Are you sure?</span>}
                />
            </div>
            {isLoggedIn ? (
                <div style={{ paddingBottom: '1rem' }}>
                    <hr />
                    <h2 style={{ marginBottom: '30px' }}>Danger Zone</h2>
                    {premiumSubscriptions
                        .filter(subscription => !subscription.endsAt)
                        .map(subscription => (
                            <div key={subscription.externalId} style={{ paddingBottom: '1rem' }}>
                                <p>{subscription.productName} · Subscription #{subscription.externalId}</p>
                                {subscription.providerSlug === 'googleplay' ? (
                                    <Button as="a" href={subscription.manageUrl ?? PLAY_SUBSCRIPTION_MANAGEMENT} target="_blank" rel="noreferrer" variant="outline-primary">
                                        Manage in Google Play
                                    </Button>
                                ) : (
                                    <Button variant="outline-danger" onClick={() => setSubscriptionToCancel(subscription)}>
                                        Cancel subscription
                                    </Button>
                                )}
                            </div>
                        ))}
                    <span className={styles.label}>Delete account:</span>
                    <div>
                        <Button variant="danger" disabled={!canDeleteAccount} onClick={() => setShowDeleteAccountModal(true)}>
                            Delete account
                        </Button>
                        {!canDeleteAccount ? (
                            <p>Account deletion is unavailable until subscription status loads successfully and there are no active subscriptions.</p>
                        ) : null}
                    </div>
                    <CancelSubscriptionFeedbackDialog
                        show={!!subscriptionToCancel}
                        subscription={subscriptionToCancel}
                        onCancel={() => subscriptionToCancel ? onSubscriptionCancel(subscriptionToCancel) : undefined}
                        onClose={() => setSubscriptionToCancel(undefined)}
                    />
                    <Modal show={showDeleteAccountModal} onHide={closeDeleteAccountModal}>
                        <Modal.Header closeButton>
                            <Modal.Title>Delete account</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            <p>
                                This permanently deletes your account data (settings, connected Minecraft accounts, mod data). Purchase and
                                transaction records are retained where legally required. <b>This cannot be undone.</b>
                            </p>
                            <Form.Group controlId="deleteAccountConfirmation">
                                <Form.Label>
                                    Type <b>DELETE</b> to confirm
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    value={deleteConfirmationInput}
                                    onChange={(event: ChangeEvent<HTMLInputElement>) => setDeleteConfirmationInput(event.target.value)}
                                />
                            </Form.Group>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="secondary" onClick={closeDeleteAccountModal}>
                                Cancel
                            </Button>
                            <Button
                                variant="danger"
                                disabled={deleteConfirmationInput !== 'DELETE' || isDeletingAccount || !canDeleteAccount}
                                onClick={onDeleteAccount}
                            >
                                Permanently delete my account
                            </Button>
                        </Modal.Footer>
                    </Modal>
                </div>
            ) : null}
        </>
    )
}

export default AccountDetails
