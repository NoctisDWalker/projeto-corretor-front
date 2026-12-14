const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')
const CLIENT_ID = import.meta.env.VITE_OAUTH_CLIENT_ID || ''
const REDIRECT_URI = import.meta.env.VITE_OAUTH_REDIRECT_URI || `${window.location.origin}/oauth/callback`
const SCOPE = import.meta.env.VITE_OAUTH_SCOPE || 'openid'
const TOKEN_KEY = 'auxcorretor_access_token'
const REFRESH_KEY = 'auxcorretor_refresh_token'

async function responseJson(response) {
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const details = body?.mensagem || body?.message || body?.detail
    throw new Error(details || `Erro ${response.status}: não foi possível concluir a operação.`)
  }
  if (response.status === 204) return null
  return response.json()
}

export async function apiRequest(path, options = {}) {
  const request = () => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    }
    return fetch(`${API_URL}${path}`, { ...options, headers })
  }
  let response = await request()
  if (response.status === 401 && sessionStorage.getItem(REFRESH_KEY)) {
    const form = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: CLIENT_ID,
      refresh_token: sessionStorage.getItem(REFRESH_KEY),
    })
    const refreshed = await fetch(`${API_URL}/oauth2/token`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    })
    if (refreshed.ok) {
      const tokens = await refreshed.json()
      sessionStorage.setItem(TOKEN_KEY, tokens.access_token)
      if (tokens.refresh_token) sessionStorage.setItem(REFRESH_KEY, tokens.refresh_token)
      response = await request()
    } else {
      signOut()
      window.location.assign('/login')
    }
  } else if (response.status === 401) {
    signOut()
    window.location.assign('/login')
  }
  return responseJson(response)
}

export function getPage(path, params = {}) {
  const query = new URLSearchParams({ pagina: '0', tamanho: '100', ...params })
  return apiRequest(`${path}?${query}`)
}

export async function getAllPages(path, params = {}) {
  const firstQuery = new URLSearchParams({ pagina: '0', tamanho: '100', ...params })
  const first = await apiRequest(`${path}?${firstQuery}`)
  const pages = await Promise.all(Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, index) => {
    const query = new URLSearchParams({ pagina: String(index + 1), tamanho: '100', ...params })
    return apiRequest(`${path}?${query}`)
  }))
  return [first, ...pages].flatMap((page) => page.content || [])
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function beginLogin() {
  if (!CLIENT_ID) throw new Error('Configure VITE_OAUTH_CLIENT_ID com o clientId OAuth cadastrado no backend.')
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = base64Url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  const state = crypto.randomUUID()
  sessionStorage.setItem('auxcorretor_pkce_verifier', verifier)
  sessionStorage.setItem('auxcorretor_oauth_state', state)
  const query = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: SCOPE,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  window.location.assign(`${API_URL}/oauth2/authorize?${query}`)
}

export async function finishLogin(code, state) {
  if (!CLIENT_ID) throw new Error('Configure VITE_OAUTH_CLIENT_ID com o clientId OAuth cadastrado no backend.')
  if (!state || state !== sessionStorage.getItem('auxcorretor_oauth_state')) {
    throw new Error('Não foi possível validar esta sessão de login. Tente novamente.')
  }
  const verifier = sessionStorage.getItem('auxcorretor_pkce_verifier')
  if (!verifier) throw new Error('A sessão de login expirou. Tente entrar novamente.')
  const form = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: CLIENT_ID,
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  })
  const response = await fetch(`${API_URL}/oauth2/token`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  })
  const tokens = await responseJson(response)
  sessionStorage.setItem(TOKEN_KEY, tokens.access_token)
  if (tokens.refresh_token) sessionStorage.setItem(REFRESH_KEY, tokens.refresh_token)
  sessionStorage.removeItem('auxcorretor_pkce_verifier')
  sessionStorage.removeItem('auxcorretor_oauth_state')
}

export function signOut() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_KEY)
}

export function isAuthenticated() {
  return Boolean(sessionStorage.getItem(TOKEN_KEY))
}

export function registerBroker(payload) {
  return apiRequest('/publico/registrar/corretor', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export const apiBase = API_URL
