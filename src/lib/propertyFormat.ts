import type { PropertyResponse } from '@/types/property'

export const defaultPropertyImage = '/apt-photo.jpg'

export const propertyImageFallback =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"%3E%3Cdefs%3E%3ClinearGradient id="a" x1="0" x2="1" y1="0" y2="1"%3E%3Cstop stop-color="%23dbeafe"/%3E%3Cstop offset="1" stop-color="%2393c5fd"/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="720" height="480" fill="url(%23a)"/%3E%3Crect x="150" y="170" width="420" height="220" rx="18" fill="%23ffffff" opacity=".9"/%3E%3Cpath d="M120 205 360 90l240 115" fill="none" stroke="%232563eb" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/%3E%3Crect x="205" y="235" width="86" height="70" rx="8" fill="%23bfdbfe"/%3E%3Crect x="318" y="235" width="86" height="70" rx="8" fill="%23bfdbfe"/%3E%3Crect x="431" y="235" width="86" height="70" rx="8" fill="%23bfdbfe"/%3E%3Crect x="317" y="324" width="86" height="66" rx="8" fill="%232563eb"/%3E%3C/svg%3E'

export function getPropertyImageUrl(property: PropertyResponse) {
  return property.imageUrl ?? defaultPropertyImage
}

export function formatPropertyPrice(property: PropertyResponse, locale: string) {
  const cents = property.basePriceCents ?? 0
  const currency = property.currency ?? 'USD'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

export function formatPropertyDate(value: string | null | undefined, locale: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}
