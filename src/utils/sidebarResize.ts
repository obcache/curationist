import type React from 'react'
import type { SectionLayoutState } from '../types'

interface StartSidebarSectionResizeParams {
  secA: SectionLayoutState
  secB: SectionLayoutState
  container: HTMLDivElement | null
  event: React.MouseEvent<HTMLDivElement>
  updateSections: (updater: (prev: SectionLayoutState[]) => SectionLayoutState[]) => void
  minSectionPx?: number
}

/**
 * Pixel-exact 1:1 vertical resize between two adjacent expanded sidebar sections.
 * Measures actual rendered DOM heights at mousedown so the splitter handle stays
 * locked to the cursor with zero initial jump (even when recovering from previously
 * skewed flex ratios or min-height clamping) and without shifting other sections.
 */
export function startSidebarSectionResize({
  secA,
  secB,
  container,
  event,
  updateSections,
  minSectionPx = 60
}: StartSidebarSectionResizeParams): void {
  event.preventDefault()
  if (!container) return

  const handleEl = event.currentTarget
  const sectionEls = Array.from(
    container.querySelectorAll<HTMLElement>(':scope > .dockable-section.expanded[data-section-id]')
  )

  const heightsById = new Map<string, number>()
  let totalExpandedPx = 0
  for (const el of sectionEls) {
    const id = el.dataset.sectionId
    if (!id) continue
    const h = el.getBoundingClientRect().height
    heightsById.set(id, h)
    totalExpandedPx += h
  }

  const startPxA = heightsById.get(secA.id)
  const startPxB = heightsById.get(secB.id)
  if (startPxA === undefined || startPxB === undefined) return

  const pairPx = startPxA + startPxB
  if (pairPx <= 0 || totalExpandedPx <= 0) return

  const startY = event.clientY
  const effectiveMinPx = Math.min(minSectionPx, Math.floor(pairPx / 2))
  const maxPxA = Math.max(effectiveMinPx, pairPx - effectiveMinPx)
  const expandedCount = heightsById.size

  handleEl.classList.add('dragging')
  document.body.style.cursor = 'row-resize'
  document.body.style.userSelect = 'none'

  const onMove = (ev: MouseEvent) => {
    const deltaY = ev.clientY - startY
    const nextPxA = Math.max(effectiveMinPx, Math.min(maxPxA, startPxA + deltaY))
    const nextPxB = pairPx - nextPxA

    updateSections((prev) =>
      prev.map((s) => {
        const basePx = heightsById.get(s.id)
        if (basePx === undefined) return s
        const targetPx = s.id === secA.id ? nextPxA : s.id === secB.id ? nextPxB : basePx
        return {
          ...s,
          size: (targetPx / totalExpandedPx) * expandedCount
        }
      })
    )
  }

  const onUp = () => {
    handleEl.classList.remove('dragging')
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}
