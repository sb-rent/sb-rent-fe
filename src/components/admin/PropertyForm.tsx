import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { uploadPropertyPhoto } from '@/api/media'
import { createProperty, updateProperty } from '@/api/properties'
import { listActivePropertyTypes } from '@/api/propertyTypes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { PropertyRequest, PropertyResponse, PropertyStatus } from '@/types/property'
import type { PropertyTypeResponse } from '@/types/propertyType'
import { useLanguage } from '@/i18n/LanguageProvider'

type PropertyFormProps = {
  mode: 'create' | 'edit'
  propertyId?: string
  initialProperty?: PropertyResponse
  onSuccess: () => void
  onCancel: () => void
}

type FormState = {
  propertyTypeId: string
  title: string
  shortDescription: string
  fullDescription: string
  status: PropertyStatus
  areaM2: string
  roomsCount: string
  bathroomsCount: string
  floorNumber: string
  maxGuests: string
  yearBuilt: string
  slug: string
  metaTitle: string
  metaDescription: string
  basePriceCents: string
  currency: string
  publishedAt: string
  expiresAt: string
}

const emptyFormState: FormState = {
  propertyTypeId: '',
  title: '',
  shortDescription: '',
  fullDescription: '',
  status: 'DRAFT',
  areaM2: '',
  roomsCount: '',
  bathroomsCount: '',
  floorNumber: '',
  maxGuests: '',
  yearBuilt: '',
  slug: '',
  metaTitle: '',
  metaDescription: '',
  basePriceCents: '',
  currency: 'USD',
  publishedAt: '',
  expiresAt: '',
}

const MAX_PHOTO_BYTES = 10 * 1024 * 1024

function parseOptionalNumber(value: string) {
  if (!value.trim()) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function toIsoDateTime(value: string) {
  if (!value.trim()) return undefined
  return new Date(value).toISOString()
}

function toDatetimeLocalValue(value: string | null | undefined) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function formStateFromProperty(property: PropertyResponse): FormState {
  return {
    propertyTypeId: property.propertyTypeId,
    title: property.title,
    shortDescription: property.shortDescription ?? '',
    fullDescription: property.fullDescription ?? '',
    status: property.status,
    areaM2: property.areaM2?.toString() ?? '',
    roomsCount: property.roomsCount?.toString() ?? '',
    bathroomsCount: property.bathroomsCount?.toString() ?? '',
    floorNumber: property.floorNumber?.toString() ?? '',
    maxGuests: property.maxGuests?.toString() ?? '',
    yearBuilt: property.yearBuilt?.toString() ?? '',
    slug: property.slug ?? '',
    metaTitle: property.metaTitle ?? '',
    metaDescription: property.metaDescription ?? '',
    basePriceCents: property.basePriceCents?.toString() ?? '',
    currency: property.currency ?? 'USD',
    publishedAt: toDatetimeLocalValue(property.publishedAt),
    expiresAt: toDatetimeLocalValue(property.expiresAt),
  }
}

function buildRequest(form: FormState): PropertyRequest {
  const request: PropertyRequest = {
    propertyTypeId: form.propertyTypeId,
    title: form.title.trim(),
  }

  if (form.shortDescription.trim()) request.shortDescription = form.shortDescription.trim()
  if (form.fullDescription.trim()) request.fullDescription = form.fullDescription.trim()
  if (form.status) request.status = form.status

  const areaM2 = parseOptionalNumber(form.areaM2)
  if (areaM2 !== undefined) request.areaM2 = areaM2

  const roomsCount = parseOptionalNumber(form.roomsCount)
  if (roomsCount !== undefined) request.roomsCount = roomsCount

  const bathroomsCount = parseOptionalNumber(form.bathroomsCount)
  if (bathroomsCount !== undefined) request.bathroomsCount = bathroomsCount

  const floorNumber = parseOptionalNumber(form.floorNumber)
  if (floorNumber !== undefined) request.floorNumber = floorNumber

  const maxGuests = parseOptionalNumber(form.maxGuests)
  if (maxGuests !== undefined) request.maxGuests = maxGuests

  const yearBuilt = parseOptionalNumber(form.yearBuilt)
  if (yearBuilt !== undefined) request.yearBuilt = yearBuilt

  if (form.slug.trim()) request.slug = form.slug.trim()
  if (form.metaTitle.trim()) request.metaTitle = form.metaTitle.trim()
  if (form.metaDescription.trim()) request.metaDescription = form.metaDescription.trim()

  const basePriceCents = parseOptionalNumber(form.basePriceCents)
  if (basePriceCents !== undefined) request.basePriceCents = basePriceCents

  if (form.currency.trim()) request.currency = form.currency.trim()

  const publishedAt = toIsoDateTime(form.publishedAt)
  if (publishedAt) request.publishedAt = publishedAt

  const expiresAt = toIsoDateTime(form.expiresAt)
  if (expiresAt) request.expiresAt = expiresAt

  return request
}

export function PropertyForm({
  mode,
  propertyId,
  initialProperty,
  onSuccess,
  onCancel,
}: PropertyFormProps) {
  const { t } = useLanguage()
  const isEdit = mode === 'edit'
  const [form, setForm] = useState<FormState>(
    initialProperty ? formStateFromProperty(initialProperty) : emptyFormState,
  )
  const [propertyTypes, setPropertyTypes] = useState<PropertyTypeResponse[]>([])
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [propertyTypesError, setPropertyTypesError] = useState<string | null>(null)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [propertyTypeError, setPropertyTypeError] = useState<string | null>(null)
  const [photosError, setPhotosError] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingTypes, setIsLoadingTypes] = useState(true)

  useEffect(() => {
    if (initialProperty) {
      setForm(formStateFromProperty(initialProperty))
    }
  }, [initialProperty])

  useEffect(() => {
    let cancelled = false

    async function loadPropertyTypes() {
      setIsLoadingTypes(true)
      setPropertyTypesError(null)
      try {
        const types = await listActivePropertyTypes()
        if (!cancelled) setPropertyTypes(types)
      } catch (error) {
        if (!cancelled) {
          setPropertyTypesError(error instanceof Error ? error.message : t('adminError'))
        }
      } finally {
        if (!cancelled) setIsLoadingTypes(false)
      }
    }

    void loadPropertyTypes()
    return () => {
      cancelled = true
    }
  }, [t])

  useEffect(() => {
    const previews = photos.map((photo) => URL.createObjectURL(photo))
    setPhotoPreviews(previews)
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview))
    }
  }, [photos])

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handlePhotosChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? [])
    setPhotosError(null)

    const invalidType = selected.find((file) => !file.type.startsWith('image/'))
    if (invalidType) {
      setPhotosError(t('adminPhotosInvalidType'))
      event.target.value = ''
      return
    }

    const tooLarge = selected.find((file) => file.size > MAX_PHOTO_BYTES)
    if (tooLarge) {
      setPhotosError(t('adminPhotosTooLarge'))
      event.target.value = ''
      return
    }

    setPhotos(selected)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setApiError(null)
    setTitleError(null)
    setPropertyTypeError(null)
    setPhotosError(null)

    let hasError = false
    if (!form.propertyTypeId) {
      setPropertyTypeError(t('adminPropertyTypeRequired'))
      hasError = true
    }
    if (!form.title.trim()) {
      setTitleError(t('adminTitleRequired'))
      hasError = true
    }
    if (!isEdit && photos.length === 0) {
      setPhotosError(t('adminPhotosRequired'))
      hasError = true
    }
    if (hasError) return

    setIsSubmitting(true)
    try {
      const request = buildRequest(form)
      const savedProperty = isEdit && propertyId
        ? await updateProperty(propertyId, request)
        : await createProperty(request)

      for (const [index, photo] of photos.entries()) {
        await uploadPropertyPhoto(savedProperty.id, photo, {
          isCover: !isEdit && index === 0,
          sortOrder: index,
          altText: form.title.trim(),
        })
      }

      onSuccess()
    } catch (error) {
      setApiError(error instanceof Error ? error.message : t('adminError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {!isEdit ? (
        <p className="admin-fk-warning" role="status">
          {t('adminOptionalRelationsNote')}
        </p>
      ) : null}

      {propertyTypesError ? <p className="admin-api-error">{propertyTypesError}</p> : null}

      <div className="admin-form-grid">
        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="propertyTypeId">{t('adminFieldPropertyType')}</Label>
          <Select
            value={form.propertyTypeId}
            onValueChange={(value) => updateField('propertyTypeId', value ?? '')}
            disabled={isLoadingTypes || propertyTypes.length === 0}
          >
            <SelectTrigger id="propertyTypeId" className="w-full" aria-invalid={propertyTypeError != null}>
              <SelectValue placeholder={isLoadingTypes ? t('adminLoading') : t('adminFieldPropertyType')} />
            </SelectTrigger>
            <SelectContent>
              {propertyTypes.map((propertyType) => (
                <SelectItem key={propertyType.id} value={propertyType.id}>
                  {propertyType.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {propertyTypeError ? <p className="admin-field-error">{propertyTypeError}</p> : null}
        </div>

        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="title">{t('adminFieldTitle')}</Label>
          <Input
            id="title"
            value={form.title}
            onChange={(event) => updateField('title', event.target.value)}
            aria-invalid={titleError != null}
          />
          {titleError ? <p className="admin-field-error">{titleError}</p> : null}
        </div>

        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="photos">{isEdit ? t('adminAddPhotos') : t('adminFieldPhotos')}</Label>
          <Input
            id="photos"
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotosChange}
            aria-invalid={photosError != null}
          />
          <p className="admin-field-hint">
            {isEdit ? t('adminPhotosOptional') : t('adminPhotosHint')}
          </p>
          {photosError ? <p className="admin-field-error">{photosError}</p> : null}
          {photoPreviews.length > 0 ? (
            <div className="admin-photo-previews">
              {photoPreviews.map((preview, index) => (
                <img
                  key={preview}
                  src={preview}
                  alt={`${t('adminFieldPhotos')} ${index + 1}`}
                  className="admin-photo-preview"
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="shortDescription">{t('adminFieldShortDescription')}</Label>
          <Textarea
            id="shortDescription"
            value={form.shortDescription}
            onChange={(event) => updateField('shortDescription', event.target.value)}
            rows={2}
          />
        </div>

        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="fullDescription">{t('adminFieldFullDescription')}</Label>
          <Textarea
            id="fullDescription"
            value={form.fullDescription}
            onChange={(event) => updateField('fullDescription', event.target.value)}
            rows={4}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="status">{t('adminFieldStatus')}</Label>
          <Select
            value={form.status}
            onValueChange={(value) => updateField('status', value as PropertyStatus)}
          >
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">{t('statusDraft')}</SelectItem>
              <SelectItem value="ACTIVE">{t('statusActive')}</SelectItem>
              <SelectItem value="INACTIVE">{t('statusInactive')}</SelectItem>
              <SelectItem value="ARCHIVED">{t('statusArchived')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="admin-form-field">
          <Label htmlFor="slug">{t('adminFieldSlug')}</Label>
          <Input id="slug" value={form.slug} onChange={(event) => updateField('slug', event.target.value)} />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="areaM2">{t('adminFieldAreaM2')}</Label>
          <Input
            id="areaM2"
            type="number"
            min="0"
            step="0.01"
            value={form.areaM2}
            onChange={(event) => updateField('areaM2', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="roomsCount">{t('adminFieldRoomsCount')}</Label>
          <Input
            id="roomsCount"
            type="number"
            min="0"
            value={form.roomsCount}
            onChange={(event) => updateField('roomsCount', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="bathroomsCount">{t('adminFieldBathroomsCount')}</Label>
          <Input
            id="bathroomsCount"
            type="number"
            min="0"
            value={form.bathroomsCount}
            onChange={(event) => updateField('bathroomsCount', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="floorNumber">{t('adminFieldFloorNumber')}</Label>
          <Input
            id="floorNumber"
            type="number"
            value={form.floorNumber}
            onChange={(event) => updateField('floorNumber', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="maxGuests">{t('adminFieldMaxGuests')}</Label>
          <Input
            id="maxGuests"
            type="number"
            min="0"
            value={form.maxGuests}
            onChange={(event) => updateField('maxGuests', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="yearBuilt">{t('adminFieldYearBuilt')}</Label>
          <Input
            id="yearBuilt"
            type="number"
            min="0"
            value={form.yearBuilt}
            onChange={(event) => updateField('yearBuilt', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="basePriceCents">{t('adminFieldBasePriceCents')}</Label>
          <Input
            id="basePriceCents"
            type="number"
            min="0"
            value={form.basePriceCents}
            onChange={(event) => updateField('basePriceCents', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="currency">{t('adminFieldCurrency')}</Label>
          <Input
            id="currency"
            value={form.currency}
            onChange={(event) => updateField('currency', event.target.value)}
            maxLength={3}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="metaTitle">{t('adminFieldMetaTitle')}</Label>
          <Input
            id="metaTitle"
            value={form.metaTitle}
            onChange={(event) => updateField('metaTitle', event.target.value)}
          />
        </div>

        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="metaDescription">{t('adminFieldMetaDescription')}</Label>
          <Textarea
            id="metaDescription"
            value={form.metaDescription}
            onChange={(event) => updateField('metaDescription', event.target.value)}
            rows={2}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="publishedAt">{t('adminFieldPublishedAt')}</Label>
          <Input
            id="publishedAt"
            type="datetime-local"
            value={form.publishedAt}
            onChange={(event) => updateField('publishedAt', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="expiresAt">{t('adminFieldExpiresAt')}</Label>
          <Input
            id="expiresAt"
            type="datetime-local"
            value={form.expiresAt}
            onChange={(event) => updateField('expiresAt', event.target.value)}
          />
        </div>
      </div>

      {apiError ? <p className="admin-api-error">{apiError}</p> : null}

      <div className="admin-form-actions">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('adminCancel')}
        </Button>
        <Button type="submit" disabled={isSubmitting || isLoadingTypes}>
          {isSubmitting ? t('adminUploadingPhotos') : t('adminSave')}
        </Button>
      </div>
    </form>
  )
}
