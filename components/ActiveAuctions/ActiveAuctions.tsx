'use client'
/* eslint-disable jsx-a11y/anchor-is-valid */
import moment from 'moment'
import Link from 'next/link'
import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { Button, Card, Form } from 'react-bootstrap'
import InfiniteScroll from 'react-infinite-scroll-component'
import api from '../../api/ApiHelper'
import { useStateWithRef, useWasAlreadyLoggedIn } from '../../utils/Hooks'
import { getMoreAuctionsElement } from '../../utils/ListUtils'
import { getLoadingElement } from '../../utils/LoadingUtils'
import { getHighestPriorityPremiumProduct, getPremiumType, PREMIUM_RANK, PREMIUM_TYPES } from '../../utils/PremiumTypeUtils'
import { useActiveAuctionSubscription } from '../../hooks/useActiveAuctionSubscription'
import { cleanFilters } from '../../utils/ActiveAuctionUtils'
import { parsePlayer } from '../../utils/Parser/APIResponseParser'
import { appendLoadedPage, rememberGone, removeAuction, replaceWithLoadedPage, toRecentAuction, upsertLiveAuction } from '../../utils/ItemActiveAuctionsLive'
import { CopyButton } from '../CopyButton/CopyButton'
import styles from './ActiveAuctions.module.css'
import Image from 'next/image'
import Number from '../Number/Number'

interface Props {
    item: Item
    filter?: ItemFilter
}

const ORDERS = [
    { label: 'Lowest price', value: 'LOWEST_PRICE' },
    { label: 'Highest price', value: 'HIGHEST_PRICE' },
    { label: 'Ending soon', value: 'ENDING_SOON' }
]

const FETCH_RESULT_SIZE = 12
// how long a sold/ended/cancelled auction stays visible (greyed out) before it is removed
const GONE_REMOVE_DELAY_MS = 4000
const GONE_LABELS: { [reason: string]: string } = { sold: 'Sold', ended: 'Ended', cancelled: 'Cancelled' }

let currentLoad

function getMaxPages(premiumType?: PremiumType): number {
    switch (premiumType?.priority) {
        case PREMIUM_RANK.STARTER:
            return 5
        case PREMIUM_RANK.PREMIUM:
        case PREMIUM_RANK.PREMIUM_PLUS:
            return 10
        default:
            return 1
    }
}

function ActiveAuctions(props: Props) {
    const [activeAuctions, setActiveAuctions, activeAuctionsRef] = useStateWithRef<RecentAuction[]>([])
    const [order, setOrder] = useState<string>(ORDERS[0].value)
    const [allElementsLoaded, setAllElementsLoaded] = useState(false)
    const [currentPremiumType, setPremiumType] = useState<PremiumType>()
    let premiumType = currentPremiumType
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const wasAlreadyLoggedIn = useWasAlreadyLoggedIn()
    const isLoadingElements = useRef(false)
    // counted instead of derived from the list length, which live inserts and removals change; auctions that end on the
    // server still shift its offsets (inherent to offset paging), so roughly one row per removal can be skipped
    const nextPage = useRef(0)
    // the server has no further page (unlike `allElementsLoaded`, which is also set when the plan's page cap is reached)
    const serverExhausted = useRef(false)
    // bumped after every load so the live subscription is re-sent with the shown uuids (needed for `auctionGone`)
    const [loadToken, setLoadToken] = useState(0)
    const [goneReasons, setGoneReasons] = useState<{ [uuid: string]: string }>({})
    const goneUuids = useRef(new Set<string>())
    const goneTimers = useRef(new Set<ReturnType<typeof setTimeout>>())

    const filterRef = useRef(props.filter)
    filterRef.current = props.filter

    const orderRef = useRef(order)
    orderRef.current = order

    const itemRef = useRef(props.item)
    itemRef.current = props.item

    useEffect(() => {
        loadActiveAuctions(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.item.tag, JSON.stringify(props.filter), order])

    useEffect(() => () => goneTimers.current.forEach(timer => clearTimeout(timer)), [])

    useActiveAuctionSubscription({
        tags: [props.item.tag],
        filter: cleanFilters(props.filter),
        getKnownUuids: () => activeAuctionsRef.current.map(a => a.uuid),
        onAuction: onLiveAuction,
        onGone: onLiveGone,
        loadToken,
        enabled: !!props.item.tag
    })

    /** a new matching listing or a new bid on a shown one */
    function onLiveAuction(preview: ActiveAuctionPreview) {
        if (goneUuids.current.has(preview.uuid)) {
            return
        }
        const auction = toRecentAuction(preview, parsePlayer({ uuid: preview.auctioneerId, name: preview.playerName }))
        // while the first page loads the list takes everything, the page load sorts it in
        const loadingFirstPage = isLoadingElements.current && nextPage.current === 0
        const hasMore = !serverExhausted.current && !loadingFirstPage
        setActiveAuctions(upsertLiveAuction(activeAuctionsRef.current, auction, orderRef.current, hasMore))
    }

    /** a shown auction was sold, ended or cancelled: grey it out briefly, then remove it */
    function onLiveGone(gone: { uuid: string; reason: string }) {
        rememberGone(goneUuids.current, gone.uuid)
        if (!activeAuctionsRef.current.some(a => a.uuid === gone.uuid)) {
            return
        }
        setGoneReasons(reasons => ({ ...reasons, [gone.uuid]: gone.reason }))
        const timer = setTimeout(() => {
            goneTimers.current.delete(timer)
            removeGoneAuction(gone.uuid)
        }, GONE_REMOVE_DELAY_MS)
        goneTimers.current.add(timer)
    }

    function removeGoneAuction(uuid: string) {
        const remaining = removeAuction(activeAuctionsRef.current, uuid)
        setActiveAuctions(remaining)
        setGoneReasons(reasons => {
            const next = { ...reasons }
            delete next[uuid]
            return next
        })
        // everything shown ended live, but the server has more: an empty list would skip every push, so start over
        if (remaining.length === 0 && !serverExhausted.current && !isLoadingElements.current) {
            loadActiveAuctions(true)
        }
    }

    function loadActiveAuctions(reset: boolean = false) {
        if (reset) {
            nextPage.current = 0
            serverExhausted.current = false
            setActiveAuctions([])
            setAllElementsLoaded(false)
        }

        // includes the order, so a page still loading for the previous order is never merged into the new list
        const filterString = JSON.stringify({
            item: itemRef.current,
            filter: filterRef.current,
            order: orderRef.current
        })
        if (isLoadingElements.current && !reset) {
            return
        }
        isLoadingElements.current = true
        currentLoad = filterString

        const page = reset ? 0 : nextPage.current
        const maxPages = getMaxPages(premiumType)

        const filter = { ...filterRef.current }

        if (page >= maxPages) {
            setAllElementsLoaded(true)
            isLoadingElements.current = false
            return
        }
        filter['page'] = page.toString()

        api.getActiveAuctions(itemRef.current, orderRef.current, filter)
            .then(auctions => {
                if (currentLoad !== filterString) {
                    return
                }
                isLoadingElements.current = false
                const hasMore = auctions.length >= FETCH_RESULT_SIZE
                if (!hasMore) {
                    serverExhausted.current = true
                    setAllElementsLoaded(true)
                } else if (reset) {
                    // if reset and there are more to load, load another batch to not break the endless scrolling
                    setTimeout(() => {
                        loadActiveAuctions()
                    }, 0)
                }

                nextPage.current = page + 1
                const current = activeAuctionsRef.current
                setActiveAuctions(
                    reset
                        ? replaceWithLoadedPage(current, auctions, goneUuids.current, orderRef.current, hasMore)
                        : appendLoadedPage(current, auctions, goneUuids.current)
                )
                setLoadToken(token => token + 1)
            })
            .catch(() => {
                if (currentLoad !== filterString) {
                    return
                }
                isLoadingElements.current = false
                setActiveAuctions([])
            })
    }

    const onOrderChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const selectedIndex = event.target.options.selectedIndex
        const order = event.target.options[selectedIndex].getAttribute('data-id')!

        setOrder(order)
    }

    function onAfterLogin() {
        console.log('onAfterLogin called')
        api.getPremiumProducts()
            .then(products => {
                setIsLoggedIn(true)
                const activePremium = getHighestPriorityPremiumProduct(products)
                if (!activePremium) {
                    return
                }
                const highestPremium = getPremiumType(activePremium)
                premiumType = highestPremium
                setPremiumType(highestPremium)
                // no loads inside state updaters: React may run an updater twice (strict mode), loading the list twice
                setAllElementsLoaded(false)
                if (highestPremium !== null) {
                    loadActiveAuctions(true)
                }
            })
            .catch(() => {
                setIsLoggedIn(false)
                setPremiumType(PREMIUM_TYPES.find(p => p.productId === 'premium'))
                setAllElementsLoaded(false)
                loadActiveAuctions(true)
            })
    }

    const activeAuctionList = activeAuctions.map(activeAuction => {
        const goneLabel = goneReasons[activeAuction.uuid] ? GONE_LABELS[goneReasons[activeAuction.uuid]] || 'Gone' : null
        return (
            <div className={`${styles.cardWrapper} ${goneLabel ? styles.gone : ''}`} key={activeAuction.uuid}>
                <Card>
                    <span>
                        <Link href={`/auction/${activeAuction.uuid}`} className="disableLinkStyle">
                            <Card.Header style={{ padding: '10px' }}>
                                <div style={{ display: 'flex', alignContent: 'center', justifyContent: 'space-between' }}>
                                    <Image
                                        crossOrigin="anonymous"
                                        className="playerHeadIcon"
                                        src={api.getItemImageUrl(props.item) || ''}
                                        height={32}
                                        width={32}
                                        alt=""
                                        style={{ marginRight: '5px' }}
                                        loading="lazy"
                                    />
                                    <span style={{ padding: '2px', textAlign: 'center' }}>
                                        <Number number={activeAuction.price} /> Coins
                                    </span>
                                    <div onClick={e => e.preventDefault()}>
                                        <CopyButton
                                            buttonVariant="primary"
                                            copyValue={'/viewauction ' + activeAuction.uuid}
                                            runInGame
                                            successMessage={
                                                <p>
                                                    Copied ingame link <br />
                                                    <i>/viewauction {activeAuction.uuid}</i>
                                                </p>
                                            }
                                        />
                                    </div>
                                </div>
                            </Card.Header>
                        </Link>
                    </span>
                    <Card.Body style={{ padding: '10px' }}>
                        <Image
                            style={{ marginRight: '15px' }}
                            crossOrigin="anonymous"
                            className="playerHeadIcon"
                            src={activeAuction.seller.iconUrl || ''}
                            alt=""
                            height={24}
                            width={24}
                            loading="lazy"
                        />
                        <span>{activeAuction.playerName}</span>
                        <hr />
                        <p>{goneLabel ?? 'ends ' + moment(activeAuction.end).fromNow()}</p>
                    </Card.Body>
                </Card>
            </div>
        )
    })

    const orderListElement = ORDERS.map(order => {
        return (
            <option key={order.value} value={order.value} data-id={order.value}>
                {order.label}
            </option>
        )
    })

    return (
        <div className="active-auctions">
            <div className="active-auctions-list">
                <div style={{ margin: '20px' }}>
                    <Form.Select onChange={onOrderChange}>{orderListElement}</Form.Select>
                    <small className="text-muted">New listings and sales show up live, no need to reload.</small>
                </div>
                {activeAuctions.length > 0 ? (
                    <InfiniteScroll
                        style={{ overflow: 'hidden' }}
                        dataLength={activeAuctionList.length}
                        next={() => {
                            loadActiveAuctions()
                        }}
                        hasMore={!allElementsLoaded}
                        loader={
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <div>
                                    <div>{getLoadingElement()}</div>
                                    <Button
                                        onClick={() => {
                                            loadActiveAuctions()
                                        }}
                                    >
                                        Click here to manually load new data...
                                    </Button>
                                </div>
                            </div>
                        }
                    >
                        {activeAuctionList}
                    </InfiniteScroll>
                ) : (
                    <p style={{ textAlign: 'center' }}>No active auctions found</p>
                )}
            </div>
            {getMoreAuctionsElement(
                'active-auctions-load-more',
                isLoggedIn,
                wasAlreadyLoggedIn,
                premiumType,
                onAfterLogin,
                <span>
                    You currently use Starter Premium. You can see up to 120 active auctions with
                    <Link href={'/premium?tier=premium'}>Premium</Link>
                </span>
            )}
        </div>
    )
}

export default ActiveAuctions
