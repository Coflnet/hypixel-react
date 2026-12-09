'use client'

import { useCallback, useMemo, useState } from 'react'
import Image from 'next/image'
import { Alert, Badge, Form } from 'react-bootstrap'
import api from '../../api/ApiHelper'
import { GenericFlipList, SortOption } from '../GenericFlipList'
import NumberElement from '../Number/Number'
import { convertTagToName, toVariantItemTag } from '../../utils/Formatter'
import { useGetApiCraftProfit, useGetApiFlipForge } from '../../api/_generated/skyApi'
import { ForgeFlip, ProfitableCraft as GeneratedProfitableCraft } from '../../api/_generated/skyApi.schemas'
import { getGeneratedApiErrorMessage, hasSuccessfulArrayResponse } from '../../utils/GeneratedApiResponseUtils'
import { parseProfitableCrafts } from '../../utils/Parser/APIResponseParser'
import { CostBreakdown } from '../CraftsList/CostBreakdown/CostBreakdown'
import { GoalList } from '../Goals/GoalList'
import { TrackGoalButton } from '../Goals/TrackGoalButton'
import Tooltip from '../Tooltip/Tooltip'
import styles from './ForgeFlips.module.css'

const SORT_OPTIONS: SortOption<ForgeFlip>[] = [
    {
        label: 'Profit / hour',
        value: 'profitPerHour',
        sortFunction: items => items.sort((a, b) => b.profitPerHour - a.profitPerHour)
    },
    {
        label: 'Duration',
        value: 'duration',
        sortFunction: items => items.sort((a, b) => a.duration - b.duration)
    },
    {
        label: 'Required HotM',
        value: 'hotm',
        sortFunction: items => items.sort((a, b) => a.requiredHotMLevel - b.requiredHotMLevel)
    },
    {
        label: 'Forge profit',
        value: 'median',
        sortFunction: items => items.sort((a, b) => getCraftProfit(b.craftData) - getCraftProfit(a.craftData))
    },
    {
        label: 'Volume',
        value: 'volume',
        sortFunction: items => items.sort((a, b) => (b.craftData?.volume ?? 0) - (a.craftData?.volume ?? 0))
    }
]

function getCraftProfit(craft?: GeneratedProfitableCraft | null) {
    if (!craft) {
        return 0
    }
    return craft.sellPrice - craft.craftCost
}

function formatDuration(seconds: number) {
    // API provides duration in seconds. Show the two largest units so long forges stay readable (e.g. "3 d 10 h").
    if (!Number.isFinite(seconds) || seconds <= 0) {
        return 'Unknown'
    }
    if (seconds < 60) {
        return `${Math.round(seconds)} s`
    }
    const totalMinutes = Math.round(seconds / 60)
    if (totalMinutes < 60) {
        return `${totalMinutes} min`
    }
    if (seconds < 24 * 3600) {
        const hours = Math.floor(totalMinutes / 60)
        const minutes = totalMinutes % 60
        return minutes ? `${hours} h ${minutes} min` : `${hours} h`
    }
    const totalHours = Math.round(seconds / 3600)
    const days = Math.floor(totalHours / 24)
    const hours = totalHours % 24
    return hours ? `${days} d ${hours} h` : `${days} d`
}

interface SubForgeStep {
    tag: string
    count: number
    duration: number
}

interface ForgeTimeBreakdown {
    ownDuration: number
    subForges: SubForgeStep[]
}

/**
 * The API reports the combined time: the item's own forge time plus every input the cheapest path forges itself
 * (ingredient type "craft"), each counted once per unit and run one after another.
 * Split it back up so users can match the item's own time against the in-game forge.
 */
function getForgeTimeBreakdown(flip: ForgeFlip, forgeDurations: Map<string, number>): ForgeTimeBreakdown {
    const subForges = (flip.craftData?.ingredients ?? []).flatMap(ingredient => {
        if (ingredient.type !== 'craft' || !ingredient.itemId) {
            return []
        }
        const duration = forgeDurations.get(ingredient.itemId) ?? ingredient.forgeDuration ?? 0
        return duration > 0 ? [{ tag: ingredient.itemId, count: ingredient.count, duration }] : []
    })
    const subForgeTotal = subForges.reduce((sum, step) => sum + step.count * step.duration, 0)
    const ownDuration = flip.duration - subForgeTotal
    // Durations from different snapshots could disagree; never show a negative own time.
    if (subForges.length === 0 || ownDuration < 0) {
        return { ownDuration: flip.duration, subForges: [] }
    }
    return { ownDuration, subForges }
}

function getSubForgeTotal(breakdown: ForgeTimeBreakdown) {
    return breakdown.subForges.reduce((sum, step) => sum + step.count * step.duration, 0)
}

function getForgeOutputTag(flip: ForgeFlip): string | null {
    return flip.craftData?.itemId ?? flip.craftData?.itemName ?? null
}

function getOutputName(flip: ForgeFlip) {
    const tag = flip.craftData?.itemId
    if (tag) {
        return convertTagToName(tag)
    }
    return flip.craftData?.itemName ?? 'Unknown item'
}

function renderRequirements(requirements: ForgeFlip['requirements']) {
    // HotM is already shown on its own, so skip the duplicate badge.
    const entries = Object.entries(requirements ?? {}).filter(([key]) => key.toLowerCase() !== 'hotm')
    if (entries.length === 0) {
        return null
    }
    return (
        <div className={styles.requirements}>
            {entries.map(([key, value]) => (
                <Badge key={key} bg="secondary">
                    {convertTagToName(key)}: {value}
                </Badge>
            ))}
        </div>
    )
}

function getForgeHeader(flip: ForgeFlip) {
    const tag = getForgeOutputTag(flip)
    const imageUrl = tag ? api.getItemImageUrl({ tag }) : null
    return (
        <span className={styles.header}>
            {imageUrl ? <Image src={imageUrl} alt="" width={32} height={32} loading="lazy" crossOrigin="anonymous" /> : null}
            {getOutputName(flip)}
        </span>
    )
}

function renderForgeFlip(flip: ForgeFlip, forgeDurations: Map<string, number>) {
    const craft = flip.craftData
    const profit = getCraftProfit(craft)
    const timeBreakdown = getForgeTimeBreakdown(flip, forgeDurations)

    return (
        <>
            <h4>{getForgeHeader(flip)}</h4>
            <div className={styles.metricGrid}>
                <div className={styles.primaryMetric}>
                    <span>Profit / hour</span>
                    <strong>
                        <NumberElement number={Math.round(flip.profitPerHour)} /> Coins
                    </strong>
                </div>
                <div className={styles.primaryMetric}>
                    <span>Forge profit</span>
                    <strong>
                        <NumberElement number={Math.round(profit)} /> Coins
                    </strong>
                </div>
                <div>
                    <span>Input cost</span>
                    <strong>
                        <NumberElement number={Math.round(craft?.craftCost ?? 0)} /> Coins
                    </strong>
                </div>
                <div>
                    <span>Sell price</span>
                    <strong>
                        <NumberElement number={Math.round(craft?.sellPrice ?? 0)} /> Coins
                    </strong>
                </div>
                <div>
                    <span>{timeBreakdown.subForges.length ? 'Total duration' : 'Duration'}</span>
                    <strong>{formatDuration(flip.duration)}</strong>
                    {timeBreakdown.subForges.length ? (
                        <small className={styles.durationNote} title="Includes forging the inputs listed in the details yourself">
                            {formatDuration(timeBreakdown.ownDuration)} + {formatDuration(getSubForgeTotal(timeBreakdown))} sub-forges
                        </small>
                    ) : null}
                </div>
                <div>
                    <span>Volume</span>
                    <strong>
                        <NumberElement number={Math.round(craft?.volume ?? 0)} />
                    </strong>
                </div>
            </div>
            <div className={styles.hotm}>Heart of the Mountain {flip.requiredHotMLevel}</div>
            {renderRequirements(flip.requirements)}
        </>
    )
}

function ForgeTimeDetails({ flip, breakdown }: { flip: ForgeFlip; breakdown: ForgeTimeBreakdown }) {
    if (breakdown.subForges.length === 0) {
        return null
    }
    return (
        <div className={styles.forgeTime}>
            <table>
                <tbody>
                    <tr>
                        <td>{getOutputName(flip)} itself</td>
                        <td>{formatDuration(breakdown.ownDuration)}</td>
                    </tr>
                    {breakdown.subForges.map(step => (
                        <tr key={step.tag}>
                            <td>
                                + {step.count > 1 ? `${step.count}× ` : ''}
                                {convertTagToName(step.tag)}
                            </td>
                            <td>{formatDuration(step.count * step.duration)}</td>
                        </tr>
                    ))}
                    <tr className={styles.forgeTimeTotal}>
                        <td>Total</td>
                        <td>{formatDuration(flip.duration)}</td>
                    </tr>
                </tbody>
            </table>
            <small>
                The total assumes you forge these inputs yourself, one after another, because that is cheaper than buying them. Buying them or using
                several forge slots in parallel finishes sooner; profit / hour is based on the total.
            </small>
        </div>
    )
}

function ForgeDetails({
    flip,
    timeBreakdown,
    craft,
    isLoadingSubcrafts,
    noWait,
    onNoWaitChange
}: {
    flip: ForgeFlip
    timeBreakdown: ForgeTimeBreakdown
    craft?: ProfitableCraft
    isLoadingSubcrafts: boolean
    noWait: boolean
    onNoWaitChange: (noWait: boolean) => void
}) {
    const openIngredient = (ingredient: CraftingIngredient) => {
        if (ingredient.type === 'craft' || ingredient.ingredients?.length) {
            window.open(`/crafts?craft=${encodeURIComponent(ingredient.item.tag)}`, '_blank')
            return
        }
        window.open(`/item/${toVariantItemTag(ingredient.item.tag)}?itemFilter=eyJCaW4iOiJ0cnVlIn0%3D`, '_blank')
    }

    return (
        <div className={styles.details}>
            {flip.craftData?.itemId && <TrackGoalButton kind="forge" itemTag={flip.craftData.itemId} itemName={getOutputName(flip)} />}
            <div className={styles.detailsSummary}>
                <div>
                    <span>Sell price</span>
                    <strong>
                        <NumberElement number={Math.round(flip.craftData?.sellPrice ?? 0)} /> Coins
                    </strong>
                </div>
                <div>
                    <span>{timeBreakdown.subForges.length ? 'Total forge time' : 'Forge time'}</span>
                    <strong>{formatDuration(flip.duration)}</strong>
                </div>
            </div>
            <ForgeTimeDetails flip={flip} breakdown={timeBreakdown} />
            <div className={styles.detailsRequirements}>
                <Badge bg="secondary">Heart of the Mountain {flip.requiredHotMLevel}</Badge>
                {renderRequirements(flip.requirements)}
            </div>
            <hr />
            <CostBreakdown
                ingredients={craft?.ingredients ?? []}
                sellPrice={flip.craftData?.sellPrice ?? 0}
                onItemClick={openIngredient}
                loading={isLoadingSubcrafts}
                noWait={noWait}
                onNoWaitChange={onNoWaitChange}
            />
        </div>
    )
}

function filterFunction(flip: ForgeFlip, nameFilter: string | null | undefined, minimumProfit: number) {
    const nameMatch = !nameFilter || getOutputName(flip).toLowerCase().includes(nameFilter.toLowerCase())
    const profitMatch = getCraftProfit(flip.craftData) >= minimumProfit
    return nameMatch && profitMatch
}

function hasNoWaitInputs(flip: ForgeFlip, forgeTags: Set<string>) {
    return (
        flip.craftData?.ingredients?.length &&
        flip.craftData.ingredients.every(ingredient => {
            const hasInstantSource =
                (ingredient.buyOrderUnitPrice ?? 0) > 0 ||
                (ingredient.instaBuyUnitPrice ?? 0) > 0 ||
                ((ingredient as typeof ingredient & { npcCapacity?: number }).npcCapacity ?? 0) >= ingredient.count
            return Boolean(hasInstantSource && ingredient.itemId && !forgeTags.has(ingredient.itemId))
        })
    )
}

export function ForgeFlips() {
    const [loadSubcrafts, setLoadSubcrafts] = useState(false)
    const [noWaitOnly, setNoWaitOnly] = useState(false)
    const query = useGetApiFlipForge()
    const craftQuery = useGetApiCraftProfit(undefined, { query: { enabled: loadSubcrafts } })
    const response = query.data
    const safeFlips = useMemo(() => (hasSuccessfulArrayResponse<ForgeFlip>(response) ? response.data : []), [response])
    const craftResponse = craftQuery.data
    const safeCrafts = useMemo(() => (hasSuccessfulArrayResponse<GeneratedProfitableCraft>(craftResponse) ? craftResponse.data : []), [craftResponse])
    const forgeDurations = useMemo(
        () => new Map(safeFlips.flatMap(flip => (flip.craftData?.itemId ? [[flip.craftData.itemId, flip.duration] as const] : []))),
        [safeFlips]
    )
    const forgeTags = useMemo(() => new Set(forgeDurations.keys()), [forgeDurations])
    const renderFlipContent = useCallback((flip: ForgeFlip) => renderForgeFlip(flip, forgeDurations), [forgeDurations])
    const expandedForgeCrafts = useMemo(() => {
        const forgeCrafts = safeFlips.flatMap(flip => (flip.craftData?.itemId && flip.craftData.ingredients ? [flip.craftData] : []))
        const normalCrafts = safeCrafts.filter(craft => craft.type !== 'forge' && craft.itemId && craft.ingredients)

        return new Map(parseProfitableCrafts([...normalCrafts, ...forgeCrafts], forgeCrafts).map(craft => [craft.item.tag, craft]))
    }, [safeCrafts, safeFlips])
    const errorMessage = getGeneratedApiErrorMessage(response, query.error, 'Unable to load forge flips right now')
    const forgeFilterFunction = useCallback(
        (flip: ForgeFlip, nameFilter: string | null | undefined, minimumProfit: number) =>
            filterFunction(flip, nameFilter, minimumProfit) && (!noWaitOnly || Boolean(hasNoWaitInputs(flip, forgeTags))),
        [forgeTags, noWaitOnly]
    )

    function customItemWrapper(flip: ForgeFlip, blur: boolean, key: string, content: React.ReactNode, flipCardClass: string) {
        if (blur) {
            return (
                <div key={key} className={flipCardClass}>
                    {content}
                </div>
            )
        }

        const tag = flip.craftData?.itemId
        return (
            <Tooltip
                key={key}
                className={flipCardClass}
                type="click"
                content={<>{content}</>}
                tooltipTitle={getForgeHeader(flip)}
                tooltipContent={
                    <ForgeDetails
                        flip={flip}
                        timeBreakdown={getForgeTimeBreakdown(flip, forgeDurations)}
                        craft={tag ? expandedForgeCrafts.get(tag) : undefined}
                        isLoadingSubcrafts={craftQuery.isFetching}
                        noWait={noWaitOnly}
                        onNoWaitChange={setNoWaitOnly}
                    />
                }
                onClick={() => setLoadSubcrafts(true)}
            />
        )
    }

    return (
        <div>
            <p>
                Track the hottest Dwarven Mines forge flips. We pull in live craft costs, sale medians, and forge durations so you can maximise coins per hour
                while meeting Heart of the Mountain requirements.
                <br />
                Use our mod to filter options in game and only see the relevant ones where you meet the required collections and hotm level.
            </p>
            <details>
                <summary>How forge flipping works</summary>
                <ol>
                    <li>Pick a flip with strong profit and volume to ensure demand.</li>
                    <li>Gather or buy the required materials listed under Ingredients.</li>
                    <li>Start the forge process (respect the duration and required HotM level).</li>
                    <li>List the finished item for at least the sell price shown.</li>
                </ol>
            </details>
            <details>
                <summary>What to watch for</summary>
                <ul>
                    <li>
                        <strong>Profit / hour:</strong> Adjusted for forge time so you can compare long vs short crafts.
                    </li>
                    <li>
                        <strong>Duration:</strong> Includes forging cheaper-to-forge inputs yourself (sub-forges), so it can be longer than the in-game
                        forge time of the item. Open a flip to see the split.
                    </li>
                    <li>
                        <strong>Volume:</strong> Higher volume means faster sales.
                    </li>
                    <li>
                        <strong>Requirements:</strong> Some flips need specific nucleus powders, commissions, or unlocks.
                    </li>
                </ul>
            </details>
            <br />
            <GoalList />
            {query.isLoading && !response ? (
                <p>Loading forge flips…</p>
            ) : errorMessage ? (
                <Alert variant="danger">{errorMessage}</Alert>
            ) : (
                <GenericFlipList
                    items={safeFlips}
                    sortOptions={SORT_OPTIONS}
                    renderFlipContentAction={renderFlipContent}
                    filterFunction={forgeFilterFunction}
                    getItemKeyAction={flip => flip.craftData?.itemId ?? `forge-${flip.duration}-${flip.requiredHotMLevel}`}
                    premiumMessage="The top 3 flips can only be seen with starter premium or better"
                    clickMessage="Select a forge flip to see its inputs and the cheapest way to source them"
                    showColumns
                    customItemWrapper={customItemWrapper}
                    customFilters={
                        <div>
                            <Form.Check
                                type="switch"
                                id="forge-no-wait"
                                label="No-wait flips only"
                                checked={noWaitOnly}
                                onChange={event => setNoWaitOnly(event.target.checked)}
                            />
                            <small className={styles.filterHelp}>Inputs must be instantly purchasable and cannot require another forge output.</small>
                        </div>
                    }
                />
            )}
        </div>
    )
}

export default ForgeFlips
