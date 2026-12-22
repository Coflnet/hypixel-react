import { getApiMayor, getApiMayorYear } from './_generated/skyApi'
import { buildMayorElectionOverview, getMayorElectionSchedule, normalizeMayorElectionRecord } from '../utils/MayorElectionUtils'
import type { HypixelElectionResponse, MayorElectionOverview, MayorElectionRecord } from '../utils/MayorElectionUtils'

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS
const HISTORY_START = '2020-09-01T00:00:00.000Z'
const HYPIXEL_ELECTION_URL = 'https://api.hypixel.net/v2/resources/skyblock/election'

function mayorRequestOptions(revalidate: number): RequestInit {
    // A test build can warm the sitemap cache before the runtime fixture provider is registered.
    const useFixtures = process.env.TEST_RUNNER === 'true' && process.env.CYPRESS_SSR_FIXTURES === '1'
    return {
        headers: { Accept: 'application/json' },
        ...(useFixtures ? { cache: 'no-store' as const } : { next: { revalidate } }),
        signal: AbortSignal.timeout(4500)
    }
}

async function getMayorHistoryRange(from: string, to: string, revalidate: number): Promise<MayorElectionRecord[] | null> {
    try {
        const response = await getApiMayor({ from, to }, mayorRequestOptions(revalidate))
        if (response.status !== 200 || !Array.isArray(response.data)) return null

        return response.data
            .map(normalizeMayorElectionRecord)
            .filter(record => record !== null)
            .sort((a, b) => b.electionYear - a.electionYear)
    } catch {
        return null
    }
}

async function getHypixelElection(): Promise<HypixelElectionResponse | null> {
    try {
        const response = await fetch(HYPIXEL_ELECTION_URL, mayorRequestOptions(60))
        return response.ok ? await response.json() : null
    } catch {
        return null
    }
}

export async function getMayorElectionOverview(): Promise<MayorElectionOverview> {
    const now = Date.now()
    const hour = Math.floor(now / HOUR_MS) * HOUR_MS
    const [history, hypixel] = await Promise.all([
        getMayorHistoryRange(new Date(hour - 30 * DAY_MS).toISOString(), new Date(hour + 7 * DAY_MS).toISOString(), 120),
        getHypixelElection()
    ])
    return buildMayorElectionOverview(Date.now(), history ?? [], hypixel)
}

export async function getMayorElectionHistory(): Promise<MayorElectionRecord[] | null> {
    const now = Date.now()
    const tomorrow = (Math.floor(now / DAY_MS) + 1) * DAY_MS
    const history = await getMayorHistoryRange(HISTORY_START, new Date(tomorrow).toISOString(), 600)
    const { electionYear } = getMayorElectionSchedule(now)
    return history?.filter(record => (record.startsAt === null ? record.electionYear < electionYear : record.startsAt <= now)) ?? null
}

/** Null means the year has no record. Undefined means the archive could not be read. */
export async function getMayorElectionByYear(year: number, loadHistory = getMayorElectionHistory): Promise<MayorElectionRecord | null | undefined> {
    if (!Number.isSafeInteger(year) || year < 1) return null

    try {
        const response = await getApiMayorYear(year, mayorRequestOptions(600))
        const status = Number(response.status)
        if (status === 404 || status === 204 || (status === 200 && response.data == null)) return null
        if (status !== 200 || response.data.year !== year) return undefined

        const record = normalizeMayorElectionRecord(response.data)
        if (!record) return undefined
        if (record.startsAt !== null && record.endsAt !== null) return record

        const history = await loadHistory()
        const archived = history?.find(entry => entry.electionYear === year)
        return {
            ...record,
            startsAt: record.startsAt ?? archived?.startsAt ?? null,
            endsAt: record.endsAt ?? archived?.endsAt ?? null
        }
    } catch {
        return undefined
    }
}
