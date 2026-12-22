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

const { parseFlipUpdateTime } = loadModule('../utils/FlipUpdateTimeUtils.ts')

test('reads the time the api returns', () => {
    assert.equal(parseFlipUpdateTime('2026-12-12T12:58:20').getSeconds(), 20)
    assert.equal(parseFlipUpdateTime('2026-12-12T12:58:20.1234567+00:00').getSeconds(), 20)
})

test('rejects a gateway error page instead of returning an invalid date', () => {
    // Regression: cloudflare answered a hanging request with a 504 text body, which became a NaN countdown.
    assert.throws(() => parseFlipUpdateTime('error code: 504'), /Unexpected flip update time/)
})

test('rejects an error object body', () => {
    assert.throws(() => parseFlipUpdateTime({ slug: 'internal_error' }), /Unexpected flip update time/)
    assert.throws(() => parseFlipUpdateTime({}), /Unexpected flip update time/)
})
