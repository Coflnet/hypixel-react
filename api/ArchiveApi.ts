import { toast } from 'react-toastify'
import { getApiAuctionsTagItemTagArchiveOverview, postApiAuctionsTagItemTagArchiveExport } from './_generated/skyApi'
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

/** Shows a failure as a toast and then rethrows it. */
export async function exportArchivedAuctionsData(itemTag: string, itemFilter: ItemFilter, discordWebhookUrl: string, flags: string[]): Promise<void> {
    const options = authOptions('export archived auctions')
    try {
        const body = { filters: itemFilter, discordWebhookUrl, flags: flags.length > 0 ? flags.toString() : undefined }
        const response = await postApiAuctionsTagItemTagArchiveExport(itemTag, body as any, options)
        unwrapGeneratedApiResponse(response, 'The export could not be started.')
    } catch (error: any) {
        recordClientError(error, 'api', { requestType: 'exportArchivedAuctions' })
        const message = getArchiveErrorExplanation(error) || error?.message
        if (message) {
            toast.error(message)
        }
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
