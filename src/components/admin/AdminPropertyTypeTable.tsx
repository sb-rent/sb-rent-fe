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
import type { PropertyTypeResponse } from '@/types/propertyType'
import { useLanguage } from '@/i18n/LanguageProvider'

type AdminPropertyTypeTableProps = {
  propertyTypes: PropertyTypeResponse[]
}

export function AdminPropertyTypeTable({ propertyTypes }: AdminPropertyTypeTableProps) {
  const { t } = useLanguage()

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('adminColCode')}</TableHead>
          <TableHead>{t('adminColName')}</TableHead>
          <TableHead>{t('adminColSortOrder')}</TableHead>
          <TableHead>{t('adminColActive')}</TableHead>
          <TableHead>{t('adminColActions')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {propertyTypes.map((propertyType) => (
          <TableRow key={propertyType.id}>
            <TableCell className="font-medium">{propertyType.code}</TableCell>
            <TableCell>{propertyType.name}</TableCell>
            <TableCell>{propertyType.sortOrder ?? 0}</TableCell>
            <TableCell>{propertyType.isActive === false ? t('adminNo') : t('adminYes')}</TableCell>
            <TableCell>
              <div className="admin-table-actions">
                <Link to={`/admin/property-types/${propertyType.id}/edit`}>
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
