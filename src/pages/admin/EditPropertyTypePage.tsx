import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getPropertyType } from '@/api/propertyTypes'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { PropertyTypeForm } from '@/components/admin/PropertyTypeForm'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { PropertyTypeResponse } from '@/types/propertyType'

export function EditPropertyTypePage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [propertyType, setPropertyType] = useState<PropertyTypeResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    const propertyTypeId = id
    let cancelled = false

    async function loadPropertyType() {
      setIsLoading(true)
      setError(null)
      try {
        const data = await getPropertyType(propertyTypeId)
        if (!cancelled) setPropertyType(data)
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

    void loadPropertyType()
    return () => {
      cancelled = true
    }
  }, [id, t])

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <AdminBackLink to="/admin/property-types" label={t('adminBackToList')} />
          <h1>{t('adminEditPropertyType')}</h1>
        </div>
      </section>

      <section className="admin-create-section">
        {isLoading ? <p className="admin-state-message">{t('adminLoading')}</p> : null}
        {!isLoading && error ? (
          <p className="admin-state-message admin-state-error">{error}</p>
        ) : null}
        {!isLoading && !error && propertyType && id ? (
          <PropertyTypeForm
            mode="edit"
            propertyTypeId={id}
            initialValues={propertyType}
            onSuccess={() => navigate('/admin/property-types')}
            onCancel={() => navigate('/admin/property-types')}
          />
        ) : null}
      </section>
    </main>
  )
}
