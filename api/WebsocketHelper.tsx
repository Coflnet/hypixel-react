import { ApiRequest, WebsocketHelper, ApiSubscription, RequestType } from './ApiTypes.d'
import cacheUtils from '../utils/CacheUtils'
import api from './ApiHelper'
import { toast } from 'react-toastify'
import { getProperty } from '../utils/PropertiesUtils'
import { userFromToken } from '../utils/LoginTokenUtils'
import { isRefusedTokenError, requestSignedOutNotice } from '../utils/RefusedSessionUtils'
import { getNextMessageId } from '../utils/MessageIdUtils'
import { atobUnicode, btoaUnicode } from '../utils/Base64Utils'

let requests: ApiRequest[] = []
let websocket: WebSocket
let reconnectTimeout: ReturnType<typeof setTimeout> | undefined

let isConnectionIdSet: boolean = false
let isSessionReady = false
let connectionWatchdog: ReturnType<typeof setInterval> | undefined

let apiSubscriptions: ApiSubscription[] = []

export const SOCKET_STATE_CHANGED = 'flip_socket_state_changed'
let removeResumeListeners: (() => void) | undefined

export function isSocketReady(): boolean {
    return isSessionReady
}

function notifySocketState(reconnected = false): void {
    window.dispatchEvent(new CustomEvent(SOCKET_STATE_CHANGED, { detail: reconnected }))
}

export const USER_CHANGED_SLUG = 'user_changed'

function isUserChangedClose(event?: Event): boolean {
    return (event as CloseEvent | undefined)?.reason === USER_CHANGED_SLUG
}

// Like local sign-out, discard subscriptions and state bound to the previous account.
function resetTabLogin(): void {
    sessionStorage.removeItem('googleId')
    disconnect()
    location.reload()
}

function signOutRefusedToken(): void {
    localStorage.removeItem('googleId')
    requestSignedOutNotice()
    resetTabLogin()
}

// Keep an authenticated socket's tab mirror current even on pages without a token hook.
function reconcileLogin(): boolean {
    const token = localStorage.getItem('googleId')
    const previous = sessionStorage.getItem('googleId')
    if (!previous || previous === token) return true
    const account = userFromToken(previous)
    if (account && token && account === userFromToken(token)) {
        sessionStorage.setItem('googleId', token)
        return true
    }
    resetTabLogin()
    return false
}

function listenForResume(getLastMessageAt: () => number, reconnect: () => void): void {
    const resumeConnection = () => {
        // An in-flight connection gets its normal setup timeout, never a duplicate socket.
        if (websocket.readyState === WebSocket.CONNECTING) return
        if (websocket.readyState === WebSocket.OPEN && Date.now() - getLastMessageAt() <= 60_000) return
        clearTimeout(reconnectTimeout)
        reconnectTimeout = undefined
        reconnect()
    }
    let hiddenAt = document.hidden ? Date.now() : undefined
    const onVisibilityChange = () => {
        if (document.hidden) {
            hiddenAt = Date.now()
            return
        }
        const hiddenDuration = hiddenAt === undefined ? 0 : Date.now() - hiddenAt
        hiddenAt = undefined
        if (hiddenDuration > 5000) resumeConnection()
    }
    const syncLogin = (event: StorageEvent) => {
        if (event.storageArea !== localStorage || (event.key !== 'googleId' && event.key !== null)) return
        reconcileLogin()
    }
    window.addEventListener('storage', syncLogin, true)
    window.addEventListener('online', resumeConnection)
    document.addEventListener('visibilitychange', onVisibilityChange)
    removeResumeListeners = () => {
        window.removeEventListener('storage', syncLogin, true)
        window.removeEventListener('online', resumeConnection)
        document.removeEventListener('visibilitychange', onVisibilityChange)
    }
}

function initWebsocket(): void {
    let lastMessageAt = Date.now()
    let connectedAt = Date.now()

    let onWebsocketClose = (event?: Event, immediate = false): void => {
        if (reconnectTimeout !== undefined) return
        isConnectionIdSet = false
        isSessionReady = false
        notifySocketState()
        // Retire the socket immediately, even if a half-open connection never emits close.
        websocket.onclose = null
        websocket.onerror = null
        websocket.onmessage = null
        websocket.onopen = null
        websocket.close()
        reconnectTimeout = setTimeout(() => {
            reconnectTimeout = undefined
            websocket = getNewWebsocket(true)
        }, immediate ? 0 : Math.random() * 5000)
        // A lost setup reply must not leave a matching request blocking the next handshake.
        const setupRequests = requests.filter(request => [RequestType.SET_CONNECTION_ID, RequestType.LOGIN_WITH_TOKEN].includes(request.type))
        removeSentRequests(setupRequests)
        // The server refuses a login for a different account on a logged-in socket by closing it with this reason.
        // No message here, so the generic error toast stays quiet; the login flow retries on a fresh socket.
        const rejection = isUserChangedClose(event) ? { slug: USER_CHANGED_SLUG } : { message: 'Connection interrupted. Reconnecting.' }
        setupRequests.forEach(request => request.reject(rejection))
    }

    let onOpen = async (socket: WebSocket, isReconnecting: boolean): Promise<void> => {
        let previous: string | null = null
        try {
            await api.setConnectionId()
            if (socket !== websocket || reconnectTimeout !== undefined) return
            if (isReconnecting && !reconcileLogin()) return
            isConnectionIdSet = true
            previous = sessionStorage.getItem('googleId')
            if (isReconnecting && previous) {
                const token = await api.loginWithToken(previous)
                if (socket !== websocket || reconnectTimeout !== undefined) return
                if (localStorage.getItem('googleId') !== previous) return onWebsocketClose(undefined, true)
                sessionStorage.setItem('googleId', token)
                localStorage.setItem('googleId', token)
            }
            isSessionReady = true
            notifySocketState(isReconnecting)
            if (isReconnecting) {
                const toReconnect = [...apiSubscriptions]
                apiSubscriptions = []
                toReconnect.forEach(subscription => subscription.resubscribe(subscription))
            }
        } catch (error) {
            if (socket !== websocket) return
            if (!previous || !isRefusedTokenError(error)) return onWebsocketClose()
            // Another tab may have stored a newer token (or signed out) meanwhile, the next connection picks that up.
            if (localStorage.getItem('googleId') !== previous) return onWebsocketClose(undefined, true)
            signOutRefusedToken()
        }
    }

    let _handleRequestOnMessage = function (response: ApiResponse, request: ApiRequest) {
        let equals = findForEqualSentRequest(request)

        if (response.type === 'display') {
            let parsedData = JSON.parse(response.data)
            if (typeof toast[parsedData.type] === 'function') {
                toast[parsedData.type](parsedData.message)
            } else {
                toast.info(parsedData.message)
            }
            return
        }

        if (response.type.includes('error')) {
            request.reject(JSON.parse(response.data))
            equals.forEach(equal => equal.reject(JSON.parse(response.data)))
        } else {
            if (response.data === '') {
                response.data = '""'
            }
            let parsedResponse = JSON.parse(response.data)
            request.resolve(parsedResponse)
            equals.forEach(equal => equal.resolve(parsedResponse))
            // cache the response
            let maxAge = response.maxAge
            cacheUtils.setIntoCache(request.type, atobUnicode(request.data), parsedResponse, maxAge)
        }

        removeSentRequests([...equals, request])
    }

    let _handleSubscriptionOnMessage = function (response: ApiResponse, subscription: ApiSubscription) {
        try {
            response.data = JSON.parse(response.data)
        } catch (e) {}

        if (response.type === 'error') {
            subscription.onError(response.data.message)
        } else {
            subscription.callback(response)
        }
    }

    let onWebsocketMessage = (e: MessageEvent): void => {
        lastMessageAt = Date.now()
        let response: ApiResponse = JSON.parse(e.data)
        let request: ApiRequest | undefined = requests.find(e => e.mId === response.mId)
        let subscription: ApiSubscription | undefined = apiSubscriptions.find(e => e.mId === response.mId)

        if (!request && !subscription) {
            return
        }

        if (request) {
            _handleRequestOnMessage(response, request)
        }
        if (subscription) {
            _handleSubscriptionOnMessage(response, subscription)
        }
    }

    let getNewWebsocket = (isReconnecting: boolean): WebSocket => {
        connectedAt = lastMessageAt = Date.now()
        websocket = new WebSocket(getProperty('websocketEndpoint'))
        websocket.onclose = onWebsocketClose
        websocket.onerror = onWebsocketClose
        websocket.onmessage = onWebsocketMessage
        const socket = websocket
        websocket.onopen = () => {
            void onOpen(socket, isReconnecting)
        }
        ;(window as any).websocket = websocket
        return websocket
    }

    listenForResume(() => lastMessageAt, () => onWebsocketClose(undefined, true))

    websocket = getNewWebsocket(false)
    connectionWatchdog = setInterval(() => {
        // The server sends nextUpdate/ping even when filters match no flips.
        const timedOut = isSessionReady ? Date.now() - lastMessageAt > 90_000 : Date.now() - connectedAt > 15_000
        if (timedOut) onWebsocketClose()
    }, 5000)
}

function sendRequest(request: ApiRequest): Promise<void> {
    if (!websocket) {
        initWebsocket()
    }
    let requestString = JSON.stringify(request.data)
    return cacheUtils.getFromCache(request.type, requestString).then(cacheValue => {
        // Navigation can queue an unsubscribe while offline, then start a newer feed.
        if (
            request.type === RequestType.UNSUBSCRIBE_FLIPS &&
            apiSubscriptions.some(subscription => [RequestType.SUBSCRIBE_FLIPS, RequestType.SUBSCRIBE_FLIPS_ANONYM].includes(subscription.type))
        ) {
            request.resolve()
            return
        }
        if (cacheValue) {
            request.resolve(cacheValue)
            return
        }

        if (_isWebsocketReady(request.type, websocket)) {
            request.mId = getNextMessageId()
            let equals = findForEqualSentRequest(request)
            if (equals.length > 0) {
                requests.push(request)
                return
            }
            requests.push(request)
            prepareDataBeforeSend(request)
            websocket.send(JSON.stringify(request))
        } else {
            setTimeout(() => {
                sendRequest(request)
            }, 500)
            return
        }
    })
}

function prepareDataBeforeSend(request: ApiRequest) {
    try {
        request.data = btoaUnicode(JSON.stringify(request.data))
    } catch (error) {
        throw new Error('couldnt btoa this data: ' + request.data)
    }
}

function removeOldSubscriptionByType(type: RequestType) {
    for (let i = apiSubscriptions.length - 1; i >= 0; i--) {
        let subscription = apiSubscriptions[i]
        if (subscription.type === type) {
            apiSubscriptions.splice(i, 1)
        }
    }
}

function subscribe(subscription: ApiSubscription): void {
    if (!websocket) {
        initWebsocket()
    }
    apiSubscriptions.push(subscription)
    const sendWhenReady = () => {
        if (!apiSubscriptions.includes(subscription)) return
        if (_isWebsocketReady(subscription.type, websocket) && isSessionReady) {
            subscription.mId = getNextMessageId()
            websocket.send(JSON.stringify({ ...subscription, data: btoaUnicode(JSON.stringify(subscription.data)) }))
        } else {
            setTimeout(sendWhenReady, 500)
        }
    }
    sendWhenReady()
}

/**
 * Sends a message nobody waits a reply for: the reply (ok, or an older backend's unknown-command error) is dropped since no
 * request or subscription has its mId. Skipped while the socket isn't ready: a new socket has no server state.
 */
function sendWithoutReply(type: RequestType, data: any): void {
    if (!websocket || !_isWebsocketReady(type, websocket) || !isSessionReady) {
        return
    }
    websocket.send(JSON.stringify({ type, data: btoaUnicode(JSON.stringify(data)), mId: getNextMessageId() }))
}

function findForEqualSentRequest(request: ApiRequest) {
    return requests.filter(r => {
        return r.type === request.type && r.data === request.data && r.mId !== request.mId
    })
}

function removeSentRequests(toDelete: ApiRequest[]) {
    requests = requests.filter(request => {
        for (let i = 0; i < toDelete.length; i++) {
            if (toDelete[i].mId === request.mId) {
                return false
            }
        }
        return true
    })
}

function _isWebsocketReady(requestType: string, websocket: WebSocket) {
    return (
        websocket &&
        websocket.readyState === WebSocket.OPEN &&
        (requestType === RequestType.SET_CONNECTION_ID || (isConnectionIdSet && (isSessionReady || requestType === RequestType.LOGIN_WITH_TOKEN)))
    )
}

function disconnect(): void {
    removeResumeListeners?.()
    removeResumeListeners = undefined
    clearInterval(connectionWatchdog)
    connectionWatchdog = undefined
    if (reconnectTimeout !== undefined) {
        clearTimeout(reconnectTimeout)
        reconnectTimeout = undefined
    }
    if (websocket) {
        websocket.onclose = null
        websocket.onerror = null
        websocket.onmessage = null
        websocket.onopen = null
        websocket.close()
    }
    isConnectionIdSet = false
    isSessionReady = false
    notifySocketState()
    websocket = undefined!
    requests = []
    apiSubscriptions = []
}

export let websocketHelper: WebsocketHelper = {
    sendRequest: sendRequest,
    subscribe: subscribe,
    removeOldSubscriptionByType: removeOldSubscriptionByType,
    sendWithoutReply: sendWithoutReply,
    disconnect: disconnect
}
