import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, JSON, Record: Object, require: () => ({}) }
    runInNewContext(source, context)
    return context.exports
}

const { serializeJsonLd } = loadModule('../components/JsonLd/JsonLd.tsx')

test('serializeJsonLd cannot close the script element', () => {
    const data = { name: '</script><script>alert(1)</script>' }
    const json = serializeJsonLd(data)
    assert.ok(!json.includes('<') && !json.includes('>'))
    assert.deepEqual(JSON.parse(json), data)
})

test('serializeJsonLd escapes ampersands and line separators losslessly', () => {
    const data = { a: 'x & y \u2028 \u2029 z' }
    const json = serializeJsonLd(data)
    assert.ok(!/[&\u2028\u2029]/.test(json))
    assert.deepEqual(JSON.parse(json), data)
})
