'use client'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import AccountIcon from '@mui/icons-material/AccountCircle'
import ChatIcon from '@mui/icons-material/Chat'
import DownloadIcon from '@mui/icons-material/Download'
import HomeIcon from '@mui/icons-material/Home'
import MenuIcon from '@mui/icons-material/Menu'
import NotificationIcon from '@mui/icons-material/NotificationsOutlined'
import PolicyIcon from '@mui/icons-material/Policy'
import ShareIcon from '@mui/icons-material/ShareOutlined'
import StorefrontIcon from '@mui/icons-material/Storefront'
import PaidIcon from '@mui/icons-material/Paid'
import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { Menu, MenuItem, Sidebar } from 'react-pro-sidebar'
import { useReferralRewardsEligibility } from '../../utils/Hooks'
import CancelContractLink from '../Legal/CancelContractLink'
import WithdrawContractLink from '../Legal/WithdrawContractLink'
import { useBottomOverlayHeight } from '../../hooks/useBottomOverlayHeight'
import styles from './NavBar.module.css'
import { ShowChart } from '@mui/icons-material'

let resizePromise: NodeJS.Timeout | null = null

interface Props {
    hamburgerIconStyle?: React.CSSProperties
}

function NavBar(props: Props) {
    const [isWideOpen, setIsWideOpen] = useState(false)
    const [isHovering, setIsHovering] = useState(false)
    const [isSmall, setIsSmall] = useState(false)
    const isReferralEligible = useReferralRewardsEligibility()
    // the cookie banner and the anchor ad cover the bottom of the window, the sidebar's cancellation link stays above them
    const coveredHeight = useBottomOverlayHeight()

    const collapsed = isSmall ? false : !isWideOpen && !isHovering

    useEffect(() => {
        setIsSmall(window.innerWidth < 1500)

        window.addEventListener('resize', resizeHandler)

        return () => {
            window.removeEventListener('resize', resizeHandler)
        }
    }, [])

    useEffect(() => {
        if (isWideOpen) {
            document.addEventListener('click', outsideClickHandler, true)
        }

        return () => {
            document.removeEventListener('click', outsideClickHandler, true)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isWideOpen])

    function outsideClickHandler(evt: MouseEvent) {
        const flyoutEl = document.getElementById('navBar')
        const hamburgerEl = document.getElementById('hamburgerIcon')
        const targetEl = evt.target
        if (targetEl instanceof Node && (flyoutEl?.contains(targetEl) || hamburgerEl?.contains(targetEl))) {
            return
        }

        if (isWideOpen) {
            if (isSmall) {
                const el = document.getElementById('pro-sidebar')
                el?.classList.add(styles.navClosing)
                el?.classList.remove(styles.navOpen)
                setTimeout(() => {
                    setIsWideOpen(false)
                    el?.classList.remove(styles.navClosing)
                }, 500)
            } else {
                setIsWideOpen(false)
            }
        }
    }

    function onMouseMove() {
        setIsHovering(true)
    }

    function onMouseOut() {
        setIsHovering(false)
    }

    function resizeHandler() {
        if (resizePromise) {
            return
        }
        resizePromise = setTimeout(() => {
            setIsWideOpen(false)
            setIsSmall(window.innerWidth < 1500)
            resizePromise = null
            const el = document.getElementById('pro-sidebar')
            if (el) {
                el.style.left = '0px'
            }
        }, 500)
    }

    function onHamburgerClick() {
        if (isSmall && !isWideOpen) {
            const el = document.getElementById('pro-sidebar')
            if (el) {
                el.hidden = false
                el.style.left = '-270px'
                setTimeout(() => {
                    if (el) {
                        el.classList.add(styles.navOpen)
                    }
                })
                setTimeout(() => {
                    setIsWideOpen(true)
                }, 500)
            }
        } else {
            setIsWideOpen(!isWideOpen)
        }
    }

    return (
        <span>
            <aside className={styles.navBar} id="navBar" onMouseEnter={onMouseMove} onMouseLeave={onMouseOut}>
                <Sidebar id="pro-sidebar" hidden={isSmall && !isWideOpen} backgroundColor="#1d1d1d" collapsed={collapsed}>
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <div>
                            <div className={styles.logo}>
                                <Image src="/logo512.png" alt="Logo" width={40} height={40} style={{ translate: '-5px' }} /> {!collapsed ? 'SkyCofl' : ''}
                            </div>
                        </div>
                        <hr />
                        <Menu>
                            <MenuItem className={styles.menuItem} component={<Link href={'/'} />} icon={<HomeIcon />}>
                                Home
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/flips'} />} icon={<ShowChart />}>
                                Flipping hub
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/flipper'} />} icon={<StorefrontIcon />}>
                                Auction Flipper
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/tasks'} />} icon={<PaidIcon />}>
                                Money Making
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/account'} />} icon={<AccountIcon />}>
                                Account
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/subscriptions'} />} icon={<NotificationIcon />}>
                                Notifier
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/premium'} />} icon={<AccountBalanceIcon />}>
                                Premium / Shop
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/mod'} />} icon={<DownloadIcon />}>
                                Mod
                            </MenuItem>
                            {isReferralEligible ? (
                                <MenuItem className={styles.menuItem} component={<Link href={'/ref'} />} icon={<ShareIcon />}>
                                    Referral
                                </MenuItem>
                            ) : null}
                            <MenuItem className={styles.menuItem} component={<Link href={'/about'} />} icon={<PolicyIcon />}>
                                Links / Legal
                            </MenuItem>
                            <MenuItem className={styles.menuItem} component={<Link href={'/wiki'} />} icon={<ChatIcon />}>
                                Wiki
                            </MenuItem>
                            <MenuItem
                                className={styles.menuItem}
                                component={<Link href={'https://discord.gg/wvKXfTgCfb'} target="_blank" />}
                                rel="noreferrer"
                                icon={<Image src="/discord_icon.svg" alt="Discord icon" height={24} width={32} />}
                            >
                                Discord
                            </MenuItem>
                        </Menu>
                        {/* like YouTube's sidebar: the cancellation link is at hand in the menu, mainly for phones */}
                        {!collapsed ? (
                            <div className={styles.cancelContract} style={{ paddingBottom: 24 + coveredHeight }}>
                                <CancelContractLink className={styles.cancelContractLink} />
                                <WithdrawContractLink className={styles.withdrawContractLink} />
                            </div>
                        ) : null}
                    </div>
                </Sidebar>
            </aside>
            {isSmall ? (
                <button
                    type="button"
                    aria-label="Navigation menu"
                    aria-expanded={isWideOpen}
                    aria-controls="pro-sidebar"
                    onClick={onHamburgerClick}
                    className={styles.hamburgerIcon}
                    id="hamburgerIcon"
                    style={props.hamburgerIconStyle}
                >
                    <MenuIcon fontSize="large" />
                </button>
            ) : (
                ''
            )}
        </span>
    )
}

export default NavBar
