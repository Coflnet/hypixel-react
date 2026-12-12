'use client'
import moment from 'moment'
import Link from 'next/link'
import { useEffect, useState, type JSX } from 'react'
import { Badge, Button, Card, ListGroup, Modal, OverlayTrigger, Tooltip as TooltipBootstrap } from 'react-bootstrap'
import Countdown from 'react-countdown'
import { toast } from 'react-toastify'
import { v4 as generateUUID } from 'uuid'
import api from '../../api/ApiHelper'
import {
    convertTagToName,
    formatDungeonStarsInString as getDungeonStarFormattedItemName,
    getMinecraftColorCodedElement,
    getStyleForTier
} from '../../utils/Formatter'
import { formatDateAndTime } from '../../utils/DateFormatUtils'
import { useForceUpdate, useIsMounted } from '../../utils/Hooks'
import { useLiveAuctionSubscription } from '../../hooks/useLiveAuctionSubscription'
import { getLoadingElement } from '../../utils/LoadingUtils'
import { isClientSideRendering } from '../../utils/SSRUtils'
import { CopyButton } from '../CopyButton/CopyButton'
import { AuctionCraftCost } from './AuctionCraftCost'
import FlipBased from '../Flipper/FlipBased/FlipBased'
import SubscribeButton from '../SubscribeButton/SubscribeButton'
import Tooltip from '../Tooltip/Tooltip'
import styles from './AuctionDetails.module.css'
import { Help as HelpIcon, ArrowDropDown as ArrowDownIcon, ArrowRight as ArrowRightIcon } from '@mui/icons-material'
import { FilterChecker } from '../FilterChecker/FilterChecker'
import Image from 'next/image'
import Number from '../Number/Number'
import { parseAuctionDetails } from '../../utils/Parser/APIResponseParser'
import ItemHistory from '../OwnerHistory/OwnerHistory'

interface Props {
    auctionUUID: string
    auctionDetails?: Parameters<typeof parseAuctionDetails>[0]
    retryCounter?: number
    unparsedAuctionDetails?: Parameters<typeof parseAuctionDetails>[0]
    copyButtonValue: 'ingame' | 'web'
    showCraftCost?: boolean
}

function AuctionDetails(props: Props) {
    const [isNoAuctionFound, setIsNoAuctionFound] = useState(false)
    const [auctionDetails, setAuctionDetails] = useState<AuctionDetails | undefined>(props.auctionDetails ? parseAuctionDetails(props.auctionDetails) : undefined)
    const [unparsedAuctionDetails, setUnparsedAuctionDetails] = useState(props.unparsedAuctionDetails)
    const [isLoading, setIsLoading] = useState(false)
    const [showBasedOnDialog, setShowBasedOnDialog] = useState(false)
    const [showFilterChecker, setShowFilterChecker] = useState(false)
    const [showItemHistoryDialog, setShowItemHistoryDialog] = useState(false)
    const forceUpdate = useForceUpdate()
    const isMounted = useIsMounted()

    useEffect(() => {
        // Dont load auction details if
        // - either the auctionUUID is not present (then it cant be loaded here and needs props.auctionDetails)
        // - or props.auctionDetails is already filled
        if (!props.auctionUUID || props.auctionDetails) {
            return
        }
        loadAuctionDetails(props.auctionUUID!)
    }, [props.auctionUUID])

    // subscribe to live updates so new bids show up without a page refresh
    useLiveAuctionSubscription(() => api.subscribeAuctionUpdates(props.auctionUUID, applyAuctionUpdate), [props.auctionUUID], !!props.auctionUUID)

    function applyAuctionUpdate(newAuctionDetails: AuctionDetails) {
        newAuctionDetails.bids.sort((a, b) => b.amount - a.amount)
        newAuctionDetails.auction.item.iconUrl = api.getItemImageUrl(newAuctionDetails.auction.item)
        setAuctionDetails(newAuctionDetails)

        const namePromises: Promise<void>[] = []
        newAuctionDetails.bids.forEach(bid => {
            namePromises.push(
                api.getPlayerName(bid.bidder.uuid).catch(() => '').then(name => {
                    bid.bidder.name = name
                })
            )
        })
        namePromises.push(
            api.getPlayerName(newAuctionDetails.auctioneer.uuid).catch(() => '').then(name => {
                newAuctionDetails.auctioneer.name = name
            })
        )
        Promise.all(namePromises).then(() => {
            forceUpdate()
        })
    }

    let tryNumber = 1
    function loadAuctionDetails(auctionUUID: string) {
        // if auction details are already available, don't show loading animation to prevent flickering
        if (!auctionDetails) {
            setIsLoading(true)
        }
        api.getAuctionDetails(auctionUUID)
            .then(result => {
                setUnparsedAuctionDetails(result.original)
                const auctionDetails = result.parsed
                auctionDetails.bids.sort((a, b) => b.amount - a.amount)
                auctionDetails.auction.item.iconUrl = api.getItemImageUrl(auctionDetails.auction.item)
                setAuctionDetails(auctionDetails)
                api.getItemDetails(auctionDetails.auction.item.tag).then(item => {
                    if (!auctionDetails.auction.item.name) {
                        auctionDetails.auction.item.name = item.name
                    }
                    setAuctionDetails(auctionDetails)
                    forceUpdate()
                })

                const namePromises: Promise<void>[] = []
                auctionDetails.bids.forEach(bid => {
                    const promise = api.getPlayerName(bid.bidder.uuid).catch(() => '').then(name => {
                        bid.bidder.name = name
                    })
                    namePromises.push(promise)
                })
                namePromises.push(
                    api.getPlayerName(auctionDetails.auctioneer.uuid).catch(() => '').then(name => {
                        auctionDetails.auctioneer.name = name
                    })
                )
                Promise.all(namePromises).then(() => {
                    forceUpdate()
                    setIsLoading(false)
                })
            })
            .catch(error => {
                setIsLoading(false)
                if (tryNumber < (props.retryCounter || 5)) {
                    tryNumber++
                    setTimeout(() => {
                        loadAuctionDetails(auctionUUID)
                    }, 2000)
                } else {
                    setIsNoAuctionFound(true)
                    if (error) {
                        toast.error(error.message)
                    }
                }
            })
    }

    const isRunning = (auctionDetails: AuctionDetails) => {
        return auctionDetails.auction.end.getTime() >= Date.now() && !(auctionDetails.auction.bin && auctionDetails.bids.length > 0)
    }

    const getTimeToolTipString = () => {
        if (!auctionDetails) {
            return ''
        }

        if (auctionDetails?.auction.bin && auctionDetails.auction.highestBid > 0 && auctionDetails.bids.length > 0) {
            return moment(auctionDetails.bids[0].timestamp).format('MMMM Do YYYY, h:mm:ss a')
        }
        return moment(auctionDetails.auction.end).format('MMMM Do YYYY, h:mm:ss a')
    }

    function getNBTElement(): JSX.Element | null {
        if (!auctionDetails?.nbtData) {
            return null
        }
        return (
            <div className={styles.detailContainer}>
                {Object.keys(auctionDetails?.nbtData).map(key => {
                    const currentNBT = auctionDetails?.nbtData[key]
                    return (
                        <div className={styles.detailRow} key={key}>
                            <span className={styles.label}>
                                <Badge bg={labelBadgeVariant}>{formatNBTKey(key)}:</Badge>
                            </span>
                            <span className="ellipse">{formatNBTValue(key, currentNBT, auctionDetails)}</span>
                        </div>
                    )
                })}
            </div>
        )
    }

    function getCopyButtonValue(auctionDetails: AuctionDetails) {
        if (!isClientSideRendering()) {
            return ''
        }
        if (props.copyButtonValue === 'web') {
            return `${location.origin}/auction/${auctionDetails.auction.uuid}`
        }
        return isRunning(auctionDetails) ? '/viewauction ' + auctionDetails.auction.uuid : `${location.origin}/auction/${auctionDetails.auction.uuid}`
    }

    function formatNBTKey(key: string) {
        if (key === 'mending') {
            return 'Vitality'
        }
        return convertTagToName(key)
    }

    function formatNBTValue(key: string, value: string, auctionDetails?: AuctionDetails) {
        const tagNbt = [
            'heldItem',
            'personal_compact_0',
            'personal_compact_1',
            'personal_compact_2',
            'personal_compact_3',
            'personal_compact_4',
            'personal_compact_5',
            'personal_compact_6',
            'personal_compact_7',
            'personal_compact_8',
            'personal_compact_9',
            'personal_compact_10',
            'personal_compact_11',
            'personal_compactor_0',
            'personal_compactor_1',
            'personal_compactor_2',
            'personal_compactor_3',
            'personal_compactor_4',
            'personal_compactor_5',
            'personal_compactor_6',
            'personal_deletor_0',
            'personal_deletor_1',
            'personal_deletor_2',
            'personal_deletor_3',
            'personal_deletor_4',
            'personal_deletor_5',
            'personal_deletor_6',
            'personal_deletor_7',
            'personal_deletor_8',
            'personal_deletor_9',
            'last_potion_ingredient',
            'power_ability_scroll',
            'skin'
        ]

        if (key === 'rarity_upgrades') {
            if (value === '0') {
                return 'false'
            }
            if (value === '1') {
                return 'true'
            }
            return value
        }

        if (key === 'color') {
            const decSplits = value ? value.split(':') : []
            const hexSplits: string[] = []
            decSplits.forEach(split => {
                hexSplits.push(parseInt(split).toString(16).padStart(2, '0'))
            })
            return (
                <Tooltip
                    type="hover"
                    content={
                        <span>
                            <span>{hexSplits.join('')}</span>{' '}
                            <span
                                style={{
                                    textAlign: 'center',
                                    display: 'inline-block',
                                    width: '16px',
                                    height: '16px',
                                    backgroundColor: `#${hexSplits.join('')}`,
                                    borderRadius: '50%',
                                    borderColor: 'black',
                                    border: 'solid black 1px',
                                    marginLeft: '4px'
                                }}
                            ></span>
                        </span>
                    }
                    tooltipContent={<span>{value}</span>}
                />
            )
        }

        if (key === 'date') {
            const date = new Date(parseInt(value))
            return formatDateAndTime(date, isMounted)
        }

        // Don't use the number formating if it includes a 'e' as it is then treated as an exponential number resulting in displaying "∞"
        if (!isNaN(globalThis.Number(value)) && !value.toString().includes('e')) {
            return <Number number={value} />
        }

        const index = tagNbt.findIndex(tag => tag === key)
        if (index !== -1) {
            if (key === 'skin' && auctionDetails?.auction?.item?.tag?.startsWith('PET_')) {
                return <Link href={'/item/PET_SKIN_' + value}>{convertTagToName(value)}</Link>
            }
            return <Link href={'/item/' + value}>{convertTagToName(value)}</Link>
        }

        if (value?.toString().includes('§')) {
            return getMinecraftColorCodedElement(value, false)
        }

        return value.toString()
    }

    const labelBadgeVariant = 'primary'
    const binBadgeVariant = 'success'
    const countBadgeVariant = 'dark'

    const basedOnDialog = showBasedOnDialog ? (
        <Modal
            size={'xl'}
            show={showBasedOnDialog}
            onHide={() => {
                setShowBasedOnDialog(false)
            }}
        >
            <Modal.Header closeButton>
                <Modal.Title>Similar auctions from the past</Modal.Title>
            </Modal.Header>
            <Modal.Body>{auctionDetails ? <FlipBased auctionUUID={auctionDetails.auction.uuid} item={auctionDetails.auction.item} /> : null}</Modal.Body>
        </Modal>
    ) : null

    const previousOwnersDialog = showItemHistoryDialog ? (
        <Modal
            size={'xl'}
            show={showItemHistoryDialog}
            onHide={() => {
                setShowItemHistoryDialog(false)
            }}
        >
            <Modal.Header closeButton>
                <Modal.Title>Previous Owners</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <ItemHistory uid={auctionDetails?.nbtData.uid} />
            </Modal.Body>
        </Modal>
    ) : null

    const auctionCardContent = !auctionDetails ? (
        getLoadingElement()
    ) : (
        <div>
            <Card.Header className={styles.auctionCardHeader}>
                <Link href={'/item/' + auctionDetails.auction.item.tag} className="disableLinkStyle">
                    <h1>
                        <span className={styles.itemIcon}>
                            <Image
                                crossOrigin="anonymous"
                                className="playerHeadIcon"
                                src={api.getItemImageUrl(auctionDetails.auction.item) || ''}
                                height={48}
                                width={48}
                                alt="item icon"
                                loading="lazy"
                            />
                        </span>
                        <span style={{ paddingLeft: '10px', display: 'flex', justifyContent: 'center' }}>
                            <span style={{ marginRight: '10px' }}>
                                {auctionDetails?.auction.item.name?.includes('§')
                                    ? getMinecraftColorCodedElement(auctionDetails?.auction.item.name)
                                    : getDungeonStarFormattedItemName(
                                          auctionDetails.auction.item.name,
                                          getStyleForTier(auctionDetails.auction.item.tier),
                                          auctionDetails?.nbtData['dungeon_item_level']
                                      )}
                            </span>
                            <Badge bg={countBadgeVariant} style={{ marginLeft: '5px' }}>
                                x{auctionDetails?.count}
                            </Badge>
                            {auctionDetails.auction.bin ? (
                                <Badge bg={binBadgeVariant} style={{ marginLeft: '5px' }}>
                                    BIN
                                </Badge>
                            ) : (
                                ''
                            )}
                        </span>
                    </h1>
                </Link>
                <div className={styles.cardHeadSubtext}>
                    <OverlayTrigger
                        overlay={<TooltipBootstrap id={generateUUID()}>{getTimeToolTipString()}</TooltipBootstrap>}
                        children={
                            <div>
                                {isRunning(auctionDetails) ? (
                                    <span>
                                        End: {auctionDetails?.auction.end && isMounted ? <Countdown date={auctionDetails.auction.end} onComplete={forceUpdate} /> : '-'}
                                    </span>
                                ) : (
                                    <span>
                                        Auction ended{' '}
                                        <span suppressHydrationWarning>
                                            {auctionDetails.auction.bin && auctionDetails.bids.length > 0
                                                ? moment(auctionDetails.bids[0].timestamp).fromNow()
                                                : moment(auctionDetails.auction.end).fromNow()}
                                        </span>
                                    </span>
                                )}
                            </div>
                        }
                    ></OverlayTrigger>
                    {isRunning(auctionDetails) ? (
                        <div>
                            <SubscribeButton
                                type="auction"
                                topic={auctionDetails.auction.uuid}
                                buttonContent={<span className={styles.topRowButtonContent}>Notify</span>}
                            />
                        </div>
                    ) : (
                        ''
                    )}
                    <CopyButton
                        buttonVariant="primary"
                        copyValue={getCopyButtonValue(auctionDetails)}
                        runInGame={!!getCopyButtonValue(auctionDetails)?.startsWith('/viewauction')}
                        successMessage={
                            getCopyButtonValue(auctionDetails)?.startsWith('/viewauction') ? (
                                <p>
                                    Copied ingame link <br />
                                    <i>/viewauction {auctionDetails.auction.uuid}</i>
                                </p>
                            ) : (
                                <p>Copied link to clipboard</p>
                            )
                        }
                        buttonContent={<span className={styles.topRowButtonContent}>Copy</span>}
                    />
                    <Button
                        onClick={() => {
                            setShowBasedOnDialog(true)
                        }}
                    >
                        <HelpIcon />
                        <span className={styles.topRowButtonContent}>Compare to ended auctions</span>
                    </Button>
                    {auctionDetails?.nbtData.uid ? (
                        <Button
                            onClick={() => {
                                setShowItemHistoryDialog(true)
                            }}
                        >
                            <HelpIcon />
                            <span className={styles.topRowButtonContent}>Show previous owners</span>
                        </Button>
                    ) : null}
                </div>
            </Card.Header>
            <Card.Body>
                <div className={styles.detailContainer}>
                    <div className={styles.detailRow}>
                        <span className={styles.label}>
                            <Badge bg={labelBadgeVariant}>Tier:</Badge>
                        </span>
                        <span className="ellipse" style={getStyleForTier(auctionDetails.auction.item.tier)}>
                            {auctionDetails?.auction.item.tier}
                        </span>
                    </div>
                    <div className={styles.detailRow}>
                        <span className={styles.label}>
                            <Badge bg={labelBadgeVariant}>Category:</Badge>
                        </span>
                        <span className="ellipse">{convertTagToName(auctionDetails?.auction.item.category)}</span>
                    </div>
                    <div className={styles.detailRow}>
                        <span className={styles.label}>
                            <Badge bg={labelBadgeVariant}>Reforge:</Badge>
                        </span>
                        <span className="ellipse">{auctionDetails?.reforge}</span>
                    </div>
                    <div className={styles.detailRow}>
                        <span className={styles.label}>
                            <Badge bg={labelBadgeVariant}>Auctioneer:</Badge>
                        </span>
                        <Link href={`/player/${auctionDetails.auctioneer.uuid}`} className="ellipse">
                            {auctionDetails?.auctioneer.name}
                            <Image
                                crossOrigin="anonymous"
                                className="playerHeadIcon"
                                src={auctionDetails?.auctioneer.iconUrl || ''}
                                alt="auctioneer icon"
                                height="16"
                                width="16"
                                style={{ marginLeft: '5px' }}
                                loading="lazy"
                            />
                        </Link>
                    </div>
                    <div className={styles.detailRow}>
                        <span className={styles.label}>
                            <Badge bg={labelBadgeVariant}>Auction Created:</Badge>
                        </span>
                        {auctionDetails.start.getUTCFullYear() < 2000 ? (
                            <Tooltip
                                type="hover"
                                content={<span tabIndex={0}>No start available</span>}
                                tooltipContent={
                                    <span>
                                        This auction was never seen active on the auction house; only its sale was recorded, which is also why the starting bid shows 0. This usually means it started within one minute before it ended.
                                    </span>
                                }
                            />
                        ) : (
                            <span className="ellipse">{formatDateAndTime(auctionDetails.start, isMounted)}</span>
                        )}
                    </div>
                    {auctionDetails?.itemCreatedAt?.getTime() > 0 ? (
                        <div className={styles.detailRow}>
                            <span className={styles.label}>
                                <Badge bg={labelBadgeVariant}>Item Created:</Badge>
                            </span>
                            <span className="ellipse">
                                {formatDateAndTime(auctionDetails.itemCreatedAt, isMounted)}
                            </span>
                        </div>
                    ) : null}
                    {props.showCraftCost && unparsedAuctionDetails ? <AuctionCraftCost auction={unparsedAuctionDetails} /> : null}
                </div>
                <div style={{ overflow: 'auto', marginTop: '15px' }}>
                    <span className={auctionDetails && auctionDetails!.enchantments.length > 0 ? styles.labelForList : styles.label}>
                        <Badge bg={labelBadgeVariant}>Enchantments:</Badge>
                    </span>
                    {auctionDetails && auctionDetails!.enchantments.length > 0 ? (
                        <ul className={styles.list}>
                            {auctionDetails?.enchantments.map(enchantment => {
                                if (enchantment.name === 'Ultimate Reiterate') {
                                    enchantment.name = 'Ultimate Duplex'
                                }
                                if (enchantment.name === 'Dragon Hunter') enchantment.name = 'Gravity'
                                let enchantmentString = <span>{enchantment.name}</span>

                                if (enchantment.color) {
                                    enchantmentString = getMinecraftColorCodedElement(enchantment.color + enchantment.name + ' ' + enchantment.level)
                                }
                                return enchantment.name ? <li key={enchantment.name}>{enchantmentString}</li> : ''
                            })}
                        </ul>
                    ) : (
                        <span>None</span>
                    )}
                </div>
                <div style={{ marginTop: '15px' }}>{getNBTElement()}</div>
            </Card.Body>
        </div>
    )

    const bidList =
        auctionDetails?.bids.length === 0 ? (
            <p>No bids</p>
        ) : (
            auctionDetails?.bids.map((bid, i) => {
                const headingStyle = i === 0 ? { color: 'green' } : { color: 'red' }
                return (
                    <Link href={`/player/${bid.bidder.uuid}`} key={'bid-' + i} className="disableLinkStyle">
                        <ListGroup.Item key={bid.amount} action>
                            <Image
                                crossOrigin="anonymous"
                                className="playerHeadIcon"
                                src={bid.bidder.iconUrl || ''}
                                height="64"
                                width="64"
                                alt="bidder minecraft icon"
                                style={{ marginRight: '15px', float: 'left' }}
                                loading="lazy"
                            />
                            <h6 style={headingStyle}>
                                <Number number={bid.amount} /> Coins
                            </h6>
                            <span>{bid.bidder.name}</span>
                            <br />
                            <span suppressHydrationWarning>{moment(bid.timestamp).fromNow()}</span>
                        </ListGroup.Item>
                    </Link>
                )
            })
        )

    return (
        <div className={styles.auctionDetails}>
            {isLoading ? (
                getLoadingElement()
            ) : isNoAuctionFound ? (
                <div>
                    <p>The auction you tried to see doesn't seem to exist. Please go back.</p>
                    <br />
                    <Link href="/" className="disableLinkStyle">
                        <Button>Get back</Button>
                    </Link>
                </div>
            ) : (
                <div>
                    <div>
                        <Card className={`${styles.auctionCard} ${styles.firstCard}`}>{auctionCardContent}</Card>
                        <Card className={styles.auctionCard}>
                            <Card.Header>
                                <h2>Bids</h2>
                                {auctionDetails ? (
                                    <h6>
                                        Starting bid: <Number number={auctionDetails?.auction.startingBid} /> Coins
                                    </h6>
                                ) : (
                                    ''
                                )}
                            </Card.Header>
                            <Card.Body>
                                <ListGroup>{bidList || getLoadingElement()}</ListGroup>
                            </Card.Body>
                        </Card>
                    </div>
                </div>
            )}
            <div
                style={{ cursor: 'pointer' }}
                onClick={() => {
                    setShowFilterChecker(!showFilterChecker)
                }}
            >
                Show filter checker {showFilterChecker ? <ArrowDownIcon /> : <ArrowRightIcon />}
            </div>
            {showFilterChecker && unparsedAuctionDetails ? (
                <div style={{ minHeight: 400 }}>
                    <FilterChecker auctionToCheck={unparsedAuctionDetails} />
                </div>
            ) : null}
            {basedOnDialog}
            {previousOwnersDialog}
        </div>
    )
}

export default AuctionDetails
