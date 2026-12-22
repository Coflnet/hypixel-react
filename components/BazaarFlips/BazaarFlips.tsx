'use client'
import Image from 'next/image'
import React from 'react'
import { Alert } from 'react-bootstrap'
import api from '../../api/ApiHelper'
import { SpreadFlip } from '../../api/_generated/skyApi.schemas'
import { useGetApiFlipBazaarSpread } from '../../api/_generated/skyApi'
import { GenericFlipList, SortOption } from '../GenericFlipList'
import Link from 'next/link'
import { formatToPriceToShorten, numberWithThousandsSeparators, roundCoins } from '../../utils/Formatter'
import { getGeneratedApiErrorMessage, hasSuccessfulArrayResponse } from '../../utils/GeneratedApiResponseUtils'
import styles from './BazaarFlips.module.css'

const SORT_OPTIONS: SortOption<SpreadFlip>[] = [
    {
        label: 'Profit/Hour',
        value: 'profitPerHour',
        sortFunction: flips => flips.sort((a, b) => (b.flip?.profitPerHour || 0) - (a.flip?.profitPerHour || 0))
    },
    {
        label: 'Profit ⇧',
        value: 'profitAsc',
        sortFunction: flips => flips.sort((a, b) => (b.flip?.profitPerHour || 0) - (a.flip?.profitPerHour || 0))
    },
    {
        label: 'Profit ⇩',
        value: 'profitDesc',
        sortFunction: flips => flips.sort((a, b) => (a.flip?.profitPerHour || 0) - (b.flip?.profitPerHour || 0))
    },
    {
        label: 'Volume ⇩',
        value: 'volumeAsc',
        sortFunction: flips => flips.sort((a, b) => (b.flip?.volume || 0) - (a.flip?.volume || 0))
    },
    {
        label: 'Price ⇧',
        value: 'priceDesc',
        sortFunction: flips => flips.sort((a, b) => (a.flip?.sellPrice || 0) - (b.flip?.sellPrice || 0))
    },
    {
        label: 'Price ⇩',
        value: 'priceAsc',
        sortFunction: flips => flips.sort((a, b) => (b.flip?.sellPrice || 0) - (a.flip?.sellPrice || 0))
    },
    {
        label: 'Price x Volume ⇩',
        value: 'priceTimesVolumeAsc',
        sortFunction: flips => flips.sort((a, b) => ((a.flip?.sellPrice || 0) * (a.flip?.volume || 0)) - ((b.flip?.sellPrice || 0) * (b.flip?.volume || 0)))
    }
]

/** a short amount that is quick to compare, the exact number is its title */
function ShortNumber({ value, unit }: { value: number; unit: string }) {
    const amount = Math.abs(value)
    const short =
        amount < 100_000
            ? numberWithThousandsSeparators(amount < 100 ? roundCoins(amount) : Math.round(amount), ',', '.')
            : formatToPriceToShorten(amount, 1).replace('.0', '')
    return (
        <span title={`${numberWithThousandsSeparators(roundCoins(value), ',', '.')} ${unit}`}>
            {value < 0 ? '-' : ''}
            {short}
        </span>
    )
}

export function BazaarFlips() {
    const query = useGetApiFlipBazaarSpread()
    const response = query.data
    const flips = hasSuccessfulArrayResponse<SpreadFlip>(response) ? response.data : []
    const errorMessage = getGeneratedApiErrorMessage(response, query.error, 'Unable to load bazaar flips right now')

    function renderFlipContent(flip: SpreadFlip) {
        const profit = flip.flip?.profitPerHour || 0
        return (
            <div className={styles.card}>
                <div className={styles.header}>
                    <Image
                        crossOrigin="anonymous"
                        src={api.getItemImageUrl({ tag: flip.flip?.itemTag || '' }) || ''}
                        height="40"
                        width="40"
                        alt=""
                        className={styles.icon}
                        loading="lazy"
                    />
                    <div>
                        <h4>{flip.itemName}</h4>
                        {flip.isManipulated ? <span className={styles.warning}>Seems manipulated</span> : null}
                    </div>
                </div>
                <div className={styles.profit}>
                    <strong className={profit < 0 ? styles.loss : undefined}>
                        {profit > 0 ? '+' : ''}
                        <ShortNumber value={profit} unit="Coins" />
                    </strong>{' '}
                    profit per hour
                </div>
                <dl className={styles.stats}>
                    <div>
                        <dt>Buy order</dt>
                        <dd>
                            <ShortNumber value={flip.flip?.sellPrice || 0} unit="Coins" />
                        </dd>
                    </div>
                    <div>
                        <dt>Median</dt>
                        <dd>{flip.flip?.medianBuyPrice ? <ShortNumber value={flip.flip.medianBuyPrice} unit="Coins" /> : '-'}</dd>
                    </div>
                    <div>
                        <dt>Sell order</dt>
                        <dd>
                            <ShortNumber value={flip.flip?.buyPrice || 0} unit="Coins" />
                        </dd>
                    </div>
                    <div>
                        <dt>Sells/hour</dt>
                        <dd>
                            <ShortNumber value={(flip.flip?.volume || 0) / 168} unit="sells per hour" />
                        </dd>
                    </div>
                </dl>
            </div>
        )
    }

    function onFlipClick(flip: SpreadFlip) {
        const url = `https://sky.coflnet.com/item/${flip.flip?.itemTag}`
        window.open(url, '_blank')
    }

    // the smooth scrolling of the browser passes the end of the list, which loads more flips and pushes the help away
    function onHelpClick(event: React.MouseEvent) {
        event.preventDefault()
        document.getElementById('bazaar-help')?.scrollIntoView({ behavior: 'instant' })
    }

    function filterFunction(flip: SpreadFlip, nameFilter: string | null | undefined, minimumProfit: number): boolean {
        const nameMatch = !nameFilter || (flip.itemName?.toLowerCase().includes(nameFilter.toLowerCase()) ?? false)
        const profitMatch = (flip.flip?.profitPerHour || 0) >= minimumProfit
        return nameMatch && profitMatch
    }

    return (
        <>
            <p>
                <a href="#bazaar-help" onClick={onHelpClick}>
                    How do these flips work?
                </a>
            </p>
            {query.isLoading && !response ? (
                <p>Loading bazaar flips…</p>
            ) : errorMessage ? (
                <Alert variant="danger">{errorMessage}</Alert>
            ) : (
                <div className={styles.flips}>
                    <GenericFlipList
                        items={flips}
                        sortOptions={SORT_OPTIONS}
                        onFlipClick={onFlipClick}
                        getFlipLink={flip => `https://sky.coflnet.com/item/${flip.flip?.itemTag}`}
                        renderFlipContentAction={renderFlipContent}
                        filterFunction={filterFunction}
                        getItemKeyAction={flip => flip.itemName || ''}
                        premiumMessage="The top 3 flips can only be seen with starter premium or better"
                        clickMessage="Click on a flip for further details"
                    />
                </div>
            )}
            <section id="bazaar-help">
                <h2 className="h5 mt-4">How are spread flips calculated?</h2>
                <p>
                    The spread is the gap between the highest buy order and the lowest sell offer. The estimate deducts a 1.125% sale fee
                    and multiplies the remaining spread by the quieter side’s weekly volume divided by 168 hours.
                    Other traders compete for that volume. Check <Link href="/guides/avoid-taxes-and-losses">your own tax rate</Link> before ordering.
                </p>
                <p>
                    <Link href="/premiumBazaar">Premium Bazaar Flips</Link> also considers current demand and the order book. It requires a Premium subscription.
                </p>
                <h2 className="h5 mt-4">What does the manipulation warning mean?</h2>
                <p>
                    The current price is unusually high compared with the historical median. A game update can also cause a spike.
                    Check recent trades and the quantity available at nearby prices before buying.
                </p>
                <h2 className="h5 mt-4">Why are the top three flips hidden?</h2>
                <p>
                    Premium helps fund the price archive used for manipulation warnings. The top three listings require Starter Premium or higher.
                    You can also <Link href="/linkvertise">earn Starter Premium</Link>.
                </p>
                <h2 className="h5 mt-4">How do I make a Bazaar flip?</h2>
                <ol>
                    <li>Find the item in the Bazaar or use <code>/cofl bazaar</code> in game. Check the current prices on both sides.</li>
                    <li>Check the highest buy order and place a small bid that leaves room for tax and profit.</li>
                    <li>Compare the cost of a stack with filling your inventory. Even below 10k coins per item, a full inventory can tie up your whole purse.</li>
                    <li>Wait for the order to fill. If it stalls, check how many other orders are ahead of yours and how often the item trades.</li>
                    <li>Claim the filled items, check prices again and create a sell offer. Collect the coins when it sells.</li>
                </ol>
                <p>See the <Link href="/wiki/bazaar-flips">Bazaar guide</Link> for order examples and the in-game planner.</p>
            </section>
        </>
    )
}
