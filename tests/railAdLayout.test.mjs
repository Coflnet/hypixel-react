import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    const context = { exports: {} }
    runInNewContext(source, context)
    return context.exports
}

const { getRailTier, getFreeRightWidth, getRailSizes, getRailAdConfig, getRailSlotId, RAIL_CONTENT_SELECTOR } = loadModule('../utils/RailAdLayout.ts')

// Nitro's predefined rail sizes; it drops every configured rail size that is not one of them
const NITRO_RAIL_SIZES = [
    [300, 250],
    [160, 600],
    [300, 600],
    [320, 50],
    [320, 100],
    [320, 480]
]

// the right edge of a centered Bootstrap container's content (1320px wide from 1400px, 1140px from 1200px, 12px padding)
function containerContentRight(viewportWidth) {
    const containerWidth = viewportWidth >= 1400 ? 1320 : 1140
    return (viewportWidth + containerWidth) / 2 - 12
}

function tierAt(viewportWidth) {
    return getRailTier(getFreeRightWidth(viewportWidth, [containerContentRight(viewportWidth)]))
}

// Regression: on 1280-1700px wide windows (e.g. 1920x1080 at 125%/150% Windows scaling) the 300x600 rail covered the
// item page and the bazaar flips; it reached 185px into the content at 1366px, 190px at 1536px and 118px at 1680px.
test('no rail when the free space next to the content is too small', () => {
    assert.equal(tierAt(1280), 'none')
    assert.equal(tierAt(1366), 'none')
    assert.equal(tierAt(1536), 'none')
})

test('a 160px rail where it fits next to the content, a 300px rail on wide windows', () => {
    assert.equal(tierAt(1680), 'narrow')
    // 1920px with a 17px scrollbar: a 300px rail would reach 6px into the content
    assert.equal(tierAt(1903), 'narrow')
    assert.equal(tierAt(1920), 'wide')
    assert.equal(tierAt(2560), 'wide')
})

test('the rail never reaches into the content', () => {
    for (let width = 1200; width <= 2600; width += 1) {
        const freeWidth = getFreeRightWidth(width, [containerContentRight(width)])
        const widest = Math.max(0, ...getRailSizes(getRailTier(freeWidth)).map(([w]) => w))
        assert.ok(widest + 10 <= freeWidth || widest === 0, `${widest}px rail at ${width}px with ${freeWidth}px free`)
    }
})

test('the widest content edge decides, without content there is no rail', () => {
    assert.equal(getFreeRightWidth(1920, [1596, 1900]), 20)
    assert.equal(getRailTier(getFreeRightWidth(1920, [])), 'none')
})

test('rail sizes are standard rail sizes Nitro accepts, at most 300px wide', () => {
    for (const tier of ['wide', 'narrow']) {
        const sizes = getRailAdConfig(tier).sizes
        assert.ok(sizes.length > 0)
        for (const [width, height] of sizes) {
            assert.equal(typeof width, 'number')
            assert.equal(typeof height, 'number')
            assert.ok(width <= 300, `${width}x${height}`)
            assert.ok(NITRO_RAIL_SIZES.some(([w, h]) => w === width && h === height), `${width}x${height} is not a Nitro rail size`)
        }
    }
    // the module runs in another realm, compare the plain values
    assert.equal(JSON.stringify(getRailSizes('narrow')), '[[160,600]]')
    assert.equal(getRailSizes('none').length, 0)
})

test('each tier has its own slot so a replaced rail cannot remove the new one', () => {
    assert.notEqual(getRailSlotId('wide'), getRailSlotId('narrow'))
    assert.equal(getRailAdConfig('wide').format, 'rail')
    assert.equal(getRailAdConfig('wide').rail, 'right')
})

test('pages without a Bootstrap container mark their content wrapper for the rail measurement', () => {
    assert.equal(RAIL_CONTENT_SELECTOR, '.container, [data-rail-content]')
    assert.match(readFileSync(new URL('../app/mayor/layout.tsx', import.meta.url), 'utf8'), /<main[^>]*data-rail-content/)
})

test('a 1080px centered content wrapper leaves room for a rail', () => {
    const edge = viewportWidth => (viewportWidth + 1080) / 2
    assert.equal(getRailTier(getFreeRightWidth(1920, [edge(1920)])), 'wide')
    assert.equal(getRailTier(getFreeRightWidth(1500, [edge(1500)])), 'narrow')
    assert.equal(getRailTier(getFreeRightWidth(1280, [])), 'none')
})
