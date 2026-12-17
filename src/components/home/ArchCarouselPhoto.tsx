import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  formatPropertyPrice,
  getPropertyImageUrl,
  propertyImageFallback,
} from '@/lib/propertyFormat'
import type { PropertyResponse } from '@/types/property'
import { useLanguage } from '@/i18n/LanguageProvider'

const OVERLAY_REVEAL_MS = 500

function useOverlayReveal(visible: boolean) {
  const [opacity, setOpacity] = useState(0)
  const opacityRef = useRef(0)
  const frameRef = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(frameRef.current)
    const start = opacityRef.current
    const end = visible ? 1 : 0
    if (Math.abs(start - end) < 0.001) return

    const startTime = performance.now()

    const step = (time: number) => {
      const progress = Math.min(1, (time - startTime) / OVERLAY_REVEAL_MS)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = start + (end - start) * eased
      opacityRef.current = next
      setOpacity(next)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step)
      }
    }

    frameRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameRef.current)
  }, [visible])

  return opacity
}

type ArchCarouselPhotoProps = {
  property: PropertyResponse
  isActive: boolean
  width: number
  positionStyle: CSSProperties
  onSelect: () => void
}

export function ArchCarouselPhoto({
  property,
  isActive,
  width,
  positionStyle,
  onSelect,
}: ArchCarouselPhotoProps) {
  const { locale, t } = useLanguage()
  const overlayOpacity = useOverlayReveal(isActive)

  return (
    <div className="arch-photo-hit" style={positionStyle}>
      <button
        type="button"
        className={`arch-photo ${isActive ? 'arch-photo-active' : ''}`}
        style={{ width, aspectRatio: '16 / 10' }}
        onClick={onSelect}
        aria-label={property.title}
      >
        <div className="arch-photo-clip">
          <img
            src={getPropertyImageUrl(property)}
            alt={property.title}
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = propertyImageFallback
            }}
          />
          <div
            className="arch-photo-overlay"
            style={{
              opacity: overlayOpacity,
              transform: `translateY(${(1 - overlayOpacity) * 12}px)`,
              pointerEvents: overlayOpacity < 0.05 ? 'none' : 'auto',
            }}
            aria-hidden={overlayOpacity < 0.05}
          >
            <span className="arch-photo-title">{property.title}</span>
            <span className="arch-photo-price">
              {formatPropertyPrice(property, locale)} {t('perMonth')}
            </span>
          </div>
        </div>
      </button>
    </div>
  )
}
