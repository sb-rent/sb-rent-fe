import { apiGet, apiPost, apiPut } from '@/api/client'
import type { PropertyRequest, PropertyResponse } from '@/types/property'

export function listProperties() {
  return apiGet<PropertyResponse[]>('/api/properties')
}

export function getProperty(id: string) {
  return apiGet<PropertyResponse>(`/api/properties/${id}`)
}

export function createProperty(body: PropertyRequest) {
  return apiPost<PropertyResponse>('/api/properties', body)
}

export function updateProperty(id: string, body: PropertyRequest) {
  return apiPut<PropertyResponse>(`/api/properties/${id}`, body)
}
