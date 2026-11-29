import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path, stubs = {}) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, Date, Intl, Number, Object, Array, Set, Map, Math, JSON, isNaN, encodeURIComponent, AbortSignal, require: name => (name in stubs ? stubs[name] : {}) }
    runInNewContext(source, context)
    return context.exports
}

const ssr = loadModule('../utils/SSRUtils.tsx')
const formatter = loadModule('../utils/Formatter.tsx', { './SSRUtils': ssr })
const live = loadModule('../utils/LiveDataSummary.ts', { './Formatter': formatter, './SSRUtils': ssr })
const minions = loadModule('../utils/MinionSummary.ts', { './Formatter': formatter, './LiveDataSummary': live })
const plain = value => JSON.parse(JSON.stringify(value))

function loadNameFetcher(postApiItemsNames) {
    return loadModule('../components/MinionCalculator/minionProductNames.ts', {
        '../../api/_generated/skyApi': { postApiItemsNames },
        '../../utils/MinionSummary': minions
    })
}

const katFlip = (name, profit, extra = {}) => ({
    profit,
    purchaseCost: 1_000_000,
    targetRarity: 'LEGENDARY',
    coreData: { name, baseRarity: 'EPIC', hours: 72, itemTag: `PET_${name.toUpperCase()}` },
    ...extra
})

test('Kat summary lists the most profitable flips with readable pet and rarity names', () => {
    const entries = live.summarizeKatFlips([katFlip('Rabbit', 100_000), katFlip('Griffin', 12_300_000), katFlip('Loss', -5)], 3)
    assert.deepEqual(plain(entries), [
        {
            name: 'Griffin (Epic → Legendary)',
            detail: '~12.3M profit · buy 1M · 3 days',
            url: 'https://sky.coflnet.com/item/PET_GRIFFIN'
        },
        {
            name: 'Rabbit (Epic → Legendary)',
            detail: '~100k profit · buy 1M · 3 days',
            url: 'https://sky.coflnet.com/item/PET_RABBIT'
        }
    ])
})

const spread = (itemName, profitPerHour, isManipulated = false) => ({
    itemName,
    isManipulated,
    flip: { itemTag: itemName.toUpperCase(), sellPrice: 1_500_000, buyPrice: 2_000_000, profitPerHour, volume: 2400, timestamp: '2026-11-28T12:00:00Z' }
})

test('Kat summary lists each pet upgrade once, with its most profitable auction', () => {
    const entries = live.summarizeKatFlips([katFlip('Turtle', 12_000_000), katFlip('Turtle', 12_500_000), katFlip('Witch', 1_000_000)])
    assert.deepEqual(
        entries.map(entry => entry.detail.split(' · ')[0]),
        ['~12.5M profit', '~1M profit']
    )
})

test('bazaar summary leaves out manipulated items and sorts by profit per hour', () => {
    const entries = live.summarizeBazaarFlips([spread('Stone', 5), spread('Gem', 99_000_000, true), spread('Figstone', 52_600_000)])
    assert.deepEqual(
        entries.map(entry => entry.name),
        ['Figstone', 'Stone']
    )
    assert.equal(entries[0].detail, 'buy 1.5M → sell 2M · ~52.6M/h profit · ~100 sales/h')
})

test('the bazaar timestamp is the newest flip time', () => {
    const later = { ...spread('Later', 1), flip: { ...spread('Later', 1).flip, timestamp: '2026-11-28T13:00:00Z' } }
    assert.equal(live.getLatestBazaarTimestamp([spread('A', 1), later]).toISOString(), '2026-11-28T13:00:00.000Z')
    assert.equal(live.getLatestBazaarTimestamp([]), undefined)
})

test('ItemList JSON-LD keeps the order and only links entries that have a url', () => {
    const list = plain(live.buildLiveItemList('Top flips', [{ name: 'A', detail: 'x', url: 'https://sky.coflnet.com/item/A' }, { name: 'B', detail: 'y' }]))
    assert.equal(list['@type'], 'ItemList')
    assert.equal(list.numberOfItems, 2)
    assert.deepEqual(list.itemListElement[1], { '@type': 'ListItem', position: 2, name: 'B: y' })
    assert.equal(list.itemListElement[0].url, 'https://sky.coflnet.com/item/A')
})

test('minion products use the item API name and fall back to a formatted tag without damage value', () => {
    const names = { 'RAW_FISH:1': 'Raw Salmon' }
    assert.equal(minions.getMinionProductName('RAW_FISH:1', names), 'Raw Salmon')
    assert.equal(minions.getMinionProductName('GHAST_TEAR', names), 'Ghast Tear')
    assert.equal(minions.getMinionProductName('INK_SACK:3', {}), 'Ink Sack')
    assert.equal(minions.getMinionProductName('HEMOVIBE'), 'Hemovibe')
})

const ranking = (name, coinsPerDay, productTags) => ({ name, tier: 11, coinsPerDay, experiencePerDay: 2273.7, setupCost: 31_930_020.8, paybackDays: 118.2, productTags })

test('minion summary states coins per day per slot, products, setup cost and payback', () => {
    const entries = minions.summarizeMinions([ranking('Vampire Minion', 270_022.7, ['HEMOVIBE']), ranking('Fishing Minion', 1, ['RAW_FISH:1', 'RAW_FISH'])], { HEMOVIBE: 'Hemovibe' }, 'coins', 1)
    assert.deepEqual(plain(entries), [
        {
            name: 'Vampire Minion XI',
            detail: '~270k coins/day per slot from Hemovibe · setup 31.9M · pays back in 118 days'
        }
    ])
})

test('the name lookup only asks for tags it does not know yet', () => {
    const list = [ranking('A', 1, ['RAW_FISH:1', 'GHAST_TEAR']), ranking('B', 1, ['GHAST_TEAR', 'HEMOVIBE'])]
    assert.deepEqual(plain(minions.collectProductTags(list)), ['RAW_FISH:1', 'GHAST_TEAR', 'HEMOVIBE'])
    assert.deepEqual(plain(minions.getUnnamedTags(list, { HEMOVIBE: 'Hemovibe' })), ['RAW_FISH:1', 'GHAST_TEAR'])
})

test('the setup sentence names the assumptions of the default ranking', () => {
    const options = { offlineHours: 24, sell: 'offer', buy: 'instant', objective: 'coins', speedBoost: 0, hopper: 'none', compaction: true, derpy: false, limit: 10 }
    assert.equal(
        minions.describeMinionSetup(options),
        'Assumes collection every 24 h · sell offers · instant-buy ingredients · no speed boost · no hopper · compactor allowed'
    )
})

test('one pet with two different rarity upgrades is listed twice', () => {
    const rare = katFlip('Turtle', 5_000_000, { targetRarity: 'EPIC', coreData: { name: 'Turtle', baseRarity: 'RARE', hours: 24, itemTag: 'PET_TURTLE' } })
    const entries = live.summarizeKatFlips([katFlip('Turtle', 12_000_000), rare])
    assert.deepEqual(
        entries.map(entry => entry.name),
        ['Turtle (Epic → Legendary)', 'Turtle (Rare → Epic)']
    )
})

test('Kat names fall back to the tag without doubling "pet" and skip unknown rarities', () => {
    const [entry] = live.summarizeKatFlips([{ profit: 1, purchaseCost: 1, coreData: { itemTag: 'PET_WITCH', hours: 0 } }])
    assert.equal(entry.name, 'Witch')
    const [partial] = live.summarizeKatFlips([{ profit: 1, purchaseCost: 1, targetRarity: 'MYTHIC', coreData: { name: 'Pet Rock', hours: 0 } }])
    assert.equal(partial.name, 'Pet Rock (to Mythic)')
})

test('a Kat body that is not an array gives an empty summary instead of crashing', () => {
    assert.deepEqual(plain(live.summarizeKatFlips({ message: 'error' })), [])
})

test('coin text boundaries', () => {
    assert.equal(live.formatSummaryCoins(0), '0')
    assert.equal(live.formatSummaryCoins(-5), '0')
    assert.equal(live.formatSummaryCoins(999), '999')
    assert.equal(live.formatSummaryCoins(999_950), '1M')
})

test('item urls encode the tag', () => {
    const [entry] = live.summarizeKatFlips([katFlip('Odd', 1, { coreData: { name: 'Odd', baseRarity: 'EPIC', hours: 1, itemTag: 'PET_ODD:1' } })])
    assert.equal(entry.url, 'https://sky.coflnet.com/item/PET_ODD%3A1')
})

test('the summary component renders nothing without entries', () => {
    const component = loadModule('../components/LiveDataSummary/LiveDataSummary.tsx', { '../../utils/LiveDataSummary': live })
    assert.equal(component.LiveDataSummary({ title: 'T', listName: 'L', entries: [], updatedAt: new Date() }), null)
})

test('fetchItemNames returns {} when the lookup throws or answers non-200', async () => {
    const throwing = loadNameFetcher(async () => {
        throw new Error('timeout')
    })
    assert.deepEqual(plain(await throwing.fetchItemNames(['HEMOVIBE'])), {})
    const failing = loadNameFetcher(async () => ({ status: 500, data: { HEMOVIBE: 'Hemovibe' } }))
    assert.deepEqual(plain(await failing.fetchItemNames(['HEMOVIBE'])), {})
})

test('fetchItemNames marks tags without a name, so they are not requested again', async () => {
    const requests = []
    const fetcher = loadNameFetcher(async tags => {
        requests.push(tags)
        return { status: 200, data: { HEMOVIBE: 'Hemovibe' } }
    })
    const names = await fetcher.fetchItemNames(['HEMOVIBE', 'NO_NAME'])
    assert.deepEqual(plain(names), { HEMOVIBE: 'Hemovibe', NO_NAME: '' })
    assert.equal(minions.getMinionProductName('NO_NAME', names), 'No Name')
    assert.deepEqual(plain(minions.getUnnamedTags([ranking('A', 1, ['NO_NAME', 'HEMOVIBE', 'NEW'])], names)), ['NEW'])
    assert.deepEqual(plain(await fetcher.fetchItemNames([])), {})
    assert.equal(requests.length, 1)
})

test('minion summary flags unpriced ingredients and a missing payback', () => {
    const [entry] = minions.summarizeMinions([{ ...ranking('Wheat Minion', 1000, []), paybackDays: null, unpricedIngredients: ['96x Hay Bale'] }])
    assert.equal(entry.detail, '~1k coins/day per slot · setup 31.9M (some ingredients unpriced) · no payback')
})

test('the setup sentence handles one hour and a budget', () => {
    const options = { offlineHours: 1, budget: 5_000_000, sell: 'npc', buy: 'order', objective: 'coins', speedBoost: 0.25, hopper: 'enchanted', compaction: false, derpy: true, limit: 10 }
    assert.equal(
        minions.describeMinionSetup(options),
        'Assumes hourly collection · NPC sell · buy orders for ingredients · 25% speed boost · Enchanted Hopper · no compactor · budget 5M · Derpy active'
    )
})

test('Kat upgrade time is hours below 48 h and days above', () => {
    assert.equal(live.formatUpgradeTime(0), 'instant')
    assert.equal(live.formatUpgradeTime(12), '12 h')
    assert.equal(live.formatUpgradeTime(36), '36 h')
    assert.equal(live.formatUpgradeTime(120), '5 days')
    assert.equal(live.formatUpgradeTime(240), '10 days')
    assert.equal(live.formatUpgradeTime(72), '3 days')
    assert.equal(live.formatUpgradeTime(84), '3.5 days')
})

test('compact counts', () => {
    assert.equal(live.formatSummaryCount(5316), '5.3k')
    assert.equal(live.formatSummaryCount(70), '70')
    assert.equal(live.formatSummaryCount(1000), '1k')
    assert.equal(live.formatSummaryCount(0), '0')
})

test('minion tiers use roman numerals', () => {
    assert.equal(live.formatRomanNumeral(11), 'XI')
    assert.equal(live.formatRomanNumeral(4), 'IV')
    assert.equal(live.formatRomanNumeral(9), 'IX')
    assert.equal(live.formatRomanNumeral(0), '0')
})
