import { NavLink, useLocation } from 'react-router-dom'
import { useLanguage } from '@/i18n/LanguageProvider'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function TopMenu() {
  const { language, setLanguage, t } = useLanguage()
  const location = useLocation()
  const isAdminActive =
    location.pathname === '/admin' || location.pathname.startsWith('/admin/')

  return (
    <header className="top-menu">
      <div className="top-menu-inner">
        <NavLink to="/" className="top-menu-brand">
          {t('siteName')}
        </NavLink>

        <nav className="top-menu-nav" aria-label="Main navigation">
          <NavLink
            to="/"
            className={({ isActive }) =>
              cn(buttonVariants({ variant: 'ghost', size: 'sm' }), isActive && 'bg-muted')
            }
          >
            {t('navHome')}
          </NavLink>
          <NavLink
            to="/apartments"
            className={({ isActive }) =>
              cn(buttonVariants({ variant: 'ghost', size: 'sm' }), isActive && 'bg-muted')
            }
          >
            {t('navApartments')}
          </NavLink>
          <NavLink
            to="/admin"
            className={() =>
              cn(buttonVariants({ variant: 'ghost', size: 'sm' }), isAdminActive && 'bg-muted')
            }
          >
            {t('navAdmin')}
          </NavLink>
        </nav>

        <div className="top-menu-lang" role="group" aria-label="Language">
          <Button
            type="button"
            size="sm"
            variant={language === 'ru' ? 'default' : 'outline'}
            onClick={() => setLanguage('ru')}
          >
            {t('languageRu')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={language === 'bg' ? 'default' : 'outline'}
            onClick={() => setLanguage('bg')}
          >
            {t('languageBg')}
          </Button>
        </div>
      </div>
    </header>
  )
}
