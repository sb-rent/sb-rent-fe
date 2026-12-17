import { Link } from 'react-router-dom'
import { PropertyArchCarousel } from '@/components/home/PropertyArchCarousel'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/i18n/LanguageProvider'

export function HomePage() {
  const { t } = useLanguage()

  return (
    <>
      <PropertyArchCarousel />

      <main className="app-shell home-page">
        <section className="home-hero">
          <h1>{t('homeTitle')}</h1>
          <p className="home-description">{t('homeDescription')}</p>
          <Link to="/apartments">
            <Button size="lg">{t('homeCta')}</Button>
          </Link>
        </section>
      </main>
    </>
  )
}
