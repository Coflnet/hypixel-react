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

const { shouldRenderAdSlot } = loadModule('../utils/AdSlotVisibility.ts')

// Regression: premium visitors got React error #418 on item pages. The slots inside next/dynamic boundaries hydrate after
// AdsProvider has read the premium cache, so they rendered nothing where the server had sent the ad container.
test('a premium visitor still hydrates the ad container the server rendered', () => {
    assert.equal(shouldRenderAdSlot(false, true, false), true)
})

test('the ad container is removed for a premium visitor once hydrated', () => {
    assert.equal(shouldRenderAdSlot(true, true, false), false)
})

test('a server render without ads hydrates without a container', () => {
    assert.equal(shouldRenderAdSlot(false, false, true), false)
    assert.equal(shouldRenderAdSlot(true, false, true), true)
})

test('visitors that see ads keep the container', () => {
    assert.equal(shouldRenderAdSlot(false, true, true), true)
    assert.equal(shouldRenderAdSlot(true, true, true), true)
})
