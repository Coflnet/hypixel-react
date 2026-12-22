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

const reload = loadModule('../utils/ReloadFeedbackUtils.ts')

function memoryStorage() {
    const values = new Map()
    return { getItem: key => (values.has(key) ? values.get(key) : null), setItem: (key, value) => values.set(key, String(value)) }
}

const SECOND = 1000
const T0 = Date.parse('2026-12-13T12:00:00Z')

/** simulates page loads of one tab at the given times (each toast shown right away) and returns the ones the toast showed on */
function dialogOpensAt(times, local = memoryStorage(), session = memoryStorage()) {
    return times.filter(time => reload.shouldAskWhyReloaded(true, T0 + time, local, session) && reload.claimReloadFeedbackToast(T0 + time, local))
}

test('asks only on a quick second reload', () => {
    assert.deepEqual(dialogOpensAt([0]), [])
    assert.deepEqual(dialogOpensAt([0, 40 * SECOND]), [])
    assert.deepEqual(dialogOpensAt([0, 10 * SECOND]), [10 * SECOND])
})

test('does not ask on a normal page load', () => {
    const local = memoryStorage()
    const session = memoryStorage()
    reload.shouldAskWhyReloaded(true, T0, local, session)
    assert.equal(reload.shouldAskWhyReloaded(false, T0 + SECOND, local, session), false)
})

// regression: every reload within 30 s of the first one opened the dialog again, and the 30 s window restarted afterwards
test('asks at most once per cooldown even when the user keeps reloading', () => {
    const local = memoryStorage()
    const reloads = Array.from({ length: 20 }, (_, i) => i * 5 * SECOND)
    assert.deepEqual(dialogOpensAt(reloads, local), [5 * SECOND])
    // a new tab (new session) in the same browser is not asked again within the cooldown
    assert.deepEqual(dialogOpensAt([200 * SECOND, 205 * SECOND], local), [])
    const afterCooldown = 5 * SECOND + reload.RELOAD_DIALOG_COOLDOWN_MS
    assert.deepEqual(dialogOpensAt([afterCooldown, afterCooldown + SECOND], local), [afterCooldown + SECOND])
})

test('the cooldown is 48 hours, counted from when the toast was shown', () => {
    const HOUR = 60 * 60 * SECOND
    assert.equal(reload.RELOAD_DIALOG_COOLDOWN_MS, 48 * HOUR)
    const local = memoryStorage()
    assert.deepEqual(dialogOpensAt([0, SECOND], local), [SECOND])
    assert.deepEqual(dialogOpensAt([47 * HOUR, 47 * HOUR + SECOND], local), [])
    assert.deepEqual(dialogOpensAt([49 * HOUR, 49 * HOUR + SECOND], local), [49 * HOUR + SECOND])
})

test('a quick reload yields a 5 second toast with a feedback button instead of opening the dialog', () => {
    const local = memoryStorage()
    const session = memoryStorage()
    assert.equal(reload.getReloadFeedbackPrompt(true, T0, local, session), null)
    const prompt = reload.getReloadFeedbackPrompt(true, T0 + SECOND, local, session)
    assert.equal(prompt.kind, 'toast')
    assert.equal(prompt.autoCloseMs, 5000)
    assert.equal(prompt.buttonLabel, 'Give feedback')
    assert.match(prompt.text, /Tell us why/)
    assert.equal(reload.claimReloadFeedbackToast(T0 + 2 * SECOND, local), true)
    assert.equal(reload.getReloadFeedbackPrompt(true, T0 + 3 * SECOND, local, session), null)
})

// regression: the cooldown was written when deciding, the toast showed a second later; reloading in between used it up silently
test('a reload before the delayed toast showed does not use up the cooldown', () => {
    const local = memoryStorage()
    const session = memoryStorage()
    reload.getReloadFeedbackPrompt(true, T0, local, session)
    assert.notEqual(reload.getReloadFeedbackPrompt(true, T0 + 5 * SECOND, local, session), null)
    // reloaded again within the toast delay, so the toast of that load never showed
    const prompt = reload.getReloadFeedbackPrompt(true, T0 + 5.5 * SECOND, local, session)
    assert.notEqual(prompt, null)
    assert.equal(reload.claimReloadFeedbackToast(T0 + 6.5 * SECOND, local), true)
})

test('of two toasts scheduled for one load (strict mode runs the mount effect twice) only one shows', () => {
    const local = memoryStorage()
    const session = memoryStorage()
    reload.getReloadFeedbackPrompt(true, T0, local, session)
    const first = reload.getReloadFeedbackPrompt(true, T0 + SECOND, local, session)
    const second = reload.getReloadFeedbackPrompt(true, T0 + SECOND, local, session)
    const shown = [first, second].filter(prompt => prompt && reload.claimReloadFeedbackToast(T0 + 2 * SECOND, local))
    assert.equal(shown.length, 1)
})

test('the toast claims the cooldown only when it is shown', () => {
    const app = readFileSync(new URL('../components/MainApp/MainApp.tsx', import.meta.url), 'utf8')
    assert.match(app, /if \(claimReloadFeedbackToast\(Date\.now\(\), localStorage\)\) \{\s*showReloadFeedbackToast\(prompt\)/)
})

test('no toast after "Don\'t show this again"', () => {
    const local = memoryStorage()
    const session = memoryStorage()
    reload.hideReloadDialogPermanently(local)
    reload.getReloadFeedbackPrompt(true, T0, local, session)
    assert.equal(reload.getReloadFeedbackPrompt(true, T0 + SECOND, local, session), null)
})

// regression: a user asked "Please dont show this dialog again." in the dialog's feedback form
test('never asks again after "Don\'t show this again"', () => {
    const local = memoryStorage()
    reload.hideReloadDialogPermanently(local)
    assert.equal(reload.isReloadDialogHidden(local), true)
    assert.deepEqual(dialogOpensAt([0, SECOND, 2 * SECOND], local), [])
})

test('keeps honouring the opt-out stored by the old checkbox', () => {
    const local = memoryStorage()
    local.setItem('rememberHideReloadDialog', 'true')
    assert.deepEqual(dialogOpensAt([0, SECOND], local), [])
})

test('does not ask when storage is unavailable', () => {
    const broken = {
        getItem: () => {
            throw new Error('SecurityError')
        },
        setItem: () => {
            throw new Error('QuotaExceededError')
        }
    }
    assert.equal(reload.shouldAskWhyReloaded(true, T0, broken, broken), false)
    assert.equal(reload.claimReloadFeedbackToast(T0, broken), false)
    assert.doesNotThrow(() => reload.hideReloadDialogPermanently(broken))
})

test('detects a reload from the navigation timing entries', () => {
    const performanceWith = type => ({ getEntriesByType: () => [{ type }] })
    assert.equal(reload.isReloadNavigation(performanceWith('reload')), true)
    assert.equal(reload.isReloadNavigation(performanceWith('navigate')), false)
    assert.equal(reload.isReloadNavigation(performanceWith('back_forward')), false)
    assert.equal(reload.isReloadNavigation(undefined), false)
})

test('the footer links the feedback page, so feedback stays reachable after opting out', () => {
    const footer = readFileSync(new URL('../components/SiteFooter/SiteFooter.tsx', import.meta.url), 'utf8')
    assert.match(footer, /<Link href="\/feedback"/)
})
