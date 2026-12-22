'use client'

import Link from 'next/link'
import { useState } from 'react'
import ElectionTime from './ElectionTime'
import styles from '../../app/mayor/Mayor.module.css'

type ElectionRow = { year: number; winner: string; startsAt: number | null }

export default function ElectionArchive({ elections }: { elections: ElectionRow[] }) {
    const [query, setQuery] = useState('')
    const filter = query.trim().toLowerCase()
    const visible = elections.filter(row => row.winner.toLowerCase().includes(filter) || `year ${row.year}`.includes(filter))
    return (
        <>
            <label className={styles.filter}>
                Filter by SkyBlock year or mayor
                <input className="form-control" type="search" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <p aria-live="polite" className="mt-2">
                {visible.length} {visible.length === 1 ? 'election' : 'elections'}
            </p>
            {visible.length ? (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th scope="col">Election</th>
                            <th scope="col">Mayor elected</th>
                            <th scope="col">Took office</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map(row => (
                            <tr key={row.year}>
                                <th scope="row">
                                    <Link prefetch={false} href={`/mayor/${row.year}`}>
                                        Year {row.year}
                                    </Link>
                                </th>
                                <td>{row.winner}</td>
                                <td>{row.startsAt === null ? 'Date unavailable' : <ElectionTime timestamp={row.startsAt} />}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No recorded elections match “{query}”.</p>
            )}
        </>
    )
}
