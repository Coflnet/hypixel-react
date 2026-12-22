import { PREMIUM_RANK, hasHighEnoughPremium } from './PremiumTypeUtils'

export const PREMIUM_ARCHIVE_DAYS = 30
/** Zero-based index of the last search page Premium can open */
export const PREMIUM_ARCHIVE_LAST_PAGE = 10

const MINUTE_MS = 60 * 1000

export const ARCHIVE_ERROR_MESSAGES: Record<string, string> = {
    premplus_required: `The archive requires Premium. Premium includes the last ${PREMIUM_ARCHIVE_DAYS} days, older auctions require Premium+.`,
    max_page_exceeded: `Premium can only open the first ${PREMIUM_ARCHIVE_LAST_PAGE + 1} pages of a search. Narrow your dates or filters, or get Premium+ to see more.`,
    invalid_params: 'The selected dates are invalid. Please make sure that "From" is not after "To" and try again.',
    missing_params: 'Please select both a "From" and a "To" date.'
}

/** Plain explanation for a known archive error slug of the API, undefined for any other error */
export function getArchiveErrorExplanation(error: { slug?: string } | undefined): string | undefined {
    return error?.slug ? ARCHIVE_ERROR_MESSAGES[error.slug] : undefined
}

/** Oldest date the user can request, undefined if unlimited (Premium+) */
export function getArchiveMinDate(products: PremiumProduct[], now: number = Date.now()): Date | undefined {
    if (hasHighEnoughPremium(products, PREMIUM_RANK.PREMIUM_PLUS)) {
        return undefined
    }
    // Rounded up to a full minute, so polling a pending search usually repeats the same query without reaching past the limit.
    return new Date(Math.ceil(now / MINUTE_MS) * MINUTE_MS - PREMIUM_ARCHIVE_DAYS * 24 * 60 * MINUTE_MS)
}

/** The visitor's time zone, which the date pickers and auction times on the page use */
export function getLocalTimeZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time'
}

export function clampArchiveDate(date: Date, minDate?: Date): Date {
    return minDate && date < minDate ? minDate : date
}

/** Sets the date range as the only EndAfter/EndBefore; the API rejects Premium requests that also contain another spelling of them. */
export function buildArchiveFilter(filter: ItemFilter | undefined, from: Date, to: Date, minDate?: Date): ItemFilter {
    const result: ItemFilter = { ...filter }
    Object.keys(result)
        .filter(key => ['endafter', 'endbefore'].includes(key.toLowerCase()))
        .forEach(key => delete result[key])
    result['EndAfter'] = toUnixSeconds(clampArchiveDate(from, minDate))
    result['EndBefore'] = toUnixSeconds(clampArchiveDate(to, minDate))
    return result
}

/** False when no time is left between EndAfter and EndBefore, for example once the whole range is older than Premium's limit; the export worker rejects such a job */
export function hasArchiveRange(filter: ItemFilter): boolean {
    return Number(filter['EndBefore']) > Number(filter['EndAfter'])
}

function toUnixSeconds(date: Date): string {
    return Math.floor(date.getTime() / 1000).toString()
}
