// Seconds of the slow specs on the GitHub runner. An outdated number only costs balance, never coverage.
export const SPEC_SECONDS = {
    'premium-direct-checkout.cy.ts': 109,
    'premium-slot-packages.cy.ts': 72,
    'premium-page.cy.ts': 66,
    'account-active-subscription.cy.ts': 54,
    'flipper-recovery.cy.ts': 52,
    'premium-slots.cy.ts': 45,
    'advisor.cy.ts': 29,
    'bazaar-snapshot-recovery.cy.ts': 27,
    'account-extend-subscription.cy.ts': 24,
    'account-switch-term.cy.ts': 24,
    'year-view.cy.ts': 20,
    'terms-acceptance.cy.ts': 19,
    'archive-premium.cy.ts': 18,
    'search.cy.ts': 16,
    'market-analysis.cy.ts': 14,
    'payment-success.cy.ts': 14,
    'task-setups.cy.ts': 13
}
const DEFAULT_SECONDS = 5

export function specSeconds(spec) {
    return SPEC_SECONDS[spec.split('/').pop()] ?? DEFAULT_SECONDS
}

// Greedy: the longest item left goes to the shard with the least work. The order and the ties are fixed,
// so every runner computes the same split on its own.
function assign(items, shards) {
    const longestFirst = [...items].sort((a, b) => specSeconds(b.spec) - specSeconds(a.spec) || a.run - b.run || (a.spec < b.spec ? -1 : 1))
    for (const { spec, run } of longestFirst) {
        const shard = shards.reduce((least, candidate) => (candidate.seconds < least.seconds ? candidate : least))
        shard.runs[run].push(spec)
        shard.seconds += specSeconds(spec)
    }
}

// Per shard: `runs[0]` are its specs of the full pass, `runs[n]` those of the n-th burn-in repeat.
// The full pass is split first and only by the spec files, so it stays complete even if a runner sees other changed specs.
export function distributeSpecs(specs, burnInSpecs, burnInRuns, shardCount) {
    const shards = Array.from({ length: shardCount }, () => ({ seconds: 0, runs: Array.from({ length: burnInRuns + 1 }, () => []) }))
    const repeats = Array.from({ length: burnInRuns }, (_, index) => index + 1)
    assign(
        specs.map(spec => ({ spec, run: 0 })),
        shards
    )
    assign(
        repeats.flatMap(run => burnInSpecs.map(spec => ({ spec, run }))),
        shards
    )
    return shards
}
