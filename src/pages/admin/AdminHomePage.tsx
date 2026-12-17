import { Link } from 'react-router-dom'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/i18n/LanguageProvider'

export function AdminHomePage() {
  const { t } = useLanguage()

  const links = [
    {
      to: '/admin/properties',
      title: t('adminLinkProperties'),
      description: t('adminLinkPropertiesDesc'),
    },
    {
      to: '/admin/property-types',
      title: t('adminLinkPropertyTypes'),
      description: t('adminLinkPropertyTypesDesc'),
    },
  ]

  return (
    <main className="app-shell">
      <section className="page-hero">
        <div>
          <h1>{t('adminHomeTitle')}</h1>
          <p className="hero-copy">{t('adminHomeSubtitle')}</p>
        </div>
      </section>

      <section className="admin-hub-grid" aria-label={t('adminHomeTitle')}>
        {links.map((link) => (
          <Link key={link.to} to={link.to} className="admin-hub-card-link">
            <Card className="admin-hub-card">
              <CardHeader>
                <CardTitle>{link.title}</CardTitle>
                <CardDescription>{link.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </main>
  )
}
