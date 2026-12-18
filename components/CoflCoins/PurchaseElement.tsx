'use client'
import { Card } from 'react-bootstrap'
import styles from './CoflCoinsPurchase.module.css'
import Number from '../Number/Number'
import GenericProviderPurchaseCard from './GenericProviderPurchaseCard'

import type { JSX } from 'react'

interface Props {
    coflCoinsToBuy: number
    stripeProductId: string
    stripePrice: number
    paypalProductId: string
    paypalPrice: number
    lemonsqueezyPrice: number
    lemonsqueezyProductId: string
    googlePlayPrice: number
    googlePlayProductId: string
    disabledTooltip: JSX.Element | undefined
    loadingProductId: string
    onPayPalPay(prodcutId: string, coflCoins?: number)
    onStripePay(producctId: string, coflCoins?: number)
    onLemonSqeezyPay(productId: string, coflCoins?: number)
    onGooglePlayPay(productId: string, coflCoins?: number)
    isDisabled: boolean
    redirectLink?: string
    countryCode?: string
    needsPostcode?: boolean
    northernIreland?: boolean
    paypalDiscount?: number
    stripeDiscount?: number
    lemonSqueezyDiscount?: number
    googlePlayDiscount?: number
    isSpecial1800CoinsMultiplier?: boolean
    isGooglePlayAvailable?: boolean
    isAndroidApp?: boolean
    currencyCode?: string
}

// prettier-ignore
const EU_Countries = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"]
const PAYPAL_STRIPE_ALLOWED = [...EU_Countries, 'GB', 'US']

export default function PurchaseElement(props: Props) {
    const isDisabled = props.isDisabled || !props.countryCode

    const standardAmounts = [1800, 5400, 10800, 36000, 90000]
    const isCustomAmount = !standardAmounts.includes(props.coflCoinsToBuy)
    const shouldPassCustomAmount = props.isSpecial1800CoinsMultiplier || isCustomAmount

    const googlePlayCard = (
        <>
            {props.isGooglePlayAvailable ? (
                <GenericProviderPurchaseCard
                    type="Google Play"
                    isDisabled={isDisabled}
                    onPay={() => {
                        props.onGooglePlayPay(props.googlePlayProductId, shouldPassCustomAmount ? props.coflCoinsToBuy : undefined)
                    }}
                    price={props.googlePlayPrice}
                    discount={props.googlePlayDiscount}
                    isRedirecting={
                        !shouldPassCustomAmount
                            ? props.googlePlayProductId === props.loadingProductId
                            : `${props.googlePlayProductId}_${props.coflCoinsToBuy}` === props.loadingProductId
                    }
                    disabledTooltip={props.disabledTooltip}
                    currencyCode={props.currencyCode}
                />
            ) : (
                <a href='https://play.google.com/store/apps/details?id=com.coflnet.sky'><p style={{ color: '#adb5bd', marginBottom: 0 }}>There are more options, eg. gift cards in our android app.</p>
                </a>
            )}
        </>
    )

    if (props.isAndroidApp) {
        return (
            <Card className={styles.premiumPlanCard} style={{ width: '100%' }}>
                <Card.Header>
                    <Card.Title>
                        <Number number={props.coflCoinsToBuy} /> CoflCoins
                    </Card.Title>
                </Card.Header>
                <Card.Body>
                    {googlePlayCard}
                </Card.Body>
            </Card>
        )
    }

    return (
        <Card className={styles.premiumPlanCard} style={{ width: '100%' }}>
            <Card.Header>
                <Card.Title>
                    <Number number={props.coflCoinsToBuy} /> CoflCoins
                </Card.Title>
            </Card.Header>
            <Card.Body>
                {props.isSpecial1800CoinsMultiplier ? (
                    <>
                        <p>
                            We noticed that your CoflCoins are not a multiple of <Number number={1800} /> and therefore you would not be able to use all of them
                            to buy premium. Here you can purchase <Number number={props.coflCoinsToBuy} /> CoflCoins to again be able to do that.
                        </p>
                        <p>
                            Due to the fees we have to pay to our payment providers we sadly can't provide purchases of less than <Number number={1800} />{' '}
                            CoflCoins at once.
                        </p>
                        <hr />
                    </>
                ) : null}
                {!props.northernIreland && props.countryCode && PAYPAL_STRIPE_ALLOWED.includes(props.countryCode) ? (
                    <>
                        <GenericProviderPurchaseCard
                            type="PayPal"
                            isDisabled={isDisabled || !!props.needsPostcode}
                            onPay={() => {
                                props.onPayPalPay(props.paypalProductId, shouldPassCustomAmount ? props.coflCoinsToBuy : undefined)
                            }}
                            price={props.paypalPrice}
                            redirectLink={props.redirectLink}
                            discount={props.paypalDiscount}
                            isRedirecting={
                                !shouldPassCustomAmount
                                    ? props.paypalProductId === props.loadingProductId
                                    : `${props.paypalProductId}_${props.coflCoinsToBuy}` === props.loadingProductId
                            }
                            disabledTooltip={props.disabledTooltip}
                            currencyCode={props.currencyCode}
                        />
                        <GenericProviderPurchaseCard
                            type="Stripe"
                            isDisabled={isDisabled || !!props.needsPostcode}
                            onPay={() => {
                                props.onStripePay(props.stripeProductId, shouldPassCustomAmount ? props.coflCoinsToBuy : undefined)
                            }}
                            price={props.stripePrice}
                            redirectLink={props.redirectLink}
                            discount={props.stripeDiscount}
                            isRedirecting={
                                !shouldPassCustomAmount
                                    ? props.stripeProductId === props.loadingProductId
                                    : `${props.stripeProductId}_${props.coflCoinsToBuy}` === props.loadingProductId
                            }
                            disabledTooltip={props.disabledTooltip}
                            currencyCode={props.currencyCode}
                        />
                    </>
                ) : (
                    <GenericProviderPurchaseCard
                        type="LemonSqueezy"
                        isDisabled={isDisabled}
                        onPay={() => {
                            props.onLemonSqeezyPay(props.lemonsqueezyProductId, shouldPassCustomAmount ? props.coflCoinsToBuy : undefined)
                        }}
                        price={props.lemonsqueezyPrice}
                        redirectLink={props.redirectLink}
                        discount={props.lemonSqueezyDiscount}
                        isRedirecting={
                            !shouldPassCustomAmount
                                ? props.lemonsqueezyProductId === props.loadingProductId
                                : `${props.lemonsqueezyProductId}_${props.coflCoinsToBuy}` === props.loadingProductId
                        }
                        disabledTooltip={props.disabledTooltip}
                        currencyCode={props.currencyCode}
                    />
                )}
                {googlePlayCard}
            </Card.Body>
        </Card>
    )
}
