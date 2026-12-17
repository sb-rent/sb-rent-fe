import { mockProperties } from '@/mocks/properties'
import { PropertyListItem } from '@/components/properties/PropertyListItem'
import { useLanguage } from '@/i18n/LanguageProvider'

export function PropertiesPage() {
  const { t } = useLanguage()

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <h1>{t('apartmentsTitle')}</h1>
          <p className="hero-copy">{t('apartmentsSubtitle')}</p>
        </div>
      </section>

      <section className="properties-list" aria-label={t('apartmentsTitle')}>
        {mockProperties.map((property) => (
          <PropertyListItem key={property.id} property={property} />
        ))}
      </section>
    </main>
  )
}
