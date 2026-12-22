import type { CoflnetSkyMayorModelsModelElectionPeriod } from '../api/_generated/skyApi.schemas'
import { getMayorElectionSchedule } from '../utils/MayorElectionUtils'
import type { HypixelElectionResponse } from '../utils/MayorElectionUtils'

export function getMayorFixtures(now: number) {
    const schedule = getMayorElectionSchedule(now)
    const previousSchedule = getMayorElectionSchedule(schedule.lastClosedAt - 1)
    const diana = {
        name: 'Diana',
        perks: [{ name: '§dMythological Ritual', description: 'Find Griffin Burrows.', minister: false }],
        votes: 800
    }
    const marina = {
        name: 'Marina',
        perks: [
            { name: 'Fishing Festival', description: 'Catch sharks.', minister: false },
            { name: 'Double Trouble', description: 'Gain  Double Hook Chance.', minister: true }
        ],
        votes: 1200
    }
    const cole = {
        name: 'Cole',
        perks: [{ name: 'Mining Fiesta', description: 'Earn extra mining drops.', minister: true }],
        votes: 600
    }
    const minister = { name: 'Cole', perk: cole.perks[0] }
    const elections: CoflnetSkyMayorModelsModelElectionPeriod[] = [
        {
            year: previousSchedule.electionYear - 1,
            start: new Date(previousSchedule.lastClosedAt).toISOString(),
            end: new Date(schedule.lastClosedAt).toISOString(),
            winner: { ...marina, votes: 1500 },
            candidates: [cole, { ...marina, votes: 1500 }]
        },
        {
            year: schedule.electionYear - 1,
            start: new Date(schedule.lastClosedAt).toISOString(),
            end: new Date(schedule.inaugurationAt).toISOString(),
            winner: { ...diana, minister },
            candidates: [diana, cole]
        }
    ]
    const hypixel: HypixelElectionResponse = {
        success: true,
        lastUpdated: now,
        mayor: { ...diana, election: { year: schedule.electionYear - 1 }, minister },
        current: schedule.isOpen ? { year: schedule.electionYear, candidates: [cole, marina] } : undefined
    }

    return { schedule, elections, hypixel }
}
