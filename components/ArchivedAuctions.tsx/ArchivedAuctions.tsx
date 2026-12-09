'use client'
import React, { useRef, useState } from 'react'
import { Alert, Button, Card } from 'react-bootstrap'
import styles from './ArchivedAuctions.module.css'
import Link from 'next/link'
import Image from 'next/image'
import NumberElement from '../Number/Number'
import moment from 'moment'
import api from '../../api/ApiHelper'
import { requestArchivedAuctions } from '../../api/ArchiveApi'
import { getLoadingElement } from '../../utils/LoadingUtils'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import { PREMIUM_RANK, hasHighEnoughPremium } from '../../utils/PremiumTypeUtils'
import { PREMIUM_ARCHIVE_DAYS, PREMIUM_ARCHIVE_LAST_PAGE, buildArchiveFilter, clampArchiveDate, getArchiveErrorExplanation, getArchiveMinDate, getLocalTimeZone } from '../../utils/ArchiveUtils'
import DatePicker from 'react-datepicker'
import ItemFilter from '../ItemFilter/ItemFilter'
import Tooltip from '../Tooltip/Tooltip'
import { Help as HelpIcon, Search as SearchIcon } from '@mui/icons-material'
import InfiniteScroll from 'react-infinite-scroll-component'
import ExportArchivedData from './ExportArchivedData/ExportArchivedData'
import { useWasAlreadyLoggedIn } from '../../utils/Hooks'
import { GeneratedApiError, isGeneratedPremiumRequired } from '../../utils/GeneratedApiResponseUtils'

interface Props {
    item: Item
}

interface SearchError {
    message: string
    /** Plain explanation of a known error slug, shown below the API's own message */
    explanation?: string
    premiumRequired: boolean
}

const PREMIUM_PLUS_URL = '/premium?tier=premium_plus'

function toSearchError(error: unknown): SearchError {
    const apiError = error as GeneratedApiError | undefined
    const message = apiError?.message || 'Archived auctions could not be loaded. Please try again.'
    const explanation = getArchiveErrorExplanation(apiError)
    return {
        message,
        explanation: explanation !== message ? explanation : undefined,
        premiumRequired: isGeneratedPremiumRequired({ slug: apiError?.slug, message })
    }
}

function ArchiveSearchHint() {
    return (
        <div data-testid="archive-search-hint">
            <p>Pick filters and a date range, then press Search. Archived auctions are not loaded automatically.</p>
            <p>
                You need to have Premium (last {PREMIUM_ARCHIVE_DAYS} days) or Premium+ (up to 1,500 days) to search the archive.
            </p>
        </div>
    )
}

function ArchiveAccessNotice(props: { isLoggedIn: boolean }) {
    if (!props.isLoggedIn) {
        return <p>Sign in with Google to search archived auctions.</p>
    }
    return <p>Your account does not have Premium or Premium+, which is required to search archived auctions.</p>
}

function ArchiveSearchErrorAlert(props: { error: SearchError }) {
    return (
        <Alert variant="danger" data-testid="archive-search-error">
            <p className="mb-0">{props.error.message}</p>
            {props.error.explanation ? <p className="mb-0">{props.error.explanation}</p> : null}
            {props.error.premiumRequired ? (
                <Link href={PREMIUM_PLUS_URL} className="alert-link">
                    Get Premium+
                </Link>
            ) : null}
        </Alert>
    )
}

const ArchivedAuctionsList = (props: Props) => {
    const [archivedAuctions, setArchivedAuctions] = useState<ArchivedAuction[]>([])
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [premiumProducts, setPremiumProducts] = useState<PremiumProduct[]>([])
    const [from, setFrom] = useState(new Date(Date.now() - 1000 * 60 * 60 * 24 * 1000))
    const [to, setTo] = useState(new Date())
    const [filters, setFilters] = useState<FilterOptions[]>([])
    const [selectedFilter, setSelectedFilter] = useState<ItemFilter>()
    const [isLoading, setIsLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(0)
    const [allElementsLoaded, setAllElementsLoaded] = useState(false)
    const [noResults, setNoResults] = useState(false)
    const [showExportDataDialog, setShowExportDataDialog] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)
    const [searchError, setSearchError] = useState<SearchError | null>(null)
    const wasAlreadyLoggedIn = useWasAlreadyLoggedIn()
    // the stored token was rejected (e.g. unknown account); GoogleSignIn logged out, so stop waiting for the login
    const [loginFailed, setLoginFailed] = useState(false)

    const currentPageRef = useRef(currentPage)
    currentPageRef.current = currentPage
    const allElementsLoadedRef = useRef(allElementsLoaded)
    allElementsLoadedRef.current = allElementsLoaded
    const archivedAuctionsRef = useRef(archivedAuctions)
    archivedAuctionsRef.current = archivedAuctions

    function handleDateChange(date: Date, type: 'from' | 'to') {
        if (type === 'from') {
            setFrom(date)
        } else if (type === 'to') {
            setTo(date)
        }
        setArchivedAuctions([])
        setCurrentPage(0)
        setAllElementsLoaded(false)
    }

    function loadFilters(): Promise<FilterOptions[]> {
        return Promise.all([api.getFilters(props.item?.tag || '*'), api.flipFilters(props.item?.tag || '*')]).then(filters => {
            const result = [...(filters[0] || []), ...(filters[1] || [])]
            return result
        })
    }

    async function onAfterLogin() {
        try {
            const [products, filters] = await Promise.all([api.getPremiumProducts(), loadFilters()])
            setIsLoggedIn(true)
            setPremiumProducts(products)
            setFilters(filters)
        } catch {
            const filters = await loadFilters()
            setIsLoggedIn(false)
            setPremiumProducts([
                {
                    expires: new Date(Date.now() + 100 * 60 * 60 * 24 * 365),
                    productSlug: 'premium'
                }
            ])
            setFilters(filters)
        }
    }

    function getRequestFilter(): ItemFilter {
        return buildArchiveFilter(selectedFilter, from, to, getArchiveMinDate(premiumProducts))
    }

    function isPageLimitReached(): boolean {
        return !hasHighEnoughPremium(premiumProducts, PREMIUM_RANK.PREMIUM_PLUS) && currentPageRef.current > PREMIUM_ARCHIVE_LAST_PAGE
    }

    async function search(reset: boolean = false) {
        if (isLoading) return
        if (reset) {
            setArchivedAuctions([])
            setCurrentPage(0)
            setAllElementsLoaded(false)
            setNoResults(false)
            setHasSearched(true)
            setSearchError(null)

            archivedAuctionsRef.current = []
            currentPageRef.current = 0
            allElementsLoadedRef.current = false
        }

        if (isPageLimitReached()) return

        setIsLoading(true)
        try {
            const data = await requestArchivedAuctions(
                props.item.tag,
                Object.assign(getRequestFilter(), { page: reset ? '0' : currentPageRef.current.toString() })
            )

            if (data.queryStatus === 'Pending') {
                setTimeout(() => {
                    search()
                }, 1000)
                return
            }

            const newAuctions = [...archivedAuctionsRef.current, ...data.auctions]
            archivedAuctionsRef.current = newAuctions
            setArchivedAuctions(newAuctions)
            const newPage = currentPageRef.current + 1
            currentPageRef.current = newPage
            setCurrentPage(newPage)

            if (newAuctions.length === 0) {
                setNoResults(true)
            }

            if (newAuctions.length < 12) {
                setAllElementsLoaded(true)
                setIsLoading(false)
                return
            }

            if (reset) {
                search()
            } else {
                setIsLoading(false)
            }
        } catch (error) {
            setSearchError(toSearchError(error))
            setIsLoading(false)
        }
    }

    if (wasAlreadyLoggedIn && !isLoggedIn && !loginFailed) {
        return (
            <>
                {getLoadingElement()}
                <GoogleSignIn key="googleSignin" onAfterLogin={onAfterLogin} onLoginFail={() => setLoginFailed(true)} />
            </>
        )
    }

    if (!isLoggedIn || !hasHighEnoughPremium(premiumProducts, PREMIUM_RANK.PREMIUM)) {
        return (
            <div>
                <ArchiveSearchHint />
                <ArchiveAccessNotice isLoggedIn={isLoggedIn} />
                <div style={{ display: 'flex', gap: 10 }}>
                    <Link href={'/premium?tier=premium'}>
                        <Button>Get Premium</Button>
                    </Link>
                    <Link href={PREMIUM_PLUS_URL}>
                        <Button>Get Premium+</Button>
                    </Link>
                </div>
                <GoogleSignIn key="googleSignin" onAfterLogin={onAfterLogin} />
            </div>
        )
    }

    const archivedAuctionsList = archivedAuctions.map(auction => {
        return (
            <div key={auction.uuid} className={styles.cardWrapper}>
                <span className="disableLinkStyle">
                    <Link href={`/auction/${auction.uuid}`} className="disableLinkStyle">
                        <Card className="card">
                            <Card.Header style={{ padding: '10px' }}>
                                <div style={{ float: 'left' }}>
                                    <Image
                                        crossOrigin="anonymous"
                                        className="playerHeadIcon"
                                        src={api.getItemImageUrl(props.item) || ''}
                                        height="32"
                                        width="32"
                                        alt=""
                                        style={{ marginRight: '5px' }}
                                        loading="lazy"
                                    />
                                </div>
                                <div>
                                    <NumberElement number={auction.price} /> Coins
                                </div>
                            </Card.Header>
                            <Card.Body style={{ padding: '10px' }}>
                                <Image
                                    style={{ marginRight: '15px' }}
                                    crossOrigin="anonymous"
                                    className="playerHeadIcon"
                                    src={auction.seller.iconUrl || ''}
                                    alt=""
                                    height="24"
                                    width="24"
                                    loading="lazy"
                                />
                                <span>{auction.seller.name}</span>
                                <hr />
                                <p>{'ended ' + moment(auction.end).fromNow()}</p>
                            </Card.Body>
                        </Card>
                    </Link>
                </span>
            </div>
        )
    })

    const minDate = getArchiveMinDate(premiumProducts)
    const pageLimitReached = isPageLimitReached()

    const exportArchivedDataDialog = (
        <ExportArchivedData
            itemTag={props.item.tag}
            filter={getRequestFilter()}
            getRequestFilter={getRequestFilter}
            show={showExportDataDialog}
            onShowChange={setShowExportDataDialog}
        />
    )

    return (
        <>
            <h3 style={{ marginBottom: '15px' }}>
                Archived Auctions{' '}
                <Tooltip
                    type="hover"
                    content={<HelpIcon style={{ color: '#007bff', cursor: 'pointer' }} />}
                    tooltipContent={<span>Showing the player name takes additional processing time and therefore may add a bit of a delay for the flips.</span>}
                />
            </h3>
            {minDate ? (
                <p>
                    Premium includes the last {PREMIUM_ARCHIVE_DAYS} days. <Link href={'/premium?tier=premium_plus'}>Premium+</Link> searches up to 1,500 days
                    (about 4 years).
                </p>
            ) : null}
            <div className={styles.datepickerContainer}>
                <label style={{ marginRight: 15 }}>From: </label>
                <div style={{ paddingRight: 15 }}>
                    <DatePicker
                        selected={clampArchiveDate(from, minDate)}
                        onChange={date => handleDateChange(date ?? new Date(), 'from')}
                        minDate={minDate}
                        className={'form-control'}
                    />
                </div>
                <label style={{ marginRight: 15 }}>To: </label>
                <DatePicker
                    selected={clampArchiveDate(to, minDate)}
                    onChange={date => handleDateChange(date ?? new Date(), 'to')}
                    minDate={minDate}
                    className={'form-control'}
                />
            </div>
            <p style={{ textAlign: 'right' }}>Dates and times on this page are in your time zone ({getLocalTimeZone()}).</p>
            <ItemFilter filters={filters} onFilterChange={filter => setSelectedFilter(filter)} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button
                    variant="primary"
                    size="lg"
                    onClick={() => {
                        search(true)
                    }}
                >
                    <SearchIcon /> Search
                </Button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                    <Link href="/exports">Your exports</Link>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            setShowExportDataDialog(true)
                        }}
                    >
                        Export Data
                    </Button>
                </div>
            </div>
            <hr />
            {!hasSearched ? <ArchiveSearchHint /> : null}
            {searchError ? <ArchiveSearchErrorAlert error={searchError} /> : null}
            {isLoading && archivedAuctions.length === 0 ? getLoadingElement(<p>Loading archived auctions...</p>) : null}
            {archivedAuctions.length > 0 ? (
                <>
                    <InfiniteScroll
                        loader={<div>{getLoadingElement(<p>Loading archived auctions...</p>)}</div>}
                        dataLength={archivedAuctions.length}
                        next={search}
                        hasMore={!allElementsLoaded && !pageLimitReached}
                    >
                        {archivedAuctionsList}
                    </InfiniteScroll>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        {pageLimitReached ? (
                            <p>
                                Premium shows the first {PREMIUM_ARCHIVE_LAST_PAGE + 1} pages of a search. Narrow your dates or filters, or get{' '}
                                <Link href={'/premium?tier=premium_plus'}>Premium+</Link> to see more.
                            </p>
                        ) : (
                            <div>
                                <Button
                                    onClick={() => {
                                        search()
                                    }}
                                >
                                    Click here to manually load new data...
                                </Button>
                            </div>
                        )}
                    </div>
                </>
            ) : null}
            {noResults ? <p style={{ textAlign: 'center' }}>No auctions found</p> : null}
            <GoogleSignIn key="googleSignin" onAfterLogin={onAfterLogin} />
            {exportArchivedDataDialog}
        </>
    )
}

export default ArchivedAuctionsList
