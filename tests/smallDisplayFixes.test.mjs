import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const require = createRequire(import.meta.url)

function loadModule(path, stubs = {}) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, Intl, Number, Math, Map, Set, Array, require: name => stubs[name] ?? {} }
    runInNewContext(source, context)
    return context.exports
}

const formatter = loadModule('../utils/Formatter.tsx')

function findButton(element, label) {
    if (!element || typeof element !== 'object') {
        return null
    }
    const children = [element.props?.children].flat()
    if (element.props?.onClick && children.includes(label)) {
        return element
    }
    return children.map(child => findButton(child, label)).find(Boolean) ?? null
}

test('the in game tracking toast drops Minecraft color codes', async () => {
    let message
    const { TrackGoalButton } = loadModule('../components/Goals/TrackGoalButton.tsx', {
        react: { useState: value => [value, () => {}] },
        'react/jsx-runtime': require('react/jsx-runtime'),
        'react-bootstrap': { Button: 'button', Form: { Control: 'input', Check: 'input' }, Badge: 'span' },
        '@tanstack/react-query': { useQueryClient: () => ({ invalidateQueries: () => {} }) },
        'react-toastify': { toast: { success: content => (message = content) } },
        '../../api/_generated/skyApi': { postApiModGoals: async () => ({ status: 200 }), getGetApiModGoalsQueryKey: () => [] },
        '../../utils/Formatter': formatter,
        './useModGoals': { useModGoals: () => ({ token: 'token' }) }
    })
    const button = findButton(TrackGoalButton({ kind: 'forge', itemTag: 'DRILL', itemName: '§5Titanium Drill' }), 'Track in game')

    await button.props.onClick()

    const html = require('react-dom/server').renderToStaticMarkup(message)
    assert.match(html, /<i>Titanium Drill<\/i>/)
})

test('unpriced minion ingredients are listed once with their total', () => {
    const { combineIngredients } = loadModule('../utils/MinionSummary.ts')

    const combined = combineIngredients(['1x Wooden Sword', '1x Wooden Pickaxe', '1x Wooden Sword', '0.5x Pelt', '0.25x Pelt', 'recipe for tier 12'])

    assert.deepEqual([...combined], ['2x Wooden Sword', '1x Wooden Pickaxe', '0.75x Pelt', 'recipe for tier 12'])
})
