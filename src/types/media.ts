export type MediaType = 'PHOTO' | 'VIDEO' | 'PHOTO_360' | 'FLOOR_PLAN'

export type MediaResponse = {
  id: string
  propertyId: string
  albumId?: string | null
  mediaType: MediaType
  url: string
  fileName?: string | null
  fileSizeBytes?: number | null
  mimeType?: string | null
  width?: number | null
  height?: number | null
  durationSeconds?: number | null
  sortOrder: number
  isCover: boolean
  altText?: string | null
  createdAt: string
}

export type UploadPhotoOptions = {
  isCover?: boolean
  sortOrder?: number
  altText?: string
}
