// localStorage: set by "Don't show this again" (same key as the older opt-out checkbox, so earlier opt-outs still count)
export const HIDE_RELOAD_DIALOG_KEY = 'rememberHideReloadDialog'
// localStorage: when the reload feedback toast was last shown
export const RELOAD_DIALOG_LAST_SHOWN_KEY = 'reloadDialogLastShown'
// sessionStorage (per tab): when this tab was last reloaded
export const LAST_RELOAD_TIME_KEY = 'lastReloadTime'

/** a reload counts as a "quick" reload when the previous one happened less than this long ago */
export const QUICK_RELOAD_WINDOW_MS = 30_000
/** the feedback toast is shown at most once in this period (counted from when it was shown) */
export const RELOAD_DIALOG_COOLDOWN_MS = 48 * 60 * 60 * 1000
/** how long the feedback toast stays before it closes on its own */
export const RELOAD_TOAST_DURATION_MS = 5000
export const RELOAD_TOAST_TEXT = 'Reloading to get fresh data? Tell us why'
export const RELOAD_TOAST_BUTTON_LABEL = 'Give feedback'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

/** the user never wants to be asked why they reloaded again; the feedback page stays available */
export function hideReloadDialogPermanently(local: KeyValueStorage) {
    try {
        local.setItem(HIDE_RELOAD_DIALOG_KEY, 'true')
    } catch {}
}

export function isReloadDialogHidden(local: KeyValueStorage): boolean {
    try {
        return local.getItem(HIDE_RELOAD_DIALOG_KEY) === 'true'
    } catch {
        return true
    }
}

/**
 * Records this page load and tells whether the "why did you reload" prompt should be shown: only on a quick second reload,
 * never after the user opted out, and at most once per cooldown period (so at most once per session). The cooldown only
 * starts when the toast is really shown, see {@link claimReloadFeedbackToast}.
 */
export function shouldAskWhyReloaded(isReload: boolean, now: number, local: KeyValueStorage, session: KeyValueStorage): boolean {
    if (!isReload || isReloadDialogHidden(local)) {
        return false
    }
    try {
        const previousReload = Number(session.getItem(LAST_RELOAD_TIME_KEY))
        session.setItem(LAST_RELOAD_TIME_KEY, now.toString())
        if (!previousReload || now - previousReload >= QUICK_RELOAD_WINDOW_MS) {
            return false
        }
        return !isInReloadDialogCooldown(now, local)
    } catch {
        return false
    }
}

function isInReloadDialogCooldown(now: number, local: KeyValueStorage): boolean {
    return now - Number(local.getItem(RELOAD_DIALOG_LAST_SHOWN_KEY)) < RELOAD_DIALOG_COOLDOWN_MS
}

/**
 * Call right before the (delayed) toast is shown: starts the cooldown and tells whether this toast may show. A reload before
 * the delay ran out therefore doesn't use up the cooldown, and of several scheduled toasts (strict mode runs the mount effect
 * twice) only the first one shows.
 */
export function claimReloadFeedbackToast(now: number, local: KeyValueStorage): boolean {
    try {
        if (isInReloadDialogCooldown(now, local)) {
            return false
        }
        local.setItem(RELOAD_DIALOG_LAST_SHOWN_KEY, now.toString())
        return true
    } catch {
        return false
    }
}

/** true when the current page load is a browser reload (iOS Safari also reports a tab it restored from memory as one) */
export function isReloadNavigation(performance: Pick<Performance, 'getEntriesByType'> | undefined): boolean {
    const entries = performance?.getEntriesByType?.('navigation') ?? []
    return entries.some(entry => (entry as PerformanceNavigationTiming).type === 'reload')
}

export interface ReloadFeedbackToast {
    kind: 'toast'
    text: string
    buttonLabel: string
    autoCloseMs: number
}

/** what to show on a quick reload: a short-lived toast (never the dialog itself, that opens from the toast's button), or nothing */
export function getReloadFeedbackPrompt(isReload: boolean, now: number, local: KeyValueStorage, session: KeyValueStorage): ReloadFeedbackToast | null {
    if (!shouldAskWhyReloaded(isReload, now, local, session)) {
        return null
    }
    return { kind: 'toast', text: RELOAD_TOAST_TEXT, buttonLabel: RELOAD_TOAST_BUTTON_LABEL, autoCloseMs: RELOAD_TOAST_DURATION_MS }
}
