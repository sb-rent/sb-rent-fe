import { Link } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { formatPropertyDate, formatPropertyPrice } from '@/lib/propertyFormat'
import type { PropertyResponse, PropertyStatus } from '@/types/property'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { TranslationKey } from '@/i18n/translations'

const statusTranslationKeys: Record<PropertyStatus, TranslationKey> = {
  ACTIVE: 'statusActive',
  INACTIVE: 'statusInactive',
  DRAFT: 'statusDraft',
  ARCHIVED: 'statusArchived',
}

type AdminPropertyTableProps = {
  properties: PropertyResponse[]
}

export function AdminPropertyTable({ properties }: AdminPropertyTableProps) {
  const { locale, t } = useLanguage()

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('adminColTitle')}</TableHead>
          <TableHead>{t('adminColType')}</TableHead>
          <TableHead>{t('adminColStatus')}</TableHead>
          <TableHead>{t('adminColPrice')}</TableHead>
          <TableHead>{t('adminColUpdated')}</TableHead>
          <TableHead>{t('adminColActions')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {properties.map((property) => (
          <TableRow key={property.id}>
            <TableCell className="font-medium">{property.title}</TableCell>
            <TableCell>{property.propertyTypeName ?? '—'}</TableCell>
            <TableCell>
              <span className={`status-badge status-${property.status.toLowerCase()}`}>
                {t(statusTranslationKeys[property.status])}
              </span>
            </TableCell>
            <TableCell>
              {property.basePriceCents != null && property.currency
                ? formatPropertyPrice(
                    {
                      ...property,
                      basePriceCents: property.basePriceCents,
                      currency: property.currency,
                    },
                    locale,
                  )
                : '—'}
            </TableCell>
            <TableCell>{formatPropertyDate(property.updatedAt, locale)}</TableCell>
            <TableCell>
              <div className="admin-table-actions">
                <Link to={`/admin/properties/${property.id}/edit`}>
                  <Button variant="outline" size="sm">
                    {t('adminEdit')}
                  </Button>
                </Link>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
