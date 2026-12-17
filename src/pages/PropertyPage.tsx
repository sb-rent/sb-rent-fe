import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { listPropertyPhotos, propertyPhotoUrl } from '@/api/media'
import { getProperty } from '@/api/properties'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { TranslationKey } from '@/i18n/translations'
import {
  defaultPropertyImage,
  formatPropertyDate,
  formatPropertyPrice,
  propertyImageFallback,
} from '@/lib/propertyFormat'
import type { MediaResponse } from '@/types/media'
import type { PropertyResponse, PropertyStatus } from '@/types/property'

const statusTranslationKeys: Record<PropertyStatus, TranslationKey> = {
  ACTIVE: 'statusActive',
  INACTIVE: 'statusInactive',
  DRAFT: 'statusDraft',
  ARCHIVED: 'statusArchived',
}

function displayValue(value: number | null | undefined) {
  return value == null ? '—' : String(value)
}

function responseStatus(error: unknown) {
  if (!(error instanceof Error) || !('status' in error)) return 0
  const status = Number(error.status)
  return Number.isFinite(status) ? status : 0
}

export function PropertyPage() {
  const { id } = useParams()
  const { locale, t } = useLanguage()
  const [property, setProperty] = useState<PropertyResponse | null>(null)
  const [photos, setPhotos] = useState<MediaResponse[]>([])
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) {
      setProperty(null)
      setPhotos([])
      setNotFound(true)
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)
    setError(null)
    setNotFound(false)
    setProperty(null)
    setPhotos([])
    setSelectedUrl(null)

    getProperty(id)
      .then(async (data) => {
        const media = await listPropertyPhotos(id).catch(() => [])
        if (cancelled) return
        setProperty(data)
        setPhotos(media)
        setSelectedUrl(propertyPhotoUrl(media) ?? null)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        const status = responseStatus(loadError)
        setProperty(null)
        setPhotos([])
        if (status >= 400 && status < 500) {
          setNotFound(true)
          return
        }
        setError(t('listingLoadError'))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, t])

  const imageUrl = selectedUrl ?? defaultPropertyImage

  return (
    <main className="app-shell">
      <Link to="/apartments" className="admin-back-link">
        <Button variant="ghost" size="sm">
          {t('listingBack')}
        </Button>
      </Link>

      {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}
      {!isLoading && error ? (
        <p className="admin-state-message admin-state-error">{error}</p>
      ) : null}
      {!isLoading && notFound ? (
        <p className="admin-state-message">{t('listingNotFound')}</p>
      ) : null}

      {!isLoading && property ? (
        <Card>
          <img
            className="listing-photo"
            src={imageUrl}
            alt={property.title}
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = propertyImageFallback
            }}
          />
          {photos.length > 1 ? (
            <div className="listing-thumbs">
              {photos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  className={`listing-thumb${photo.url === selectedUrl ? ' listing-thumb-active' : ''}`}
                  onClick={() => setSelectedUrl(photo.url)}
                >
                  <img src={photo.url} alt={photo.altText ?? property.title} />
                </button>
              ))}
            </div>
          ) : null}
          <CardHeader>
            <div className="property-card-header">
              <span className={`status-badge status-${property.status.toLowerCase()}`}>
                {t(statusTranslationKeys[property.status])}
              </span>
              {property.propertyTypeName ? (
                <span className="property-type">{property.propertyTypeName}</span>
              ) : null}
            </div>
            <CardTitle className="pt-3">
              <h1 className="listing-title">{property.title}</h1>
            </CardTitle>
            {property.shortDescription ? (
              <p className="text-muted-foreground">{property.shortDescription}</p>
            ) : null}
          </CardHeader>
          <CardContent>
            {property.fullDescription ? (
              <p className="listing-description">{property.fullDescription}</p>
            ) : null}
            <dl className="property-stats">
              <div>
                <dt>{t('area')}</dt>
                <dd>
                  {property.areaM2 == null ? '—' : <>{property.areaM2} m<sup>2</sup></>}
                </dd>
              </div>
              <div>
                <dt>{t('rooms')}</dt>
                <dd>{displayValue(property.roomsCount)}</dd>
              </div>
              <div>
                <dt>{t('baths')}</dt>
                <dd>{displayValue(property.bathroomsCount)}</dd>
              </div>
              <div>
                <dt>{t('guests')}</dt>
                <dd>{displayValue(property.maxGuests)}</dd>
              </div>
              <div>
                <dt>{t('listingFloor')}</dt>
                <dd>{displayValue(property.floorNumber)}</dd>
              </div>
              <div>
                <dt>{t('listingYear')}</dt>
                <dd>{displayValue(property.yearBuilt)}</dd>
              </div>
            </dl>
          </CardContent>
          <CardFooter className="justify-between">
            <div>
              <span className="price">{formatPropertyPrice(property, locale)}</span>
              <span className="price-caption">{t('perMonth')}</span>
            </div>
            <span className="published-date">
              {t('published')} {formatPropertyDate(property.publishedAt, locale)}
            </span>
          </CardFooter>
        </Card>
      ) : null}
    </main>
  )
}
