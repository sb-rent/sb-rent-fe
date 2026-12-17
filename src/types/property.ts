export type PropertyStatus = 'ACTIVE' | 'INACTIVE' | 'DRAFT' | 'ARCHIVED'

export type PropertyResponse = {
  id: string
  ownerId: string
  contactId?: string | null
  locationId: string
  propertyTypeId: string
  propertyTypeCode?: string | null
  propertyTypeName?: string | null
  title: string
  shortDescription?: string | null
  fullDescription?: string | null
  status: PropertyStatus
  areaM2?: number | null
  roomsCount?: number | null
  bathroomsCount?: number | null
  floorNumber?: number | null
  maxGuests?: number | null
  yearBuilt?: number | null
  slug?: string | null
  metaTitle?: string | null
  metaDescription?: string | null
  basePriceCents?: number | null
  currency?: string | null
  imageUrl?: string
  publishedAt?: string | null
  expiresAt?: string | null
  createdAt: string
  updatedAt: string
  createdBy?: string | null
  updatedBy?: string | null
}

export type PropertyRequest = {
  propertyTypeId: string
  title: string
  shortDescription?: string
  fullDescription?: string
  status?: PropertyStatus
  areaM2?: number
  roomsCount?: number
  bathroomsCount?: number
  floorNumber?: number
  maxGuests?: number
  yearBuilt?: number
  slug?: string
  metaTitle?: string
  metaDescription?: string
  basePriceCents?: number
  currency?: string
  publishedAt?: string
  expiresAt?: string
}
