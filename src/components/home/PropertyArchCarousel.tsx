import { mockProperties } from '@/mocks/properties'
import { useLanguage } from '@/i18n/LanguageProvider'
import { ArchCarouselPhoto } from './ArchCarouselPhoto'
import {
  getArchPosition,
  getWrappedRelativePos,
  useArchCarouselLayout,
  useArchParallax,
} from './useArchParallax'
import './PropertyArchCarousel.css'

export function PropertyArchCarousel() {
  const { t } = useLanguage()
  const { offset, containerRef, goTo, isPaused } = useArchParallax(
    mockProperties.length,
  )
  const { cardWidth, containerWidth, measureRef, visibleRange } =
    useArchCarouselLayout(containerRef)

  return (
    <section className="arch-carousel-section" aria-label="Featured apartments">
      <div className="arch-carousel" ref={containerRef} tabIndex={0}>
        <div
          className={`arch-carousel-scene ${isPaused ? 'arch-carousel-scene-paused' : ''}`}
        >
          <div ref={measureRef} className="arch-photo-measure" aria-hidden />
          {visibleRange > 0 &&
            mockProperties.map((property, index) => {
              const relativePos = getWrappedRelativePos(
                index,
                offset,
                mockProperties.length,
              )

              if (Math.abs(relativePos) > visibleRange) return null

              const position = getArchPosition(relativePos, cardWidth, containerWidth)
              const isActive = Math.abs(relativePos) < 0.45

              return (
                <ArchCarouselPhoto
                  key={property.id}
                  property={property}
                  isActive={isActive}
                  width={cardWidth}
                  onSelect={() => goTo(index)}
                  positionStyle={{
                    transform: `translate3d(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px), ${position.translateZ}px) scale(${position.scale}) rotateY(${position.rotateY}deg)`,
                    opacity: position.opacity,
                    zIndex: position.zIndex,
                    filter: position.blur ? `blur(${position.blur}px)` : undefined,
                  }}
                />
              )
            })}
        </div>
      </div>
      <p className="arch-carousel-hint">{t('scrollHint')}</p>
    </section>
  )
}
