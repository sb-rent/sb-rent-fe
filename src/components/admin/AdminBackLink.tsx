import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/i18n/LanguageProvider'

type AdminBackLinkProps = {
  to: string
  label?: string
}

export function AdminBackLink({ to, label }: AdminBackLinkProps) {
  const { t } = useLanguage()

  return (
    <Link to={to} className="admin-back-link">
      <Button variant="ghost" size="sm">
        {label ?? t('adminBackToAdmin')}
      </Button>
    </Link>
  )
}
