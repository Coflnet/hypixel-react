'use client'
import Link from 'next/link'
import { useEffect, useId, useState } from 'react'
import { Badge, Button } from 'react-bootstrap'
import { ArrowDropDown as ArrowDownIcon, ArrowRight as ArrowRightIcon } from '@mui/icons-material'
import api from '../../api/ApiHelper'
import { formatDateAndTime } from '../../utils/DateFormatUtils'
import Number from '../Number/Number'
import styles from './AuctionDetails.module.css'

interface Props {
    /** The auction as returned by the API */
    auction: any
}

export function AuctionCraftCost({ auction }: Props) {
    const [craftCost, setCraftCost] = useState<AuctionCraftCost>()
    const [hasFailed, setHasFailed] = useState(false)
    const [isExpanded, setIsExpanded] = useState(false)
    const listId = useId()

    useEffect(() => {
        let isCurrent = true
        setCraftCost(undefined)
        setHasFailed(false)
        api.getAuctionCraftCost(auction)
            .then(result => isCurrent && setCraftCost(result))
            .catch(() => isCurrent && setHasFailed(true))
        return () => {
            isCurrent = false
        }
    }, [auction.uuid])

    function getSummary() {
        if (hasFailed) return <span>Could not be loaded</span>
        if (!craftCost) return <span>Loading...</span>
        if (craftCost.total === undefined) return <span>Not available</span>
        const isIncomplete = craftCost.parts.some(part => part.price <= 0)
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
                    <Badge bg="primary">Craft Cost:</Badge>
                </span>
                {getSummary()}
            </div>
            {craftCost?.total !== undefined && isExpanded ? (
                <div id={listId}>
                    <ul className={styles.craftCostParts}>
                        {craftCost.parts.map(part => (
                            <li key={part.itemTag || part.name}>
                                <CraftCostPartName part={part} />
                                <span>{part.price > 0 ? <><Number number={part.price} /> Coins</> : 'No price known'}</span>
                            </li>
                        ))}
                    </ul>
                    <small>
                        Prices from {formatDateAndTime(craftCost.loadedAt, true)}. The base item uses the cheaper of crafting and buying it.
                    </small>
                </div>
            ) : null}
        </div>
    )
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
