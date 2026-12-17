import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProperty } from '@/api/properties'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { TranslationKey } from '@/i18n/translations'
import {
  formatPropertyDate,
  formatPropertyPrice,
  getPropertyImageUrl,
  propertyImageFallback,
} from '@/lib/propertyFormat'
import { mockProperties } from '@/mocks/properties'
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

export function PropertyPage() {
  const { id } = useParams()
  const { locale, t } = useLanguage()
  const [property, setProperty] = useState<PropertyResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const found = mockProperties.find((item) => item.id === id)
    if (found) {
      setProperty(found)
      setError(null)
      setIsLoading(false)
      return
    }

    if (!id) {
      setProperty(null)
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)
    setError(null)

    getProperty(id)
      .then((data) => {
        if (!cancelled) setProperty(data)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        setProperty(null)
        const status =
          loadError instanceof Error && 'status' in loadError
            ? Number(loadError.status)
            : 0
        setError(status >= 500 ? t('adminError') : null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, t])

  return (
    <main className="app-shell">
      <AdminBackLink to="/apartments" label={t('listingBack')} />

      {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}

      {!isLoading && !property ? (
        <p className="admin-state-message">{error ?? t('listingNotFound')}</p>
      ) : null}

      {!isLoading && property ? (
        <Card>
          <img
            className="listing-photo"
            src={getPropertyImageUrl(property)}
            alt={property.title}
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = propertyImageFallback
            }}
          />
          <CardHeader>
            <div className="property-card-header">
              <Badge>{t(statusTranslationKeys[property.status])}</Badge>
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
