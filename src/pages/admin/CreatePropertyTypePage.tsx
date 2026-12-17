import { useNavigate } from 'react-router-dom'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { PropertyTypeForm } from '@/components/admin/PropertyTypeForm'
import { useLanguage } from '@/i18n/LanguageProvider'

export function CreatePropertyTypePage() {
  const { t } = useLanguage()
  const navigate = useNavigate()

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <AdminBackLink to="/admin/property-types" label={t('adminBackToList')} />
          <h1>{t('adminCreatePropertyType')}</h1>
        </div>
      </section>

      <section className="admin-create-section">
        <PropertyTypeForm
          mode="create"
          onSuccess={() => navigate('/admin/property-types')}
          onCancel={() => navigate('/admin/property-types')}
        />
      </section>
    </main>
  )
}
