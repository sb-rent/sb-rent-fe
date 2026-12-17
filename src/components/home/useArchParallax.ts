import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'

const WHEEL_PAUSE_MS = 4000
const OFFSET_PER_MS = 1 / 12000
const WHEEL_OFFSET_FACTOR = 0.0014
const SNAP_DURATION_MS = 650
const MAX_ARCH_DISTANCE = 3.5
const EDGE_PEEK_RATIO = 0.32
const SPREAD_STRENGTH = 0.38
const GAP_CENTER_RATIO_MIN = 0.08
const GAP_CENTER_RATIO_MAX = 0.22
const GAP_CORNER_RATIO_MIN = 0
const GAP_CORNER_RATIO_MAX = 0.05

export function useArchParallax(itemCount: number) {
  const [offset, setOffset] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const pauseUntilRef = useRef(0)
  const offsetRef = useRef(0)
  const animationRef = useRef(0)

  useEffect(() => {
    offsetRef.current = offset
  }, [offset])

  const pauseAutoScroll = useCallback(() => {
    pauseUntilRef.current = Date.now() + WHEEL_PAUSE_MS
  }, [])

  const animateOffsetTo = useCallback((target: number) => {
    cancelAnimationFrame(animationRef.current)
    const start = offsetRef.current
    const startTime = performance.now()

    const step = (time: number) => {
      const progress = Math.min(1, (time - startTime) / SNAP_DURATION_MS)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = start + (target - start) * eased
      setOffset(next)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(step)
      }
    }

    animationRef.current = requestAnimationFrame(step)
  }, [])

  const goTo = useCallback(
    (index: number) => {
      if (itemCount === 0) return
      pauseAutoScroll()

      const current = offsetRef.current
      const normalized = ((index % itemCount) + itemCount) % itemCount
      const currentMod =
        ((current % itemCount) + itemCount) % itemCount
      let delta = normalized - currentMod

      if (delta > itemCount / 2) delta -= itemCount
      if (delta < -itemCount / 2) delta += itemCount

      animateOffsetTo(current + delta)
    },
    [animateOffsetTo, itemCount, pauseAutoScroll],
  )

  const hoverCountRef = useRef(0)
  const isPausedRef = useRef(false)

  const setPaused = useCallback((paused: boolean) => {
    if (isPausedRef.current === paused) return
    isPausedRef.current = paused
    setIsPaused(paused)
  }, [])

  useEffect(() => {
    if (itemCount === 0) return

    let frame = 0
    let lastTime = performance.now()

    const animate = (time: number) => {
      const delta = time - lastTime
      lastTime = time

      if (!isPausedRef.current && Date.now() >= pauseUntilRef.current) {
        setOffset((current) => current + OFFSET_PER_MS * delta)
      }

      frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [itemCount])

  useEffect(() => {
    const container = containerRef.current
    if (!container || itemCount === 0) return

    const CARD_HOVER_PADDING = 10

    const isPointerOverCard = (x: number, y: number) => {
      const cards = container.querySelectorAll<HTMLElement>('.arch-photo')
      for (const card of cards) {
        const rect = card.getBoundingClientRect()
        if (
          x >= rect.left - CARD_HOVER_PADDING &&
          x <= rect.right + CARD_HOVER_PADDING &&
          y >= rect.top - CARD_HOVER_PADDING &&
          y <= rect.bottom + CARD_HOVER_PADDING
        ) {
          return true
        }
      }
      return false
    }

    const onPointerMove = (event: PointerEvent) => {
      setPaused(isPointerOverCard(event.clientX, event.clientY))
    }

    const onPointerEnter = (event: PointerEvent) => {
      setPaused(isPointerOverCard(event.clientX, event.clientY))
    }

    const onPointerLeave = () => {
      hoverCountRef.current = 0
      setPaused(false)
    }

    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      pauseAutoScroll()
      cancelAnimationFrame(animationRef.current)
      setOffset((current) => current + event.deltaY * WHEEL_OFFSET_FACTOR)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        pauseAutoScroll()
        animateOffsetTo(offsetRef.current + 1)
      }
      if (event.key === 'ArrowLeft') {
        pauseAutoScroll()
        animateOffsetTo(offsetRef.current - 1)
      }
    }

    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof HTMLButtonElement) {
        hoverCountRef.current = 1
        setPaused(true)
      }
    }

    const onFocusOut = (event: FocusEvent) => {
      if (event.target instanceof HTMLButtonElement) {
        hoverCountRef.current = 0
        setPaused(false)
      }
    }

    container.addEventListener('pointerenter', onPointerEnter)
    container.addEventListener('pointermove', onPointerMove)
    container.addEventListener('pointerleave', onPointerLeave)
    container.addEventListener('wheel', onWheel, { passive: false })
    container.addEventListener('focusin', onFocusIn)
    container.addEventListener('focusout', onFocusOut)
    window.addEventListener('keydown', onKeyDown)

    return () => {
      cancelAnimationFrame(animationRef.current)
      container.removeEventListener('pointerenter', onPointerEnter)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('wheel', onWheel)
      container.removeEventListener('focusin', onFocusIn)
      container.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [animateOffsetTo, itemCount, pauseAutoScroll, setPaused])

  return {
    offset,
    containerRef,
    goTo,
    isPaused,
  }
}

export function getWrappedRelativePos(index: number, offset: number, count: number) {
  let relative = offset - index
  relative = ((relative % count) + count) % count
  if (relative > count / 2) relative -= count
  return relative
}

function getResponsiveGapRatios(containerWidth: number) {
  const wideProgress = getWideScreenProgress(containerWidth)

  return {
    center: GAP_CENTER_RATIO_MIN + wideProgress * (GAP_CENTER_RATIO_MAX - GAP_CENTER_RATIO_MIN),
    corner: GAP_CORNER_RATIO_MIN + wideProgress * (GAP_CORNER_RATIO_MAX - GAP_CORNER_RATIO_MIN),
  }
}

function gapAtDistance(
  distanceFromCenter: number,
  cardWidth: number,
  containerWidth: number,
) {
  const t = Math.min(distanceFromCenter / MAX_ARCH_DISTANCE, 1)
  const { center, corner } = getResponsiveGapRatios(containerWidth)
  const centerGap = cardWidth * center
  const cornerGap = cardWidth * corner

  return cornerGap + (centerGap - cornerGap) * (1 - t)
}

const SIDE_SCALE = 0.82

function scaleAtDistance(distance: number) {
  if (distance <= 1) {
    return 1 - distance * (1 - SIDE_SCALE)
  }

  const t = Math.min((distance - 1) / (MAX_ARCH_DISTANCE - 1), 1)
  const farScale = SIDE_SCALE * 0.5
  return SIDE_SCALE - t * (SIDE_SCALE - farScale)
}

function stepWidth(fromIndex: number, cardWidth: number, containerWidth: number) {
  const scaleA = scaleAtDistance(fromIndex)
  const scaleB = scaleAtDistance(fromIndex + 1)
  const gap = gapAtDistance(fromIndex + 1, cardWidth, containerWidth)
  return (cardWidth * scaleA) / 2 + gap + (cardWidth * scaleB) / 2
}

function getWideScreenProgress(containerWidth: number): number {
  if (containerWidth <= 760) return 0
  return Math.min(1, (containerWidth - 760) / 1200)
}

function getArchVerticalProfile(containerWidth: number) {
  const wideProgress = getWideScreenProgress(containerWidth)

  return {
    linear: 1 - wideProgress * 0.5,
    curve: 1 - wideProgress * 0.88,
    depth: 1 - wideProgress * 0.65,
  }
}

function integratedX(relativePos: number, cardWidth: number, containerWidth: number) {
  if (relativePos === 0) return 0

  const sign = Math.sign(relativePos)
  const abs = Math.abs(relativePos)
  let x = 0

  const fullSteps = Math.floor(abs)
  for (let i = 0; i < fullSteps; i += 1) {
    x += stepWidth(i, cardWidth, containerWidth)
  }

  const fraction = abs - fullSteps
  if (fraction > 0) {
    x += fraction * stepWidth(fullSteps, cardWidth, containerWidth)
  }

  return sign * x
}

function getSpreadFactor(cardWidth: number, containerWidth: number): number {
  if (containerWidth <= 0 || cardWidth <= 0) return 1

  const baseX1 = Math.abs(integratedX(1, cardWidth, containerWidth))
  if (baseX1 < 1) return 1

  const scale1 = scaleAtDistance(1)
  const halfScaled = (cardWidth * scale1) / 2
  const halfContainer = containerWidth / 2
  const peekWidth = cardWidth * scale1 * EDGE_PEEK_RATIO
  const targetX1 = halfContainer - halfScaled + peekWidth
  const edgeAlignedSpread = targetX1 / baseX1

  const wideProgress = getWideScreenProgress(containerWidth)
  const spreadStrength = SPREAD_STRENGTH * (1 - wideProgress * 0.7)
  const spread = 1 + (edgeAlignedSpread - 1) * spreadStrength
  return spread
}

export function getVisibleRange(containerWidth: number, cardWidth: number): number {
  if (containerWidth <= 0 || cardWidth <= 0) return 0
  return (containerWidth / cardWidth) * 2 + 2
}

export function useArchCarouselLayout(
  containerRef: RefObject<HTMLDivElement | null>,
) {
  const measureRef = useRef<HTMLDivElement>(null)
  const [cardWidth, setCardWidth] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const element = measureRef.current
    if (!element) return

    const observer = new ResizeObserver((entries) => {
      setCardWidth(entries[0]?.contentRect.width ?? 0)
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0]?.contentRect.width ?? 0)
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [containerRef])

  const visibleRange = useMemo(
    () => getVisibleRange(containerWidth, cardWidth),
    [containerWidth, cardWidth],
  )

  return { cardWidth, containerWidth, measureRef, visibleRange }
}

export function getArchPosition(
  relativePos: number,
  cardWidth: number,
  containerWidth: number,
) {
  const distance = Math.abs(relativePos)
  const spreadFactor = getSpreadFactor(cardWidth, containerWidth)
  const baseX = integratedX(relativePos, cardWidth, containerWidth)
  const spreadBlend = Math.min(1, Math.max(0, (distance - 0.35) / 1.65))
  const x = baseX * (1 + (spreadFactor - 1) * spreadBlend)
  const { linear, curve, depth } = getArchVerticalProfile(containerWidth)
  const y = distance * 18 * linear + Math.pow(distance, 2) * 10 * curve
  const scale = scaleAtDistance(distance)
  const opacity = Math.max(0.45, 1 - distance * 0.1)
  const zIndex = Math.round(40 - distance * 6)
  const translateZ = -distance * 55 * depth
  const blur = distance >= 3.5 ? 1.2 : 0
  const rotateY = relativePos * -4

  return { x, y, scale, opacity, zIndex, translateZ, blur, rotateY }
}
