import Link from 'next/link'
import { ElectionClock } from '../../components/Mayor/ElectionTime'
import Search from '../../components/Search/Search'
import styles from './Mayor.module.css'

export default function MayorLayout({ children }: { children: React.ReactNode }) {
    return (
        <main className={styles.page} data-rail-content>
            <header className={styles.header}>
                <Search hideOptions />
                <nav aria-label="Mayor pages" className={styles.nav}>
                    <Link href="/mayor">Election tracker</Link>
                    <Link href="/mayor/all">Election history</Link>
                    <Link href="/mayor#mayor-market-items">Affected items</Link>
                    <Link href="/mayor#mayor-flips">Mayor flips</Link>
                </nav>
            </header>
            <ElectionClock initialNow={Date.now()}>{children}</ElectionClock>
        </main>
    )
}
