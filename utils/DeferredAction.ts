type Schedule = (run: () => void) => unknown
type Cancel = (handle: any) => void

export interface DeferredAction {
    /** runs the action on the next task unless it is cancelled before; repeated requests run it once */
    request(): void
    cancel(): void
}

/**
 * Defers an action to the next task so a follow-up call in the same task can cancel it. Used for the backend
 * unsubscribe of live updates: React runs an effect's cleanup and the next effect (a new subscription) in the same
 * commit, and a subscribe replaces the backend's slot anyway, so the unsubscribe is only sent when nothing follows.
 */
export function createDeferredAction(action: () => void, schedule: Schedule = run => setTimeout(run, 0), cancel: Cancel = clearTimeout): DeferredAction {
    let pending: unknown
    return {
        request() {
            if (pending !== undefined) {
                return
            }
            pending = schedule(() => {
                pending = undefined
                action()
            })
        },
        cancel() {
            if (pending === undefined) {
                return
            }
            cancel(pending)
            pending = undefined
        }
    }
}
