'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import NitroAdSlot from './NitroAdSlot'
import { RAIL_CONTENT_SELECTOR, getFreeRightWidth, getRailAdConfig, getRailSlotId, getRailTier, RailTier } from '../../utils/RailAdLayout'

function getContentElements(): Element[] {
    return Array.from(document.querySelectorAll(RAIL_CONTENT_SELECTOR))
}

/** the right edges of the page content (without its padding) */
function measureContentRightEdges(): number[] {
    return getContentElements()
        .map(element => {
            const rect = element.getBoundingClientRect()
            if (rect.width === 0) return null
            return rect.right - (parseFloat(getComputedStyle(element).paddingRight) || 0)
        })
        .filter((right): right is number => right !== null)
}

function measureRailTier(): RailTier {
    const freeWidth = getFreeRightWidth(document.documentElement.clientWidth, measureContentRightEdges())
    return getRailTier(freeWidth)
}

/** calls update when the body or a measured content element changes its size (content that loads later, layout switches) */
function observeLayoutChanges(update: () => void): ResizeObserver | null {
    if (typeof ResizeObserver === 'undefined') return null
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    getContentElements().forEach(element => observer.observe(element))
    return observer
}

/** re-measures when the window is resized or another page (with another layout) is shown */
function useRailTier(): RailTier {
    const pathname = usePathname()
    const [tier, setTier] = useState<RailTier>('none')

    useEffect(() => {
        let frame = 0
        const update = () => {
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(() => setTier(measureRailTier()))
        }
        update()
        window.addEventListener('resize', update)
        const observer = observeLayoutChanges(update)
        return () => {
            observer?.disconnect()
            cancelAnimationFrame(frame)
            window.removeEventListener('resize', update)
        }
    }, [pathname])

    return tier
}

export default function NitroRailAd() {
    const tier = useRailTier()

    if (tier === 'none') {
        return null
    }

    // Nitro fixes the sizes when it creates the ad, so another tier creates another slot
    return <NitroAdSlot key={tier} slotId={getRailSlotId(tier)} config={getRailAdConfig(tier)} />
}
