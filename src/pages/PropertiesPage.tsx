import { useEffect, useState } from 'react'
import { listPropertyPhotos, propertyPhotoUrl } from '@/api/media'
import { listProperties } from '@/api/properties'
import { PropertyListItem } from '@/components/properties/PropertyListItem'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { PropertyResponse } from '@/types/property'

export function PropertiesPage() {
  const { t } = useLanguage()
  const [properties, setProperties] = useState<PropertyResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadProperties() {
      setIsLoading(true)
      setError(null)
      try {
        const data = await listProperties()
        const active = data.filter((property) => property.status === 'ACTIVE')
        const withPhotos = await Promise.all(
          active.map(async (property) => {
            try {
              const photos = await listPropertyPhotos(property.id)
              return { ...property, imageUrl: propertyPhotoUrl(photos) }
            } catch {
              return property
            }
          }),
        )
        if (!cancelled) setProperties(withPhotos)
      } catch {
        if (!cancelled) {
          setProperties([])
          setError(t('listingLoadError'))
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadProperties()
    return () => {
      cancelled = true
    }
  }, [t])

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <h1>{t('apartmentsTitle')}</h1>
          <p className="hero-copy">{t('apartmentsSubtitle')}</p>
        </div>
      </section>

      <section className="properties-list" aria-label={t('apartmentsTitle')}>
        {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}
        {!isLoading && error ? (
          <p className="admin-state-message admin-state-error">{error}</p>
        ) : null}
        {!isLoading && !error && properties.length === 0 ? (
          <p className="admin-state-message">{t('listingEmpty')}</p>
        ) : null}
        {!isLoading && !error
          ? properties.map((property) => (
              <PropertyListItem key={property.id} property={property} />
            ))
          : null}
      </section>
    </main>
  )
}
