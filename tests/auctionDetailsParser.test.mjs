import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path, stubs = {}) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, Date, Number, Object, Array, Set, require: name => (name in stubs ? stubs[name] : {}) }
    runInNewContext(source, context)
    return context.exports
}

const parser = loadModule('../utils/Parser/APIResponseParser.tsx', {
    '../../api/ApiHelper': { default: { getItemImageUrl: item => `icon/${item.tag}` } },
    '../../components/FilterElement/FilterType': { hasFlag: (value, flag) => (value & flag) === flag }
})

// Shape of a live `auctionUpdate` websocket message: the raw SaveAuction from SkyCommands' LiveUpdateService,
// which has `auctioneerId` and bidder uuids, but no resolved `auctioneer` object (production TypeError reading 'name').
const liveAuctionUpdate = {
    uuid: 'a1',
    tag: 'HYPERION',
    itemName: 'Hyperion',
    tier: 'LEGENDARY',
    startingBid: 100,
    highestBidAmount: 200,
    start: '2026-12-13T10:00:00',
    end: '2026-12-13T12:00:00',
    itemCreatedAt: '2026-01-01T00:00:00',
    auctioneerId: 'seller-uuid',
    profileId: 'profile',
    bin: false,
    bids: [{ bidder: 'bidder-uuid', amount: 200, profileId: 'p2', timestamp: '2026-12-13T11:00:00' }],
    enchantments: [],
    flatNbt: {}
}

test('parseAuctionDetails accepts a live auctionUpdate without a resolved auctioneer', () => {
    const parsed = parser.parseAuctionDetails(liveAuctionUpdate)
    assert.equal(parsed.auctioneer.uuid, 'seller-uuid')
    assert.equal(parsed.bids[0].bidder.uuid, 'bidder-uuid')
    assert.equal(parsed.auction.item.name, 'Hyperion')
})

test('parseAuctionDetails tolerates missing auctioneer, bids and enchantments', () => {
    const { auctioneerId, bids, enchantments, ...bare } = liveAuctionUpdate
    const parsed = parser.parseAuctionDetails(bare)
    assert.equal(parsed.auctioneer.uuid, '')
    assert.equal(parsed.bids.length, 0)
    assert.equal(parsed.enchantments.length, 0)
})

test('parsePlayer treats a missing player as unknown instead of throwing', () => {
    assert.equal(parser.parsePlayer(undefined).name, '')
    assert.equal(parser.parsePlayer(null).uuid, '')
    assert.equal(parser.parsePlayer({ name: 'Steve', uuid: 'u' }).name, 'Steve')
})
