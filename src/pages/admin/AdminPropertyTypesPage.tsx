import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listPropertyTypes } from '@/api/propertyTypes'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { AdminPropertyTypeTable } from '@/components/admin/AdminPropertyTypeTable'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { PropertyTypeResponse } from '@/types/propertyType'

export function AdminPropertyTypesPage() {
  const { t } = useLanguage()
  const [propertyTypes, setPropertyTypes] = useState<PropertyTypeResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadPropertyTypes() {
      setIsLoading(true)
      setError(null)
      try {
        const data = await listPropertyTypes()
        if (!cancelled) setPropertyTypes(data)
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : t('adminError'))
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadPropertyTypes()
    return () => {
      cancelled = true
    }
  }, [t])

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <AdminBackLink to="/admin" />
          <h1>{t('adminPropertyTypesTitle')}</h1>
          <p className="hero-copy">{t('adminPropertyTypesSubtitle')}</p>
        </div>
        <Link to="/admin/property-types/new">
          <Button>{t('adminCreatePropertyType')}</Button>
        </Link>
      </section>

      <section className="admin-properties-section" aria-label={t('adminPropertyTypesTitle')}>
        {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}
        {!isLoading && error ? (
          <p className="admin-state-message admin-state-error">{error}</p>
        ) : null}
        {!isLoading && !error && propertyTypes.length === 0 ? (
          <p className="admin-state-message">{t('adminNoPropertyTypes')}</p>
        ) : null}
        {!isLoading && !error && propertyTypes.length > 0 ? (
          <AdminPropertyTypeTable propertyTypes={propertyTypes} />
        ) : null}
      </section>
    </main>
  )
}
