import { toast } from 'react-toastify'

const SIGNED_OUT_NOTICE_KEY = 'showSignedOutNotice'
// Only these replies are about the token itself. Anything else (lost connection, "unknown", ...) can be temporary.
const REFUSED_TOKEN_SLUGS = ['invalid_token', 'user_not_found']

/** whether the server refused the login token for good, so sending it again can't succeed */
export function isRefusedTokenError(error: any): boolean {
    return REFUSED_TOKEN_SLUGS.includes(error?.slug)
}

export function showSignedOutNotice(): void {
    toast.warn('Your login is no longer valid. Please sign in again.', { toastId: SIGNED_OUT_NOTICE_KEY, autoClose: 20000 })
}

/** shows the notice after the next page load of this tab, for a sign-out that reloads the page */
export function requestSignedOutNotice(): void {
    sessionStorage.setItem(SIGNED_OUT_NOTICE_KEY, '1')
}

export function showRequestedSignedOutNotice(): void {
    if (sessionStorage.getItem(SIGNED_OUT_NOTICE_KEY) === null) return
    sessionStorage.removeItem(SIGNED_OUT_NOTICE_KEY)
    showSignedOutNotice()
}
