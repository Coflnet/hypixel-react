import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const source = ts.transpileModule(readFileSync(new URL('../utils/GraphFilter.ts', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
}).outputText
const context = { exports: {} }
runInNewContext(source, context)
const { getInitialGraphFilter } = context.exports

test('the graph loads unfiltered when the filter options are empty (loading failed)', () => {
    assert.equal(Object.keys(getInitialGraphFilter([], { Rarity: 'EPIC' })).length, 0)
})

test('the prefilled filter is used when filter options exist', () => {
    assert.equal(getInitialGraphFilter([{ name: 'Rarity' }], { Rarity: 'EPIC' }).Rarity, 'EPIC')
})
