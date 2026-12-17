import { apiGet, apiPostFormData } from '@/api/client'
import type { MediaResponse, UploadPhotoOptions } from '@/types/media'

export function listPropertyPhotos(propertyId: string) {
  return apiGet<MediaResponse[]>(`/api/media/property/${propertyId}/photos`)
}

export function propertyPhotoUrl(photos: MediaResponse[]) {
  const cover = photos.find((photo) => photo.isCover) ?? photos[0]
  return cover?.url
}

export function uploadPropertyPhoto(
  propertyId: string,
  file: File,
  options: UploadPhotoOptions = {},
) {
  const formData = new FormData()
  formData.append('propertyId', propertyId)
  formData.append('file', file)

  if (options.isCover != null) {
    formData.append('isCover', String(options.isCover))
  }
  if (options.sortOrder != null) {
    formData.append('sortOrder', String(options.sortOrder))
  }
  if (options.altText) {
    formData.append('altText', options.altText)
  }

  return apiPostFormData<MediaResponse>('/api/media/upload', formData)
}
