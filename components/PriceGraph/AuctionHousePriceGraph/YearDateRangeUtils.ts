import type { CoflnetSkyMayorModelsModelElectionPeriod } from '../../../api/_generated/skyApi.schemas'
import { cleanFilters } from '../../../utils/ActiveAuctionUtils'
import { normalizeMayorElectionRecord } from '../../../utils/MayorElectionUtils'

const dayMs = 24 * 60 * 60 * 1000

export type YearDateRange = { startDate?: string; endDate?: string }

const utcDate = (time: number) => new Date(time).toISOString().slice(0, 10)
const utcDayStart = (date: string) => Date.parse(`${date}T00:00:00Z`)

export function earliestFullWeek(now = Date.now()): YearDateRange {
    // The yearly API scans a rolling 360 days. Start at the first full UTC day.
    return { startDate: utcDate(now - 359 * dayMs), endDate: utcDate(now - 353 * dayMs) }
}

export function yearHistoryParams(itemFilter?: ItemFilter, range?: YearDateRange | null) {
    const params = cleanFilters(itemFilter)
    // The API uses exclusive Unix-second bounds. Use the seconds outside the selected dates.
    if (range?.startDate) params.EndAfter = String(utcDayStart(range.startDate) / 1000 - 1)
    if (range?.endDate) params.EndBefore = String((utcDayStart(range.endDate) + dayMs) / 1000)
    return params
}

export function filterYearChartPrices(prices: ItemPrice[], range: YearDateRange | null) {
    if (!range) return prices
    const start = range.startDate ? utcDayStart(range.startDate) : -Infinity
    const end = range.endDate ? utcDayStart(range.endDate) + dayMs : Infinity
    return prices.filter(price => {
        const time = price.time.getTime()
        return time >= start && time < end
    })
}

export function mayorPresets(periods: CoflnetSkyMayorModelsModelElectionPeriod[], now = Date.now()) {
    const history = periods
        .flatMap(period => {
            const record = normalizeMayorElectionRecord(period)
            return record?.startsAt != null && record.startsAt <= now ? [{ ...record, startsAt: record.startsAt }] : []
        })
        .sort((a, b) => b.startsAt - a.startsAt)
    const completed = history.find(record => record.endsAt !== null && record.endsAt <= now)
    const current = history.find(record => record.endsAt === null || record.endsAt > now)
    const earlierElection = current?.winner && history.find(record => record !== current && record.winner?.name === current.winner?.name)
    const electionStart = earlierElection?.startsAt ?? current?.startsAt

    return {
        lastMayor: completed?.endsAt != null ? {
            name: completed.winner?.name,
            range: { startDate: utcDate(completed.startsAt), endDate: utcDate(completed.endsAt) }
        } : null,
        election: current?.winner && electionStart != null ? {
            name: current.winner.name,
            range: { startDate: utcDate(electionStart - 5 * dayMs), endDate: utcDate(Math.min(electionStart + 5 * dayMs, now)) }
        } : null
    }
}
