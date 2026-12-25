'use client'

import Link from 'next/link'
import { useId, useRef, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Badge, Button, Card } from 'react-bootstrap'
import { deleteApiAdvisorPreferences, deleteApiAdvisorPreferencesKind, getApiAdvisor, putApiAdvisorPreferencesKind } from '../../api/_generated/skyApi'
import type {
    Recommendation,
    RecommendationKindInfo,
    AdvisorPreferenceUpdate,
    RecommendationPlan,
    RecommendationPreferences
} from '../../api/_generated/skyApi.schemas'
import { useGoogleToken } from '../../hooks/useGoogleToken'
import { formatToPriceToShorten } from '../../utils/Formatter'
import { getGeneratedApiSlug } from '../../utils/GeneratedApiResponseUtils'
import { CopyButton } from '../CopyButton/CopyButton'
import GoogleSignIn from '../GoogleSignIn/GoogleSignIn'

// Read through the server's 20-second provider timeout before falling back to manual refresh.
const MAX_PENDING_READS = 7
const UNTIL_DERPY_ITEM = 'minion_collect:until_derpy'
const SAVE_ERROR = 'The preference could not be saved. Check your plan and try again.'

// The site writes every signed session to local storage. A tab's mirror can survive logout in a different tab.
function advisorToken() {
    return localStorage.getItem('googleId')
}

function requestOptions(token: string, signal?: AbortSignal): RequestInit {
    return { headers: { GoogleToken: token }, cache: 'no-store', signal }
}

function DateTime({ value }: { value: string }) {
    return <time dateTime={value}>{new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>
}

function coins(value: number) {
    return `${formatToPriceToShorten(value, 1)} coins`
}

function SignIn({ expired = false }: { expired?: boolean }) {
    return (
        <Alert variant="info">
            <p className="mb-2">{expired ? 'Your session expired. Sign in again to see your plan.' : 'Sign in to see recommendations for your player.'}</p>
            {expired ? <Link href="/account">Manage your sign-in</Link> : <GoogleSignIn />}
        </Alert>
    )
}

function Command({ value }: { value?: string | null }) {
    if (!value || !/^\/[a-zA-Z]/.test(value)) return null
    return (
        <span className="d-inline-flex flex-wrap align-items-center gap-2 ms-2">
            <code className="text-break">{value}</code>
            <CopyButton copyValue={value} buttonClass="btn-sm" buttonVariant="outline-secondary" />
        </span>
    )
}

type UpdatePreference = (kind?: string, itemId?: string, update?: AdvisorPreferenceUpdate) => Promise<void>

function RecommendationCard({ item, busy, onUpdate }: { item: Recommendation; busy: boolean; onUpdate: UpdatePreference }) {
    const { kind, id, steps, value } = item
    const hour = value?.rateBasis === 'active_hour' ? 'active hour' : value?.rateBasis === 'wall_hour' ? 'elapsed hour' : 'hour'
    const paybackHours = value?.paybackHours == null ? null : Number(value.paybackHours.toFixed(1))
    const estimates = [
        value?.oneOffProfit != null && `${coins(value.oneOffProfit)} per cycle`,
        value?.coinsPerHour != null && `${coins(value.coinsPerHour)} per ${hour}`,
        value?.upfrontCost != null && `${coins(value.upfrontCost)} upfront`,
        paybackHours != null && `${paybackHours} ${hour}${paybackHours === 1 ? '' : 's'} to break even${value?.resaleValue ? ' after resale' : ''}`,
        value?.paybackDays != null && `about ${Number(value.paybackDays.toFixed(1))} calendar days`
    ].filter(Boolean)
    const activeTime =
        value?.activeMinutesMin != null && value.activeMinutesMax != null
            ? `${value.activeMinutesMin === value.activeMinutesMax ? value.activeMinutesMin : `${value.activeMinutesMin}–${value.activeMinutesMax}`} min active`
            : null
    const mainCommand = steps?.some(step => step.status !== 'done' && step.onClick === item.onClick) ? null : item.onClick
    const derpyAction = item.actions?.find(action => action.id === 'until_derpy' || action.id === 'resume_collect')
    const futureDue = item.dueAt && Date.parse(item.dueAt) > Date.now() ? item.dueAt : null

    return (
        <Card as="article" className="h-100">
            <Card.Body>
                <div className="d-flex flex-wrap align-items-baseline gap-2 mb-2">
                    <h3 className="h5 mb-0 text-break">{item.title}</h3>
                    {activeTime && <Badge bg="secondary">{activeTime}</Badge>}
                </div>
                {item.summary && <p className="mb-2">{item.summary}</p>}
                {item.liveStatus && <p className="mb-2">{item.liveStatus}</p>}
                {(futureDue || item.expiresAt || item.affordable === false || item.dataState === 'stale') && (
                    <ul className="list-unstyled small mb-2">
                        {futureDue && (
                            <li>
                                Due <DateTime value={futureDue} />
                            </li>
                        )}
                        {item.expiresAt && (
                            <li>
                                Available until <DateTime value={item.expiresAt} />
                            </li>
                        )}
                        {item.affordable === false && <li>Costs more than your last recorded purse balance.</li>}
                        {item.dataState === 'stale' && <li>Based on older player data.</li>}
                    </ul>
                )}
                {estimates.length > 0 && <p className="small mb-2">Estimated {estimates.join(' · ')}</p>}
                <Command value={mainCommand} />
                {!!steps?.length && (
                    <ol className="ps-4 mb-2">
                        {steps.map((step, index) => (
                            <li key={index} className="mb-1">
                                {step.status === 'done' && (
                                    <Badge bg="success" className="me-2">
                                        Done
                                    </Badge>
                                )}
                                {step.status === 'doing' && (
                                    <Badge bg="primary" className="me-2">
                                        In progress
                                    </Badge>
                                )}
                                {step.text}
                                {step.total != null && step.done != null && (
                                    <>
                                        {' '}
                                        ({step.done}/{step.total})
                                    </>
                                )}
                                {step.status !== 'done' && <Command value={step.onClick} />}
                            </li>
                        ))}
                    </ol>
                )}
                {item.startAsGoal && (
                    <p className="small mb-2">
                        Track as an in-game goal <Command value={item.startAsGoal} />
                    </p>
                )}
            </Card.Body>
            {kind && id && (
                <Card.Footer className="d-flex flex-wrap gap-2">
                    <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => onUpdate(kind, id, { disabled: false, snoozeMinutes: 60 })}>
                        Snooze 1 hour
                    </Button>
                    <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => onUpdate(kind, id, { disabled: true })}>
                        Hide
                    </Button>
                    {derpyAction && (
                        <Button
                            size="sm"
                            variant="outline-primary"
                            disabled={busy}
                            title={derpyAction.hover ?? undefined}
                            onClick={() => onUpdate(kind, UNTIL_DERPY_ITEM, derpyAction.id === 'until_derpy' ? { disabled: false, until: 'derpy' } : undefined)}
                        >
                            {derpyAction.label}
                        </Button>
                    )}
                </Card.Footer>
            )}
        </Card>
    )
}

function RecommendationSection({ title, items, children }: { title: string; items?: Recommendation[] | null; children: (item: Recommendation) => ReactNode }) {
    if (!items?.length) return null
    return (
        <section className="mb-4">
            <h2 className="h4 mb-3">{title}</h2>
            <div className={`row g-3 ${items.length > 1 ? 'row-cols-1 row-cols-lg-2' : 'row-cols-1'}`}>
                {items.map(item => (
                    <div className="col" key={item.id}>
                        {children(item)}
                    </div>
                ))}
            </div>
        </section>
    )
}

function Preferences({
    plan,
    kinds,
    preferences,
    busy,
    onUpdate
}: {
    plan: RecommendationPlan
    kinds?: RecommendationKindInfo[] | null
    preferences?: RecommendationPreferences | null
    busy: boolean
    onUpdate: UpdatePreference
}) {
    const suppressed = plan.suppressed ?? []
    const hiddenKinds = new Map(suppressed.filter(item => !item.itemId).map(item => [item.kind, item]))
    const entries = preferences?.entries ?? []
    const hiddenItems = entries.flatMap(({ kind, itemId, disabled, snoozedUntil }) =>
        kind && itemId && (disabled || (snoozedUntil && Date.parse(snoozedUntil) > Date.now())) ? [{ kind, itemId, disabled, snoozedUntil }] : []
    )
    const hiddenTitles = new Map(suppressed.filter(item => item.itemId).map(item => [item.itemId, item.title]))
    return (
        <details className="border rounded p-3 mt-4">
            <summary className="fw-semibold">Recommendation preferences</summary>
            {!!kinds?.length && (
                <div className="mt-3">
                    <h2 className="h5">Categories</h2>
                    <ul className="list-group">
                        {kinds.map(({ kind, displayName, group }) => {
                            const hidden = hiddenKinds.get(kind)
                            return (
                                <li key={kind} className="list-group-item d-flex flex-wrap gap-2 justify-content-between align-items-center">
                                    <span>
                                        <strong>{displayName || kind}</strong>
                                        {group && <span className="ms-2 small text-body-secondary">{group}</span>}
                                        {hidden?.snoozedUntil && (
                                            <>
                                                {' '}
                                                · Snoozed until <DateTime value={hidden.snoozedUntil} />
                                            </>
                                        )}
                                    </span>
                                    {kind &&
                                        (hidden ? (
                                            <Button
                                                size="sm"
                                                variant="outline-primary"
                                                disabled={busy}
                                                onClick={() => onUpdate(kind, undefined, { disabled: false })}
                                            >
                                                Enable
                                            </Button>
                                        ) : (
                                            <div className="d-flex flex-wrap gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline-secondary"
                                                    disabled={busy}
                                                    onClick={() => onUpdate(kind, undefined, { disabled: false, snoozeMinutes: 60 })}
                                                >
                                                    Snooze 1 hour
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline-secondary"
                                                    disabled={busy}
                                                    onClick={() => onUpdate(kind, undefined, { disabled: true })}
                                                >
                                                    Disable
                                                </Button>
                                            </div>
                                        ))}
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}
            {hiddenItems.length > 0 && (
                <div className="mt-3">
                    <h2 className="h5">Hidden recommendations</h2>
                    <ul className="list-group">
                        {hiddenItems.map(item => (
                            <li key={item.itemId} className="list-group-item d-flex flex-wrap gap-2 justify-content-between align-items-center">
                                <span className="text-break overflow-hidden">
                                    {(item.itemId === UNTIL_DERPY_ITEM ? 'Minion collection held for Derpy' : hiddenTitles.get(item.itemId)) || item.itemId}
                                    {item.snoozedUntil && !item.disabled && (
                                        <>
                                            {' '}
                                            · Snoozed until <DateTime value={item.snoozedUntil} />
                                        </>
                                    )}
                                </span>
                                <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => onUpdate(item.kind, item.itemId)}>
                                    Restore
                                </Button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {entries.length > 0 && (
                <Button size="sm" className="mt-3" variant="outline-secondary" disabled={busy} onClick={() => onUpdate()}>
                    Reset all preferences
                </Button>
            )}
        </details>
    )
}

function SignedInAdvisor({ token }: { token: string }) {
    const queryClient = useQueryClient()
    const queryKey = ['advisor', useId()]
    const saving = useRef(false)
    const pendingReads = useRef(0)
    const [isSaving, setIsSaving] = useState(false)
    const [saveError, setSaveError] = useState<string>()
    const query = useQuery({
        queryKey,
        queryFn: async ({ signal }) => {
            const requestedAt = Date.now()
            const response = await getApiAdvisor(requestOptions(token, signal))
            if (response.status >= 500 || advisorToken() !== token) throw new Error('Advisor plan unavailable')
            pendingReads.current =
                response.status === 200 && response.data.plan?.providerStatus?.some(p => p.state === 'pending') ? pendingReads.current + 1 : 0
            return { ...response, requestedAt }
        },
        retry: false,
        gcTime: 0,
        refetchOnWindowFocus: !isSaving,
        refetchInterval: ({ state }) => {
            if (isSaving || state.error || state.data?.status !== 200) return false
            if (pendingReads.current > 0 && pendingReads.current < MAX_PENDING_READS) return 4000
            // An expiry during the request needs one more read, even if it has passed by receipt.
            const { requestedAt, data } = state.data
            const expiry = Math.min(
                ...(data.preferences?.entries ?? [])
                    .filter(row => !row.disabled && row.snoozedUntil)
                    .map(row => Date.parse(row.snoozedUntil!))
                    .filter(at => at > requestedAt)
            )
            return Number.isFinite(expiry) ? Math.min(Math.max(0, expiry - Date.now()), 2_147_000_000) + 250 : false
        }
    })
    const response = query.data
    const adviser = response?.status === 200 ? response.data : null
    const playerName = adviser?.playerName
    const playerId = adviser?.playerId
    const busy = query.isFetching || isSaving

    async function update(kind?: string, itemId?: string, change?: AdvisorPreferenceUpdate) {
        if (!playerId || busy || saving.current || advisorToken() !== token) return
        saving.current = true
        setIsSaving(true)
        setSaveError(undefined)
        const options = requestOptions(token)
        try {
            const result = kind
                ? change
                    ? await putApiAdvisorPreferencesKind(kind, change, { playerId, itemId }, options)
                    : await deleteApiAdvisorPreferencesKind(kind, { playerId, itemId }, options)
                : await deleteApiAdvisorPreferences({ playerId }, options)
            if (advisorToken() !== token) {
                // A reconnect may have mounted a fresh plan before this write committed.
                // Discard the old response and let the active session read its own preferences.
                if (result.status === 200 && advisorToken()) await queryClient.resetQueries({ queryKey: ['advisor'], type: 'active' })
                return
            }
            if (result.status === 200) {
                pendingReads.current = 0
                await query.refetch()
            } else {
                const slug = getGeneratedApiSlug(result.data)
                setSaveError(slug === 'no_derpy_term' ? 'No Derpy term is scheduled.' : SAVE_ERROR)
                if ([401, 403, 404].includes(result.status) || slug === 'account_changed') await queryClient.resetQueries({ queryKey, exact: true })
            }
        } catch {
            if (advisorToken() === token) setSaveError(SAVE_ERROR)
        } finally {
            saving.current = false
            setIsSaving(false)
        }
    }

    if (!response && query.isPending) return <p role="status">Loading your plan…</p>
    if (response?.status === 401) return <SignIn expired />
    if (response?.status === 403) {
        return (
            <Alert variant="info">
                SkyBlock Advisor requires Premium. Advice on gear, enchants and unlocks requires Premium+. <Link href="/premium">Explore Premium</Link>.
            </Alert>
        )
    }
    if (response?.status === 404) {
        return (
            <Alert variant="info">
                <p className="mb-2">Link and verify your Minecraft account, then join SkyBlock with the SkyCofl mod to send your player data.</p>
                <Link href="/account" className="me-3">
                    Manage your account
                </Link>
                <Link href="/mod" className="me-3">
                    Get the mod
                </Link>
                <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => query.refetch()}>
                    Check again
                </Button>
            </Alert>
        )
    }

    const plan = adviser?.plan
    if (!adviser || !plan || !playerName || !playerId) {
        return (
            <Alert variant="warning">
                <p className="mb-2">Your plan is temporarily unavailable.</p>
                <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => query.refetch()}>
                    Try again
                </Button>
            </Alert>
        )
    }

    const pending = plan.providerStatus?.some(provider => provider.state === 'pending')
    const incomplete = plan.providerStatus?.some(provider => provider.state === 'failed' || provider.state === 'timeout')
    const sections = [
        { title: 'Checklist', items: plan.checklist },
        {
            title: 'Best active task',
            items: plan.activeTask ? [plan.activeTask] : []
        },
        { title: 'While you work', items: plan.companions },
        { title: 'Other active tasks', items: plan.activeTaskAlternatives },
        { title: 'Investments', items: plan.investments },
        { title: 'Update your player data', items: plan.scans }
    ]

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 border-bottom pb-3">
                <div>
                    <h2 className="h5 mb-1">Plan for {playerName}</h2>
                    {plan.generatedAt && (
                        <div className="small text-body-secondary">
                            Updated <DateTime value={plan.generatedAt} />
                        </div>
                    )}
                    {plan.nextEventAt && (
                        <div className="small text-body-secondary">
                            Next due <DateTime value={plan.nextEventAt} />
                        </div>
                    )}
                </div>
                <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => query.refetch()}>
                    {query.isFetching && !isSaving ? 'Refreshing…' : 'Refresh plan'}
                </Button>
            </div>
            {saveError && <Alert variant="warning">{saveError}</Alert>}
            {query.isError && <Alert variant="warning">Couldn’t refresh your plan. Refresh again to get the latest recommendations.</Alert>}
            {pending && !query.isError && (
                <p role="status" className="small">
                    {pendingReads.current < MAX_PENDING_READS
                        ? 'Some recommendations are still loading.'
                        : 'The plan is still incomplete. Refresh the plan to check for updates.'}
                </p>
            )}
            {incomplete && <Alert variant="warning">Some recommendations couldn’t load. Refresh the plan to try again.</Alert>}
            {!sections.some(section => section.items?.length) && !pending && <p>No recommendations are available right now.</p>}
            {sections.map(({ title, items }) => (
                <RecommendationSection key={title} title={title} items={items}>
                    {item => <RecommendationCard item={item} busy={busy || query.isError} onUpdate={update} />}
                </RecommendationSection>
            ))}
            <Preferences plan={plan} kinds={adviser.kinds} preferences={adviser.preferences} busy={busy || query.isError} onUpdate={update} />
        </>
    )
}

export function Advisor({ signedOutInfo }: { signedOutInfo?: ReactNode }) {
    const token = useGoogleToken(advisorToken)
    if (token) return <SignedInAdvisor key={token} token={token} />
    return (
        <>
            <SignIn />
            {signedOutInfo}
        </>
    )
}
