'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge, Button, Card } from 'react-bootstrap'
import { abortArchiveExport, listArchiveExports } from '../../api/ArchiveApi'
import type { ArchiveExportSummary } from '../../api/_generated/skyApi.schemas'
import {
    ARCHIVE_EXPORT_RETENTION_DAYS,
    formatArchiveExportTimeLeft,
    getArchiveExportDownloadUrl,
    getArchiveExportOptionLabels,
    getArchiveExportStatusLabel,
    getArchiveExportStatusVariant,
    isActiveArchiveExport
} from '../../utils/ArchiveExportUtils'
import { convertTagToName } from '../../utils/Formatter'
import { useWasAlreadyLoggedIn } from '../../utils/Hooks'
import { getLoadingElement } from '../../utils/LoadingUtils'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'
import ItemFilterPropertiesDisplay from '../ItemFilter/ItemFilterPropertiesDisplay'
import NumberElement from '../Number/Number'
import styles from './ArchiveExports.module.css'

/** How often the list refreshes while an export waits or runs */
const REFRESH_MS = 15_000

function formatDay(value?: string | null): string {
    return value ? new Date(value).toLocaleDateString() : ''
}

function formatDateTime(value?: string | null): string {
    return value ? new Date(value).toLocaleString() : ''
}

/** The signed-in user's archive exports: waiting and running ones, and finished ones until their file expires */
export default function ArchiveExports() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [exports, setExports] = useState<ArchiveExportSummary[] | undefined>()
    const [loadError, setLoadError] = useState<string | undefined>()
    const [stopping, setStopping] = useState<string | undefined>()
    const [now, setNow] = useState(() => Date.now())
    const wasAlreadyLoggedIn = useWasAlreadyLoggedIn()
    const mounted = useRef(true)

    useEffect(() => {
        mounted.current = true
        return () => {
            mounted.current = false
        }
    }, [])

    const load = useCallback(() => {
        return listArchiveExports()
            .then(result => {
                if (!mounted.current) return
                setExports(result)
                setLoadError(undefined)
                setNow(Date.now())
            })
            .catch((error: any) => {
                if (!mounted.current) return
                setLoadError(error?.message || 'Your exports could not be loaded.')
            })
    }, [])

    const hasActive = !!exports?.some(isActiveArchiveExport)

    useEffect(() => {
        if (!isLoggedIn) return
        // keeps the list and the time left current; faster while an export is still running
        const interval = window.setInterval(() => {
            if (hasActive) {
                load()
            } else {
                setNow(Date.now())
            }
        }, hasActive ? REFRESH_MS : 60_000)
        return () => window.clearInterval(interval)
    }, [isLoggedIn, hasActive, load])

    function onLogin() {
        setIsLoggedIn(true)
        load()
    }

    function stop(jobId?: string) {
        if (!jobId) return
        setStopping(jobId)
        abortArchiveExport(jobId)
            .then(() => load())
            .catch(() => {
                // the api helper shows the error
            })
            .finally(() => {
                if (mounted.current) setStopping(undefined)
            })
    }

    function renderExport(exportJob: ArchiveExportSummary) {
        const downloadUrl = getArchiveExportDownloadUrl(exportJob, now)
        const options = getArchiveExportOptionLabels(exportJob)
        const filters = { ...exportJob.filters }
        delete filters.Sold
        const tag = exportJob.itemTag ?? ''
        return (
            <Card key={exportJob.jobId} className={styles.export} data-testid="archive-export">
                <Card.Body>
                    <div className={styles.header}>
                        <h5 className={styles.title}>
                            <Link href={`/item/${encodeURIComponent(tag)}/archive`}>{convertTagToName(tag) || tag}</Link>
                        </h5>
                        <Badge bg={getArchiveExportStatusVariant(exportJob.status)}>{getArchiveExportStatusLabel(exportJob.status)}</Badge>
                    </div>
                    <p className={styles.meta}>
                        Auctions that ended {formatDay(exportJob.start)} to {formatDay(exportJob.end)} · requested {formatDateTime(exportJob.requestedAt)}
                        {options.length > 0 ? ` · ${options.join(' · ')}` : ''}
                    </p>
                    {Object.keys(filters).length > 0 ? <ItemFilterPropertiesDisplay filter={filters as ItemFilter} isEditable={false} /> : null}
                    {exportJob.status === 'Done' ? (
                        <div className={styles.actions}>
                            <span>
                                <NumberElement number={exportJob.rowCount ?? 0} /> rows
                            </span>
                            {downloadUrl ? (
                                <>
                                    <Button href={downloadUrl} variant="success" rel="noopener noreferrer" target="_blank">
                                        Download CSV
                                    </Button>
                                    <span className={styles.expiry}>Available for {formatArchiveExportTimeLeft(exportJob.expiresAt, now)}</span>
                                </>
                            ) : (
                                <span className={styles.expiry}>The file expired</span>
                            )}
                        </div>
                    ) : null}
                    {exportJob.status === 'Failed' && exportJob.error ? <p className={styles.error}>{exportJob.error}</p> : null}
                    {isActiveArchiveExport(exportJob) ? (
                        <div className={styles.actions}>
                            <span>{exportJob.status === 'InProgress' ? 'Reading the archive, this can take a while for long ranges.' : 'Waiting for earlier exports to finish.'}</span>
                            <Button variant="outline-danger" size="sm" disabled={stopping === exportJob.jobId} onClick={() => stop(exportJob.jobId)}>
                                Stop
                            </Button>
                        </div>
                    ) : null}
                </Card.Body>
            </Card>
        )
    }

    return (
        <div>
            <p>
                Exports you started from an item&apos;s <b>archive</b> page. Finished files can be downloaded for {ARCHIVE_EXPORT_RETENTION_DAYS} days.
            </p>
            {isLoggedIn ? (
                <>
                    {loadError ? (
                        <p className={styles.error}>
                            {loadError}{' '}
                            <Button variant="link" className={styles.inlineButton} onClick={() => load()}>
                                Try again
                            </Button>
                        </p>
                    ) : null}
                    {exports === undefined && !loadError ? getLoadingElement() : null}
                    {exports !== undefined && exports.length === 0 ? (
                        <p>
                            You have no exports from the last {ARCHIVE_EXPORT_RETENTION_DAYS} days. Open an item&apos;s archive (for example the{' '}
                            <Link href="/item/HYPERION/archive">Hyperion archive</Link>) and click <i>Export Data</i>.
                        </p>
                    ) : null}
                    {exports?.map(renderExport)}
                </>
            ) : null}
            {wasAlreadyLoggedIn && !isLoggedIn ? getLoadingElement() : null}
            {!wasAlreadyLoggedIn && !isLoggedIn ? <p>To see your exports, please login with Google:</p> : null}
            <GoogleSignIn onAfterLogin={onLogin} onLoginFail={() => setIsLoggedIn(false)} />
        </div>
    )
}
