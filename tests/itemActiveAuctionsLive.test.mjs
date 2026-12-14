import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    const context = { exports: {}, Set, Date, require: () => ({}) }
    runInNewContext(source, context)
    return context.exports
}

const live = loadModule('../utils/ItemActiveAuctionsLive.ts')

const auction = (uuid, price, end = '2030-01-01T00:00:00Z') => ({ uuid, price, end: new Date(end), seller: { uuid: 's' }, playerName: '' })
const uuids = list => list.map(a => a.uuid).join(',')

test('toRecentAuction uses the highest bid, falling back to the starting bid like the overview endpoint', () => {
    const preview = { uuid: 'u', startingBid: 10, highestBidAmount: 0, end: new Date(0), auctioneerId: 'a', playerName: 'Bob' }
    assert.equal(live.toRecentAuction(preview, { uuid: 'a' }).price, 10)
    assert.equal(live.toRecentAuction({ ...preview, highestBidAmount: 25 }, { uuid: 'a' }).price, 25)
    assert.equal(live.toRecentAuction({ ...preview, playerName: undefined }, { uuid: 'a' }).playerName, '')
})

test('a new listing is inserted in sort position for every order', () => {
    const list = [auction('a', 10, '2030-01-01'), auction('b', 30, '2030-01-03')]
    const item = auction('n', 20, '2030-01-02')
    assert.equal(uuids(live.upsertLiveAuction(list, item, 'LOWEST_PRICE', true)), 'a,n,b')
    assert.equal(uuids(live.upsertLiveAuction([...list].reverse(), item, 'HIGHEST_PRICE', true)), 'b,n,a')
    assert.equal(uuids(live.upsertLiveAuction(list, item, 'ENDING_SOON', true)), 'a,n,b')
})

test('a new listing behind the loaded window is skipped while more pages exist, appended otherwise', () => {
    const list = [auction('a', 10), auction('b', 20)]
    const expensive = auction('n', 99)
    assert.equal(live.upsertLiveAuction(list, expensive, 'LOWEST_PRICE', true), list)
    assert.equal(uuids(live.upsertLiveAuction(list, expensive, 'LOWEST_PRICE', false)), 'a,b,n')
})

test('a bid on a shown auction updates and re-sorts it without duplicating it', () => {
    const list = [auction('a', 10), auction('b', 20), auction('c', 30)]
    const result = live.upsertLiveAuction(list, auction('a', 25), 'LOWEST_PRICE', true)
    assert.equal(uuids(result), 'b,a,c')
    assert.equal(result.find(a => a.uuid === 'a').price, 25)
})

test('a bid moving the last shown auction past the window keeps it instead of dropping it', () => {
    const list = [auction('a', 10), auction('b', 20)]
    assert.equal(uuids(live.upsertLiveAuction(list, auction('b', 500), 'LOWEST_PRICE', true)), 'a,b')
})

test('removeAuction drops the uuid and keeps the identity when it was not shown', () => {
    const list = [auction('a', 10), auction('b', 20)]
    assert.equal(uuids(live.removeAuction(list, 'a')), 'b')
    assert.equal(live.removeAuction(list, 'x'), list)
})

test('a further page skips auctions already shown after live inserts and ones reported gone', () => {
    // regression: the page offset used to be derived from the list length, live inserts then skipped or repeated rows
    const current = [auction('a', 10), auction('live', 11)]
    const page = [auction('live', 11), auction('gone', 12), auction('c', 13)]
    assert.equal(uuids(live.appendLoadedPage(current, page, new Set(['gone']))), 'a,live,c')
})

test('a fresh first page keeps auctions pushed while loading and drops cached gone ones', () => {
    const page = [auction('a', 10), auction('gone', 15), auction('c', 30)]
    const pushedWhileLoading = [auction('n', 20), auction('far', 999)]
    const result = live.replaceWithLoadedPage(pushedWhileLoading, page, new Set(['gone']), 'LOWEST_PRICE', true)
    assert.equal(uuids(result), 'a,n,c')
    assert.equal(uuids(live.replaceWithLoadedPage(pushedWhileLoading, page, new Set(), 'LOWEST_PRICE', false)), 'a,gone,n,c,far')
})

test('rememberGone keeps the newest uuids up to the cap', () => {
    const gone = new Set()
    ;['a', 'b', 'c', 'a'].forEach(uuid => live.rememberGone(gone, uuid, 2))
    assert.deepEqual([...gone], ['c', 'a'])
})

test('the item page active auctions subscribe to the live topic of the item', () => {
    const source = readFileSync(new URL('../components/ActiveAuctions/ActiveAuctions.tsx', import.meta.url), 'utf8')
    assert.match(source, /useActiveAuctionSubscription\(\{\s*tags: \[props\.item\.tag\]/)
    assert.match(source, /filter: cleanFilters\(props\.filter\)/)
})

test('allElementsLoaded is only set with plain values, never with an updater that loads', () => {
    // regression: onAfterLogin loaded the list from inside nested state updaters, which React may run twice
    const source = readFileSync(new URL('../components/ActiveAuctions/ActiveAuctions.tsx', import.meta.url), 'utf8')
    assert.doesNotMatch(source, /setAllElementsLoaded\(\s*\(/)
})

// product decision: free users see live listings pile up past their plan's page cap
test('live inserts are not limited by the plan cap', () => {
    const list = [auction('a', 10), auction('b', 20), auction('c', 30)]
    assert.equal(uuids(live.upsertLiveAuction(list, auction('n', 15), 'LOWEST_PRICE', true)), 'a,n,b,c')
    assert.equal(uuids(live.upsertLiveAuction(list, auction('n', 99), 'LOWEST_PRICE', false)), 'a,b,c,n')
    assert.equal(uuids(live.replaceWithLoadedPage([auction('n', 5)], list, new Set(), 'LOWEST_PRICE', true)), 'n,a,b,c')
})

test('a fresh first page prefers the pushed copy of an auction (fresher price than the cached page)', () => {
    const page = [auction('a', 10), auction('b', 20)]
    const result = live.replaceWithLoadedPage([auction('a', 25)], page, new Set(), 'LOWEST_PRICE', false)
    assert.equal(uuids(result), 'b,a')
    assert.equal(result.find(a => a.uuid === 'a').price, 25)
})

test('the active auctions page keeps "server exhausted" apart from the page cap and ignores pages of another order', () => {
    const source = readFileSync(new URL('../components/ActiveAuctions/ActiveAuctions.tsx', import.meta.url), 'utf8')
    // regression: a page still loading for the previous order was appended to the newly sorted list
    assert.match(source, /order: orderRef\.current\s*\}\)/)
    assert.match(source, /const hasMore = !serverExhausted\.current && !loadingFirstPage/)
    assert.doesNotMatch(source, /getLiveCap/)
    // an empty list with more pages on the server would skip every push, it is reloaded instead
    assert.match(source, /remaining\.length === 0 && !serverExhausted\.current && !isLoadingElements\.current/)
})

test('the active subscription reads the known uuids at (re)subscribe time', () => {
    // regression: a resubscribe after a reconnect re-sent the uuids captured at the last subscribe, missing live inserts
    const helper = readFileSync(new URL('../api/ApiHelper.tsx', import.meta.url), 'utf8')
    assert.match(helper, /knownUuids: getKnownUuids\(\)\.slice\(0, 200\)/)
    assert.match(helper, /subscribeActiveAuctions\(tags, filter, getKnownUuids, onAuction, onGone, onErrorCallback\)/)
    const hook = readFileSync(new URL('../hooks/useActiveAuctionSubscription.ts', import.meta.url), 'utf8')
    assert.match(hook, /\(\) => optionsRef\.current\.getKnownUuids\(\)/)
})
