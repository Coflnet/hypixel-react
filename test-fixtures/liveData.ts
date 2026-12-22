import type { KatFlip, SpreadFlip } from '../api/_generated/skyApi.schemas'

// Server-side fixtures for the live data pages (/kat, /bazaar, /minions). The top entries carry
// distinctive numbers so a test can find them in the server HTML.

function katFlip(name: string, tag: string, profit: number, hours: number): KatFlip {
    return {
        volume: 5,
        median: profit * 3,
        upgradeCost: 100_000,
        materialCost: 50_000,
        originAuction: `${tag.toLowerCase()}-origin`,
        coreData: { name, baseRarity: 'EPIC', hours, cost: 100_000, amount: 1, materials: { ENCHANTED_RAW_BEEF: 1 }, itemTag: tag },
        targetRarity: 'LEGENDARY',
        profit,
        referenceAuction: `${tag.toLowerCase()}-reference`,
        purchaseCost: 1_000_000,
        originAuctionName: `[Lvl 1] ${name}`
    }
}

export const katFlips: KatFlip[] = [
    katFlip('Ender Dragon', 'PET_ENDER_DRAGON', 43_210_000, 336),
    katFlip('Golden Dragon', 'PET_GOLDEN_DRAGON', 31_400_000, 288),
    katFlip('Griffin', 'PET_GRIFFIN', 12_300_000, 120),
    katFlip('Rabbit', 'PET_RABBIT', 250_000, 24)
]

function spreadFlip(itemName: string, itemTag: string, profitPerHour: number, isManipulated = false): SpreadFlip {
    return {
        itemName,
        isManipulated,
        flip: {
            itemTag,
            buyPrice: 2_000_000,
            sellPrice: 1_500_000,
            profitPerHour,
            volume: 24_000,
            estimatedFees: 0,
            timestamp: '2026-11-28T12:34:56Z',
            medianBuyPrice: 1_900_000,
            estimatedBuyFillSeconds: 60,
            estimatedSellFillSeconds: 60
        }
    }
}

export const bazaarSpreadFlips: SpreadFlip[] = [
    spreadFlip('Manipulated Gem', 'MANIPULATED_GEM', 99_000_000, true),
    spreadFlip('Wither Catalyst', 'WITHER_CATALYST', 73_100_000),
    spreadFlip('Figstone', 'FIGSTONE', 52_600_000),
    spreadFlip('Booster Cookie', 'BOOSTER_COOKIE', 21_900_000),
    spreadFlip('Stone', 'STONE', 1_000)
]

function minion(name: string, tier: number, coinsPerDay: number, productTags: string[]): MinionRanking {
    return {
        name,
        tier,
        coinsPerDay,
        experiencePerDay: 500,
        setupCost: 31_900_000,
        paybackDays: 118,
        secondsBetweenHarvests: 190,
        hoursToFill: 50,
        storageLimited: false,
        compacted: false,
        missingRequirements: [],
        unpricedIngredients: [],
        productTags,
        itemPages: productTags.map(tag => `https://sky.coflnet.com/item/${tag}`)
    }
}

export const minionRanking: MinionRankingResponse = {
    minions: [
        minion('Vampire Minion', 11, 270_022.7, ['HEMOVIBE']),
        minion('Fishing Minion', 12, 101_500, ['RAW_FISH:1', 'RAW_FISH']),
        minion('Ghast Minion', 12, 96_400, ['GHAST_TEAR'])
    ],
    generatedAt: '2026-11-28T16:05:03Z'
}

// the item name endpoint knows the legacy damage value tags; GHAST_TEAR is left out to cover the fallback
export const itemNames: Record<string, string> = {
    HEMOVIBE: 'Hemovibe',
    'RAW_FISH:1': 'Raw Salmon',
    RAW_FISH: 'Raw Fish'
}
