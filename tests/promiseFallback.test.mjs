import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    const context = { exports: {}, require: () => ({}) }
    runInNewContext(source, context)
    return context.exports
}

const { orFallback } = loadModule('../utils/PromiseUtils.ts')

/** runs `action` and collects every unhandled rejection raised while it settles */
async function collectUnhandledRejections(action) {
    const unhandled = []
    const listener = reason => unhandled.push(reason)
    process.on('unhandledRejection', listener)
    try {
        await action()
        await new Promise(resolve => setImmediate(resolve))
    } finally {
        process.off('unhandledRejection', listener)
    }
    return unhandled
}

// regression: iOS Safari reported "unhandledrejection TypeError: Load failed" on item pages, from effects that called
// ApiHelper without a catch (related items, filter options)
test('a failed request resolves to the fallback without an unhandled rejection', async () => {
    let result
    const unhandled = await collectUnhandledRejections(async () => {
        result = await orFallback(Promise.reject(new TypeError('Load failed')), null)
    })
    assert.equal(result, null)
    assert.deepEqual(unhandled, [])
})

test('a successful request keeps its value', async () => {
    assert.deepEqual(await orFallback(Promise.resolve(['HYPERION']), []), ['HYPERION'])
})

test('item page effects guard their requests', () => {
    const guarded = {
        '../components/RelatedItems/RelatedItems.tsx': 'orFallback(api.getRelatedItems(',
        '../components/PriceGraph/AuctionHousePriceGraph/AuctionHousePriceGraph.tsx': 'orFallback(api.getFilters(',
        '../components/SubscribeButton/SubscribeItemContent/SubscribeItemContent.tsx': 'orFallback(api.getFilters('
    }
    for (const [path, call] of Object.entries(guarded)) {
        assert.ok(readFileSync(new URL(path, import.meta.url), 'utf8').includes(call), `${path} must use ${call}`)
    }
})
