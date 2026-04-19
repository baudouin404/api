const defaultFinanceBase =
  import.meta.env.VITE_FINANCE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1'
const defaultHealthBase =
  import.meta.env.VITE_HEALTH_API_BASE_URL ?? 'http://127.0.0.1:8005/api/v1'

export function getFinanceApiBase(): string {
  return defaultFinanceBase.replace(/\/$/, '')
}

export function getHealthApiBase(): string {
  return defaultHealthBase.replace(/\/$/, '')
}

export type PingResponse = {
  ok: boolean
  backend: string
  version: string
  domain?: string
}

export type LoginResponse = {
  access_token: string
  token_type: string
  user: {
    id: string
    nom: string
    email: string
    type_utilisateur: string
  }
}

export type FinanceSummary = {
  user: LoginResponse['user']
  domain: 'finance'
  finance: {
    wallets_count: number
    transactions_count: number
    bank_cards_count: number
    assets_count: number
    assets_total_value: number
  }
}

export type HealthSummary = {
  user: LoginResponse['user']
  domain: 'health'
  health: {
    health_data_count: number
    activities_count: number
    medications_active_count: number
  }
}

export type AdminFinanceSummary = {
  user: LoginResponse['user']
  domain: 'finance'
  admin: boolean
  finance: {
    users_count: number
    wallets_count: number
    transactions_count: number
    bank_cards_count: number
    assets_count: number
    assets_total_value: number
  }
}

export type AdminHealthSummary = {
  user: LoginResponse['user']
  domain: 'health'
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
  if (!text) {
    throw new Error(`Réponse vide (${res.status})`)
  }
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(`Réponse non JSON (${res.status}): ${text.slice(0, 120)}`)
  }
}

export async function fetchPing(baseUrl: string): Promise<PingResponse> {
  const res = await fetch(`${baseUrl}/ping`, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Ping ${res.status}`)
  return parseJson<PingResponse>(res)
}

export async function login(
  baseUrl: string,
  email: string,
  password: string,
): Promise<LoginResponse> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await parseJson<LoginResponse & { detail?: string }>(res)
  if (!res.ok) throw new Error(data.detail ?? `Connexion ${res.status}`)
  return data
}

export async function fetchFinanceSummary(
  baseUrl: string,
  token: string,
): Promise<FinanceSummary> {
  const res = await fetch(`${baseUrl}/dashboard/finance-summary`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
  const data = await parseJson<FinanceSummary & { detail?: string }>(res)
  if (!res.ok) throw new Error(data.detail ?? `Finance ${res.status}`)
  return data
}

export async function fetchHealthSummary(
  baseUrl: string,
  token: string,
): Promise<HealthSummary> {
  const res = await fetch(`${baseUrl}/dashboard/health-summary`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
  const data = await parseJson<HealthSummary & { detail?: string }>(res)
  if (!res.ok) throw new Error(data.detail ?? `Santé ${res.status}`)
  return data
}

export async function fetchAdminFinanceSummary(
  baseUrl: string,
  token: string,
): Promise<AdminFinanceSummary> {
  const res = await fetch(`${baseUrl}/admin/dashboard/summary`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  const data = await parseJson<AdminFinanceSummary & { detail?: string }>(res)
  if (!res.ok) throw new Error(data.detail ?? `Finance Admin ${res.status}`)
  return data
}

export async function fetchAdminHealthSummary(
  baseUrl: string,
  token: string,
): Promise<AdminHealthSummary> {
  const res = await fetch(`${baseUrl}/admin/dashboard/summary`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  const data = await parseJson<AdminHealthSummary & { message?: string }>(res)
  if (!res.ok) throw new Error(data.message ?? `Health Admin ${res.status}`)
  return data
}

export async function fetchFinanceUsers(baseUrl: string, token: string): Promise<any[]> {
  const res = await fetch(`${baseUrl}/admin/users/`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  const data = await parseJson<any[] & { detail?: string }>(res)
  if (!res.ok) throw new Error((data as any).detail ?? `Users ${res.status}`)
  return data
}

export async function deleteFinanceUser(baseUrl: string, token: string, userId: string | number): Promise<void> {
  const res = await fetch(`${baseUrl}/admin/users/${userId}/`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) throw new Error(`Delete user failed ${res.status}`)
}

export async function createFinanceUser(baseUrl: string, token: string, payload: any): Promise<void> {
  const res = await fetch(`${baseUrl}/admin/users/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({...payload, password: 'admin1'})
  })
  const data = await parseJson<any>(res)
  if (!res.ok) throw new Error(data.detail || `Add user failed ${res.status}`)
}
