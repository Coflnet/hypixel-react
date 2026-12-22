import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadFormatter() {
    const source = ts.transpileModule(readFileSync(new URL('../utils/Formatter.tsx', import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, Math, Number, isFinite, require: () => ({}) }
    runInNewContext(source, context)
    return context.exports
}

const { roundCoins } = loadFormatter()

// Regression: premium bazaar flips showed buy and sell as "11M" each, hiding the spread
test('keeps the full coin amount so close buy and sell prices stay distinguishable', () => {
    assert.equal(roundCoins(11_234_567.891), 11_234_567.9)
    assert.equal(roundCoins(10_987_654.04), 10_987_654)
    assert.notEqual(roundCoins(11_234_567.891), roundCoins(10_987_654.04))
})

test('keeps one decimal for cheap fractional bazaar prices', () => {
    assert.equal(roundCoins(4.26), 4.3)
    assert.equal(roundCoins(0.04), 0)
})

test('treats missing or invalid prices as zero', () => {
    assert.equal(roundCoins(undefined), 0)
    assert.equal(roundCoins(null), 0)
    assert.equal(roundCoins(NaN), 0)
})
