import { apiBaseUrl } from '@/config/api'

export type ApiError = {
  timestamp?: string
  status: number
  error?: string
  message: string
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) {
      return undefined as T
    }
    return response.json() as Promise<T>
  }

  let message = response.statusText
  try {
    const body = (await response.json()) as ApiError
    if (body.message) {
      message = body.message
    }
  } catch {
    // ignore non-JSON error bodies
  }

  const error = new Error(message) as Error & { status: number }
  error.status = response.status
  throw error
}

function buildUrl(path: string) {
  return `${apiBaseUrl}${path}`
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(buildUrl(path))
  return parseResponse<T>(response)
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(buildUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseResponse<T>(response)
}

export async function apiPostFormData<T>(path: string, formData: FormData): Promise<T> {
  const response = await fetch(buildUrl(path), {
    method: 'POST',
    body: formData,
  })
  return parseResponse<T>(response)
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(buildUrl(path), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseResponse<T>(response)
}

export async function apiDelete(path: string): Promise<void> {
  const response = await fetch(buildUrl(path), { method: 'DELETE' })
  await parseResponse<void>(response)
}
