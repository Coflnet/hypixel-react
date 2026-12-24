import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { SPEC_SECONDS, distributeSpecs, specSeconds } from '../scripts/cypressShards.mjs'

const SHARDS = 4
const directory = new URL('../cypress/e2e/', import.meta.url)
const specs = readdirSync(directory, { recursive: true })
    .filter(file => /\.cy\.[jt]sx?$/.test(file))
    .map(file => `cypress/e2e/${file}`)
const changed = ['cypress/e2e/premium-page.cy.ts', 'cypress/e2e/premium-direct-checkout.cy.ts', 'cypress/e2e/forge.cy.ts']

test('runs every spec exactly once in the full pass and once per burn-in repeat', () => {
    const shards = distributeSpecs(specs, changed, 2, SHARDS)
    const run = index => shards.flatMap(shard => shard.runs[index]).sort()
    assert.ok(specs.length > 0)
    assert.deepEqual(run(0), [...specs].sort())
    assert.deepEqual(run(1), [...changed].sort())
    assert.deepEqual(run(2), [...changed].sort())
})

test('does not depend on the order the files are listed in', () => {
    assert.deepEqual(distributeSpecs([...specs].reverse(), [...changed].reverse(), 2, SHARDS), distributeSpecs(specs, changed, 2, SHARDS))
})

test('splits the full pass the same way whatever changed', () => {
    const fullPass = burnIn => distributeSpecs(specs, burnIn, 2, SHARDS).map(shard => shard.runs[0])
    assert.deepEqual(fullPass(changed), fullPass([]))
})

function spread(burnIn) {
    const seconds = distributeSpecs(specs, burnIn, 2, SHARDS).map(shard => shard.seconds)
    return Math.max(...seconds) - Math.min(...seconds)
}

test('keeps the shards even', () => {
    assert.ok(spread([]) <= 20, `the full pass differs by ${spread([])} s between shards`)
    const longestRepeat = Math.max(...changed.map(specSeconds))
    assert.ok(spread(changed) <= longestRepeat, `the shards differ by ${spread(changed)} s with a burn-in`)
})

test('lists only specs that exist as slow', () => {
    for (const spec of Object.keys(SPEC_SECONDS)) assert.ok(existsSync(new URL(spec, directory)), `${spec} does not exist`)
    assert.equal(specSeconds('cypress/e2e/new-spec.cy.ts'), 5)
})
