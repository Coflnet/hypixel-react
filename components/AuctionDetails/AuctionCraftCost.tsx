'use client'
import Link from 'next/link'
import { useId, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge, Button } from 'react-bootstrap'
import { ArrowDropDown as ArrowDownIcon, ArrowRight as ArrowRightIcon } from '@mui/icons-material'
import { AuctionCraftCostPart, isCraftCostPartMissingPrice, loadAuctionCraftCost } from '../../utils/AuctionCraftCostUtils'
import { formatDateAndTime } from '../../utils/DateFormatUtils'
import Number from '../Number/Number'
import Tooltip from '../Tooltip/Tooltip'
import styles from './AuctionDetails.module.css'

interface Props {
    /** The auction as returned by the API */
    auction: any
}

export function AuctionCraftCost({ auction }: Props) {
    const { data: craftCost, isError, dataUpdatedAt } = useAuctionCraftCost(auction)
    const [isExpanded, setIsExpanded] = useState(false)
    const listId = useId()
    const isBaseOnly = craftCost?.isBaseOnly === true
    const priceNote = (
        <small>Prices from {formatDateAndTime(new Date(dataUpdatedAt), true)}. The base item uses the cheaper of crafting and buying it.</small>
    )

    function getSummary() {
        if (isError) return <span>Could not be loaded</span>
        if (!craftCost) return <span>Loading...</span>
        if (craftCost.total === undefined) return <span>Not available</span>
        const isIncomplete = craftCost.parts.some(isCraftCostPartMissingPrice)
        const price = (
            <>
                <Number number={craftCost.total} /> Coins{auction.count > 1 ? ' per item' : ''}
                {isIncomplete ? ' (incomplete)' : ''}
            </>
        )
        if (isBaseOnly) return <Tooltip type="hover" content={<span tabIndex={0}>{price}</span>} tooltipContent={priceNote} />

        return (
            <Button
                variant="link"
                className={styles.craftCostToggle}
                aria-expanded={isExpanded}
                aria-controls={listId}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <span>{price}</span>
                {isExpanded ? <ArrowDownIcon /> : <ArrowRightIcon />}
            </Button>
        )
    }

    return (
        <div data-testid="auction-craft-cost">
            <div className={`${styles.detailRow} ${styles.craftCostRow}`}>
                <span className={styles.label}>
                    <Badge bg="primary">{isBaseOnly ? 'Base Item Cost:' : 'Craft Cost:'}</Badge>
                </span>
                {getSummary()}
            </div>
            {craftCost?.total !== undefined && isExpanded && !isBaseOnly ? (
                <div id={listId}>
                    <ul className={styles.craftCostParts}>
                        {craftCost.parts.map(part => (
                            <li key={part.itemTag || part.name}>
                                <CraftCostPartName part={part} />
                                <CraftCostPartPrice part={part} />
                            </li>
                        ))}
                    </ul>
                    {priceNote}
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
