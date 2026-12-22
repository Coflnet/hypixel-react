import { useSyncExternalStore } from 'react'
import { CUSTOM_EVENTS } from '../api/ApiTypes.d'
import { SOCKET_STATE_CHANGED } from '../api/WebsocketHelper'
import { getGoogleToken } from '../api/NotificationApi'

// Logins notify the current document. Remembered credentials also change in other tabs.
function subscribe(callback: () => void): () => void {
    window.addEventListener('storage', callback)
    window.addEventListener('pageshow', callback)
    window.addEventListener(SOCKET_STATE_CHANGED, callback)
    document.addEventListener(CUSTOM_EVENTS.GOOGLE_LOGIN, callback)
    return () => {
        window.removeEventListener('storage', callback)
        window.removeEventListener('pageshow', callback)
        window.removeEventListener(SOCKET_STATE_CHANGED, callback)
        document.removeEventListener(CUSTOM_EVENTS.GOOGLE_LOGIN, callback)
    }
}

function getServerSnapshot(): string | null {
    return null
}

/** The current Google auth token (session/local storage), reactively updated after a login completes. */
export function useGoogleToken(getSnapshot = getGoogleToken): string | null {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
