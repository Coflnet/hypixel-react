import { atobUnicode } from './Base64Utils'

const EXPIRY_MARGIN_MS = 10000

/** whether a login token (a JWT) expires more than 10 seconds from now; throws if the token can't be parsed */
export function isTokenUnexpired(token: string): boolean {
    const details = JSON.parse(atobUnicode(token.split('.')[1]))
    return parseInt(details.exp) * 1000 - EXPIRY_MARGIN_MS > Date.now()
}

/**
 * whether a stored token is one GoogleSignIn logs in with on mount. With an expired or unreadable token it
 * only shows its "Sign in" button, so a page must not wait for that login.
 */
export function isUsableStoredToken(token?: string | null): boolean {
    if (!token || token === 'null') return false
    try {
        return isTokenUnexpired(token)
    } catch {
        return false
    }
}

/** For comparing browser sessions only. The API verifies credentials. */
export function userFromToken(token: string) {
    try {
        const claims = JSON.parse(atobUnicode(token.split('.')[1]))
        return String(claims.email ?? claims.sub ?? '').toLowerCase()
    } catch {
        return ''
    }
}
