'use client'
import MenuIcon from '@mui/icons-material/Menu'
import { useNav } from './NavContext'
import styles from './NavBar.module.css'

/** the button that opens the sidebar on phones and small windows */
export default function NavBar() {
    const { isOpen, setIsOpen } = useNav()
    return (
        <button
            type="button"
            aria-label="Navigation menu"
            aria-expanded={isOpen}
            aria-controls="pro-sidebar"
            onClick={() => setIsOpen(!isOpen)}
            className={styles.hamburgerIcon}
            id="hamburgerIcon"
        >
            <MenuIcon />
        </button>
    )
}
