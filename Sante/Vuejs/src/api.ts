export const defaultHealthBase = 'http://127.0.0.1:8005/api/v1'

export interface PingResponse {
  ok: boolean
  backend: string
  version: string
  domain?: string
}

export interface User {
  id: string | number
  nom: string
  email: string
  type_utilisateur: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  user: User
}

export interface HealthSummary {
  user: User
  domain: string
  health: {
    health_data_count: number
    activities_count: number
    medications_active_count: number
  }
}

export interface AdminHealthSummary {
  user: User
  domain: string
  admin: boolean
  health: {
    users_count: number
    health_data_count: number
    activities_count: number
    medications_count: number
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text()
  if (!text) throw new Error(`Réponse vide (${res.status})`)
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`Réponse non JSON (${res.status})`)
  }
}

export async function fetchPing(baseUrl: string): Promise<PingResponse> {
  const res = await fetch(`${baseUrl}/ping`, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Ping ${res.status}`)
  return parseJson<PingResponse>(res)
}

export async function login(baseUrl: string, email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await parseJson<LoginResponse & { message?: string, detail?: string }>(res)
  if (!res.ok) throw new Error(data.detail || data.message || `Connexion ${res.status}`)
  return data
}

export async function deleteHealthUser(baseUrl: string, token: string, userId: string | number): Promise<void> {
  const res = await fetch(`${baseUrl}/admin/users/${userId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) throw new Error(`Delete failed ${res.status}`)
}

export async function createHealthUser(baseUrl: string, token: string, payload: any): Promise<void> {
  const res = await fetch(`${baseUrl}/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept:'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({...payload, password: 'admin1'})
  })
  const data = await parseJson<any>(res)
  if (!res.ok) throw new Error(data.message || data.detail || `Add failed ${res.status}`)
}

export async function fetchHealthSummary(baseUrl: string, token: string, isAdmin = false): Promise<HealthSummary | AdminHealthSummary> {
  const endpoint = isAdmin ? '/admin/dashboard/summary' : '/dashboard/health-summary'
  const res = await fetch(`${baseUrl}${endpoint}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  const data = await parseJson<any>(res)
  if (!res.ok) throw new Error(data.detail || data.message || `Erreur ${res.status}`)
  return data
}

export async function fetchHealthUsers(baseUrl: string, token: string): Promise<User[]> {
  const res = await fetch(`${baseUrl}/admin/users`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  const data = await parseJson<any>(res)
  if (!res.ok) throw new Error(`Users ${res.status}`)
  return data
}
