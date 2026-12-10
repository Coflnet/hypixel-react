import { cache } from 'react'
import Link from 'next/link'
import { getMayorElectionHistory } from '../../../api/MayorElectionApi'
import ElectionArchive from '../../../components/Mayor/ElectionArchive'
import { getCanonicalUrl, getHeadMetadata } from '../../../utils/SSRUtils'

export const revalidate = 0
const loadHistory = cache(getMayorElectionHistory)
const title = 'Hypixel SkyBlock Mayor Election History'

export async function generateMetadata() {
    const records = await loadHistory()
    const metadata = getHeadMetadata(
        title,
        'Find past Hypixel SkyBlock mayors by name or SkyBlock year. Look up election winners, their term dates, candidates and perks.',
        undefined,
        ['past mayors', 'mayor election history'],
        title,
        getCanonicalUrl('/mayor/all')
    )
    return records?.length ? metadata : { ...metadata, robots: { index: false, follow: true } }
}

export default async function ElectionHistoryPage() {
    const records = await loadHistory()
    const elections = records?.map(record => ({
        year: record.electionYear,
        winner: record.winner?.name ?? 'Winner unrecorded',
        startsAt: record.startsAt
    }))
    return (
        <>
            <h1>Mayor election history</h1>
            {elections?.length ? (
                <>
                    <p>Browse past Hypixel SkyBlock elections, newest first. Select a year for the winning perks and candidate results.</p>
                    <ElectionArchive elections={elections} />
                </>
            ) : (
                <p>
                    The election archive is currently unavailable. <Link href="/mayor">View the current mayor and upcoming election schedule</Link>.
                </p>
            )}
        </>
    )
}
