import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listProperties } from '@/api/properties'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { AdminPropertyTable } from '@/components/admin/AdminPropertyTable'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { PropertyResponse } from '@/types/property'

export function AdminPropertiesPage() {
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
        if (!cancelled) {
          setProperties(data)
        }
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error ? loadError.message : t('adminError')
          setError(message)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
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
          <AdminBackLink to="/admin" />
          <h1>{t('adminPropertiesTitle')}</h1>
          <p className="hero-copy">{t('adminPropertiesSubtitle')}</p>
        </div>
        <Link to="/admin/properties/new">
          <Button>{t('adminCreateProperty')}</Button>
        </Link>
      </section>

      <section className="admin-properties-section" aria-label={t('adminPropertiesTitle')}>
        {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}
        {!isLoading && error ? (
          <p className="admin-state-message admin-state-error">{error}</p>
        ) : null}
        {!isLoading && !error && properties.length === 0 ? (
          <p className="admin-state-message">{t('adminNoProperties')}</p>
        ) : null}
        {!isLoading && !error && properties.length > 0 ? (
          <AdminPropertyTable properties={properties} />
        ) : null}
      </section>
    </main>
  )
}
