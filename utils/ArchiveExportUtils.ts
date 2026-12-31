import type { ArchiveExportSummary } from '../api/_generated/skyApi.schemas'

/** How long a finished export can be downloaded (matches SkyAuctions' ExportRetention) */
export const ARCHIVE_EXPORT_RETENTION_DAYS = 7

/** Weight of the exports one user may have waiting or running at once; a full auction export counts double */
export const ARCHIVE_EXPORT_ACTIVE_LIMIT = 4

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

const STATUS_LABELS: Record<string, string> = {
    Pending: 'Waiting',
    InProgress: 'Running',
    Done: 'Ready',
    Failed: 'Failed',
    Aborted: 'Stopped',
    Deleted: 'Deleted'
}

const STATUS_VARIANTS: Record<string, string> = {
    Pending: 'secondary',
    InProgress: 'info',
    Done: 'success',
    Failed: 'danger',
    Aborted: 'secondary',
    Deleted: 'secondary'
}

/** True while the export waits or runs, so the page keeps refreshing and offers to stop it */
export function isActiveArchiveExport(exportJob: ArchiveExportSummary): boolean {
    return exportJob.status === 'Pending' || exportJob.status === 'InProgress'
}

export function getArchiveExportStatusLabel(status?: string | null): string {
    return (status && STATUS_LABELS[status]) || status || 'Unknown'
}

/** react-bootstrap Badge variant of a status */
export function getArchiveExportStatusVariant(status?: string | null): string {
    return (status && STATUS_VARIANTS[status]) || 'secondary'
}

/** The download link while the file is available, undefined otherwise */
export function getArchiveExportDownloadUrl(exportJob: ArchiveExportSummary, now: number = Date.now()): string | undefined {
    if (exportJob.status !== 'Done' || !exportJob.downloadUrl || !exportJob.expiresAt) {
        return undefined
    }
    return new Date(exportJob.expiresAt).getTime() > now ? exportJob.downloadUrl : undefined
}

/** "6 days", "5 hours", "less than an hour" or "expired" until `expiresAt` */
export function formatArchiveExportTimeLeft(expiresAt: string | null | undefined, now: number = Date.now()): string {
    if (!expiresAt) {
        return ''
    }
    const left = new Date(expiresAt).getTime() - now
    if (!(left > 0)) {
        return 'expired'
    }
    if (left >= DAY_MS) {
        const days = Math.floor(left / DAY_MS)
        return days === 1 ? '1 day' : `${days} days`
    }
    if (left >= HOUR_MS) {
        const hours = Math.floor(left / HOUR_MS)
        return hours === 1 ? '1 hour' : `${hours} hours`
    }
    return 'less than an hour'
}

/** The options of an export the list shows next to its filters */
export function getArchiveExportOptionLabels(exportJob: ArchiveExportSummary): string[] {
    const outcome = exportJob.filters?.Sold?.toLowerCase()
    const labels = [outcome === 'false' ? 'Unsold only' : outcome === 'all' ? 'All ended auctions' : 'Sold only']
    if (exportJob.fullAuctions) {
        labels.push('Full auctions')
    }
    if (exportJob.onlyLastSale) {
        labels.push('Only last sale')
    }
    return labels
}

const EXPORT_WEBHOOK_PATTERN = /^https:\/\/(discord|discordapp|ptb\.discord|canary\.discord)\.com\/api\/(v\d+\/)?webhooks\/\S+$/

/** The webhooks the export service calls (mirrors SkyAuctions' ExportService.IsDiscordWebhook) */
export function isArchiveExportWebhookUrl(url: string): boolean {
    return EXPORT_WEBHOOK_PATTERN.test(url.trim())
}
