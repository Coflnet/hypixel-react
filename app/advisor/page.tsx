import type { Metadata } from 'next'
import Link from 'next/link'
import { Container } from 'react-bootstrap'
import { Advisor } from '../../components/Advisor/Advisor'
import NavBar from '../../components/NavBar/NavBar'

export const metadata: Metadata = {
    title: 'SkyBlock Advisor',
    description: 'Plan your next SkyBlock session with recommendations for your player.',
    robots: { index: false, follow: true }
}

export default function Page() {
    return (
        <Container>
            <NavBar />
            <main className="pb-4">
                <Link href="/tasks">← Money making methods</Link>
                <h1 className="mt-2">SkyBlock Advisor</h1>
                <p className="lead">See what to collect, start, or work on next in SkyBlock.</p>
                <Advisor />
            </main>
        </Container>
    )
}
