const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export interface Card {
  id: number
  front: string
  back: string
  created_at: string
  updated_at: string
}

interface ApiErrorBody {
  error: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null
    throw new Error(body?.error ?? `API request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export function checkHealth() {
  return request<{ status: string }>('/healthz')
}

export function listCards() {
  return request<Card[]>('/api/v1/cards/')
}

export function createCard(front: string, back: string) {
  return request<Card>('/api/v1/cards/', {
    method: 'POST',
    body: JSON.stringify({ front, back }),
  })
}

export function deleteCard(id: number) {
  return request<void>(`/api/v1/cards/${id}`, { method: 'DELETE' })
}
