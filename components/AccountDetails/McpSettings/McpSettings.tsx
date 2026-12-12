'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Alert, Button, Form, Table } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { getMcpActivity, getMcpSettings, McpActivity, McpApiError, McpClient, McpSettings as Settings, updateMcpClient } from '../../../api/mcpApi'
import { getLoadingElement } from '../../../utils/LoadingUtils'

/** why the MCP server can't be used right now, with the way to fix it */
export function McpBlockedNotice({ blocked }: { blocked: string }) {
    if (blocked === 'premium_required') {
        return (
            <Alert variant="info" data-testid="mcp-premium-required">
                MCP tools for AI assistants are included in <b>Premium</b> and <b>Premium+</b>.{' '}
                <Link href="/premium" className="alert-link">
                    See Premium
                </Link>
            </Alert>
        )
    }
    if (blocked === 'terms_acceptance_required') {
        return <Alert variant="warning">Accept the current terms of service on this page first, then AI apps can connect.</Alert>
    }
    return <Alert variant="warning">AI assistants can&apos;t be used with this account right now ({blocked}).</Alert>
}

function formatTime(value: string) {
    const date = new Date(value)
    return isNaN(date.getTime()) || date.getFullYear() < 2000 ? '-' : date.toLocaleString()
}

function summarizeFunctions(functions?: Record<string, number> | null) {
    if (!functions) return ''
    return Object.entries(functions)
        .map(([name, count]) => (count > 1 ? `${name} ×${count}` : name))
        .join(', ')
}

/**
 * AI assistants (MCP) section of the account page: the server address to add in an AI app,
 * the connected apps and api keys with what each may see and change, and the log of their calls.
 */
export default function McpSettings() {
    const [settings, setSettings] = useState<Settings>()
    const [loadError, setLoadError] = useState<string>()
    const [isUnavailable, setIsUnavailable] = useState(false)
    const [savingId, setSavingId] = useState<string>()
    const [activity, setActivity] = useState<McpActivity[]>()
    const [isLoadingActivity, setIsLoadingActivity] = useState(false)

    function load() {
        getMcpSettings()
            .then(result => {
                setSettings(result)
                setLoadError(undefined)
            })
            .catch((e: McpApiError) => {
                // the api doesn't serve the settings yet (older deployment), keep the account page quiet
                if (e.status === 404) setIsUnavailable(true)
                else setLoadError(e.message)
            })
    }

    useEffect(load, [])

    async function update(client: McpClient, change: { groups?: string[]; revoked?: boolean }, success: string) {
        setSavingId(client.id)
        try {
            const updated = await updateMcpClient(client.id, change)
            setSettings(current => current && { ...current, clients: current.clients.map(c => (c.id === updated.id ? updated : c)) })
            toast.success(success)
        } catch (e) {
            toast.error(e instanceof McpApiError ? e.message : 'Could not save, please try again.')
        } finally {
            setSavingId(undefined)
        }
    }

    function toggleGroup(client: McpClient, group: string, enabled: boolean) {
        const groups = enabled ? [...client.groups, group] : client.groups.filter(g => g !== group)
        void update(client, { groups }, 'Saved. The app sees the change with its next call.')
    }

    function disconnect(client: McpClient) {
        if (!window.confirm(`Disconnect ${client.name}? It loses access right away.`)) return
        void update(client, { revoked: true }, `${client.name} was disconnected.`)
    }

    function loadActivity() {
        setIsLoadingActivity(true)
        getMcpActivity(50)
            .then(setActivity)
            .catch((e: McpApiError) => toast.error(e.message))
            .finally(() => setIsLoadingActivity(false))
    }

    function copyServerUrl() {
        if (!settings) return
        navigator.clipboard
            .writeText(settings.serverUrl)
            .then(() => toast.success('Copied'))
            .catch(() => toast.error('Could not copy, select the address instead'))
    }

    if (isUnavailable) return <p className="text-muted">AI assistant settings are not available yet.</p>
    if (loadError) return <Alert variant="danger">Could not load the AI assistant settings: {loadError}</Alert>
    if (!settings) return getLoadingElement()

    const optionalGroups = settings.groups.filter(g => !g.alwaysOn)
    const clientNames = Object.fromEntries(settings.clients.map(c => [c.id, c.name]))

    const intro = (
        <p>
            Connect Claude, ChatGPT, Cursor or another AI app that supports MCP to ask about prices, flips and your own account. Add this server in the app, it
            then opens a SkyCofl login where you choose what it may see and change.
        </p>
    )

    // without Premium the section only explains the feature; apps connected earlier stay listed so they can be disconnected
    if (settings.blocked && settings.clients.length === 0) {
        return (
            <div data-testid="mcp-settings">
                {intro}
                <McpBlockedNotice blocked={settings.blocked} />
            </div>
        )
    }

    return (
        <div data-testid="mcp-settings">
            {intro}
            {settings.blocked ? (
                <McpBlockedNotice blocked={settings.blocked} />
            ) : (
                <>
                    <div className="d-flex gap-2 align-items-center mb-2" style={{ maxWidth: '640px' }}>
                        <Form.Control readOnly value={settings.serverUrl} onFocus={e => e.target.select()} aria-label="MCP server address" />
                        <Button variant="primary" onClick={copyServerUrl}>
                            Copy
                        </Button>
                    </div>
                    <p className="text-muted">
                        <small>
                            Apps without login support can send an api key (create one in game with <code>/cofl api new</code>) in the <code>X-Api-Key</code>{' '}
                            header. The AI only changes what you allow it to and never controls the game.
                        </small>
                    </p>
                </>
            )}

            <h4 className="mt-4">Connected apps</h4>
            {settings.clients.length === 0 ? (
                <p>No app is connected yet.</p>
            ) : (
                <Table responsive size="sm">
                    <thead>
                        <tr>
                            <th>App</th>
                            {optionalGroups.map(group => (
                                <th key={group.id} title={group.description}>
                                    {group.name}
                                </th>
                            ))}
                            <th>Last used</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {settings.clients.map(client => (
                            <tr key={client.id} style={client.revoked ? { opacity: 0.6 } : undefined}>
                                <td>
                                    {client.name}
                                    {client.host ? (
                                        <>
                                            <br />
                                            <small className="text-muted">{client.host}</small>
                                        </>
                                    ) : null}
                                </td>
                                {optionalGroups.map(group => (
                                    <td key={group.id}>
                                        <Form.Check
                                            type="switch"
                                            id={`mcp-${client.id}-${group.id}`}
                                            aria-label={`${group.name} for ${client.name}`}
                                            disabled={client.revoked || savingId === client.id}
                                            checked={client.groups.includes(group.id)}
                                            onChange={e => toggleGroup(client, group.id, e.target.checked)}
                                        />
                                    </td>
                                ))}
                                <td>{formatTime(client.lastUsed)}</td>
                                <td>
                                    {!client.revoked ? (
                                        <Button size="sm" variant="outline-danger" disabled={savingId === client.id} onClick={() => disconnect(client)}>
                                            Disconnect
                                        </Button>
                                    ) : client.kind === 'api-key' ? (
                                        <Button
                                            size="sm"
                                            variant="outline-secondary"
                                            disabled={savingId === client.id}
                                            onClick={() => update(client, { revoked: false }, 'The api key can be used again.')}
                                        >
                                            Allow again
                                        </Button>
                                    ) : (
                                        <small className="text-muted">Disconnected, connect it again from the app</small>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            <h4 className="mt-4">Activity</h4>
            {activity === undefined ? (
                <Button variant="outline-primary" disabled={isLoadingActivity} onClick={loadActivity}>
                    {isLoadingActivity ? 'Loading...' : 'Show the latest calls'}
                </Button>
            ) : activity.length === 0 ? (
                <p>No calls in the last 30 days.</p>
            ) : (
                <Table responsive size="sm">
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>App</th>
                            <th>Tool</th>
                            <th>Functions</th>
                            <th>Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        {activity.map((entry, index) => (
                            <tr key={index}>
                                <td>{formatTime(entry.time)}</td>
                                <td>{clientNames[entry.clientId] ?? entry.clientId}</td>
                                <td>{entry.tool}</td>
                                <td>
                                    {summarizeFunctions(entry.functions)}
                                    {entry.error ? <div className="text-danger">{entry.error}</div> : null}
                                </td>
                                <td>{(entry.durationMs / 1000).toFixed(1)} s</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </div>
    )
}
