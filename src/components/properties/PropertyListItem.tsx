import { Link } from 'react-router-dom'
import {
  formatPropertyDate,
  formatPropertyPrice,
  getPropertyImageUrl,
  propertyImageFallback,
} from '@/lib/propertyFormat'
import type { PropertyResponse, PropertyStatus } from '@/types/property'
import { useLanguage } from '@/i18n/LanguageProvider'
import type { TranslationKey } from '@/i18n/translations'

const statusTranslationKeys: Record<PropertyStatus, TranslationKey> = {
  ACTIVE: 'statusActive',
  INACTIVE: 'statusInactive',
  DRAFT: 'statusDraft',
  ARCHIVED: 'statusArchived',
}

type PropertyListItemProps = {
  property: PropertyResponse
}

export function PropertyListItem({ property }: PropertyListItemProps) {
  const { locale, t } = useLanguage()

  return (
    <Link to={`/apartments/${property.id}`} className="property-card-link">
    <article className="property-card">
      <img
        className="property-photo"
        src={getPropertyImageUrl(property)}
        alt={property.title}
        onError={(event) => {
          event.currentTarget.onerror = null
          event.currentTarget.src = propertyImageFallback
        }}
      />

      <div className="property-content">
        <div className="property-card-header">
          <span className={`status-badge status-${property.status.toLowerCase()}`}>
            {t(statusTranslationKeys[property.status])}
          </span>
          <span className="property-type">{property.propertyTypeName}</span>
        </div>

        <h2>{property.title}</h2>
        <p>{property.shortDescription}</p>

        <dl className="property-stats">
          <div>
            <dt>{t('area')}</dt>
            <dd>
              {property.areaM2} m<sup>2</sup>
            </dd>
          </div>
          <div>
            <dt>{t('rooms')}</dt>
            <dd>{property.roomsCount}</dd>
          </div>
          <div>
            <dt>{t('baths')}</dt>
            <dd>{property.bathroomsCount}</dd>
          </div>
          <div>
            <dt>{t('guests')}</dt>
            <dd>{property.maxGuests}</dd>
          </div>
        </dl>

        <div className="property-card-footer">
          <div>
            <span className="price">{formatPropertyPrice(property, locale)}</span>
            <span className="price-caption">{t('perMonth')}</span>
          </div>
          <span className="published-date">
            {t('published')} {formatPropertyDate(property.publishedAt, locale)}
          </span>
        </div>
      </div>
    </article>
    </Link>
  )
}
