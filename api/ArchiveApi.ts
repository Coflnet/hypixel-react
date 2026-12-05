import { toast } from 'react-toastify'
import { getApiAuctionsTagItemTagArchiveOverview, postApiAuctionsTagItemTagArchiveExport } from './_generated/skyApi'
import { getGoogleToken } from './NotificationApi'
import { parseArchivedAuctions } from '../utils/Parser/APIResponseParser'
import { ARCHIVE_ERROR_MESSAGES } from '../utils/ArchiveUtils'
import { assertGeneratedApiSuccess } from '../utils/GeneratedApiResponseUtils'
import { recordClientError } from '../utils/ClientErrorUtils'

/** Item archive calls through the generated SkyApi client. Errors are shown as a toast and then rethrown. */

export async function requestArchivedAuctions(itemTag: string, itemFilter: ItemFilter): Promise<ArchivedAuctionResponse> {
    const options = authOptions('request archived auctions')
    try {
        const response = await getApiAuctionsTagItemTagArchiveOverview(itemTag, itemFilter as any, options)
        assertGeneratedApiSuccess(response, 'The archived auctions could not be loaded.', ARCHIVE_ERROR_MESSAGES)
        return parseArchivedAuctions(response.data)
    } catch (error) {
        throw showError(error, 'archivedAuctions')
    }
}

export async function exportArchivedAuctionsData(itemTag: string, itemFilter: ItemFilter, discordWebhookUrl: string, flags: string[]): Promise<void> {
    const options = authOptions('export archived auctions')
    try {
        const body = { filters: itemFilter, discordWebhookUrl, flags: flags.length > 0 ? flags.toString() : undefined }
        const response = await postApiAuctionsTagItemTagArchiveExport(itemTag, body as any, options)
        assertGeneratedApiSuccess(response, 'The export could not be started.', ARCHIVE_ERROR_MESSAGES)
    } catch (error) {
        throw showError(error, 'exportArchivedAuctions')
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

function showError(error: any, requestType: string): any {
    recordClientError(error, 'api', { requestType })
    if (error?.message) {
        toast.error(error.message)
    }
    return error
}
