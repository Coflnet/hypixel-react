'use client'
import DangerousIcon from '@mui/icons-material/Dangerous'
import Image from 'next/image'
import { ChangeEvent, useEffect, useState } from 'react'
import { Button, Form, ListGroup } from 'react-bootstrap'
import { Item, Menu, useContextMenu } from 'react-contexify'
import { useForceUpdate, useIsMounted, useQueryParamState, useWasAlreadyLoggedIn } from '../../utils/Hooks'
import { getSettingsObject, IGNORE_FLIP_TRACKING_PROFIT, setSetting } from '../../utils/SettingsUtils'
import { isClientSideRendering } from '../../utils/SSRUtils'
import styles from './FlipTracking.module.css'
import DatePicker from 'react-datepicker'
import api from '../../api/ApiHelper'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import { PREMIUM_RANK, hasHighEnoughPremium } from '../../utils/PremiumTypeUtils'
import { getLoadingElement } from '../../utils/LoadingUtils'
import Link from 'next/link'
import { FlipTrackingTotalProfitCalculation } from './FlipTrackingTotalProfitCalculation'
import { FlipTrackingListItem } from './FlipTrackingListItem'
import ShowMoreText from '../ShowMoreText/ShowMoreText'
import { NumericFormat } from 'react-number-format'
import { getDecimalSeparator, getThousandSeparator, removeMinecraftColorCoding } from '../../utils/Formatter'
import { getBestFlip } from '../../utils/EmbedUtils'
import NumberElement from '../Number/Number'
import ApiSearchField from '../Search/ApiSearchField'
import Tooltip from '../Tooltip/Tooltip'
import { splitSearchResultId } from '../../utils/Search/FilterResultId'
import InfoIcon from '@mui/icons-material/Info'

interface Props {
    initialData: FlipTrackingResponse
    playerName?: string
    highlightedFlipUid?: string
    playerUUID: string
    loadError?: string
    renderedAt: number
}

interface SortOption {
    label: string
    value: string
    sortFunction(flips: FlipTrackingFlip[])
}

interface FilterOption {
    label: string
    value: string
    filterFunction(flips: FlipTrackingFlip[])
}

enum FlipTrackingFlags {
    None = 'None',
    DifferentBuyer = 'DifferentBuyer',
    ViaTrade = 'ViaTrade',
    MultiItemTrade = 'MultiItemTrade'
}

const SORT_OPTIONS: SortOption[] = [
    {
        label: 'Time',
        value: 'timeAsc',
        sortFunction: flips => flips.sort((a, b) => b.sellTime.getTime() - a.sellTime.getTime())
    },
    {
        label: 'Profit (highest => lowest)',
        value: 'profitDec',
        sortFunction: flips => flips.sort((a, b) => b.profit - a.profit)
    },
    {
        label: 'Profit (lowest => highest)',
        value: 'profitAsc',
        sortFunction: flips => flips.sort((a, b) => a.profit - b.profit)
    },
    {
        label: 'Sell price',
        value: 'sellPrice',
        sortFunction: flips => flips.sort((a, b) => b.soldFor - a.soldFor)
    },
    {
        label: 'Profit%',
        value: 'profitPercent',
        sortFunction: flips => flips.sort((a, b) => b.profit / b.pricePaid - a.profit / a.pricePaid)
    }
]

const FILTER_OPTIONS: FilterOption[] = [
    { label: '-', value: 'all', filterFunction: flips => flips },
    { label: 'Only Trades', value: 'only-trades', filterFunction: flips => flips.filter(flip => flip.flags.has(FlipTrackingFlags.ViaTrade)) },
    {
        label: 'Only Same Buyer',
        value: 'same-buyer',
        filterFunction: flips => flips.filter(flip => !flip.flags.has(FlipTrackingFlags.DifferentBuyer))
    }
]

const TRACKED_FLIP_CONTEXT_MENU_ID = 'tracked-flip-context-menu'

const DEFAULT_TIME_FILTER_RANGE = 1000 * 60 * 60 * 24 * 7
const PREMIUM_TIME_FILTER_RANGE = 1000 * 60 * 60 * 24 * 365 // 1 year for Premium
const PREMIUM_PLUS_TIME_FILTER_RANGE = 1000 * 60 * 60 * 24 * 365 * 3 // 3 years for Premium+
const MAX_RANGE_AT_ONCE = 1000 * 60 * 60 * 24 * 30 * 12 // 12 months

export function FlipTracking(props: Props) {
    const [{ flips: trackedFlips, totalProfit }, setTrackingData] = useState(props.initialData)
    const bestFlip = trackedFlips.length ? getBestFlip(trackedFlips) : null
    const [ignoreProfitMap, setIgnoreProfitMap] = useState<Record<string, boolean>>({})
    const [rangeEndDate, setRangeEndDate] = useState(() => new Date(props.renderedAt))
    const [rangeStartDate, setRangeStartDate] = useState(() => new Date(props.renderedAt - DEFAULT_TIME_FILTER_RANGE))
    const [hasCustomRange, setHasCustomRange] = useState(false)
    const [loadError, setLoadError] = useState(props.loadError)
    const [hasPremium, setHasPremium] = useState(false)
    const [hasPremiumPlus, setHasPremiumPlus] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [wasManualLoginClick, setWasManualLoginClick] = useState(false)
    const [showRangeWarning, setShowRangeWarning] = useState(false)
    const [showPremiumPlusWarning, setShowPremiumPlusWarning] = useState(false)
    const wasAlreadyLoggedIn = useWasAlreadyLoggedIn()
    const isMounted = useIsMounted()
    const now = isMounted ? Date.now() : props.renderedAt
    const forceUpdate = useForceUpdate()

    // Filters
    const [_orderBy, _setOrderBy] = useQueryParamState<string>('order', SORT_OPTIONS[0].value)
    const [_filterBy, _setFilterBy] = useQueryParamState<string>('filter', FILTER_OPTIONS[0].value)
    const [_minProfit, setMinProfit] = useQueryParamState<string | undefined>('minProfit', undefined)
    const [_maxProfit, setMaxProfit] = useQueryParamState<string | undefined>('maxProfit', undefined)
    const [_item, _setItem] = useQueryParamState<string | undefined>('item', undefined)

    const orderBy = (isMounted && SORT_OPTIONS.find(o => o.value === _orderBy)) || SORT_OPTIONS[0]
    const filterBy = (isMounted && FILTER_OPTIONS.find(f => f.value === _filterBy)) || FILTER_OPTIONS[0]
    const minProfit = isMounted ? _minProfit : undefined
    const maxProfit = isMounted ? _maxProfit : undefined
    const item = isMounted && _item ? (JSON.parse(_item) as SearchResultItem) : undefined

    const setOrderBy = (newValue: SortOption) => {
        _setOrderBy(newValue.value)
    }
    const setFilterBy = (newValue: FilterOption) => {
        _setFilterBy(newValue.value)
    }
    const setItem = (newValue: SearchResultItem | undefined) => {
        if (!newValue) {
            _setItem(undefined)
        } else {
            _setItem(JSON.stringify(newValue))
        }
    }

    const { show } = useContextMenu({
        id: TRACKED_FLIP_CONTEXT_MENU_ID
    })

    useEffect(() => {
        if (props.highlightedFlipUid && isClientSideRendering()) {
            const element = document.getElementById(props.highlightedFlipUid) as HTMLElement
            if (element) window.scrollTo({ top: element.offsetTop })
        }
        refreshIgnoredFlipsInLocalstorage()
    }, [])

    /**
     * Checks if flips are marked to be ignored for this player, but aren't there anymore, they are removed from the localStorage
     */
    function refreshIgnoredFlipsInLocalstorage() {
        const storedIgnoreMap = getSettingsObject<Record<string, boolean>>(IGNORE_FLIP_TRACKING_PROFIT, {})
        const newIgnoreMap = {}
        trackedFlips.forEach(flip => {
            if (storedIgnoreMap[flip.uId.toString(16)]) {
                newIgnoreMap[flip.uId.toString(16)] = true
            }
        })
        setSetting(IGNORE_FLIP_TRACKING_PROFIT, JSON.stringify(newIgnoreMap))
        setIgnoreProfitMap(newIgnoreMap)
    }

    function updateOrderBy(event: ChangeEvent<HTMLSelectElement>) {
        const selectedIndex = event.target.options.selectedIndex
        const value = event.target.options[selectedIndex].getAttribute('value')!
        const sortOption = SORT_OPTIONS.find(option => option.value === value)
        if (sortOption) {
            setOrderBy(sortOption)
        }
    }

    function handleContextMenuForTrackedFlip(event) {
        event.preventDefault()
        show({ event: event, props: { uid: event.currentTarget.id } })
    }

    function checkAndSetRangeWarning(from: Date, to: Date) {
        const rangeDiff = to.getTime() - from.getTime()
        const maxRangeForTier = hasPremiumPlus ? PREMIUM_PLUS_TIME_FILTER_RANGE : hasPremium ? PREMIUM_TIME_FILTER_RANGE : DEFAULT_TIME_FILTER_RANGE

        // Check if trying to go beyond tier's limit
        const now = new Date().getTime()
        if (from.getTime() < now - maxRangeForTier) {
            if (hasPremium && !hasPremiumPlus) {
                setShowPremiumPlusWarning(true)
                setShowRangeWarning(false)
            }
            return false
        }
        setShowPremiumPlusWarning(false)

        if (rangeDiff > MAX_RANGE_AT_ONCE) {
            setShowRangeWarning(true)
            return false
        }
        setShowRangeWarning(false)
        return true
    }

    async function loadFlipsForTimespan(from: Date, to: Date) {
        setIsLoading(true)
        setLoadError(undefined)
        try {
            setTrackingData(await api.getTrackedFlipsForPlayer(props.playerUUID, from, to))
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : 'Could not load tracked flips. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    function refreshFlips() {
        if (hasCustomRange) {
            if (checkAndSetRangeWarning(rangeStartDate, rangeEndDate)) {
                loadFlipsForTimespan(rangeStartDate, rangeEndDate)
            }
            return
        }
        const end = new Date()
        const start = new Date(end.getTime() - DEFAULT_TIME_FILTER_RANGE)
        setRangeStartDate(start)
        setRangeEndDate(end)
        loadFlipsForTimespan(start, end)
    }

    function onAfterLogin() {
        setIsLoggedIn(true)
        api.refreshLoadPremiumProducts(products => {
            const hasPremium = hasHighEnoughPremium(products, PREMIUM_RANK.PREMIUM)
            setHasPremium(hasPremium)
            setHasPremiumPlus(hasHighEnoughPremium(products, PREMIUM_RANK.PREMIUM_PLUS))

            if (wasManualLoginClick && hasPremium) {
                window.scrollTo({ top: 0, behavior: 'smooth' })
            }
        })
    }

    let flipsToDisplay = orderBy.sortFunction([...trackedFlips])

    const currentItemContextMenuElement = (
        <div>
            <Menu id={TRACKED_FLIP_CONTEXT_MENU_ID} theme={'dark'}>
                <Item
                    onClick={params => {
                        ignoreProfitMap[params.props.uid] = true
                        setSetting(IGNORE_FLIP_TRACKING_PROFIT, JSON.stringify(ignoreProfitMap))
                        setIgnoreProfitMap(ignoreProfitMap)
                        forceUpdate()
                    }}
                >
                    <DangerousIcon style={{ marginRight: '5px' }} />
                    Ignore flip for profit calculation
                </Item>
            </Menu>
        </div>
    )

    flipsToDisplay = filterBy.filterFunction(flipsToDisplay)
    if (minProfit && !isNaN(parseInt(minProfit))) {
        flipsToDisplay = flipsToDisplay.filter(flip => flip.profit >= parseInt(minProfit!))
    }
    if (maxProfit && !isNaN(parseInt(maxProfit))) {
        flipsToDisplay = flipsToDisplay.filter(flip => flip.profit <= parseInt(maxProfit!))
    }
    if (item) {
        flipsToDisplay = flipsToDisplay.filter(flip => flip.item.tag === splitSearchResultId(item!.id).tag)
    }

    const list = flipsToDisplay.map(trackedFlip => {
        return (
            <FlipTrackingListItem
                key={trackedFlip.uId + ' - ' + trackedFlip.sellTime.getTime() + '-' + (ignoreProfitMap[trackedFlip.uId.toString(16)] || '')}
                trackedFlip={trackedFlip}
                now={now}
                isHighlighted={props.highlightedFlipUid === trackedFlip.uId.toString(16)}
                onContextMenu={handleContextMenuForTrackedFlip}
                ignoreProfit={ignoreProfitMap[trackedFlip.uId.toString(16)] || false}
                onRemoveFlipFromIgnoreMap={() => {
                    const newIgnoreMap = { ...ignoreProfitMap }
                    delete newIgnoreMap[trackedFlip.uId.toString(16)]
                    setSetting(IGNORE_FLIP_TRACKING_PROFIT, JSON.stringify(newIgnoreMap))
                    setIgnoreProfitMap(newIgnoreMap)
                }}
            />
        )
    })

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <FlipTrackingTotalProfitCalculation flips={trackedFlips} ignoreProfitMap={ignoreProfitMap} />
                <Link href={'/profitLeaderboard'} className="disableLinkStyle">
                    <Button variant="primary">Profit Leaderboard</Button>
                </Link>
            </div>
            <div className={styles.topContainer}>
                <ShowMoreText
                    // Reapply the uncontrolled inputs' defaults once the browser's URL filters are available.
                    key={String(isMounted)}
                    allowShowLess
                    initialHeight={60}
                    content={
                        <div style={{ display: 'flex', gap: 10, flexDirection: 'column', paddingBottom: 20 }}>
                            <div className={styles.filterContainer}>
                                <label htmlFor="flag-filter" className={styles.filterLabel}>
                                    Sort:
                                </label>
                                <Form.Select className={styles.filterValueField} defaultValue={orderBy.value} onChange={updateOrderBy}>
                                    {SORT_OPTIONS.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </Form.Select>
                            </div>
                            <div className={styles.filterContainer}>
                                <label htmlFor="flag-filter" className={styles.filterLabel}>
                                    Filter:
                                </label>
                                <Form.Select
                                    id="flag-filter"
                                    className={styles.filterValueField}
                                    defaultValue={filterBy.value}
                                    onChange={e => {
                                        setFilterBy(FILTER_OPTIONS.find(option => option.value === e.target.value) || FILTER_OPTIONS[0])
                                    }}
                                >
                                    {FILTER_OPTIONS.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </Form.Select>
                            </div>
                            <div className={styles.filterContainer}>
                                <label className={styles.filterLabel}>Min. Profit:</label>
                                <div className={styles.filterValueField}>
                                    <NumericFormat
                                        defaultValue={minProfit}
                                        onValueChange={v => setMinProfit(v.floatValue?.toString())}
                                        thousandSeparator={getThousandSeparator()}
                                        decimalSeparator={getDecimalSeparator()}
                                        allowNegative={false}
                                        decimalScale={0}
                                        customInput={Form.Control}
                                    />
                                </div>
                            </div>
                            <div className={styles.filterContainer}>
                                <label className={styles.filterLabel}>Max. Profit:</label>
                                <div className={styles.filterValueField}>
                                    <NumericFormat
                                        defaultValue={maxProfit}
                                        onValueChange={v => setMaxProfit(v.floatValue?.toString())}
                                        thousandSeparator={getThousandSeparator()}
                                        decimalSeparator={getDecimalSeparator()}
                                        allowNegative={false}
                                        decimalScale={0}
                                        customInput={Form.Control}
                                    />
                                </div>
                            </div>
                            <div className={styles.filterContainer}>
                                <label className={styles.filterLabel}>Item:</label>
                                <div className={`${styles.itemFilterContainer} ${styles.filterValueField}`}>
                                    <ApiSearchField
                                        multiple={false}
                                        defaultSelected={item ? [item] : undefined}
                                        className={styles.multiSearch}
                                        onChange={items => {
                                            if (!items || items.length === 0) {
                                                setItem(undefined)
                                            } else {
                                                setItem(items[0])
                                            }
                                        }}
                                        searchFunction={api.itemSearch}
                                    />
                                </div>
                            </div>
                        </div>
                    }
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
                    <div className={styles.filterContainer}>
                        <label style={{ marginRight: 15 }}>From: </label>
                        <div style={{ paddingRight: 15 }}>
                            <DatePicker
                                onChange={e => {
                                    const newDate = e ?? new Date()
                                    setHasCustomRange(true)
                                    setRangeStartDate(newDate)
                                    if (checkAndSetRangeWarning(newDate, rangeEndDate)) {
                                        loadFlipsForTimespan(newDate, rangeEndDate)
                                    }
                                }}
                                className={'form-control'}
                                minDate={new Date(new Date().getTime() - (hasPremiumPlus ? PREMIUM_PLUS_TIME_FILTER_RANGE : hasPremium ? PREMIUM_TIME_FILTER_RANGE : DEFAULT_TIME_FILTER_RANGE))}
                                maxDate={new Date()}
                                disabled={isLoading}
                                selected={isMounted ? rangeStartDate : null}
                            />
                        </div>
                        <label style={{ marginRight: 15 }}>To: </label>
                        <DatePicker
                            className={'form-control'}
                            onChange={e => {
                                const newDate = e ?? new Date()
                                setHasCustomRange(true)
                                setRangeEndDate(newDate)
                                if (checkAndSetRangeWarning(rangeStartDate, newDate)) {
                                    loadFlipsForTimespan(rangeStartDate, newDate)
                                }
                            }}
                            minDate={new Date(new Date().getTime() - (hasPremiumPlus ? PREMIUM_PLUS_TIME_FILTER_RANGE : hasPremium ? PREMIUM_TIME_FILTER_RANGE : DEFAULT_TIME_FILTER_RANGE))}
                            maxDate={new Date()}
                            disabled={isLoading}
                            selected={isMounted ? rangeEndDate : null}
                        />
                    </div>
                    {!loadError && (
                        <Button variant="outline-primary" onClick={refreshFlips} disabled={isLoading || showRangeWarning || showPremiumPlusWarning}>
                            Refresh flips
                        </Button>
                    )}
                    {showRangeWarning && (hasPremium || hasPremiumPlus) && (
                        <Tooltip
                            type="hover"
                            content={<InfoIcon style={{ color: '#ff9800' }} />}
                            tooltipContent={<div>You can only view up to 1 year at a time. Please adjust your end time.</div>}
                        />
                    )}
                    {showPremiumPlusWarning && hasPremium && !hasPremiumPlus && (
                        <Tooltip
                            type="hover"
                            content={<InfoIcon style={{ color: '#ffc107' }} />}
                            tooltipContent={<div>Premium users can view up to 1 year in the past. Upgrade to Premium+ to view up to 3 years back.</div>}
                        />
                    )}
                    {!hasPremium && (
                        <div className={styles.noPremiumInfoText}>
                            Only auctions sold in the last 7 days are displayed here. <br /> You can see more with{' '}
                            <Link href={'/premium?tier=premium'}>Premium</Link>
                        </div>
                    )}
                </div>
            </div>
            {loadError && (
                <div role="alert" className="alert alert-danger">
                    <p>{loadError}</p>
                    {trackedFlips.length > 0 && <p>Showing previously loaded flips.</p>}
                    <Button onClick={() => loadFlipsForTimespan(rangeStartDate, rangeEndDate)}>Retry flips</Button>
                </div>
            )}
            {isLoading ? (
                getLoadingElement()
            ) : (
                <div>
                    {trackedFlips.length === 0 && !loadError ? (
                        <div className={styles.noAuctionFound}>
                            <Image src="/Barrier.png" width="24" height="24" alt="not found icon" style={{ float: 'left', marginRight: '5px' }} />{' '}
                            <p>We couldn't find any flips for this player within the selected timeframe.</p>
                        </div>
                    ) : (
                        <ListGroup className={styles.list}>{list}</ListGroup>
                    )}
                </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={wasAlreadyLoggedIn || isLoggedIn ? { visibility: 'collapse', height: 0 } : {}}>
                    <p>
                        You can get flips further in the past with{' '}
                        <Link href={'/premium'} style={{ marginBottom: '15px' }}>
                            Premium
                        </Link>
                        .
                    </p>
                    <GoogleSignIn
                        onAfterLogin={onAfterLogin}
                        onManualLoginClick={() => {
                            setWasManualLoginClick(true)
                        }}
                    />
                </div>
            </div>
            {props.playerName && totalProfit > 0 && bestFlip && (
                <p>
                    In this period, <b>{props.playerName}</b> made <b><NumberElement number={totalProfit} /></b> coins profit.
                    Their best flip was <b>{removeMinecraftColorCoding(bestFlip.item.name)}</b> for <b><NumberElement number={bestFlip.profit} /></b> profit.
                </p>
            )}
            {currentItemContextMenuElement}
        </div>
    )
}
