import { cache } from 'react'
import Link from 'next/link'
import { getMayorElectionOverview } from '../../api/MayorElectionApi'
import { ElectionCandidates, ElectionPerks } from '../../components/Mayor/ElectionDetails'
import MayorMarketItems from '../../components/Mayor/MayorMarketItems'
import MayorFlips from '../../components/MayorFlips'
import ElectionTime from '../../components/Mayor/ElectionTime'
import { getCanonicalUrl, getHeadMetadata } from '../../utils/SSRUtils'
import styles from './Mayor.module.css'

export const revalidate = 0
const loadOverview = cache(getMayorElectionOverview)

export async function generateMetadata() {
    const { current, last, next } = await loadOverview()
    const title = current ? `${current.name} is the current Hypixel SkyBlock mayor | Election tracker` : 'Hypixel SkyBlock Mayor Election Tracker'
    const description = [
        current && `${current.name} is in office.`,
        last && `${last.name} served last.`,
        next && `${next.name} leads the next mayor election.`,
        'See voting times, active perks and items to watch before the next mayor takes office.'
    ]
        .filter(Boolean)
        .join(' ')
    return getHeadMetadata(title, description, undefined, ['current mayor', 'next mayor', 'mayor election', 'mayor flips'], title, getCanonicalUrl('/mayor'))
}

export default async function MayorPage() {
    const { current, last, next, schedule, candidates, ballotUpdatedAt } = await loadOverview()
    const minister = current?.minister
    return (
        <>
            <h1>Hypixel SkyBlock mayor elections</h1>
            <div className={styles.cards}>
                <section className={styles.card}>
                    <h2>Current mayor</h2>
                    <p className={styles.name}>{current?.name ?? 'Awaiting results'}</p>
                    {current?.electionYear ? (
                        <Link href={`/mayor/${current.electionYear}`}>Year {current.electionYear} election result</Link>
                    ) : (
                        !current && <p className={styles.muted}>The current officeholder could not be verified.</p>
                    )}
                    {minister && <p className="mt-2">Minister · {minister.name}</p>}
                </section>
                <section className={styles.card}>
                    <h2>Next mayor</h2>
                    <p className={styles.name}>{next?.name ?? 'Undecided'}</p>
                    <p className={styles.muted}>
                        {next
                            ? `Leading with ${next.voteShare.toLocaleString('en-US', { style: 'percent', maximumFractionDigits: 1 })} of the public vote. The result can change before polls close.`
                            : schedule.isOpen
                              ? 'Voting is open. No clear leader is available from the public tally.'
                              : 'Voting for the next term has yet to open.'}
                    </p>
                    <Link href={`/mayor/${schedule.electionYear}`}>Year {schedule.electionYear} election preview</Link>
                </section>
                <section className={styles.card}>
                    <h2>Previous mayor</h2>
                    <p className={styles.name}>{last?.name ?? 'Record unavailable'}</p>
                    {last && (
                        <p className={styles.muted}>
                            Left office <ElectionTime timestamp={last.endsAt ?? current?.startsAt ?? schedule.lastClosedAt} />
                        </p>
                    )}
                    {last?.electionYear ? (
                        <Link href={`/mayor/${last.electionYear}`}>Year {last.electionYear} election result</Link>
                    ) : (
                        <Link href="/mayor/all">Browse election history</Link>
                    )}
                </section>
            </div>

            <section className={styles.section} aria-labelledby="schedule">
                <h2 id="schedule">Year {schedule.electionYear} election schedule</h2>
                <p>{schedule.isOpen ? 'Voting is open' : 'Voting is closed'} at the Election Room in the Community Center.</p>
                <dl className={styles.schedule}>
                    <div>
                        <dt>Last election closed</dt>
                        <dd>
                            <ElectionTime timestamp={schedule.lastClosedAt} />
                        </dd>
                    </div>
                    {schedule.isOpen && (
                        <div>
                            <dt>Current election opened</dt>
                            <dd>
                                <ElectionTime timestamp={schedule.opensAt} />
                            </dd>
                        </div>
                    )}
                    {!schedule.isOpen && (
                        <div>
                            <dt>Next election opens</dt>
                            <dd>
                                <ElectionTime timestamp={schedule.nextOpensAt} />
                            </dd>
                        </div>
                    )}
                    <div>
                        <dt>Voting closes · next mayor takes office</dt>
                        <dd>
                            <ElectionTime timestamp={schedule.inaugurationAt} />
                        </dd>
                    </div>
                    {schedule.isOpen && (
                        <div>
                            <dt>Next election opens · Year {schedule.electionYear + 1}</dt>
                            <dd>
                                <ElectionTime timestamp={schedule.nextOpensAt} />
                            </dd>
                        </div>
                    )}
                </dl>
                <small className={styles.muted}>
                    Scheduled times follow the SkyBlock calendar. <a href="https://hypixelskyblock.minecraft.wiki/w/Mayor_Election">Election rules</a>
                </small>
            </section>

            {current && (
                <section className={styles.section}>
                    <h2>{current.name}’s active perks</h2>
                    <ElectionPerks perks={current.perks} />
                    {minister?.perk && (
                        <>
                            <h3 className="h5 mt-3">{minister.name}’s minister perk</h3>
                            <ElectionPerks perks={[minister.perk]} />
                        </>
                    )}
                </section>
            )}

            {candidates.length > 0 && (
                <section className={styles.section}>
                    <h2>Year {schedule.electionYear} candidates</h2>
                    {ballotUpdatedAt !== null && (
                        <p>
                            Public tally updated <ElectionTime timestamp={ballotUpdatedAt} />. Open a candidate to see their proposed perks.
                        </p>
                    )}
                    <ElectionCandidates candidates={candidates} />
                </section>
            )}

            <MayorMarketItems currentMayor={current} nextMayor={next} />

            <section id="mayor-flips" className={styles.section}>
                <h2>Mayor flips</h2>
                <MayorFlips />
            </section>
        </>
    )
}
