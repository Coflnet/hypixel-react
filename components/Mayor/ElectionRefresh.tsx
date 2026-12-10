'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ElectionRefresh({ boundary, poll }: { boundary?: number; poll: boolean }) {
    const router = useRouter()
    useEffect(() => {
        const refresh = () => router.refresh()
        const timer = boundary === undefined ? undefined : window.setTimeout(refresh, Math.max(0, boundary - Date.now()))
        const interval = poll ? window.setInterval(refresh, 60_000) : undefined
        return () => {
            window.clearTimeout(timer)
            window.clearInterval(interval)
        }
    }, [router, boundary, poll])
    return null
}
