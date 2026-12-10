'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const localTime = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
})

const Clock = createContext({ now: 0, local: false })
const MINUTE = 60_000

export function ElectionClock({ initialNow, children }: { initialNow: number; children: ReactNode }) {
    const [browserNow, setBrowserNow] = useState<number | null>(null)
    useEffect(() => {
        const tick = () => setBrowserNow(Date.now())
        tick()
        const timer = window.setInterval(tick, MINUTE)
        return () => window.clearInterval(timer)
    }, [])
    return <Clock.Provider value={{ now: browserNow ?? initialNow, local: browserNow !== null }}>{children}</Clock.Provider>
}

function relativeTime(timestamp: number, now: number) {
    const minutes = Math.floor(Math.abs(timestamp - now) / MINUTE)
    if (minutes === 0) return timestamp > now ? 'in under a minute' : 'just now'

    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    let duration = `${minutes}m`
    if (days) duration = `${days}d ${hours % 24}h`
    else if (hours) duration = `${hours}h ${minutes % 60}m`
    return timestamp > now ? `in ${duration}` : `${duration} ago`
}

export default function ElectionTime({ timestamp }: { timestamp: number }) {
    const { now, local } = useContext(Clock)
    const iso = new Date(timestamp).toISOString()
    const utc = iso.slice(0, 16).replace('T', ' ') + ' UTC'
    return (
        <time dateTime={iso} title={utc}>
            {relativeTime(timestamp, now)} ({local ? localTime.format(timestamp) : utc})
        </time>
    )
}
