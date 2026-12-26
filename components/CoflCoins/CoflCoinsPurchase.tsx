'use client'
import { useState } from 'react'
import { Alert, Button } from 'react-bootstrap'
import { toast } from 'react-toastify'
import {
    postApiTopupPlaystore,
    postApiTopupStripeProductSlug,
    postApiTopupPaypalProductSlug,
    postApiTopupLemonsqueezyProductSlug
} from '../../api/_generated/skyApi'
import { useCoflCoins } from '../../utils/Hooks'
import CoflCoinPurchaseWizard from './CoflCoinPurchaseWizard'
import type { PurchaseCodes } from './CoflCoinPaymentSelection'
import PurchaseElement from './PurchaseElement'
import BillingPostcode, { useBillingPostcode } from '../BillingPostcode/BillingPostcode'
import CountrySelect from '../CountrySelect/CountrySelect'
import { useCountryDetection } from '../../hooks/useCountryDetection'
import { getGeneratedApiErrorMessage } from '../../utils/GeneratedApiResponseUtils'
import styles from './CoflCoinsPurchase.module.css'
import { trackPremiumFunnelEvent } from '../../utils/PremiumTracking'
import { isAndroidApp } from '../../utils/AndroidApp'
import { usePlaySubscriptionsEnabled } from '../../hooks/usePlaySubscriptionsEnabled'
import { usePlayApp } from '../../hooks/usePlayApp'
import { getPlayBillingError, getPlaySubscriptionResult } from '../../utils/PlaySubscriptions'

const PAYMENT_REDIRECT_ERROR = 'Something went wrong. Please try again.'

function Payment() {
    const playSubscriptionsEnabled = usePlaySubscriptionsEnabled()
    const playApp = usePlayApp()
    const [loadingId, setLoadingId] = useState('')
    const [currentRedirectLink, setCurrentRedirectLink] = useState('')
    const [showAll, setShowAll] = useState(false)
    const { selectedCountry, handleCountryChange } = useCountryDetection()
    const postcode = useBillingPostcode(selectedCountry?.value)
    const [useWizard, setUseWizard] = useState(true)
    const [isGooglePlayAvailable, setIsGooglePlayAvailable] = useState(false)
    const coflCoins = useCoflCoins()
    const isDisabled = !selectedCountry
    const androidApp = isAndroidApp()

    // Initialize billing on first render
    if (typeof window !== 'undefined' && !window.__billingInitialized) {
        window.__billingInitialized = true
        initializeBilling()
    }

    function showBillingHashResult() {
        const hash = window.location.hash
        const errorMatch = hash.match(/^#billing_error_([^_]+)_(.+)/)
        if (!errorMatch || (playSubscriptionsEnabled && getPlaySubscriptionResult(hash, true))) return

        const [, errorId, encodedError] = errorMatch
        if (playSubscriptionsEnabled) {
            const { kind, message } = getPlayBillingError(hash.slice(hash.lastIndexOf('_') + 1))
            const options = { autoClose: 10000 }
            if (kind === 'processing') toast.info(message, { ...options, role: 'status' })
            else toast.error(message, options)
        } else {
            const errorMessage = decodeURIComponent(encodedError.replace(/\+/g, ' '))
            console.error('[Billing] Error from Android:', { errorId, errorMessage })
            let userMessage = 'Purchase failed: ' + errorMessage
            if (errorMessage === 'Server validation failed' || errorMessage === 'Product not found') {
                userMessage += '. Please contact support if this issue persists.'
            }
            toast.error(userMessage, { autoClose: 10000 })
        }

        window.history.replaceState(null, '', window.location.pathname + window.location.search)
        if (loadingId && loadingId.includes(errorId)) setLoadingId('')
    }

    function initializeBilling() {
        showBillingHashResult()

        // Check for Android Billing availability with a delay
        setTimeout(() => {
            checkGooglePlayAvailability()
        }, 500)

        // Also check when page becomes visible
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                checkGooglePlayAvailability()
            }
        }
        document.addEventListener('visibilitychange', handleVisibilityChange)

        // Set up event listeners for Android Billing events (CustomEvents)
        const handleBillingSuccess = (event: Event) => {
            const customEvent = event as CustomEvent<{ productId: string; purchaseToken: string }>
            console.log('[Billing] androidBillingSuccess event received', customEvent.detail)

            setLoadingId('')
            trackPremiumFunnelEvent('purchase confirmed', { product: customEvent.detail?.productId, provider: 'googleplay' })
            toast.success('Purchase successful! Your CoflCoins have been added.')
            // Refresh coflcoins balance
            document.dispatchEvent(new CustomEvent('coflcoin-update'))
        }

        const handleBillingError = (event: Event) => {
            const customEvent = event as CustomEvent<{ error: string }>
            console.error('[Billing] androidBillingError event received', customEvent.detail)

            setLoadingId('')

            // Show user-friendly error message
            const error = customEvent.detail.error
            let userMessage = 'Purchase failed: ' + error
            if (error === 'Server validation failed' || error === 'Product not found') {
                userMessage += '. Please contact support if this issue persists.'
            }

            if (error === 'Purchase canceled by user') {
                toast.info('Purchase cancelled')
            } else {
                toast.error(userMessage, { autoClose: 10000 })
            }
        }

        window.addEventListener('androidBillingSuccess', handleBillingSuccess)
        window.addEventListener('androidBillingError', handleBillingError)

        // Also listen for postMessage from Android app
        const handleMessage = (event: MessageEvent) => {
            console.log('[Billing] Received postMessage:', event.data)

            if (event.data?.type === 'androidBillingSuccess') {
                const { productId, purchaseToken } = event.data
                console.log('[Billing] Purchase success via postMessage', { productId, purchaseToken })
                setLoadingId('')
                trackPremiumFunnelEvent('purchase confirmed', { product: productId, provider: 'googleplay' })
                toast.success('Purchase successful! Your CoflCoins have been added.')
                document.dispatchEvent(new CustomEvent('coflcoin-update'))
            } else if (event.data?.type === 'androidBillingError') {
                const { error } = event.data
                console.error('[Billing] Purchase error via postMessage', error)
                setLoadingId('')

                // Show user-friendly error message
                let userMessage = 'Purchase failed: ' + error
                if (error === 'Server validation failed' || error === 'Product not found') {
                    userMessage += '. Please contact support if this issue persists.'
                }

                if (error === 'Purchase canceled by user') {
                    toast.info('Purchase cancelled')
                } else {
                    toast.error(userMessage, { autoClose: 10000 })
                }
            }
        }

        window.addEventListener('message', handleMessage)
    }

    function checkGooglePlayAvailability() {
        const isAndroid = /android/i.test(navigator.userAgent)
        const isTWA = document.referrer.includes('android-app://com.coflnet.sky')
        const available = isAndroidApp()

        console.log('[Billing] checkGooglePlayAvailability result:', available, {
            isAndroid,
            isTWA,
            isStandalone: window.matchMedia('(display-mode: standalone)').matches,
            userAgent: navigator.userAgent,
            referrer: document.referrer
        })

        setIsGooglePlayAvailable(available)
    }

    function startTopUp(
        provider: 'paypal' | 'stripe' | 'lemonsqueezy',
        topUpCall: typeof postApiTopupPaypalProductSlug | typeof postApiTopupStripeProductSlug | typeof postApiTopupLemonsqueezyProductSlug,
        productId: string,
        coflCoins?: number,
        codes?: PurchaseCodes
    ) {
        const googleId = typeof window !== 'undefined' ? sessionStorage.getItem('googleId') : null
        if (!googleId) {
            toast.error('You need to be logged in to purchase something.')
            return
        }

        setLoadingId(coflCoins ? `${productId}_${coflCoins}` : productId)
        setCurrentRedirectLink('')

        function onFailed(message: string | null) {
            trackPremiumFunnelEvent('checkout failed', { product: productId, provider })
            onPaymentRedirectFail(message)
        }

        topUpCall(
            productId,
            {
                coinAmount: coflCoins ?? 0,
                creatorCode: codes?.creatorCode ?? null,
                discountcode: codes?.discountCode ?? null
            },
            { headers: { GoogleToken: googleId } }
        )
            .then(response => {
                const directLink = response?.status === 200 ? response.data?.directLink ?? response.data?.dirctLink : undefined
                if (response?.status !== 200 || !directLink) {
                    onFailed(getGeneratedApiErrorMessage(response, null, PAYMENT_REDIRECT_ERROR))
                    return
                }
                setCurrentRedirectLink(directLink)
                window.open(directLink, '_self')
            })
            .catch(error => onFailed(getGeneratedApiErrorMessage(null, error, PAYMENT_REDIRECT_ERROR)))
    }

    function onPayPaypal(productId: string, coflCoins?: number, codes?: PurchaseCodes) {
        trackPremiumFunnelEvent('coflcoins purchase click', { product: productId, provider: 'paypal' })
        startTopUp('paypal', postApiTopupPaypalProductSlug, productId, coflCoins, codes)
    }

    function onPayStripe(productId: string, coflCoins?: number, codes?: PurchaseCodes) {
        trackPremiumFunnelEvent('coflcoins purchase click', { product: productId, provider: 'stripe' })
        startTopUp('stripe', postApiTopupStripeProductSlug, productId, coflCoins, codes)
    }

    function onPayLemonSqueezy(productId: string, coflCoins?: number, codes?: PurchaseCodes) {
        trackPremiumFunnelEvent('coflcoins purchase click', { product: productId, provider: 'lemonsqueezy' })
        startTopUp('lemonsqueezy', postApiTopupLemonsqueezyProductSlug, productId, coflCoins, codes)
    }

    function onPayGooglePlay(productId: string, coflCoins?: number) {
        trackPremiumFunnelEvent('coflcoins purchase click', { product: productId, provider: 'googleplay' })
        setLoadingId(coflCoins ? `${productId}_${coflCoins}` : productId)
        console.log('[Billing] onPayGooglePlay called', { productId, coflCoins })

        const googleToken = typeof window !== 'undefined' ? sessionStorage.getItem('googleId') : null
        const requestOptions: RequestInit | undefined = googleToken ? { headers: { GoogleToken: googleToken } } : undefined
        postApiTopupPlaystore(requestOptions)
            .then(response => {
                if (response.status !== 200) {
                    throw new Error('Failed to get user ID from backend')
                }

                const userId = response.data.userId
                if (!userId) {
                    throw new Error('User ID not found in response')
                }

                // Trigger Google Play billing flow via deep link with userId
                const deepLink = `skycofl://billing/purchase?productId=${encodeURIComponent(productId)}&userId=${encodeURIComponent(userId)}`
                console.log('[Billing] Triggering purchase via deep link:', deepLink)

                navigateTo(deepLink)

                // Set a timeout to show error if nothing happens
                setTimeout(() => {
                    if (loadingId) {
                        console.warn('[Billing] Purchase timed out - no response from Android app')
                    }
                }, 30000)
            })
            .catch(error => {
                console.error('[Billing] Failed to get userId or trigger purchase:', error)
                trackPremiumFunnelEvent('checkout failed', { product: productId, provider: 'googleplay' })
                toast.error('Failed to start purchase flow')
                setLoadingId('')
            })
    }

    function navigateTo(url: string) {
        // Enable mock by setting window.__mockDeepLink = true in the browser console
        if ((window as Window & { __mockDeepLink?: boolean }).__mockDeepLink) {
            console.log('[Billing] MOCK navigate to', url)
            return
        }
        window.location.href = url
    }

    function onPaymentRedirectFail(message?: string | null) {
        setCurrentRedirectLink('')
        setLoadingId('')
        toast.error(message || PAYMENT_REDIRECT_ERROR)
    }

    function getDisabledPaymentTooltip() {
        if (!selectedCountry) {
            return <span>Please select your country. This information is necessary for tax purposes.</span>
        }
        return undefined
    }

    const disabledTooltip = getDisabledPaymentTooltip()

    if (!selectedCountry) {
        return (
            <div>
                <CountrySelect onCountryChange={handleCountryChange} />

                {!selectedCountry && (
                    <Alert variant="info" style={{ marginTop: '20px' }}>
                        Please select your country. This information is necessary for tax purposes.
                    </Alert>
                )}
            </div>
        )
    }

    if (useWizard || playApp) {
        return (
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                        <CountrySelect onCountryChange={handleCountryChange} />
                    </div>
                    {!playApp && (
                        <Button variant="outline-secondary" size="sm" onClick={() => setUseWizard(false)}>
                            Switch to Classic View
                        </Button>
                    )}
                </div>

                <CoflCoinPurchaseWizard
                    coflCoins={coflCoins}
                    countryCode={selectedCountry?.value}
                    onPayPalPay={onPayPaypal}
                    onStripePay={onPayStripe}
                    onLemonSqueezyPay={onPayLemonSqueezy}
                    onGooglePlayPay={onPayGooglePlay}
                    loadingProductId={loadingId}
                    isGooglePlayAvailable={isGooglePlayAvailable || playApp}
                    isAndroidApp={androidApp}
                    playApp={playApp}
                />
            </div>
        )
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <CountrySelect onCountryChange={handleCountryChange} />
                </div>
                <Button variant="outline-primary" size="sm" onClick={() => setUseWizard(true)}>
                    Switch to New Wizard
                </Button>
            </div>

            <BillingPostcode state={postcode} />
            <div className={styles.productGrid}>
                <PurchaseElement
                    coflCoinsToBuy={1800}
                    loadingProductId={loadingId}
                    redirectLink={currentRedirectLink}
                    paypalPrice={8.69}
                    stripePrice={8.42}
                    lemonsqueezyPrice={8.69}
                    googlePlayPrice={8.42}
                    disabledTooltip={disabledTooltip}
                    isDisabled={isDisabled}
                    onPayPalPay={onPayPaypal}
                    onStripePay={onPayStripe}
                    onLemonSqeezyPay={onPayLemonSqueezy}
                    onGooglePlayPay={onPayGooglePlay}
                    paypalProductId="p_cc_1800"
                    stripeProductId="s_cc_1800"
                    lemonsqueezyProductId="l_cc_1800"
                    googlePlayProductId="ps_cc_1800"
                    countryCode={selectedCountry ? selectedCountry.value : undefined}
                    northernIreland={postcode.northernIreland}
                    isGooglePlayAvailable={isGooglePlayAvailable}
                />
                <PurchaseElement
                    coflCoinsToBuy={5400}
                    loadingProductId={loadingId}
                    redirectLink={currentRedirectLink}
                    paypalPrice={22.99}
                    stripePrice={22.69}
                    lemonsqueezyPrice={22.69}
                    googlePlayPrice={22.69}
                    disabledTooltip={disabledTooltip}
                    isDisabled={isDisabled}
                    onPayPalPay={onPayPaypal}
                    onStripePay={onPayStripe}
                    onLemonSqeezyPay={onPayLemonSqueezy}
                    onGooglePlayPay={onPayGooglePlay}
                    paypalProductId="p_cc_5400"
                    stripeProductId="s_cc_5400"
                    lemonsqueezyProductId="l_cc_5400"
                    googlePlayProductId="ps_cc_5400"
                    countryCode={selectedCountry ? selectedCountry.value : undefined}
                    northernIreland={postcode.northernIreland}
                    isGooglePlayAvailable={isGooglePlayAvailable}
                />
                {!showAll ? (
                    <Button
                        style={{ width: '100%' }}
                        onClick={() => {
                            setShowAll(true)
                        }}
                    >
                        Show all CoflCoin Options
                    </Button>
                ) : null}
                {showAll ? (
                    <>
                        <PurchaseElement
                            coflCoinsToBuy={10800}
                            loadingProductId={loadingId}
                            redirectLink={currentRedirectLink}
                            paypalPrice={39.69}
                            stripePrice={38.99}
                            lemonsqueezyPrice={39.69}
                            googlePlayPrice={38.99}
                            disabledTooltip={disabledTooltip}
                            isDisabled={isDisabled}
                            onPayPalPay={onPayPaypal}
                            onStripePay={onPayStripe}
                            onLemonSqeezyPay={onPayLemonSqueezy}
                            onGooglePlayPay={onPayGooglePlay}
                            paypalProductId="p_cc_10800"
                            stripeProductId="s_cc_10800"
                            lemonsqueezyProductId="l_cc_10800"
                            googlePlayProductId="ps_cc_10800"
                            countryCode={selectedCountry ? selectedCountry.value : undefined}
                            northernIreland={postcode.northernIreland}
                            isGooglePlayAvailable={isGooglePlayAvailable}
                        />
                        <PurchaseElement
                            coflCoinsToBuy={21600}
                            loadingProductId={loadingId}
                            redirectLink={currentRedirectLink}
                            paypalPrice={78.69}
                            stripePrice={74.99}
                            lemonsqueezyPrice={78.69}
                            googlePlayPrice={74.99}
                            disabledTooltip={disabledTooltip}
                            isDisabled={isDisabled}
                            onPayPalPay={onPayPaypal}
                            onStripePay={onPayStripe}
                            onLemonSqeezyPay={onPayLemonSqueezy}
                            onGooglePlayPay={onPayGooglePlay}
                            paypalProductId="p_cc_21600"
                            stripeProductId="s_cc_21600"
                            lemonsqueezyProductId="l_cc_21600"
                            googlePlayProductId="ps_cc_21600"
                            countryCode={selectedCountry ? selectedCountry.value : undefined}
                            northernIreland={postcode.northernIreland}
                            isGooglePlayAvailable={isGooglePlayAvailable}
                        />
                        {coflCoins % 1800 != 0 ? (
                            <PurchaseElement
                                coflCoinsToBuy={1800 + (1800 - (coflCoins % 1800))}
                                loadingProductId={loadingId}
                                redirectLink={currentRedirectLink}
                                paypalPrice={(8.69 / 1800) * (1800 + (1800 - (coflCoins % 1800)))}
                                stripePrice={(8.42 / 1800) * (1800 + (1800 - (coflCoins % 1800)))}
                                lemonsqueezyPrice={(8.69 / 1800) * (1800 + (1800 - (coflCoins % 1800)))}
                                googlePlayPrice={(8.42 / 1800) * (1800 + (1800 - (coflCoins % 1800)))}
                                disabledTooltip={disabledTooltip}
                                isDisabled={isDisabled}
                                onPayPalPay={onPayPaypal}
                                onStripePay={onPayStripe}
                                onLemonSqeezyPay={onPayLemonSqueezy}
                                onGooglePlayPay={onPayGooglePlay}
                                isSpecial1800CoinsMultiplier
                                paypalProductId="p_cc_1800"
                                stripeProductId="s_cc_1800"
                                lemonsqueezyProductId="l_cc_1800"
                                googlePlayProductId="ps_cc_1800"
                                countryCode={selectedCountry ? selectedCountry.value : undefined}
                                northernIreland={postcode.northernIreland}
                                isGooglePlayAvailable={isGooglePlayAvailable}
                            />
                        ) : null}
                    </>
                ) : null}
            </div>
        </div>
    )
}

export default Payment
