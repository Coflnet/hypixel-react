import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    const context = { exports: {}, Object, Array, Set, require: () => ({}) }
    runInNewContext(source, context)
    return context.exports
}

const params = loadModule('../utils/Parser/ItemFilterParams.ts')
const plain = value => JSON.parse(JSON.stringify(value))
const fromQuery = query => plain(params.itemFilterFromEntries(Array.from(new URLSearchParams(query).entries())))

// Regression: the Coupert extension appends `coupert_at_worker`, which was sent as a filter and made the
// price history and recent auctions fail with a 400 `unknown_filter`
test('tracking and extension params never become filters', () => {
    assert.deepEqual(fromQuery('coupert_at_worker=1&utm_source=discord&UTM_Medium=x&fbclid=a&gclid=b&ref=c&range=week&Rarity=EPIC'), { Rarity: 'EPIC' })
})

test('real filters from the URL are kept', () => {
    assert.deepEqual(fromQuery('DungeonSkillReq=CATACOMBS%3A36&BaseStatBoost=50&Stars=5&ultimate_wise=5'), {
        DungeonSkillReq: 'CATACOMBS:36',
        BaseStatBoost: '50',
        Stars: '5',
        ultimate_wise: '5'
    })
})

test('keepKnownFilterKeys drops keys the item has no filter option for', () => {
    const options = [{ name: 'DungeonSkillReq' }, { name: 'BaseStatBoost' }, { name: 'Rarity' }]
    const filter = { DungeonSkillReq: 'CATACOMBS:36', BaseStatBoost: '50', some_extension_param: '1' }
    assert.deepEqual(plain(params.keepKnownFilterKeys(filter, options)), { DungeonSkillReq: 'CATACOMBS:36', BaseStatBoost: '50' })
})

test('keepKnownFilterKeys keeps the filter while the options are not known', () => {
    const filter = { Rarity: 'EPIC', other: '1' }
    assert.deepEqual(plain(params.keepKnownFilterKeys(filter, undefined)), filter)
    assert.deepEqual(plain(params.keepKnownFilterKeys(filter, [])), filter)
})
