const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/

/**
 * Reads the next api update time from the `flip/update/when` response body.
 * A gateway error page (e.g. cloudflare's "error code: 504") resolves like a normal response, so its text has to be rejected here.
 * `new Date` alone is no check: it reads "error code: 504" as the year 504.
 */
export function parseFlipUpdateTime(data: unknown): Date {
    if (typeof data !== 'string' || !ISO_DATE_TIME.test(data)) {
        throw new Error('Unexpected flip update time')
    }
    const date = new Date(data)
    if (isNaN(date.getTime())) {
        throw new Error('Unexpected flip update time')
    }
    return date
}
