export type PropertyTypeResponse = {
  id: string
  code: string
  name: string
  description?: string | null
  icon?: string | null
  sortOrder?: number | null
  isActive?: boolean | null
  createdAt?: string
  updatedAt?: string
}

export type PropertyTypeRequest = {
  code: string
  name: string
  description?: string
  icon?: string
  sortOrder?: number
  isActive?: boolean
}
