'use client'
import { getPickedItemName, splitSearchResultId } from '../../utils/Search/FilterResultId'
import ArrowUpIcon from '@mui/icons-material/ArrowUpward'
import HelpIcon from '@mui/icons-material/Help'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Badge, Button, ListGroup } from 'react-bootstrap'
import InfiniteScroll from 'react-infinite-scroll-component'
import api from '../../api/ApiHelper'
import { convertTagToName, getMinecraftColorCodedElement, getStyleForTier } from '../../utils/Formatter'
import { formatDateAndTime } from '../../utils/DateFormatUtils'
import { useIsMounted, useWasAlreadyLoggedIn } from '../../utils/Hooks'
import { isRateLimitError } from '../../utils/GeneratedApiResponseUtils'
import { useCooldown } from '../../hooks/useCooldown'
import { getLoadingElement } from '../../utils/LoadingUtils'
import { getHighestPriorityPremiumProduct, getPremiumType, PREMIUM_RANK } from '../../utils/PremiumTypeUtils'
import { CopyButton } from '../CopyButton/CopyButton'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import ItemFilter from '../ItemFilter/ItemFilter'
import Number from '../Number/Number'
import Search from '../Search/Search'
import SubscribeButton from '../SubscribeButton/SubscribeButton'
import Tooltip from '../Tooltip/Tooltip'
import styles from './PlayerDetailsList.module.css'

interface Props {
    player: Player
    loadingDataFunction(uuid: string, page: number, filter: ItemFilter)
    type: 'auctions' | 'bids'
    auctions?: Auction[]
    accountInfo?: AccountInfo
    // time of the server render, used until hydration so both renders agree on which auctions ended
    renderedAt: number
    onAfterLogin?()
}

interface ListState {
    listElements: (Auction | BidForList)[]
    allElementsLoaded: boolean
    yOffset: number
    playerUUID: string
    type: 'auctions' | 'bids'
}

// Remember unfiltered results and scroll positions when returning to a list.
const listStates: ListState[] = []

const FETCH_RESULT_SIZE = 10

const RATE_LIMIT_COOLDOWN_KEY = 'skyApi'

function PlayerDetailsList(props: Props) {
    const [listElementsState, setListElements] = useState<(Auction | BidForList)[]>(props.auctions || [])
    let listElements = listElementsState
    const [allElementsLoaded, setAllElementsLoaded] = useState(props.auctions ? props.auctions.length < FETCH_RESULT_SIZE : false)
    const [filteredItem, _setFilteredItem] = useState<Item>()
    const [filters, setFilters] = useState<FilterOptions[]>()
    const [itemFilterState, setItemFilter] = useState<ItemFilter>()
    let itemFilter = itemFilterState
    const [premiumRankState, setPremiumRank] = useState<PremiumType>()
    let premiumRank = premiumRankState
    const activeRequest = useRef<symbol | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)
    // the api limits per ip, so the cooldown is shared by the auction and bid lists and survives a tab switch
    const cooldown = useCooldown(RATE_LIMIT_COOLDOWN_KEY)
    const [rateLimited, setRateLimited] = useState(cooldown.isActive)
    const wasAlreadyLoggedIn = useWasAlreadyLoggedIn()
    const isMounted = useIsMounted()
    const now = isMounted ? Date.now() : props.renderedAt

    const filteredItemRef = useRef(filteredItem)
    filteredItemRef.current = filteredItem

    useEffect(() => {
        loadFilters()
    }, [])

    useEffect(() => {
        const listState = getListState()
        let restoreScroll: ReturnType<typeof setTimeout> | undefined
        if (listState !== undefined) {
            setListElements(listState.listElements)
            setAllElementsLoaded(listState.allElementsLoaded)
            restoreScroll = setTimeout(() => {
                window.scrollTo({
                    left: 0,
                    top: listState.yOffset,
                    behavior: 'instant'
                })
            }, 100)
        }

        return () => {
            activeRequest.current = null
            clearTimeout(restoreScroll)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.player.uuid])

    useEffect(() => {
        if (!props.auctions) {
            loadNewElements()
        }
    }, [props.auctions])

    function onAfterLogin() {
        api.refreshLoadPremiumProducts(products => {
            const highestPremium = getHighestPriorityPremiumProduct(products)
            if (highestPremium) {
                const highestPremiumType = getPremiumType(highestPremium)
                premiumRank = highestPremiumType
                setPremiumRank(highestPremiumType)
            }
            if (props.onAfterLogin) {
                props.onAfterLogin()
            }
        })
    }

    function setFilteredItem(item?: Item) {
        filteredItemRef.current = item
        _setFilteredItem(item)
        setListElements([])
        setAllElementsLoaded(false)
        loadNewElements(true)
        loadFilters()
    }

    function loadFilters() {
        return api
            .getFilters(filteredItemRef.current ? filteredItemRef.current.tag : '*')
            .then(filters => {
                setFilters(filters)
            })
            // the api helper already reported the error, the list works without filter options
            .catch(() => {})
    }

    function showFilter(): boolean {
        return ((props.accountInfo && props.accountInfo?.mcId === props.player.uuid) ||
            (premiumRank && premiumRank.priority >= PREMIUM_RANK.STARTER)) as boolean
    }

    const onListElementClick = () => {
        const listState = getListState()
        if (listState?.listElements === listElements) {
            listState.yOffset = window.pageYOffset
        }
    }

    const loadNewElements = (reset?: boolean): void => {
        if (activeRequest.current && !reset) {
            return
        }
        // every request during the cooldown is rejected again and counts towards the api's scraping detection
        if (cooldown.isActive()) {
            activeRequest.current = null
            setRateLimited(true)
            return
        }

        const filter = { ...itemFilter }
        if (filteredItemRef.current) {
            filter['tag'] = filteredItemRef.current.tag
        }

        const request = Symbol()
        activeRequest.current = request
        setLoadFailed(false)
        setRateLimited(false)
        props
            .loadingDataFunction(props.player.uuid, reset ? 0 : Math.ceil(listElements.length / FETCH_RESULT_SIZE), filter)
            .then(newListElements => {
                if (activeRequest.current !== request) {
                    return
                }
                activeRequest.current = null
                const reachedEnd = newListElements.length === 0
                setAllElementsLoaded(reachedEnd)

                listElements = reset ? newListElements : listElements.concat(newListElements)

                newListElements.forEach(auction => {
                    auction.item.iconUrl = api.getItemImageUrl(auction.item)
                })
                setListElements(listElements)
                if (Object.keys(filter).length === 0) {
                    updateListState(reachedEnd)
                }

                if (listElements.length < FETCH_RESULT_SIZE && newListElements.length !== 0) {
                    loadNewElements()
                }
            })
            // the api helper already reported the error; keep the list open so the page can be retried
            .catch(error => {
                // recorded even after an unmount, the next list must not send a request during the cooldown either
                if (isRateLimitError(error)) {
                    cooldown.start(error.retryAfterSeconds ?? 0)
                }
                if (activeRequest.current !== request) {
                    return
                }
                activeRequest.current = null
                setLoadFailed(true)
                setRateLimited(isRateLimitError(error))
            })
    }

    const getLoader = () => {
        if (rateLimited) {
            return getRateLimitMessage()
        }
        if (loadFailed) {
            return (
                <div className={styles.loadFailed}>
                    <p>Loading more {props.type} failed.</p>
                    <Button onClick={() => loadNewElements()}>Try again</Button>
                </div>
            )
        }
        return (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div>
                    <div>{getLoadingElement()}</div>
                    <Button
                        onClick={() => {
                            loadNewElements()
                        }}
                    >
                        Click here to manually load new data...
                    </Button>
                </div>
            </div>
        )
    }

    const getRateLimitMessage = () => {
        const waiting = cooldown.secondsLeft > 0
        return (
            <div className={styles.loadFailed}>
                <p>
                    Too many requests were sent in a short time.{' '}
                    {waiting ? `You can load more ${props.type} in ${cooldown.secondsLeft} s.` : `You can load more ${props.type} now.`}
                </p>
                <Button disabled={waiting} onClick={() => loadNewElements()}>
                    {waiting ? `Try again in ${cooldown.secondsLeft} s` : 'Try again'}
                </Button>
            </div>
        )
    }

    const getCoinImage = () => {
        return <Image src="/Coin.png" height={35} width={35} alt="auction house logo" loading="lazy" />
    }

    const getItemImageElement = (listElement: Auction | BidForList) => {
        return listElement.item.tag ? (
            <Image
                crossOrigin="anonymous"
                className="auctionItemImage"
                src={api.getItemImageUrl(listElement.item) || ''}
                style={{ marginRight: '10px' }}
                alt="item icon"
                height="48"
                width="48"
                loading="lazy"
            />
        ) : undefined
    }

    const updateListState = (reachedEnd: boolean) => {
        const listState = getListState()
        if (listState) {
            listState.allElementsLoaded = reachedEnd
            listState.listElements = listElements
        } else {
            listStates.push({
                type: props.type,
                listElements: listElements,
                playerUUID: props.player.uuid,
                yOffset: window.pageYOffset,
                allElementsLoaded: reachedEnd
            })
        }
    }

    const getListState = (): ListState | undefined => {
        return listStates.find(state => {
            return state.playerUUID === props.player.uuid && state.type === props.type
        })
    }

    const bottomElements = (
        <div className={styles.fixedBottom}>
            {props.type === 'auctions' ? (
                <>
                    <div className={styles.btnBottom}>
                        <SubscribeButton type="player" topic={props.player.uuid} />
                    </div>
                    <CopyButton
                        buttonVariant="primary"
                        buttonWrapperClass={styles.btnBottom}
                        copyValue={'/ah ' + props.player.name}
                        successMessage={
                            <p>
                                Copied ingame link <br /> <i>/ah {props.player.name}</i>
                            </p>
                        }
                    />
                    <div className={styles.btnBottom}>
                        <Button
                            aria-label="up button"
                            variant="primary"
                            className={styles.upButton}
                            onClick={() => {
                                window.scrollTo({ top: 0, behavior: 'smooth' })
                            }}
                        >
                            <ArrowUpIcon />
                        </Button>
                    </div>
                </>
            ) : null}
            {props.type === 'bids' ? (
                <>
                    <div className={styles.btnBottom}>
                        <SubscribeButton type="player" topic={props.player.uuid} />
                    </div>
                    <Button
                        variant="primary"
                        className={styles.btnBottom}
                        onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                    >
                        <ArrowUpIcon />
                    </Button>
                </>
            ) : null}
        </div>
    )

    const list = listElements.map((listElement, i) => {
        return (
            <ListGroup.Item action className={styles.listGroupItem} key={'listItem-' + i} onClick={onListElementClick}>
                <span key={listElement.uuid} className={`${styles.disableLinkStyle} ${styles.listItemLink}`}>
                    <Link href={`/auction/${listElement.uuid}`} className="disableLinkStyle">
                        <div>
                            <h4 style={{ ...getStyleForTier(listElement.item.tag) }}>
                                {getItemImageElement(listElement)}
                                {getMinecraftColorCodedElement(listElement.item.name || convertTagToName(listElement.item.tag))}
                                {listElement.end.getTime() < now || (listElement.bin && listElement.highestBid > 0) ? (
                                    <Badge bg="danger" style={{ marginLeft: '10px' }}>
                                        Ended
                                    </Badge>
                                ) : (
                                    <Badge bg="info" style={{ marginLeft: '10px' }}>
                                        Running
                                    </Badge>
                                )}
                                {listElement.bin ? (
                                    <Badge bg="success" style={{ marginLeft: '5px' }}>
                                        BIN
                                    </Badge>
                                ) : (
                                    ''
                                )}
                            </h4>
                            <p>
                                Highest Bid: <Number number={listElement.highestBid} /> {getCoinImage()}
                            </p>
                            {props.type === 'auctions' ? (
                                <p>
                                    Starting Bid: <Number number={(listElement as Auction).startingBid} /> {getCoinImage()}
                                </p>
                            ) : (
                                <p>
                                    Highest Own: <Number number={(listElement as BidForList).highestOwn} /> {getCoinImage()}
                                </p>
                            )}
                            <p>End of Auction: {formatDateAndTime(listElement.end, isMounted)}</p>
                        </div>
                    </Link>
                </span>
            </ListGroup.Item>
        )
    })

    return (
        <div className={styles.playerDetailsList}>
            {!showFilter() ? (
                <p>
                    <Tooltip
                        content={
                            <span>
                                How to filter auctions/bids{' '}
                                <Link href="/premium">
                                    <HelpIcon style={{ color: '#007bff', cursor: 'pointer' }} />
                                </Link>
                            </span>
                        }
                        hoverPlacement="bottom"
                        type="hover"
                        tooltipContent={
                            <>
                                <p>Claim your account to filter your own auctions/bids.</p>
                                <p>If you have starter premium or above you are able to use the filter for any player.</p>
                            </>
                        }
                    />
                </p>
            ) : (
                <>
                    <div style={{ marginLeft: '40px', marginRight: '40px' }}>
                        <Search
                            selected={filteredItem}
                            type="item"
                            searchFunction={api.itemSearch}
                            onSearchresultClick={item => {
                                setFilteredItem({
                                    ...item.dataItem,
                                    name: getPickedItemName(item, splitSearchResultId(item.id).filter),
                                    tag: splitSearchResultId(item.id).tag
                                })
                            }}
                            hideNavbar={true}
                            placeholder="Search item"
                            enableReset={true}
                            onResetClick={() => setFilteredItem(undefined)}
                            hideOptions={true}
                            preventDisplayOfPreviousSearches={true}
                        />
                    </div>
                    <ItemFilter
                        filters={filters}
                        onFilterChange={filter => {
                            itemFilter = { ...filter }
                            setItemFilter(itemFilter)
                            setListElements([])
                            setAllElementsLoaded(false)
                            loadNewElements(true)
                        }}
                    />
                </>
            )}
            {wasAlreadyLoggedIn ? (
                <div style={{ visibility: 'collapse', height: 0 }}>
                    <GoogleSignIn onAfterLogin={onAfterLogin} />
                </div>
            ) : null}
            {listElements.length === 0 && allElementsLoaded ? (
                <div className={styles.noElementFound}>
                    <Image src="/Barrier.png" height="24" width="24" alt="not found icon" style={{ float: 'left', marginRight: '5px' }} />
                    <p>No {props.type} found</p>
                </div>
            ) : (
                <InfiniteScroll
                    style={{ overflow: 'hidden' }}
                    dataLength={listElements.length}
                    next={() => {
                        loadNewElements()
                    }}
                    hasMore={!allElementsLoaded}
                    loader={getLoader()}
                >
                    <ListGroup className={styles.list}>{list}</ListGroup>
                </InfiniteScroll>
            )}
            {bottomElements}
        </div>
    )
}

export default PlayerDetailsList
