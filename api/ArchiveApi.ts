import { toast } from 'react-toastify'
import {
    getApiAuctionsArchiveExports,
    getApiAuctionsTagItemTagArchiveOverview,
    postApiAuctionsArchiveExportsJobIdAbort,
    postApiAuctionsTagItemTagArchiveExport
} from './_generated/skyApi'
import type { ArchiveExportSummary } from './_generated/skyApi.schemas'
import { getGoogleToken } from './NotificationApi'
import { parseArchivedAuctions } from '../utils/Parser/APIResponseParser'
import { getArchiveErrorExplanation } from '../utils/ArchiveUtils'
import { unwrapGeneratedApiResponse } from '../utils/GeneratedApiResponseUtils'
import { recordClientError } from '../utils/ClientErrorUtils'

/** Item archive calls through the generated SkyApi client. */

/** Rejects with the API's error; the archive page shows it inline. */
export async function requestArchivedAuctions(itemTag: string, itemFilter: ItemFilter): Promise<ArchivedAuctionResponse> {
    const options = authOptions('request archived auctions')
    try {
        const response = await getApiAuctionsTagItemTagArchiveOverview(itemTag, itemFilter as any, options)
        return parseArchivedAuctions(unwrapGeneratedApiResponse(response, 'Archived auctions could not be loaded.'))
    } catch (error) {
        recordClientError(error, 'api', { requestType: 'archivedAuctions' })
        throw error
    }
}

/** Starts an export; the file is listed on /exports. Shows a failure as a toast and then rethrows it. */
export async function exportArchivedAuctionsData(
    itemTag: string,
    itemFilter: ItemFilter,
    discordWebhookUrl: string,
    flags: string[],
    fullAuctions = false
): Promise<ArchiveExportSummary> {
    const options = authOptions('export archived auctions')
    try {
        const body = {
            filters: itemFilter,
            discordWebhookUrl: discordWebhookUrl || undefined,
            flags: flags.length > 0 ? flags.toString() : undefined,
            fullAuctions
        }
        const response = await postApiAuctionsTagItemTagArchiveExport(itemTag, body as any, options)
        return unwrapGeneratedApiResponse(response, 'The export could not be started.')
    } catch (error: any) {
        recordClientError(error, 'api', { requestType: 'exportArchivedAuctions' })
        const message = getArchiveErrorExplanation(error) || error?.message
        if (message) {
            toast.error(message)
        }
        throw error
    }
}

/** The signed-in user's exports of the last 7 days and the ones still running, newest first. Rejects with the API's error. */
export async function listArchiveExports(): Promise<ArchiveExportSummary[]> {
    const options = authOptions('see your exports')
    try {
        const response = await getApiAuctionsArchiveExports(options)
        const exports = unwrapGeneratedApiResponse(response, 'Your exports could not be loaded.')
        return Array.isArray(exports) ? exports : []
    } catch (error) {
        recordClientError(error, 'api', { requestType: 'archiveExports' })
        throw error
    }
}

/** Stops a waiting or running export. Shows a failure as a toast and then rethrows it. */
export async function abortArchiveExport(jobId: string): Promise<void> {
    const options = authOptions('stop an export')
    try {
        const response = await postApiAuctionsArchiveExportsJobIdAbort(jobId, options)
        unwrapGeneratedApiResponse(response, 'The export could not be stopped.')
    } catch (error: any) {
        recordClientError(error, 'api', { requestType: 'abortArchiveExport' })
        toast.error(error?.message || 'The export could not be stopped.')
        throw error
    }
}

function authOptions(action: string): RequestInit {
    const token = getGoogleToken()
    if (!token) {
        const message = `You need to be logged in to ${action}.`
        toast.error(message)
        throw new Error(message)
    }
    return { headers: { GoogleToken: token } }
}
