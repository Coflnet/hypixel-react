'use client'
import Link from 'next/link'
import { useId, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge, Button } from 'react-bootstrap'
import { ArrowDropDown as ArrowDownIcon, ArrowRight as ArrowRightIcon } from '@mui/icons-material'
import { AuctionCraftCostPart, isCraftCostPartMissingPrice, loadAuctionCraftCost } from '../../utils/AuctionCraftCostUtils'
import { formatDateAndTime } from '../../utils/DateFormatUtils'
import Number from '../Number/Number'
import styles from './AuctionDetails.module.css'

interface Props {
    /** The auction as returned by the API */
    auction: any
}

export function AuctionCraftCost({ auction }: Props) {
    const { data: craftCost, isError, dataUpdatedAt } = useAuctionCraftCost(auction)
    const [isExpanded, setIsExpanded] = useState(false)
    const listId = useId()

    function getSummary() {
        if (isError) return <span>Could not be loaded</span>
        if (!craftCost) return <span>Loading...</span>
        if (craftCost.total === undefined) return <span>Not available</span>
        const isIncomplete = craftCost.parts.some(isCraftCostPartMissingPrice)
        return (
            <Button
                variant="link"
                className={styles.craftCostToggle}
                aria-expanded={isExpanded}
                aria-controls={listId}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <span>
                    <Number number={craftCost.total} /> Coins{auction.count > 1 ? ' per item' : ''}
                    {isIncomplete ? ' (incomplete)' : ''}
                </span>
                {isExpanded ? <ArrowDownIcon /> : <ArrowRightIcon />}
            </Button>
        )
    }

    return (
        <div data-testid="auction-craft-cost">
            <div className={`${styles.detailRow} ${styles.craftCostRow}`}>
                <span className={styles.label}>
                    <Badge bg="primary">Obtain Cost:</Badge>
                </span>
                {getSummary()}
            </div>
            {craftCost?.total !== undefined && isExpanded ? (
                <div id={listId}>
                    <ul className={styles.craftCostParts}>
                        {craftCost.parts.map(part => (
                            <li key={part.itemTag || part.name}>
                                <CraftCostPartName part={part} />
                                <CraftCostPartPrice part={part} />
                            </li>
                        ))}
                    </ul>
                    <small>
                        Prices from {formatDateAndTime(new Date(dataUpdatedAt), true)}. The base item uses its market price or a cheaper craft price when available.
                    </small>
                </div>
            ) : null}
        </div>
    )
}

/** Loads the craft cost once per auction and page view, without retries or refetching on focus */
function useAuctionCraftCost(auction: any) {
    return useQuery({
        queryKey: ['auctionCraftCost', auction.uuid],
        queryFn: () => loadAuctionCraftCost(auction),
        staleTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    })
}

function CraftCostPartPrice({ part }: { part: AuctionCraftCostPart }) {
    if (part.price > 0)
        return (
            <span>
                <Number number={part.price} /> Coins
            </span>
        )
    if (part.enchantingTableExperience !== undefined) return <span>Enchanting table ({part.enchantingTableExperience} XP levels)</span>
    return <span>No price known</span>
}

function CraftCostPartName({ part }: { part: AuctionCraftCostPart }) {
    if (!part.itemTag) return <span>{part.name}</span>
    return (
        <span>
            {part.count > 1 ? `${part.count}x ` : ''}
            <Link href={`/item/${encodeURIComponent(part.itemTag)}`}>{part.name}</Link>
        </span>
    )
}
