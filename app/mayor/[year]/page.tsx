import { cache } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getMayorElectionByYear, getMayorElectionHistory, getMayorElectionOverview } from '../../../api/MayorElectionApi'
import { ElectionCandidates, ElectionPerks } from '../../../components/Mayor/ElectionDetails'
import ElectionRefresh from '../../../components/Mayor/ElectionRefresh'
import { getMayorElectionSchedule, type MayorElectionRecord, type MayorElectionOverview } from '../../../utils/MayorElectionUtils'
import ElectionTime from '../../../components/Mayor/ElectionTime'
import { getCanonicalUrl, getHeadMetadata } from '../../../utils/SSRUtils'
import styles from '../Mayor.module.css'

export const revalidate = 0

type Props = { params: Promise<{ year: string }> }

const loadHistory = cache(getMayorElectionHistory)

const loadElection = cache(async (value: string) => {
    const year = Number(value)
    let activeYear = getMayorElectionSchedule(Date.now()).electionYear
    if (!/^[1-9]\d*$/.test(value) || year > activeYear) notFound()

    if (year === activeYear) {
        const overview = await getMayorElectionOverview()
        activeYear = overview.schedule.electionYear
        if (year === activeYear) return { activeYear, preview: overview, election: null, awaitingResult: false }
    }

    const record = await getMayorElectionByYear(year, loadHistory)
    const election = record ?? (await loadHistory())?.find(entry => entry.electionYear === year)
    const awaitingResult = year === activeYear - 1 && !election?.winner
    if (record === null && !election && !awaitingResult) notFound()
    return { activeYear, preview: null, election, awaitingResult }
})

export async function generateMetadata({ params }: Props) {
    const { year } = await params
    const { election, preview, awaitingResult } = await loadElection(year)
    const winner = election?.winner?.name
    const title = preview
        ? `Year ${year} Mayor Election Preview | Hypixel SkyBlock`
        : winner
          ? `${winner} won the Year ${year} mayor election | Hypixel SkyBlock`
          : `Year ${year} Mayor Election | Hypixel SkyBlock`
    const description = preview
        ? `Preview the Hypixel SkyBlock Year ${year} election, its ballot, vote standings and inauguration time.`
        : winner
          ? `${winner} won the Hypixel SkyBlock Year ${year} election. See the term dates, mayor perks and recorded ballot for this year.`
          : `Election results, candidates and mayor perks for Hypixel SkyBlock Year ${year}.`
    const metadata = getHeadMetadata(title, description, undefined, [], title, getCanonicalUrl(`/mayor/${year}`))
    return election || preview || awaitingResult ? metadata : { ...metadata, robots: { index: false, follow: true } }
}

export default async function ElectionYearPage({ params }: Props) {
    const { year } = await params
    const { activeYear, preview, election, awaitingResult } = await loadElection(year)
    const history = await loadHistory()
    // The archive is newest first and can have gaps.
    const yearNumber = Number(year)
    const previous = history?.find(record => record.electionYear < yearNumber)
    const previousYear = preview ? activeYear - 1 : previous?.electionYear
    const next = history?.findLast(record => record.electionYear > yearNumber)
    const nextYear = next?.electionYear ?? (yearNumber === activeYear - 1 ? activeYear : yearNumber < activeYear - 1 && history?.length ? activeYear - 1 : null)
    return (
        <>
            <h1>Year {year} mayor election</h1>
            <nav aria-label="Adjacent elections" className={styles.nav}>
                {previousYear && (
                    <Link href={`/mayor/${previousYear}`}>
                        ← Previous election · Year {previousYear}
                        {previous?.electionYear === previousYear && previous.winner && ` · ${previous.winner.name}`}
                    </Link>
                )}
                {nextYear && (
                    <Link href={`/mayor/${nextYear}`}>
                        Next election · Year {nextYear}
                        {next?.winner ? ` · ${next.winner.name}` : nextYear === activeYear ? ' preview' : ''} →
                    </Link>
                )}
            </nav>
            {preview ? (
                <ElectionPreview overview={preview} />
            ) : (
                <>
                    {awaitingResult && (
                        <p className="lead mt-3">
                            Voting has closed. Waiting for the official result.
                            <ElectionRefresh poll />
                        </p>
                    )}
                    {election ? (
                        <ElectionResult year={year} election={election} awaitingResult={awaitingResult} />
                    ) : (
                        !awaitingResult && <p>The Year {year} record is temporarily unavailable.</p>
                    )}
                </>
            )}
            <Link href="/mayor/all">Browse all recorded elections</Link>
        </>
    )
}

function ElectionPreview({ overview }: { overview: MayorElectionOverview }) {
    const { schedule, next, candidates, ballotUpdatedAt } = overview
    return (
        <section className={styles.section}>
            <h2>Election preview</h2>
            <ElectionRefresh poll={schedule.isOpen} boundary={schedule.isOpen ? schedule.closesAt : schedule.opensAt} />
            {schedule.isOpen ? (
                next ? (
                    <p>
                        <strong>{next.name}</strong> leads with {next.voteShare.toLocaleString('en-US', { style: 'percent', maximumFractionDigits: 1 })} of the
                        public vote.
                    </p>
                ) : (
                    <p>Voting is open. No clear leader is available from the public tally.</p>
                )
            ) : (
                <p>
                    Voting opens <ElectionTime timestamp={schedule.opensAt} />.
                </p>
            )}
            <p>
                Polls close and the next mayor takes office <ElectionTime timestamp={schedule.inaugurationAt} />.
            </p>
            {candidates.length > 0 && (
                <>
                    <h3>Candidates</h3>
                    {ballotUpdatedAt !== null && (
                        <p>
                            Public tally updated <ElectionTime timestamp={ballotUpdatedAt} />.
                        </p>
                    )}
                    <ElectionCandidates candidates={candidates} />
                </>
            )}
        </section>
    )
}

function ElectionResult({ year, election, awaitingResult }: { year: string; election: MayorElectionRecord; awaitingResult: boolean }) {
    return (
        <>
            <p className="lead">
                {election.winner ? (
                    <>
                        <strong>{election.winner.name}</strong> won the Hypixel SkyBlock Year {year} election.
                    </>
                ) : (
                    !awaitingResult && 'The archive has no recorded winner for this election.'
                )}
            </p>
            <dl className={styles.schedule}>
                <div>
                    <dt>Term starts</dt>
                    <dd>{election.startsAt === null ? 'Date unavailable' : <ElectionTime timestamp={election.startsAt} />}</dd>
                </div>
                <div>
                    <dt>Term ends</dt>
                    <dd>{election.endsAt === null ? 'Date unavailable' : <ElectionTime timestamp={election.endsAt} />}</dd>
                </div>
            </dl>
            {election.winner && (
                <section className={styles.section}>
                    <h2>{election.winner.name}’s mayor perks</h2>
                    <ElectionPerks perks={election.winner.perks} />
                    {election.winner.minister && (
                        <>
                            <h3 className="h5 mt-3">Minister · {election.winner.minister.name}</h3>
                            {election.winner.minister.perk && <ElectionPerks perks={[election.winner.minister.perk]} />}
                        </>
                    )}
                </section>
            )}
            <section className={styles.section}>
                <h2>Election candidates</h2>
                {election.candidates.length ? (
                    <ElectionCandidates candidates={election.candidates} />
                ) : (
                    <p>Candidate details were not recorded for this election.</p>
                )}
            </section>
        </>
    )
}
