'use client'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import AccountIcon from '@mui/icons-material/AccountCircle'
import ChatIcon from '@mui/icons-material/Chat'
import DownloadIcon from '@mui/icons-material/Download'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import HandymanIcon from '@mui/icons-material/Handyman'
import HomeIcon from '@mui/icons-material/Home'
import NotificationIcon from '@mui/icons-material/NotificationsOutlined'
import PaidIcon from '@mui/icons-material/Paid'
import PolicyIcon from '@mui/icons-material/Policy'
import ShareIcon from '@mui/icons-material/ShareOutlined'
import ShowChartIcon from '@mui/icons-material/ShowChart'
import StorefrontIcon from '@mui/icons-material/Storefront'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'
import { useReferralRewardsEligibility } from '../../utils/Hooks'
import { useBottomOverlayHeight } from '../../hooks/useBottomOverlayHeight'
import CancelContractLink from '../Legal/CancelContractLink'
import WithdrawContractLink from '../Legal/WithdrawContractLink'
import { useNav } from './NavContext'
import styles from './Sidebar.module.css'

const FLIP_PAGES: [string, string][] = [
    ['/flips', 'Overview'],
    ['/bazaar', 'Bazaar Flips'],
    ['/premiumBazaar', 'Premium Bazaar Flips'],
    ['/crafts', 'Craft Flips'],
    ['/forge', 'Forge Flips'],
    ['/kat', 'Kat Flips'],
    ['/fusion', 'Fusion Flips'],
    ['/attributeFlips', 'Attribute Flips'],
    ['/bookFlips', 'Book Flips'],
    ['/npc', 'NPC Flips'],
    ['/reverseNpc', 'Reverse NPC Flips']
]

const TOOL_PAGES: [string, string][] = [
    ['/auctions', 'Auction Explorer'],
    ['/topMovers', 'Top Movers'],
    ['/mayor', 'Mayor Elections'],
    ['/lowSupply', 'Low Supply Items'],
    ['/recentFlips', 'Recent Flips'],
    ['/profitLeaderboard', 'Profit Leaderboard'],
    ['/trade', 'Trades'],
    ['/minions', 'Minion Calculator']
]

function NavLink({ href, icon, children }: { href: string; icon?: ReactNode; children: ReactNode }) {
    const isCurrent = usePathname() === href
    return (
        <Link href={href} className={styles.link} aria-current={isCurrent ? 'page' : undefined}>
            {icon}
            {children}
        </Link>
    )
}

function NavGroup({ label, icon, pages }: { label: string; icon: ReactNode; pages: [string, string][] }) {
    const pathname = usePathname()
    return (
        // the key opens the group again when a page inside of it is visited
        <details key={String(pages.some(([href]) => href === pathname))} open={pages.some(([href]) => href === pathname)}>
            <summary className={styles.link}>
                {icon}
                {label}
                <ExpandMoreIcon className={styles.arrow} />
            </summary>
            <div className={styles.subLinks}>
                {pages.map(([href, name]) => (
                    <NavLink key={href} href={href}>
                        {name}
                    </NavLink>
                ))}
            </div>
        </details>
    )
}

export default function Sidebar() {
    const { isOpen, setIsOpen } = useNav()
    const pathname = usePathname()
    const isReferralEligible = useReferralRewardsEligibility()
    // the cookie banner and the anchor ad cover the bottom of the window, the contract links stay above them
    const coveredHeight = useBottomOverlayHeight()

    useEffect(() => {
        setIsOpen(false)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname])

    useEffect(() => {
        if (!isOpen) {
            return
        }
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false)
                document.getElementById('hamburgerIcon')?.focus()
            }
        }
        document.addEventListener('keydown', closeOnEscape)
        return () => document.removeEventListener('keydown', closeOnEscape)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen])

    return (
        <>
            {isOpen ? <div className={styles.backdrop} onClick={() => setIsOpen(false)} /> : null}
            <aside id="pro-sidebar" className={isOpen ? `${styles.sidebar} ${styles.open}` : styles.sidebar}>
                <Link href="/" className={styles.logo}>
                    <Image src="/logo512.png" alt="" width={36} height={36} /> SkyCofl
                </Link>
                <nav aria-label="Main" className={styles.links}>
                    <NavLink href="/" icon={<HomeIcon />}>
                        Home
                    </NavLink>
                    <NavGroup label="Flipping hub" icon={<ShowChartIcon />} pages={FLIP_PAGES} />
                    <NavLink href="/flipper" icon={<StorefrontIcon />}>
                        Auction Flipper
                    </NavLink>
                    <NavLink href="/tasks" icon={<PaidIcon />}>
                        Money Making
                    </NavLink>
                    <NavGroup label="More Tools" icon={<HandymanIcon />} pages={TOOL_PAGES} />
                    <NavLink href="/account" icon={<AccountIcon />}>
                        Account
                    </NavLink>
                    <NavLink href="/subscriptions" icon={<NotificationIcon />}>
                        Notifier
                    </NavLink>
                    <NavLink href="/premium" icon={<AccountBalanceIcon />}>
                        Premium / Shop
                    </NavLink>
                    <NavLink href="/mod" icon={<DownloadIcon />}>
                        Mod
                    </NavLink>
                    {isReferralEligible ? (
                        <NavLink href="/ref" icon={<ShareIcon />}>
                            Referral
                        </NavLink>
                    ) : null}
                    <NavLink href="/about" icon={<PolicyIcon />}>
                        Links / Legal
                    </NavLink>
                    <NavLink href="/wiki" icon={<ChatIcon />}>
                        Wiki
                    </NavLink>
                    <a href="https://discord.gg/wvKXfTgCfb" target="_blank" rel="noreferrer" className={styles.link}>
                        <Image src="/discord_icon.svg" alt="" height={22} width={22} />
                        Discord
                    </a>
                </nav>
                {/* like YouTube's sidebar: the contract links are at hand in the menu, mainly for phones */}
                <div className={styles.legal} style={{ paddingBottom: 16 + coveredHeight }}>
                    <CancelContractLink className={styles.legalLink} />
                    <WithdrawContractLink className={styles.legalLink} />
                </div>
            </aside>
        </>
    )
}
