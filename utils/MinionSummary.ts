import { convertTagToName } from './Formatter'
import type { LiveSummaryEntry } from './LiveDataSummary'
import { formatRomanNumeral, formatSummaryCoins } from './LiveDataSummary'

/** Tag to display name; '' marks a tag the item API has no name for, so it is not asked for again. */
export type ItemNames = Record<string, string>

/**
 * Readable name for a minion product tag. Uses the name the item API returned (it knows legacy tags such
 * as RAW_FISH:1 = Raw Salmon) and falls back to a formatted tag without its damage value.
 */
export function getMinionProductName(tag: string, names?: ItemNames | null): string {
    const known = names?.[tag]
    if (known) {
        return known
    }
    return convertTagToName(tag.split(':')[0])
}

/** Every distinct product tag in a ranking, for one batch name lookup. */
export function collectProductTags(minions?: MinionRanking[] | null): string[] {
    const tags = (minions ?? []).flatMap(minion => minion.productTags ?? [])
    return Array.from(new Set(tags))
}

/** Tags the name map has not looked up yet. */
export function getUnnamedTags(minions: MinionRanking[] | null | undefined, names: ItemNames): string[] {
    return collectProductTags(minions).filter(tag => !(tag in names))
}

/** The names the API returned, with '' for every requested tag it had none for. */
export function withUnknownTags(tags: string[], names: ItemNames): ItemNames {
    return { ...Object.fromEntries(tags.map(tag => [tag, ''])), ...names }
}

export function formatMinionProducts(minion: MinionRanking, names?: ItemNames | null): string {
    return (minion.productTags ?? []).map(tag => getMinionProductName(tag, names)).join(', ')
}

/**
 * The API lists one "<quantity>x <name>" entry per tier that needs an ingredient; this sums them into one per ingredient.
 */
export function combineIngredients(ingredients: string[]): string[] {
    const totals = new Map<string, number>()
    for (const ingredient of ingredients) {
        const match = /^(\d+(?:\.\d+)?)x (.+)$/.exec(ingredient)
        const name = match ? match[2] : ingredient
        totals.set(name, (totals.get(name) ?? 0) + (match ? Number(match[1]) : 0))
    }
    return Array.from(totals, ([name, total]) => (total ? `${Math.round(total * 100) / 100}x ${name}` : name))
}

function formatPayback(days?: number | null): string {
    if (days == null) {
        return 'no payback'
    }
    return `pays back in ${Math.round(days)} days`
}

function hasIncompleteSetupCost(minion: MinionRanking): boolean {
    return Boolean(minion.unpricedIngredients?.length || minion.missingRequirements?.length)
}

function formatSetupCost(minion: MinionRanking): string {
    const cost = `setup ${formatSummaryCoins(minion.setupCost)}`
    return hasIncompleteSetupCost(minion) ? `${cost} (some ingredients unpriced)` : cost
}

function formatObjectiveValue(minion: MinionRanking, objective: MinionRankingOptions['objective']): string {
    const coins = `~${formatSummaryCoins(minion.coinsPerDay)} coins/day per slot`
    if (objective !== 'experience') {
        return coins
    }
    return `~${formatSummaryCoins(minion.experiencePerDay)} skill XP/day · ${coins}`
}

function describeMinion(minion: MinionRanking, names: ItemNames | null | undefined, objective: MinionRankingOptions['objective']): LiveSummaryEntry {
    const products = formatMinionProducts(minion, names)
    const productText = products ? ` from ${products}` : ''
    return {
        name: `${minion.name ?? 'Unknown minion'} ${formatRomanNumeral(minion.tier)}`,
        detail: `${formatObjectiveValue(minion, objective)}${productText} · ${formatSetupCost(minion)} · ${formatPayback(minion.paybackDays)}`
    }
}

/** The first minions of a ranking (the API already sorts it best first by the objective). */
export function summarizeMinions(
    minions: MinionRanking[] | null | undefined,
    names?: ItemNames | null,
    objective: MinionRankingOptions['objective'] = 'coins',
    count = 5
): LiveSummaryEntry[] {
    return (minions ?? []).slice(0, count).map(minion => describeMinion(minion, names, objective))
}

const SELL_TEXT: Record<MinionRankingOptions['sell'], string> = {
    offer: 'sell offers',
    instant: 'instant sell',
    npc: 'NPC sell'
}

const HOPPER_TEXT: Record<MinionRankingOptions['hopper'], string> = {
    none: 'no hopper',
    budget: 'Golden Hopper',
    enchanted: 'Enchanted Golden Hopper'
}

function formatCollectionInterval(hours: number): string {
    return hours === 1 ? 'hourly collection' : `collection every ${hours} h`
}

/** One compact line that states the setup a ranking was calculated for, e.g. "Assumes daily collection · sell offers · no hopper". */
export function describeMinionSetup(options: MinionRankingOptions): string {
    const parts = [
        formatCollectionInterval(options.offlineHours),
        SELL_TEXT[options.sell],
        options.buy === 'order' ? 'buy orders for ingredients' : 'instant-buy ingredients',
        options.speedBoost > 0 ? `${Math.round(options.speedBoost * 100)}% speed boost` : 'no speed boost',
        HOPPER_TEXT[options.hopper],
        options.compaction ? 'compactor allowed' : 'no compactor'
    ]
    if (options.budget !== undefined) {
        parts.push(`budget ${formatSummaryCoins(options.budget)}`)
    }
    if (options.derpy) {
        parts.push('Derpy active')
    }
    return `Assumes ${parts.join(' · ')}`
}
