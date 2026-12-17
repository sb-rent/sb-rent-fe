import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getProperty } from '@/api/properties'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { PropertyForm } from '@/components/admin/PropertyForm'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { PropertyResponse } from '@/types/property'

export function EditPropertyPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [property, setProperty] = useState<PropertyResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    const propertyId = id
    let cancelled = false

    async function loadProperty() {
      setIsLoading(true)
      setError(null)
      try {
        const data = await getProperty(propertyId)
        if (!cancelled) setProperty(data)
      } catch (loadError) {
        if (!cancelled) {
          const status = loadError instanceof Error && 'status' in loadError ? loadError.status : null
          if (status === 404) {
            setError(t('adminPropertyNotFound'))
          } else {
            setError(loadError instanceof Error ? loadError.message : t('adminError'))
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadProperty()
    return () => {
      cancelled = true
    }
  }, [id, t])

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <AdminBackLink to="/admin/properties" label={t('adminBackToList')} />
          <h1>{t('adminEditProperty')}</h1>
        </div>
      </section>

      <section className="admin-create-section">
        {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}
        {!isLoading && error ? (
          <p className="admin-state-message admin-state-error">{error}</p>
        ) : null}
        {!isLoading && !error && property && id ? (
          <PropertyForm
            mode="edit"
            propertyId={id}
            initialProperty={property}
            onSuccess={() => navigate('/admin/properties')}
            onCancel={() => navigate('/admin/properties')}
          />
        ) : null}
      </section>
    </main>
  )
}
