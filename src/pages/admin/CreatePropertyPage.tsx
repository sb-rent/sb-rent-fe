import { useNavigate } from 'react-router-dom'
import { AdminBackLink } from '@/components/admin/AdminBackLink'
import { PropertyForm } from '@/components/admin/PropertyForm'
import { useLanguage } from '@/i18n/LanguageProvider'

export function CreatePropertyPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <AdminBackLink to="/admin/properties" label={t('adminBackToList')} />
          <h1>{t('adminCreateProperty')}</h1>
        </div>
      </section>

      <section className="admin-create-section">
        <PropertyForm
          mode="create"
          onSuccess={() => navigate('/admin/properties')}
          onCancel={() => navigate('/admin/properties')}
        />
      </section>
    </main>
  )
}
