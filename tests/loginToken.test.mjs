import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path, stubs = {}, globals = {}) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, Date, JSON, Array, String, atob, require: name => (name in stubs ? stubs[name] : {}), ...globals }
    runInNewContext(source, context)
    return context.exports
}

const base64 = loadModule('../utils/Base64Utils.tsx')
const tokens = loadModule('../utils/LoginTokenUtils.ts', { './Base64Utils': base64 })

/** a JWT-shaped token that expires the given number of seconds from now */
function tokenExpiringIn(seconds) {
    const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds })).toString('base64')
    return `header.${payload}.signature`
}

/** runs useWasAlreadyLoggedIn once (state and effect stubbed) with the given token in localStorage */
function wasAlreadyLoggedInWith(storedToken) {
    let state
    const react = {
        useState: initial => [initial, value => (state = value)],
        useEffect: effect => effect()
    }
    const localStorage = { getItem: key => (key === 'googleId' ? storedToken : null) }
    const hooks = loadModule('../utils/Hooks.tsx', { react, './LoginTokenUtils': tokens }, { localStorage })
    hooks.useWasAlreadyLoggedIn()
    return state
}

test('a stored token is only usable while it has not expired', () => {
    assert.equal(tokens.isUsableStoredToken(tokenExpiringIn(3600)), true)
    assert.equal(tokens.isUsableStoredToken(tokenExpiringIn(-3600)), false)
    assert.equal(tokens.isUsableStoredToken(tokenExpiringIn(5)), false)
})

test('a missing or unreadable stored token is not usable', () => {
    assert.equal(tokens.isUsableStoredToken(null), false)
    assert.equal(tokens.isUsableStoredToken('null'), false)
    assert.equal(tokens.isUsableStoredToken('not-a-jwt'), false)
})

// regression: the archive page (and other premium sections) showed "Loading Data..." forever for a visitor whose
// stored token had expired, because GoogleSignIn never logs in with such a token and only shows "Sign in"
test('a visitor with an expired stored token does not count as already logged in', () => {
    assert.equal(wasAlreadyLoggedInWith(tokenExpiringIn(-3600)), false)
    assert.equal(wasAlreadyLoggedInWith(tokenExpiringIn(3600)), true)
    assert.equal(wasAlreadyLoggedInWith(null), false)
})
