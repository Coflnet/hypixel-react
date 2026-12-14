'use client'
import { CSSProperties } from 'react'
import Link from 'next/link'
import CancelContractLink from '../Legal/CancelContractLink'
import WithdrawContractLink from '../Legal/WithdrawContractLink'
import { useBottomOverlayHeight } from '../../hooks/useBottomOverlayHeight'
import styles from './SiteFooter.module.css'

/**
 * The footer of every page; it links the feedback page and carries the legally required links to cancel contracts and to withdraw from them. The cookie banner and the anchor ad
 * are fixed at the bottom of the window, so the footer leaves room for them and the link can be scrolled above them.
 */
export default function SiteFooter() {
    const covered = useBottomOverlayHeight()
    const style = { '--bottom-overlay-height': `${covered}px` } as CSSProperties
    return (
        <footer className={styles.footer} style={style} data-testid="site-footer">
            <Link href="/feedback" className={styles.link} data-testid="feedback-link">
                Feedback
            </Link>
            <CancelContractLink className={styles.link} />
            <WithdrawContractLink className={styles.withdrawLink} />
        </footer>
    )
}
