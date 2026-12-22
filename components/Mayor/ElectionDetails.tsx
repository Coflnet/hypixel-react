import type { MayorCandidate, MayorPerk } from '../../utils/MayorElectionUtils'
import styles from '../../app/mayor/Mayor.module.css'

export function ElectionPerks({ perks }: { perks: MayorPerk[] }) {
    return perks.length > 0 ? (
        <dl className={`${styles.perks} skyblock-text`}>
            {perks.map(perk => (
                <div key={perk.name}>
                    <dt>{perk.name}</dt>
                    {perk.description && <dd>{perk.description}</dd>}
                </div>
            ))}
        </dl>
    ) : (
        <p className={styles.muted}>Perk details are unavailable.</p>
    )
}

export function ElectionCandidates({ candidates }: { candidates: MayorCandidate[] }) {
    const standings = [...candidates].sort((a, b) => (b.votes ?? -1) - (a.votes ?? -1))
    return (
        <ul className={styles.candidates}>
            {standings.map(candidate => (
                <li key={candidate.name}>
                    <details>
                        <summary>
                            <strong>{candidate.name}</strong>
                            {candidate.votes !== null && <> · {candidate.votes.toLocaleString('en-US')} votes</>}
                        </summary>
                        <ElectionPerks perks={candidate.perks} />
                    </details>
                </li>
            ))}
        </ul>
    )
}
