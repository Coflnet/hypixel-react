import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function loadModule(path, dependencies = {}, globals = {}) {
    const source = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
    const context = { exports: {}, process: { env: {} }, AbortSignal, require: name => dependencies[name] ?? {}, ...globals }
    runInNewContext(source, context)
    return context.exports
}

const formatter = loadModule('../utils/Formatter.tsx')
const { buildMayorElectionOverview, getMayorElectionSchedule, normalizeMayorElectionRecord } =
    loadModule('../utils/MayorElectionUtils.ts', { './Formatter': formatter })

const opensAt = Date.parse('2026-12-07T10:15:00Z')
const closesAt = Date.parse('2026-12-11T07:15:00Z')
const priorClose = Date.parse('2026-12-06T03:15:00Z')
const followingOpen = Date.parse('2026-12-12T14:15:00Z')
const now = closesAt - 60_000
const mayor = {
    name: 'Finnegan',
    election: { year: 529 },
    minister: { name: 'Cole', perk: { name: '§7Mining Fiesta', description: 'Gain §3Mining Wisdom§7.' } }
}
const live = {
    success: true,
    lastUpdated: now,
    mayor,
    current: { year: 530, candidates: [{ name: 'Diana', votes: 800 }, { name: 'Marina', votes: 1_000 }] }
}

function term(electionYear, name, startsAt, endsAt) {
    return { electionYear, startsAt, endsAt, winner: { name, perks: [], votes: null }, candidates: [] }
}

test('calendar separates the last close, the open ballot, and the next opening', () => {
    const schedule = getMayorElectionSchedule(opensAt)
    assert.equal(schedule.isOpen, true)
    assert.equal(schedule.electionYear, 530)
    assert.equal(schedule.lastClosedAt, priorClose)
    assert.equal(schedule.closesAt, closesAt)
    assert.equal(schedule.inaugurationAt, closesAt)
    assert.equal(schedule.nextOpensAt, followingOpen)

    const afterClose = getMayorElectionSchedule(closesAt)
    assert.equal(afterClose.isOpen, false)
    assert.equal(afterClose.electionYear, 531)
    assert.equal(afterClose.lastClosedAt, closesAt)
    assert.equal(afterClose.nextOpensAt, followingOpen)
})

test('fresh votes show a leader and the incumbent comes from Hypixel', () => {
    const history = [term(528, 'Diaz', priorClose - 124 * 3_600_000, priorClose)]
    const overview = buildMayorElectionOverview(now, history, live)
    assert.equal(overview.last.name, 'Diaz')
    assert.equal(overview.current.name, 'Finnegan')
    assert.equal(overview.current.minister.perk.name, 'Mining Fiesta')
    assert.equal(overview.current.minister.perk.description, 'Gain Mining Wisdom.')
    assert.equal(overview.next.name, 'Marina')
    assert.equal(overview.next.voteShare, 1_000 / 1_800)
    assert.equal(overview.next.startsAt, closesAt)
    assert.equal(overview.next.status, 'leading')
    assert.equal(overview.ballotUpdatedAt, now)
})

test('stale votes cannot predict the winner, and the preceding incumbent moves into the last term', () => {
    const staleVotes = buildMayorElectionOverview(now, [], { ...live, lastUpdated: now - 60 * 60_000 })
    assert.equal(staleVotes.current.name, 'Finnegan')
    assert.equal(staleVotes.next, null)
    assert.equal(staleVotes.ballotUpdatedAt, null)

    const transition = buildMayorElectionOverview(closesAt, [], live)
    assert.equal(transition.last.name, 'Finnegan')
    assert.equal(transition.current, null)
    assert.equal(transition.next, null)

    const archived = term(530, 'Diana', closesAt, closesAt + 124 * 3_600_000)
    assert.equal(buildMayorElectionOverview(closesAt, [archived], live).current.name, 'Diana')
})

test('a gap leaves the last mayor unknown when neither source covers the preceding term', () => {
    const outdatedHistory = term(528, 'Diaz', priorClose - 124 * 3_600_000, priorClose)
    const delayedApi = { ...live, lastUpdated: closesAt + 1000 }
    const overview = buildMayorElectionOverview(closesAt + 1000, [outdatedHistory], delayedApi)
    assert.equal(overview.last, null)
    assert.equal(overview.current, null)
})

test('hidden tallies and ties preserve the ballot without inventing a leader', () => {
    for (const votes of [undefined, 800]) {
        const response = { ...live, current: { year: 530, candidates: [{ name: 'Diana', votes: 800 }, { name: 'Marina', votes }] } }
        const overview = buildMayorElectionOverview(now, [], response)
        assert.equal(overview.candidates.length, 2)
        assert.equal(overview.next, null)
    }
})

test('archive records preserve declared winners and distinguish absent vote counts from zeroes', () => {
    const archive = normalizeMayorElectionRecord({
        year: 529,
        start: '12/06/2026 03:15:00 +00:00',
        end: '12/11/2026 07:15:00',
        winner: { name: 'Finnegan', votes: 81 },
        candidates: [{ name: 'Finnegan', votes: 81 }, { name: 'Diana', votes: 0 }, { name: 'Marina' }]
    })
    assert.equal(archive.winner.name, 'Finnegan')
    assert.equal(archive.startsAt, priorClose)
    assert.equal(archive.endsAt, closesAt)
    assert.equal(archive.candidates[1].votes, 0)
    assert.equal(archive.candidates[2].votes, null)
})

test('an archive term without a recorded end can be current or previous according to its election year', () => {
    const archived = normalizeMayorElectionRecord({ year: 529, start: '2026-12-06T03:15:00Z', end: null, winner: { name: 'Finnegan' } })
    assert.equal(archived.endsAt, null)
    assert.equal(buildMayorElectionOverview(now, [archived], null).current.name, 'Finnegan')
    const afterClose = buildMayorElectionOverview(closesAt, [archived], null)
    assert.equal(afterClose.current, null)
    assert.equal(afterClose.last.name, 'Finnegan')
})

test('year lookups distinguish missing records, upstream errors, and a valid response', async () => {
    let response = { status: 404, data: null }
    const utils = loadModule('../utils/MayorElectionUtils.ts', { './Formatter': formatter })
    const { getMayorElectionByYear } = loadModule('../api/MayorElectionApi.ts', {
        '../utils/MayorElectionUtils': utils,
        './_generated/skyApi': { getApiMayorYear: async () => response }
    })
    assert.equal(await getMayorElectionByYear(529), null)

    response = { status: 503, data: null }
    assert.equal(await getMayorElectionByYear(529), undefined)

    response = { status: 200, data: { year: 528 } }
    assert.equal(await getMayorElectionByYear(529), undefined)

    response = { status: 200, data: { year: 529, start: '2026-12-06T03:15:00Z', end: '2026-12-11T07:15:00Z' } }
    assert.equal((await getMayorElectionByYear(529)).electionYear, 529)
})

test('year lookups fill missing dates from history and keep candidate details through a range outage', async () => {
    let range = {
        status: 200,
        data: [
            { year: 529, start: '12/06/2026 03:15:00 +00:00', end: '12/11/2026 07:15:00', winner: { name: 'Finnegan' } },
            { year: 342, start: '04/14/2024 03:15:00 +00:00', end: '04/19/2024 07:15:00', winner: null }
        ]
    }
    const year = {
        status: 200,
        data: { year: 529, start: null, end: null, winner: { name: 'Finnegan' }, candidates: [{ name: 'Cole', votes: 157 }] }
    }
    const utils = loadModule('../utils/MayorElectionUtils.ts', { './Formatter': formatter })
    class FixedDate extends Date {
        static now() { return now }
    }
    const { getMayorElectionByYear, getMayorElectionHistory } = loadModule('../api/MayorElectionApi.ts', {
        '../utils/MayorElectionUtils': utils,
        './_generated/skyApi': { getApiMayorYear: async () => year, getApiMayor: async () => range }
    }, { Date: FixedDate })
    const merged = await getMayorElectionByYear(529)
    assert.equal(merged.startsAt, priorClose)
    assert.equal(merged.endsAt, closesAt)
    assert.equal(merged.winner.name, 'Finnegan')
    assert.equal(merged.candidates[0].name, 'Cole')
    assert.equal((await getMayorElectionHistory()).find(record => record.electionYear === 342).winner, null)

    range = { status: 503, data: null }
    const yearOnly = await getMayorElectionByYear(529)
    assert.equal(yearOnly.startsAt, null)
    assert.equal(yearOnly.endsAt, null)
    assert.equal(yearOnly.winner.name, 'Finnegan')
    assert.equal(yearOnly.candidates[0].votes, 157)
})
