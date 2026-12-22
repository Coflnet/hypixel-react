import type { ReactNode } from 'react'
import { formatDateAndTime } from '../../utils/DateFormatUtils'
import { buildLiveItemList, LiveSummaryEntry } from '../../utils/LiveDataSummary'
import { JsonLd } from '../JsonLd/JsonLd'

interface Props {
    title: string
    /** ItemList name for the JSON-LD copy of the entries */
    listName: string
    entries: LiveSummaryEntry[]
    updatedAt: Date
    note?: ReactNode
}

function SummaryEntry({ entry }: { entry: LiveSummaryEntry }) {
    const name = entry.url ? <a href={entry.url}>{entry.name}</a> : entry.name
    return (
        <li>
            <strong>{name}</strong>: {entry.detail}
        </li>
    )
}

/**
 * Server-rendered "top results right now" list, so the current numbers are in the HTML that crawlers and
 * AI assistants read, with the time they were loaded and a JSON-LD ItemList of the same entries.
 */
export function LiveDataSummary({ title, listName, entries, updatedAt, note }: Props) {
    if (entries.length === 0) {
        return null
    }
    return (
        <section className="my-4" data-cy="live-summary" aria-label={title}>
            <h2 className="h5">{title}</h2>
            <ol className="mb-1">
                {entries.map((entry, index) => (
                    <SummaryEntry key={`${index}-${entry.name}`} entry={entry} />
                ))}
            </ol>
            <p className="small text-body-secondary mb-0">
                Updated <time dateTime={updatedAt.toISOString()}>{formatDateAndTime(updatedAt, false)}</time>
                {note ? <> · {note}</> : null}
            </p>
            <JsonLd data={buildLiveItemList(listName, entries)} />
        </section>
    )
}
