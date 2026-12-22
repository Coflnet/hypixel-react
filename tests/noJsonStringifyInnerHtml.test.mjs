import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

// JSON.stringify does not escape "</script>", so putting its output into dangerouslySetInnerHTML lets
// attacker controlled strings (e.g. item names) break out of the script tag. Use serializeJsonLd instead.

const SOURCE_DIRECTORIES = ['app', 'components']
const SKIPPED_DIRECTORIES = new Set(['node_modules', '.next'])
const SOURCE_EXTENSIONS = /\.(tsx?|jsx?|mjs)$/
const repositoryRoot = fileURLToPath(new URL('..', import.meta.url))

function listSourceFiles(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
        const path = join(directory, entry.name)
        if (entry.isDirectory()) return SKIPPED_DIRECTORIES.has(entry.name) ? [] : listSourceFiles(path)
        return SOURCE_EXTENSIONS.test(entry.name) ? [path] : []
    })
}

/** index just after the string literal that starts at `start` */
function skipString(source, start) {
    const quote = source[start]
    let index = start + 1
    while (index < source.length && source[index] !== quote) index += source[index] === '\\' ? 2 : 1
    return index + 1
}

/** the `{...}` expression that follows `dangerouslySetInnerHTML=`, braces inside string literals ignored */
function readAttributeValue(source, attributeEnd) {
    const start = source.indexOf('{', attributeEnd)
    let depth = 0
    let index = start
    while (index < source.length) {
        const char = source[index]
        if (char === '"' || char === "'" || char === '`') {
            index = skipString(source, index)
            continue
        }
        depth += char === '{' ? 1 : char === '}' ? -1 : 0
        index++
        if (depth === 0) break
    }
    return source.slice(start, index)
}

function findJsonStringifyUsages(source) {
    const usages = []
    for (const match of source.matchAll(/dangerouslySetInnerHTML\s*=/g)) {
        const value = readAttributeValue(source, match.index + match[0].length)
        if (value.includes('JSON.stringify')) usages.push(source.slice(0, match.index).split('\n').length)
    }
    return usages
}

test('the scanner detects JSON.stringify in dangerouslySetInnerHTML', () => {
    assert.deepEqual(findJsonStringifyUsages('<script dangerouslySetInnerHTML={{ __html: JSON.stringify(x) }} />'), [1])
    assert.deepEqual(findJsonStringifyUsages('<a dangerouslySetInnerHTML={{ __html: "}{" }} />{JSON.stringify(y)}'), [])
    assert.deepEqual(findJsonStringifyUsages('<a dangerouslySetInnerHTML={{ __html: serializeJsonLd(x) }} />\n{JSON.stringify(y)}'), [])
})

test('dangerouslySetInnerHTML never receives JSON.stringify output', () => {
    const offenders = SOURCE_DIRECTORIES.flatMap(directory => listSourceFiles(join(repositoryRoot, directory)))
        .flatMap(file => findJsonStringifyUsages(readFileSync(file, 'utf8')).map(line => `${relative(repositoryRoot, file)}:${line}`))
    assert.deepEqual(offenders, [], `Use serializeJsonLd instead of JSON.stringify:\n${offenders.map(o => `  ${o}`).join('\n')}`)
})
