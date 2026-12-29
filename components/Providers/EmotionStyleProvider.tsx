'use client'
import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import { useServerInsertedHTML } from 'next/navigation'
import { ReactNode, useState } from 'react'

/**
 * Collects the styles of the MUI icons during server rendering and lets Next.js insert them outside of the React tree.
 * By default Emotion renders a <style> next to each icon and moves those into the head once, when its script loads.
 * If that happens before the whole HTML has arrived, the later ones stay and break the hydration (React #418).
 * react-pro-sidebar bundles its own Emotion, so the styles of the sidebar stay inline.
 */
export function EmotionStyleProvider({ children }: { children: ReactNode }) {
    const [{ cache, takeNewStyles }] = useState(createStyleRegistry)

    useServerInsertedHTML(() => {
        const styles = takeNewStyles()
        if (styles.length === 0) return null
        return (
            <style
                data-emotion={`${cache.key} ${styles.map(([name]) => name).join(' ')}`}
                dangerouslySetInnerHTML={{ __html: styles.map(([, css]) => css).join('') }}
            />
        )
    })

    return <CacheProvider value={cache}>{children}</CacheProvider>
}

function createStyleRegistry() {
    const cache = createCache({ key: 'css' })
    // makes Emotion keep the CSS in `cache.inserted` on the server instead of rendering it inline
    cache.compat = true
    const taken = new Set<string>()

    // called for every streamed part of the page, each style is only sent once
    function takeNewStyles() {
        const styles = Object.entries(cache.inserted).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && !taken.has(entry[0]))
        styles.forEach(([name]) => taken.add(name))
        return styles
    }

    return { cache, takeNewStyles }
}
