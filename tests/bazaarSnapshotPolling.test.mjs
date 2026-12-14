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

const {
    getNextLivePollDelay,
    getClockOffsetMs,
    countUnchangedPolls,
    parseHttpDate,
    getHistoricRefreshDelay,
    withPollJitter,
    getSnapshotQueryTime,
    createLatestRequestGuard
} = loadModule('../utils/BazaarSnapshotPolling.ts')

// Hypixel's bazaar timeStamp of a real update; the next one comes 20s later and is queryable ~4s after that.
const DATA = Date.parse('2026-12-13T23:08:26.420Z')

test('polls right after the next snapshot becomes queryable instead of 25s after the current one', () => {
    // Loaded 4s after the data time: the next snapshot is due 20s + 4.5s after it.
    assert.equal(getNextLivePollDelay(DATA, DATA + 4_000, 0, 0), 20_500)
})

test('an unchanged answer is re-polled quickly, then backs off towards the update interval', () => {
    const now = DATA + 25_000
    const delays = [0, 1, 2, 3, 4, 5, 6, 7, 20].map(unchanged => getNextLivePollDelay(DATA, now, 0, unchanged))
    assert.deepEqual(delays, [1_000, 1_500, 1_500, 2_000, 3_000, 5_000, 10_000, 20_000, 20_000])
})

test('client clock skew does not shift the schedule', () => {
    const serverNow = DATA + 4_000
    for (const skew of [-30_000, -5_000, 0, 5_000, 30_000]) {
        const localNow = serverNow + skew
        const offset = getClockOffsetMs(new Date(serverNow - 500), localNow)
        assert.equal(getNextLivePollDelay(DATA, localNow, offset, 0), 20_500, `skew ${skew}`)
    }
})

test('a client clock far behind never waits longer than one update interval', () => {
    assert.equal(getNextLivePollDelay(DATA, DATA - 60_000, 0, 0), 24_500)
})

test('the Date header is optional', () => {
    assert.equal(getClockOffsetMs(undefined, DATA), 0)
    assert.equal(getClockOffsetMs(new Date(NaN), DATA), 0)
    assert.equal(parseHttpDate(null), undefined)
    assert.equal(parseHttpDate('not a date'), undefined)
    assert.equal(parseHttpDate('Sun, 13 Dec 2026 23:06:20 GMT').getTime(), Date.parse('2026-12-13T23:06:20Z'))
})

test('only a newer snapshot resets the unchanged count', () => {
    assert.equal(countUnchangedPolls(undefined, DATA, 3), 0)
    assert.equal(countUnchangedPolls(DATA, DATA + 20_000, 3), 0)
    assert.equal(countUnchangedPolls(DATA, DATA, 0), 1)
    assert.equal(countUnchangedPolls(DATA, DATA - 20_000, 1), 2)
})

test('a snapshot picked on the chart keeps the relaxed refresh', () => {
    assert.equal(getHistoricRefreshDelay(DATA, DATA + 1_000), 24_000)
    assert.equal(getHistoricRefreshDelay(DATA - 600_000, DATA), 5_000)
})

test('live polls get 0-300ms of jitter', () => {
    assert.equal(withPollJitter(20_500, () => 0), 20_500)
    assert.equal(withPollJitter(20_500, () => 0.999), 20_799)
})

test('a live request sends no timestamp, a picked one does', () => {
    const picked = new Date('2026-12-13T22:00:00Z')
    assert.equal(getSnapshotQueryTime(new Date(), true), undefined)
    assert.equal(getSnapshotQueryTime(picked, false), picked)
})

// The server answers a request without timestamp with the newest snapshot that is queryable by its own clock.
function newestSnapshotAt(serverNowMs) {
    return Math.floor((serverNowMs - 4_000 - DATA) / 20_000) * 20_000 + DATA
}

function countPollsInAMinute(skewMs) {
    let serverNow = DATA + 1_000
    let previous
    let unchanged = 0
    let polls = 0
    while (serverNow < DATA + 61_000) {
        polls++
        const dataTime = newestSnapshotAt(serverNow)
        const localNow = serverNow + skewMs
        const offset = getClockOffsetMs(new Date(Math.floor(serverNow / 1000) * 1000), localNow)
        unchanged = countUnchangedPolls(previous, dataTime, unchanged)
        previous = dataTime
        serverNow += getNextLivePollDelay(dataTime, localNow, offset, unchanged)
    }
    return polls
}

test('a client clock a minute off still polls about three times a minute', () => {
    for (const skew of [-60_000, 0, 60_000]) {
        assert.ok(countPollsInAMinute(skew) <= 4, `skew ${skew}: ${countPollsInAMinute(skew)} polls`)
    }
})

test('a late answer for the previous item is not current anymore', () => {
    const guard = createLatestRequestGuard()
    const time = DATA
    const isFirstItemCurrent = guard.start('ENCHANTED_COPPER', time)
    assert.equal(isFirstItemCurrent(), true)
    // The item changes while the debounced request (and so its time) stays the same.
    const isSecondItemCurrent = guard.start('ENCHANTED_COPPER_BLOCK', time)
    assert.equal(isFirstItemCurrent(), false)
    assert.equal(isSecondItemCurrent(), true)
    // A retry of the same request stays current.
    assert.equal(guard.start('ENCHANTED_COPPER_BLOCK', time)(), true)
})
