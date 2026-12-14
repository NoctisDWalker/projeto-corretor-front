const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('auxcorretor_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.mensagem || body?.message || 'Não foi possível concluir a ação.')
  }
  if (response.status === 204) return null
  return response.json()
}

export function registrarCorretor(data) {
  return apiRequest('/publico/registrar/corretor', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
