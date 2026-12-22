export const googleToken = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxNDI0NDQ4MDAsImVtYWlsIjoidGVybXNAZXhhbXBsZS5jb20ifQ.signature'

export function installAuthenticatedWebSocket(window: Cypress.AUTWindow, clearStorage = true, token = googleToken) {
    class AuthenticatedWebSocket {
        static OPEN = 1
        readyState = AuthenticatedWebSocket.OPEN
        onopen: ((event: Event) => void) | null = null
        onmessage: ((event: MessageEvent) => void) | null = null

        constructor() {
            window.setTimeout(() => this.onopen?.(new Event('open')), 0)
        }

        send(value: string) {
            const request = JSON.parse(value)
            const response = request.type === 'loginWithToken' ? token : ''
            window.setTimeout(
                () =>
                    this.onmessage?.(
                        new MessageEvent('message', { data: JSON.stringify({ mId: request.mId, type: request.type, data: JSON.stringify(response) }) })
                    ),
                0
            )
        }

        close() {}
    }

    window.WebSocket = AuthenticatedWebSocket as unknown as typeof WebSocket
    if (clearStorage) {
        window.localStorage.clear()
        window.sessionStorage.clear()
    }
    window.localStorage.setItem('googleId', token)
}
