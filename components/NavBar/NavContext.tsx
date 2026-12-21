'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'

interface NavContextValue {
    isOpen: boolean
    setIsOpen: (isOpen: boolean) => void
}

const NavContext = createContext<NavContextValue>({ isOpen: false, setIsOpen: () => {} })

/** whether the sidebar is opened over the page; it only matters below 1200px, above that it is always visible */
export function NavProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false)
    return <NavContext.Provider value={{ isOpen, setIsOpen }}>{children}</NavContext.Provider>
}

export function useNav() {
    return useContext(NavContext)
}
