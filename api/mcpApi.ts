import properties from '../properties'

/**
 * Calls of the MCP (AI assistant) login and settings endpoints of SkyApi (`/api/mcp/oauth/*`, `/api/mcp/settings*`).
 * Written by hand until the generated client is refreshed from the deployed swagger.
 */

export interface McpGroupInfo {
    id: string
    name: string
    description: string
    alwaysOn: boolean
}

export interface McpClient {
    id: string
    name: string
    /** where an OAuth app receives its login, identifies the app better than its self chosen name */
    host?: string | null
    kind: 'oauth' | 'api-key'
    /** optional groups the client has, the always-on ones are not listed */
    groups: string[]
    createdAt: string
    lastUsed: string
    revoked: boolean
}

export interface McpSettings {
    serverUrl: string
    groups: McpGroupInfo[]
    clients: McpClient[]
    /** null when the user can use the MCP server, otherwise why not: premium_required or terms_acceptance_required */
    blocked: string | null
}

export interface McpActivity {
    time: string
    clientId: string
    tool: string
    functions?: Record<string, number> | null
    durationMs: number
    error?: string | null
}

export interface McpConsentRequest {
    clientName: string
    redirectHost: string
    redirectUri: string
    expiresAt: string
    groups: McpGroupInfo[]
}

export class McpApiError extends Error {
    constructor(
        public slug: string,
        message: string,
        public status: number
    ) {
        super(message)
    }
}

async function call<T>(path: string, init: RequestInit = {}, withLogin = true): Promise<T> {
    const headers: Record<string, string> = {}
    if (init.body) headers['Content-Type'] = 'application/json'
    if (withLogin) headers['GoogleToken'] = sessionStorage.getItem('googleId') || ''
    const response = await fetch(`${properties.apiEndpoint}/mcp${path}`, { ...init, headers, cache: 'no-store' })
    const text = await response.text()
    let data: any = null
    try {
        data = text ? JSON.parse(text) : null
    } catch {
        data = text
    }
    if (!response.ok) {
        const slug = data?.slug ?? data?.Slug ?? 'request_failed'
        const message = data?.message ?? data?.Message ?? (typeof data === 'string' && data ? data : 'The request failed, please try again.')
        throw new McpApiError(slug, message, response.status)
    }
    return data as T
}

export function getMcpConsentRequest(requestId: string) {
    return call<McpConsentRequest>(`/oauth/request/${encodeURIComponent(requestId)}`, {}, false)
}

/** Sends the user's answer, resolves to the address of the app the browser has to go to next. */
export async function decideMcpConsent(requestId: string, approve: boolean, groups: string[]) {
    const result = await call<{ redirectUrl: string }>('/oauth/consent', {
        method: 'POST',
        body: JSON.stringify({ request: requestId, approve, groups })
    })
    return result.redirectUrl
}

export function getMcpSettings() {
    return call<McpSettings>('/settings')
}

export function updateMcpClient(clientId: string, update: { groups?: string[]; revoked?: boolean }) {
    return call<McpClient>(`/settings/clients/${encodeURIComponent(clientId)}`, {
        method: 'PUT',
        body: JSON.stringify(update)
    })
}

export function getMcpActivity(count = 50) {
    return call<McpActivity[]>(`/settings/activity?count=${count}`)
}
