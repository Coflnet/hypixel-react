import type { Metadata } from 'next'
import Link from 'next/link'
import { Container } from 'react-bootstrap'
import { Advisor } from '../../components/Advisor/Advisor'
import { AdvisorIntro } from '../../components/Advisor/AdvisorIntro'
import NavBar from '../../components/NavBar/NavBar'
import { getCanonicalUrl, getHeadMetadata } from '../../utils/SSRUtils'

const TITLE = 'SkyBlock Advisor – What to Do Next for Profit'

export const metadata: Metadata = getHeadMetadata(
    TITLE,
    'Find out what to do next in Hypixel SkyBlock. The SkyCofl advisor ranks money making methods, Forge, Kat, minions, Bazaar slots and upgrades for your own player.',
    undefined,
    ['skyblock advisor', 'what to do in skyblock', 'skyblock money making', 'skyblock profit', 'coins per hour', 'skycofl optimize'],
    TITLE,
    getCanonicalUrl('/advisor')
)

export default function Page() {
    return (
        <Container>
            <NavBar />
            <main className="pb-4">
                <Link href="/tasks">← Money making methods</Link>
                <h1 className="mt-2">SkyBlock Advisor</h1>
                <p className="lead">See what to collect, start, or work on next in SkyBlock.</p>
                <Advisor signedOutInfo={<AdvisorIntro />} />
            </main>
        </Container>
    )
}
