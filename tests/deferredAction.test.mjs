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

const { createDeferredAction } = loadModule('../utils/DeferredAction.ts')

function manualScheduler() {
    const queue = new Map()
    let next = 0
    return {
        schedule: run => {
            queue.set(++next, run)
            return next
        },
        cancel: handle => queue.delete(handle),
        flush: () => [...queue.entries()].forEach(([handle, run]) => queue.delete(handle) && run()),
        size: () => queue.size
    }
}

test('the unsubscribe is sent when nothing follows (leaving the page)', () => {
    const scheduler = manualScheduler()
    let sent = 0
    const action = createDeferredAction(() => sent++, scheduler.schedule, scheduler.cancel)
    action.request()
    action.request()
    scheduler.flush()
    assert.equal(sent, 1)
})

test('a subscribe in the same task cancels the unsubscribe (effect cleanup followed by a new subscription)', () => {
    const scheduler = manualScheduler()
    let sent = 0
    const action = createDeferredAction(() => sent++, scheduler.schedule, scheduler.cancel)
    action.request()
    action.cancel()
    scheduler.flush()
    assert.equal(sent, 0)
    assert.equal(scheduler.size(), 0)
    action.request()
    scheduler.flush()
    assert.equal(sent, 1)
})

test('leaving live updates tells the backend, replacing them does not', () => {
    // regression: there was no backend unsubscribe, a left page kept receiving pushes until the tab closed
    const helper = readFileSync(new URL('../api/ApiHelper.tsx', import.meta.url), 'utf8')
    assert.match(helper, /sendWithoutReply\(RequestType\.UNSUBSCRIBE_UPDATES/)
    assert.match(helper, /removeOldSubscriptionByType\(RequestType\.SUBSCRIBE_UPDATES\)\s*backendUnsubscribeUpdates\.request\(\)/)
    // the auction, sold and active subscribes replace the slot (and cancel a pending unsubscribe)
    assert.equal((helper.match(/^\s+replaceLiveSubscription\(\)$/gm) || []).length, 3)
    const types = readFileSync(new URL('../api/ApiTypes.d.tsx', import.meta.url), 'utf8')
    assert.match(types, /UNSUBSCRIBE_UPDATES = 'unsubUpdates'/)
})
