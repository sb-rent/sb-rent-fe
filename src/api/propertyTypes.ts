import { apiGet, apiPost, apiPut } from '@/api/client'
import type { PropertyTypeRequest, PropertyTypeResponse } from '@/types/propertyType'

export function listPropertyTypes() {
  return apiGet<PropertyTypeResponse[]>('/api/property-types')
}

export function listActivePropertyTypes() {
  return apiGet<PropertyTypeResponse[]>('/api/property-types/active')
}

export function getPropertyType(id: string) {
  return apiGet<PropertyTypeResponse>(`/api/property-types/${id}`)
}

export function createPropertyType(body: PropertyTypeRequest) {
  return apiPost<PropertyTypeResponse>('/api/property-types', body)
}

export function updatePropertyType(id: string, body: PropertyTypeRequest) {
  return apiPut<PropertyTypeResponse>(`/api/property-types/${id}`, body)
}
