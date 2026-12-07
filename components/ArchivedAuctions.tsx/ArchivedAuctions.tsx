'use client'
import React, { useRef, useState } from 'react'
import { Alert, Button, Card } from 'react-bootstrap'
import styles from './ArchivedAuctions.module.css'
import Link from 'next/link'
import Image from 'next/image'
import NumberElement from '../Number/Number'
import moment from 'moment'
import api from '../../api/ApiHelper'
import { getLoadingElement } from '../../utils/LoadingUtils'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import { PREMIUM_RANK, hasHighEnoughPremium } from '../../utils/PremiumTypeUtils'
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
    premiumRequired: boolean
}

const PREMIUM_PLUS_URL = '/premium?tier=premium_plus'

function toSearchError(error: unknown): SearchError {
    const apiError = error as GeneratedApiError | undefined
    const message = apiError?.message || 'Archived auctions could not be loaded. Please try again.'
    return { message, premiumRequired: isGeneratedPremiumRequired({ slug: apiError?.slug, message }) }
}

function ArchiveSearchHint() {
    return (
        <div data-testid="archive-search-hint">
            <p>Pick filters and a date range, then press Search. Archived auctions are not loaded automatically.</p>
            <p>The archive is a Premium+ feature.</p>
        </div>
    )
}

function ArchiveAccessNotice(props: { isLoggedIn: boolean }) {
    if (!props.isLoggedIn) {
        return <p>Sign in with Google to search archived auctions.</p>
    }
    return <p>Your account does not have Premium+, which is required to search archived auctions.</p>
}

function ArchiveSearchErrorAlert(props: { error: SearchError }) {
    return (
        <Alert variant="danger" data-testid="archive-search-error">
            <p className="mb-0">{props.error.message}</p>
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

        setIsLoading(true)
        try {
            const filter: ItemFilter = selectedFilter || {}
            const data = await api.requestArchivedAuctions(props.item.tag, Object.assign({}, filter, {
                EndAfter: Math.floor(from.getTime() / 1000).toString(),
                EndBefore: Math.floor(to.getTime() / 1000).toString(),
                page: reset ? '0' : currentPageRef.current.toString()
            }))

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

    if (!isLoggedIn || !hasHighEnoughPremium(premiumProducts, PREMIUM_RANK.PREMIUM_PLUS)) {
        return (
            <div>
                <ArchiveSearchHint />
                <ArchiveAccessNotice isLoggedIn={isLoggedIn} />
                <Link href={PREMIUM_PLUS_URL}>
                    <Button>Get Premium+</Button>
                </Link>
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

    const exportFilterProp: ItemFilter = { ...selectedFilter }
    exportFilterProp['EndBefore'] = Math.floor(to.getTime() / 1000).toString()
    exportFilterProp['EndAfter'] = Math.floor(from.getTime() / 1000).toString()

    const exportArchivedDataDialog = (
        <ExportArchivedData itemTag={props.item.tag} filter={exportFilterProp} show={showExportDataDialog} onShowChange={setShowExportDataDialog} />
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
            <div className={styles.datepickerContainer}>
                <label style={{ marginRight: 15 }}>From: </label>
                <div style={{ paddingRight: 15 }}>
                    <DatePicker selected={from} onChange={date => handleDateChange(date ?? new Date(), 'from')} className={'form-control'} />
                </div>
                <label style={{ marginRight: 15 }}>To: </label>
                <DatePicker selected={to} onChange={date => handleDateChange(date ?? new Date(), 'to')} className={'form-control'} />
            </div>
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
                <Button
                    variant="secondary"
                    onClick={() => {
                        setShowExportDataDialog(true)
                    }}
                >
                    Export Data
                </Button>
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
                        hasMore={!allElementsLoaded}
                    >
                        {archivedAuctionsList}
                    </InfiniteScroll>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div>
                            <Button
                                onClick={() => {
                                    search()
                                }}
                            >
                                Click here to manually load new data...
                            </Button>
                        </div>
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
