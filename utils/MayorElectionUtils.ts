import type { CoflnetSkyMayorModelsModelElectionPeriod } from '../api/_generated/skyApi.schemas'
import { removeMinecraftColorCoding } from './Formatter'

const SKYBLOCK_DAY_MS = 20 * 60 * 1000
const SKYBLOCK_YEAR_MS = 12 * 31 * SKYBLOCK_DAY_MS
const SKYBLOCK_EPOCH = Date.UTC(2019, 5, 11, 17, 55)
const VOTING_OPENS_OFFSET = (5 * 31 + 26) * SKYBLOCK_DAY_MS
const VOTING_CLOSES_OFFSET = (2 * 31 + 26) * SKYBLOCK_DAY_MS
const MAX_VOTE_AGE_MS = 30 * 60 * 1000

export type MayorPerk = { name: string; description: string }
export type MayorCandidate = { name: string; perks: MayorPerk[]; votes: number | null }
export type MayorMinister = { name: string; perk: MayorPerk | null }
export type MayorTerm = {
    name: string
    electionYear: number | null
    startsAt: number | null
    endsAt: number | null
    perks: MayorPerk[]
    minister?: MayorMinister
}
export type MayorElectionRecord = {
    electionYear: number
    startsAt: number | null
    endsAt: number | null
    winner: (MayorCandidate & { minister?: MayorMinister }) | null
    candidates: MayorCandidate[]
}

export type MayorElectionSchedule = {
    electionYear: number
    opensAt: number
    closesAt: number
    inaugurationAt: number
    lastClosedAt: number
    nextOpensAt: number
    isOpen: boolean
}

export type MayorElectionOverview = {
    last: MayorTerm | null
    current: MayorTerm | null
    next: (MayorTerm & { status: 'leading'; voteShare: number }) | null
    schedule: MayorElectionSchedule
    candidates: MayorCandidate[]
    ballotUpdatedAt: number | null
}

type SourcePerk = { name?: string | null; description?: string | null }
type SourceMinister = { name?: string | null; perk?: SourcePerk }

type SourceCandidate = {
    name?: string | null
    perks?: SourcePerk[] | null
    votes?: number
}

export type HypixelElectionResponse = {
    success?: boolean
    lastUpdated?: number
    mayor?: SourceCandidate & { election?: { year?: number }; minister?: SourceMinister }
    current?: { year?: number; candidates?: SourceCandidate[] }
}

function getElectionDates(electionYear: number) {
    const yearStart = SKYBLOCK_EPOCH + (electionYear - 1) * SKYBLOCK_YEAR_MS
    return {
        opensAt: yearStart + VOTING_OPENS_OFFSET,
        closesAt: yearStart + SKYBLOCK_YEAR_MS + VOTING_CLOSES_OFFSET
    }
}

// Voting starts on Late Summer 27 and finishes on Late Spring 27 of the following year.
// https://hypixelskyblock.minecraft.wiki/w/Mayor_Election
export function getMayorElectionSchedule(now: number): MayorElectionSchedule {
    const calendarYear = Math.floor((now - SKYBLOCK_EPOCH) / SKYBLOCK_YEAR_MS) + 1
    const previousElection = getElectionDates(calendarYear - 1)
    const electionYear = now < previousElection.closesAt ? calendarYear - 1 : calendarYear
    const { opensAt, closesAt } = getElectionDates(electionYear)
    const isOpen = now >= opensAt

    return {
        electionYear,
        opensAt,
        closesAt,
        inaugurationAt: closesAt,
        lastClosedAt: getElectionDates(electionYear - 1).closesAt,
        nextOpensAt: isOpen ? getElectionDates(electionYear + 1).opensAt : opensAt,
        isOpen
    }
}

function normalizeCandidate(candidate: SourceCandidate | null | undefined): MayorCandidate | null {
    if (typeof candidate?.name !== 'string' || !candidate.name.trim()) return null

    return {
        name: candidate.name.trim(),
        perks: Array.isArray(candidate.perks) ? candidate.perks.map(normalizePerk).filter(perk => perk !== null) : [],
        votes: typeof candidate.votes === 'number' && Number.isFinite(candidate.votes) && candidate.votes >= 0 ? candidate.votes : null
    }
}

function normalizePerk(perk?: SourcePerk): MayorPerk | null {
    const name = typeof perk?.name === 'string' ? removeMinecraftColorCoding(perk.name).trim() : ''
    if (!name) return null

    return { name, description: typeof perk?.description === 'string' ? removeMinecraftColorCoding(perk.description).trim() : '' }
}

function normalizeMinister(minister?: SourceMinister): MayorMinister | undefined {
    if (typeof minister?.name !== 'string' || !minister.name.trim()) return undefined

    return { name: minister.name.trim(), perk: normalizePerk(minister.perk) }
}

function normalizeCandidates(candidates?: SourceCandidate[] | null): MayorCandidate[] {
    return Array.isArray(candidates) ? candidates.map(normalizeCandidate).filter(candidate => candidate !== null) : []
}

function parseArchiveDate(date?: string | null): number | null {
    if (typeof date !== 'string' || !date) return null

    // Cofl can return month-first timestamps, with UTC implied if the offset is absent.
    const isoDate = date
        .trim()
        .replace(
            /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{2}:\d{2}:\d{2}(?:\.\d+)?)\s*/i,
            (_, month, day, year, time) => `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${time}`
        )
    const utcDate = isoDate.includes('T') && !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(isoDate) ? isoDate + 'Z' : isoDate
    const timestamp = Date.parse(utcDate)
    return Number.isFinite(timestamp) ? timestamp : null
}

export function normalizeMayorElectionRecord(election: CoflnetSkyMayorModelsModelElectionPeriod): MayorElectionRecord | null {
    if (!Number.isSafeInteger(election?.year) || election.year < 1) return null

    const startsAt = parseArchiveDate(election.start)
    const endsAt = parseArchiveDate(election.end)
    if (startsAt !== null && endsAt !== null && endsAt <= startsAt) return null

    const winner = normalizeCandidate(election.winner)
    return {
        electionYear: election.year,
        startsAt,
        endsAt,
        winner: winner ? { ...winner, minister: normalizeMinister(election.winner?.minister) } : null,
        candidates: normalizeCandidates(election.candidates)
    }
}

function termFromRecord(record: MayorElectionRecord | undefined): MayorTerm | null {
    if (!record?.winner) return null

    return {
        name: record.winner.name,
        perks: record.winner.perks,
        minister: record.winner.minister,
        electionYear: record.electionYear,
        startsAt: record.startsAt,
        endsAt: record.endsAt
    }
}

function termFromHypixel(mayor: HypixelElectionResponse['mayor']): MayorTerm | null {
    const candidate = normalizeCandidate(mayor)
    if (!candidate) return null

    const year = mayor?.election?.year
    const electionYear = typeof year === 'number' && Number.isSafeInteger(year) && year > 0 ? year : null
    return {
        name: candidate.name,
        perks: candidate.perks,
        minister: normalizeMinister(mayor?.minister),
        electionYear,
        startsAt: electionYear === null ? null : getElectionDates(electionYear).closesAt,
        endsAt: electionYear === null ? null : getElectionDates(electionYear + 1).closesAt
    }
}

function getVoteLeader(candidates: MayorCandidate[]) {
    // Hidden or tied tallies cannot establish a leader.
    if (candidates.some(candidate => candidate.votes === null)) return null

    const ranked = [...candidates].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0))
    const [leader, runnerUp] = ranked
    if (!leader?.votes || leader.votes === runnerUp?.votes) return null

    const totalVotes = candidates.reduce((sum, candidate) => sum + (candidate.votes ?? 0), 0)
    return { ...leader, voteShare: leader.votes / totalVotes }
}

export function buildMayorElectionOverview(now: number, history: MayorElectionRecord[], hypixel: HypixelElectionResponse | null): MayorElectionOverview {
    const schedule = getMayorElectionSchedule(now)
    const terms = history.filter(record => record.winner).sort((a, b) => (b.startsAt ?? 0) - (a.startsAt ?? 0))
    const archivedCurrent = termFromRecord(
        terms.find(
            record =>
                record.startsAt !== null &&
                record.startsAt <= now &&
                (record.endsAt === null ? record.electionYear === schedule.electionYear - 1 : now < record.endsAt)
        )
    )
    const updatedAt = hypixel?.lastUpdated
    const officialMayor = hypixel?.success ? termFromHypixel(hypixel.mayor) : null

    // A cached incumbent from before the handoff belongs to the previous term.
    const liveIsCurrent =
        typeof updatedAt === 'number' &&
        updatedAt >= schedule.lastClosedAt &&
        (officialMayor?.electionYear == null || officialMayor.electionYear === schedule.electionYear - 1)
    const current = (liveIsCurrent ? officialMayor : null) ?? archivedCurrent
    const previousFromSnapshot =
        typeof updatedAt === 'number' && updatedAt < schedule.lastClosedAt && officialMayor?.electionYear === schedule.electionYear - 2 ? officialMayor : null
    const previousBoundary = current?.startsAt ?? schedule.lastClosedAt
    const archivedPrevious = termFromRecord(
        terms.find(
            record =>
                record.startsAt !== null &&
                record.startsAt < previousBoundary &&
                (record.endsAt === null || record.endsAt <= now) &&
                (record.endsAt === previousBoundary || record.electionYear === schedule.electionYear - 2)
        )
    )
    const last = archivedPrevious ?? previousFromSnapshot

    const ballot = hypixel?.success ? hypixel.current : null
    const votesAreFresh = typeof updatedAt === 'number' && now - updatedAt <= MAX_VOTE_AGE_MS && updatedAt >= schedule.opensAt
    const candidates = schedule.isOpen && votesAreFresh && ballot?.year === schedule.electionYear ? normalizeCandidates(ballot.candidates) : []
    const ballotUpdatedAt = candidates.length > 0 && typeof updatedAt === 'number' ? updatedAt : null
    const leader = getVoteLeader(candidates)
    const next = leader
        ? {
              name: leader.name,
              voteShare: leader.voteShare,
              perks: leader.perks,
              electionYear: schedule.electionYear,
              startsAt: schedule.inaugurationAt,
              endsAt: getElectionDates(schedule.electionYear + 1).closesAt,
              status: 'leading' as const
          }
        : null

    return { current, last, next, schedule, candidates, ballotUpdatedAt }
}
