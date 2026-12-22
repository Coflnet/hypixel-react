import type { KatFlip as ApiKatFlip, SpreadFlip } from '../api/_generated/skyApi.schemas'
import { convertTagToName, formatToPriceToShorten } from './Formatter'
import { getCanonicalUrl } from './SSRUtils'

/** One line of a server-rendered "top results right now" summary. */
export interface LiveSummaryEntry {
    name: string
    detail: string
    url?: string
}

/** Deterministic coin text such as "2.3M" or "1M", so server output does not depend on the locale. */
export function formatSummaryCoins(value: number): string {
    if (!Number.isFinite(value) || value <= 0) {
        return '0'
    }
    // "1.0M" reads worse than "1M"
    return formatToPriceToShorten(value, value >= 1000 ? 1 : 0).replace(/\.0(?=[a-zA-Z]*$)/, '')
}

/** Compact count such as 5316 -> "5.3k", 70 -> "70", 1_200_000 -> "1.2M". */
export function formatSummaryCount(value: number): string {
    if (!Number.isFinite(value) || value <= 0) {
        return '0'
    }
    if (value < 1000) {
        return Math.round(value).toString()
    }
    return formatSummaryCoins(value)
}

/** Kat upgrade time: "instant", hours below 48 h ("12 h"), otherwise days with at most one decimal ("1.5 days"). */
export function formatUpgradeTime(hours: number): string {
    if (!Number.isFinite(hours) || hours <= 0) {
        return 'instant'
    }
    if (hours < 48) {
        return `${Math.round(hours)} h`
    }
    const days = Math.round((hours / 24) * 10) / 10
    return `${days} days`
}

const ROMAN_NUMERALS: [number, string][] = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I']
]

/** 11 -> "XI"; anything that is not a positive whole number stays as plain text. */
export function formatRomanNumeral(value: number): string {
    if (!Number.isInteger(value) || value <= 0 || value >= 40) {
        return String(value)
    }
    let rest = value
    let result = ''
    for (const [size, symbol] of ROMAN_NUMERALS) {
        while (rest >= size) {
            result += symbol
            rest -= size
        }
    }
    return result
}

/** "LEGENDARY" -> "Legendary", "VERY_SPECIAL" -> "Very Special" */
export function formatRarity(tier?: string | null): string {
    return tier ? convertTagToName(tier) : ''
}

function getItemUrl(tag?: string | null): string | undefined {
    return tag ? getCanonicalUrl(`/item/${encodeURIComponent(tag)}`) : undefined
}

function getKatPetName(flip: ApiKatFlip): string {
    const name = (flip.coreData?.name || convertTagToName(flip.coreData?.itemTag || '')).trim().replace(/\s+pet$/i, '')
    return name || 'Unknown pet'
}

/** " (Epic → Legendary)", " (to Legendary)" or nothing, depending on which rarities are known. */
function formatRarityUpgrade(from: string, to: string): string {
    if (from && to) {
        return ` (${from} → ${to})`
    }
    return to ? ` (to ${to})` : ''
}

function describeKatFlip(flip: ApiKatFlip): LiveSummaryEntry {
    const upgrade = formatRarityUpgrade(formatRarity(flip.coreData?.baseRarity), formatRarity(flip.targetRarity))
    return {
        name: `${getKatPetName(flip)}${upgrade}`,
        detail: `~${formatSummaryCoins(flip.profit)} profit · buy ${formatSummaryCoins(flip.purchaseCost)} · ${formatUpgradeTime(flip.coreData?.hours ?? 0)}`,
        url: getItemUrl(flip.coreData?.itemTag)
    }
}

function getKatUpgradeKey(flip: ApiKatFlip): string {
    return `${flip.coreData?.itemTag}|${flip.coreData?.baseRarity}|${flip.targetRarity}`
}

/** Keeps the first flip of each pet and rarity upgrade, so two auctions of the same pet do not fill the summary. */
function uniqueKatUpgrades(flips: ApiKatFlip[]): ApiKatFlip[] {
    const seen = new Set<string>()
    return (Array.isArray(flips) ? flips : []).filter(flip => {
        const key = getKatUpgradeKey(flip)
        if (seen.has(key)) {
            return false
        }
        seen.add(key)
        return true
    })
}

/** The most profitable Kat upgrades, ordered by profit like the flip list's default sort. */
export function summarizeKatFlips(flips: ApiKatFlip[] | null | undefined, count = 3): LiveSummaryEntry[] {
    const profitable = (Array.isArray(flips) ? flips : []).filter(flip => flip.profit > 0).sort((a, b) => b.profit - a.profit)
    return uniqueKatUpgrades(profitable).slice(0, count).map(describeKatFlip)
}

function describeBazaarFlip(flip: SpreadFlip): LiveSummaryEntry {
    const data = flip.flip
    const salesPerHour = (data?.volume ?? 0) / 168
    return {
        name: flip.itemName || convertTagToName(data?.itemTag || ''),
        detail:
            `buy ${formatSummaryCoins(data?.sellPrice ?? 0)} → sell ${formatSummaryCoins(data?.buyPrice ?? 0)} · ` +
            `~${formatSummaryCoins(data?.profitPerHour ?? 0)}/h profit · ~${formatSummaryCount(salesPerHour)} sales/h`,
        url: getItemUrl(data?.itemTag)
    }
}

/** The bazaar flips with the highest profit per hour, leaving out items flagged as manipulated. */
export function summarizeBazaarFlips(flips: SpreadFlip[] | null | undefined, count = 3): LiveSummaryEntry[] {
    return (flips ?? [])
        .filter(flip => !flip.isManipulated && (flip.flip?.profitPerHour ?? 0) > 0)
        .sort((a, b) => (b.flip?.profitPerHour ?? 0) - (a.flip?.profitPerHour ?? 0))
        .slice(0, count)
        .map(describeBazaarFlip)
}

/** The newest flip timestamp, or undefined when none parses. */
export function getLatestBazaarTimestamp(flips: SpreadFlip[] | null | undefined): Date | undefined {
    const times = (flips ?? []).map(flip => Date.parse(flip.flip?.timestamp ?? '')).filter(time => !isNaN(time))
    return times.length ? new Date(Math.max(...times)) : undefined
}

/** schema.org ItemList for a ranked summary. */
export function buildLiveItemList(name: string, entries: LiveSummaryEntry[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        itemListOrder: 'https://schema.org/ItemListOrderDescending',
        numberOfItems: entries.length,
        itemListElement: entries.map((entry, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: `${entry.name}: ${entry.detail}`,
            ...(entry.url ? { url: entry.url } : {})
        }))
    }
}
