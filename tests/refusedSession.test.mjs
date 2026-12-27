import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path, stubs = {}, globals = {}) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, Date, JSON, String, atob, require: name => stubs[name] ?? {}, ...globals }
    runInNewContext(source, context)
    return context.exports
}

const SESSION_UTILS = '../utils/RefusedSessionUtils.ts'
const settle = () => new Promise(resolve => setImmediate(resolve))
const tokenFor = (email, id = '') => `header.${btoa(JSON.stringify({ email, id }))}.signature`
const TOKEN = tokenFor('a@example.com')
const NEWER_TOKEN = tokenFor('a@example.com', 'newer')

function memoryStorage(token) {
    const values = new Map([['googleId', token]])
    return {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, String(value)),
        removeItem: key => values.delete(key)
    }
}

/** a logged in tab whose server answers each login of a reconnect with the next entry of `replies` (a token or an error) */
async function openTab(...replies) {
    const tab = { sockets: [], logins: [], reloads: 0, notices: [], timers: [], delays: [], subscribed: 0 }
    tab.local = memoryStorage(TOKEN)
    tab.session = memoryStorage(TOKEN)
    class FakeWebSocket {
        static OPEN = 1
        static CONNECTING = 0
        readyState = 1
        constructor() {
            tab.sockets.push(this)
        }
        send() {}
        close() {
            this.readyState = 3
        }
    }
    const api = {
        setConnectionId: async () => {
            if (tab.connectionError) throw tab.connectionError
        },
        loginWithToken: async token => {
            tab.logins.push(token)
            const reply = replies.shift()
            const answer = typeof reply === 'function' ? reply(tab) : reply
            if (typeof answer === 'string') return answer
            throw answer
        }
    }
    const document = { hidden: false, addEventListener() {}, removeEventListener() {} }
    const globals = {
        localStorage: tab.local,
        sessionStorage: tab.session,
        window: { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} },
        document,
        location: { reload: () => tab.reloads++ },
        WebSocket: FakeWebSocket,
        CustomEvent: class {},
        setTimeout: (callback, delay) => {
            tab.delays.push(delay)
            return tab.timers.push(callback)
        },
        clearTimeout() {},
        setInterval() {},
        clearInterval() {}
    }
    const toast = { warn: message => tab.notices.push(message) }
    const base64 = loadModule('../utils/Base64Utils.tsx')
    tab.sessionUtils = existsSync(new URL(SESSION_UTILS, import.meta.url)) ? loadModule(SESSION_UTILS, { 'react-toastify': { toast } }, globals) : {}
    const { websocketHelper } = loadModule(
        '../api/WebsocketHelper.tsx',
        {
            './ApiTypes.d': { RequestType: {} },
            './ApiHelper': { default: api },
            '../utils/Base64Utils': base64,
            '../utils/LoginTokenUtils': loadModule('../utils/LoginTokenUtils.ts', { './Base64Utils': base64 }),
            '../utils/PropertiesUtils': { getProperty: () => 'wss://example.com' },
            '../utils/MessageIdUtils': { getNextMessageId: () => 1 },
            '../utils/RefusedSessionUtils': tab.sessionUtils
        },
        globals
    )
    tab.helper = websocketHelper
    tab.subscribe = () => websocketHelper.subscribe({ type: 'feed', data: '', callback() {}, resubscribe: () => tab.subscribed++ })
    tab.open = async () => {
        tab.sockets.at(-1).onopen()
        await settle()
    }
    tab.runTimers = () => tab.timers.splice(0).forEach(callback => callback())
    tab.reconnect = async () => {
        tab.runTimers()
        await tab.open()
    }
    tab.subscribe()
    await tab.open()
    tab.sockets[0].onclose()
    await tab.reconnect()
    return tab
}

for (const [name, error] of [
    ['a refused token', { slug: 'invalid_token', message: 'This login does not clearly belong to one account, please sign in with Google again' }],
    ['an expired token', { slug: 'invalid_token', message: 'JWT has expired.' }],
    ['a token of a deleted user', { slug: 'user_not_found', message: 'No user exists for the token' }]
]) {
    test(`${name} is dropped and the tab restarts signed out with one notice`, async () => {
        const tab = await openTab(error)
        assert.equal(tab.local.getItem('googleId'), null)
        assert.equal(tab.session.getItem('googleId'), null)
        assert.equal(tab.reloads, 1)
        tab.runTimers()
        assert.equal(tab.sockets.length, 2, 'no further reconnect')

        tab.sessionUtils.showRequestedSignedOutNotice()
        tab.sessionUtils.showRequestedSignedOutNotice()
        assert.deepEqual(tab.notices, ['Your login is no longer valid. Please sign in again.'])

        // the socket works without a login, also over reconnects
        tab.subscribe()
        await tab.open()
        tab.sockets.at(-1).onclose()
        await tab.reconnect()
        assert.equal(tab.subscribed, 1)
        assert.deepEqual(tab.logins, [TOKEN])
    })
}

for (const [name, error] of [
    ['a lost connection', { message: 'Connection interrupted. Reconnecting.' }],
    ['an unknown server error', { slug: 'unknown', message: 'An unexpected error occured' }],
    ['a rate limit', { Slug: 'stop_it', Message: 'Please slow down.' }],
    ['a required terms acceptance', { slug: 'terms_acceptance_required', message: 'Accept the current SkyCofl agreement' }]
]) {
    test(`${name} keeps the token and retries`, async () => {
        const tab = await openTab(error, NEWER_TOKEN)
        assert.equal(tab.local.getItem('googleId'), TOKEN)
        assert.equal(tab.session.getItem('googleId'), TOKEN)
        await tab.reconnect()
        assert.deepEqual(tab.logins, [TOKEN, TOKEN])
        assert.equal(tab.session.getItem('googleId'), NEWER_TOKEN)
        assert.equal(tab.subscribed, 1)
        assert.equal(tab.reloads, 0)
    })
}

for (const syncedToSession of [false, true]) {
    test(`a newer token of another tab survives the refusal of the old one (already synced: ${syncedToSession})`, async () => {
        const refuseAfterNewLogin = tab => {
            tab.local.setItem('googleId', NEWER_TOKEN)
            if (syncedToSession) tab.session.setItem('googleId', NEWER_TOKEN)
            return { slug: 'invalid_token', message: 'JWT has expired.' }
        }
        const tab = await openTab(refuseAfterNewLogin, NEWER_TOKEN)
        assert.equal(tab.local.getItem('googleId'), NEWER_TOKEN)
        await tab.reconnect()
        assert.deepEqual(tab.logins, [TOKEN, NEWER_TOKEN])
        assert.equal(tab.session.getItem('googleId'), NEWER_TOKEN)
        assert.equal(tab.reloads, 0)
    })
}

test('a refusal while no login was sent retries later instead of reloading or reconnecting at once', async () => {
    const tab = await openTab(NEWER_TOKEN)
    tab.connectionError = { slug: 'invalid_token', message: 'unexpected' }
    tab.sockets.at(-1).onclose()
    await tab.reconnect()
    assert.equal(tab.local.getItem('googleId'), NEWER_TOKEN)
    assert.equal(tab.reloads, 0)
    assert.equal(tab.timers.length, 1)
    assert.ok(tab.delays.at(-1) > 0)
})
