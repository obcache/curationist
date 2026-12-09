import React, { useEffect, useRef, useState } from 'react'
import { BookOpen, GraduationCap, X } from 'lucide-react'
import {
  getTutorialEntryById,
  USER_GUIDE_GROUPS,
  type GuideControlSection
} from '../data/userGuideData'

interface TutorialBarProps {
  enabled: boolean
  onDisable: () => void
  onOpenGuideSection: (sectionId: string) => void
}

const DWELL_DELAY_MS = 2000
const HIDE_GRACE_MS = 750
const ARMED_INTRO_MS = 4200

const GROUP_TITLE_BY_ID = new Map(USER_GUIDE_GROUPS.map((g) => [g.id, g.title]))

export const TutorialBar: React.FC<TutorialBarProps> = ({
  enabled,
  onDisable,
  onOpenGuideSection
}) => {
  const [visible, setVisible] = useState(false)
  const [introVisible, setIntroVisible] = useState(false)
  const [activeEntry, setActiveEntry] = useState<GuideControlSection | null>(null)

  const barRef = useRef<HTMLDivElement | null>(null)
  const hoveredIdRef = useRef<string | null>(null)
  const activeIdRef = useRef<string | null>(null)
  const insideBarRef = useRef(false)
  const visibleRef = useRef(false)
  const dwellTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const introTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevEnabledRef = useRef(false)

  visibleRef.current = visible

  const clearDwellTimer = () => {
    if (dwellTimerRef.current) {
      clearTimeout(dwellTimerRef.current)
      dwellTimerRef.current = null
    }
  }

  const clearHideTimer = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }

  const clearIntroTimer = () => {
    if (introTimerRef.current) {
      clearTimeout(introTimerRef.current)
      introTimerRef.current = null
    }
  }

  // Show a brief armed banner when transitioning from disabled -> enabled
  useEffect(() => {
    const wasEnabled = prevEnabledRef.current
    prevEnabledRef.current = enabled

    if (!enabled) {
      clearDwellTimer()
      clearHideTimer()
      clearIntroTimer()
      hoveredIdRef.current = null
      activeIdRef.current = null
      insideBarRef.current = false
      setVisible(false)
      setIntroVisible(false)
      setActiveEntry(null)
      return
    }

    if (!wasEnabled && enabled) {
      setActiveEntry(null)
      setIntroVisible(true)
      setVisible(true)
      clearIntroTimer()
      introTimerRef.current = setTimeout(() => {
        introTimerRef.current = null
        if (!insideBarRef.current && !activeIdRef.current) {
          setIntroVisible(false)
          setVisible(false)
        }
      }, ARMED_INTRO_MS)
    }

    return () => {
      clearIntroTimer()
    }
  }, [enabled])

  // Expose deterministic capture hook for screenshot automation
  useEffect(() => {
    if (!enabled) return
    const w = window as unknown as {
      __curationistTutorialDebug?: { showEntry: (id: string) => void }
    }
    w.__curationistTutorialDebug = {
      showEntry: (id: string) => {
        const entry = getTutorialEntryById(id)
        if (!entry) return
        clearDwellTimer()
        clearHideTimer()
        clearIntroTimer()
        activeIdRef.current = id
        setIntroVisible(false)
        setActiveEntry(entry)
        setVisible(true)
      }
    }
    return () => {
      delete w.__curationistTutorialDebug
    }
  }, [enabled])

  // Global 2-second hover dwell listener while Tutorial Mode is armed
  useEffect(() => {
    if (!enabled) return

    const scheduleHide = () => {
      if (hideTimerRef.current || !visibleRef.current) return
      hideTimerRef.current = setTimeout(() => {
        hideTimerRef.current = null
        if (!insideBarRef.current && !hoveredIdRef.current) {
          activeIdRef.current = null
          setIntroVisible(false)
          setVisible(false)
        }
      }, HIDE_GRACE_MS)
    }

    const handlePointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return

      if (barRef.current && barRef.current.contains(target)) {
        insideBarRef.current = true
        clearHideTimer()
        return
      }
      insideBarRef.current = false

      const tutorialEl = target.closest('[data-tutorial-id]') as HTMLElement | null
      const nextId = tutorialEl?.getAttribute('data-tutorial-id') || null

      if (!nextId) {
        hoveredIdRef.current = null
        clearDwellTimer()
        scheduleHide()
        return
      }

      if (nextId === hoveredIdRef.current) {
        if (visibleRef.current && activeIdRef.current === nextId) {
          clearHideTimer()
        }
        return
      }

      const resolved = getTutorialEntryById(nextId)
      if (!resolved) {
        hoveredIdRef.current = null
        clearDwellTimer()
        scheduleHide()
        return
      }

      hoveredIdRef.current = nextId
      clearDwellTimer()

      if (visibleRef.current && activeIdRef.current === nextId) {
        clearHideTimer()
        return
      }

      dwellTimerRef.current = setTimeout(() => {
        dwellTimerRef.current = null
        if (hoveredIdRef.current !== nextId) return
        clearHideTimer()
        clearIntroTimer()
        activeIdRef.current = nextId
        setIntroVisible(false)
        setActiveEntry(resolved)
        setVisible(true)
      }, DWELL_DELAY_MS)
    }

    const handleWindowLeave = () => {
      hoveredIdRef.current = null
      insideBarRef.current = false
      clearDwellTimer()
      scheduleHide()
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('mouseleave', handleWindowLeave)
    return () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('mouseleave', handleWindowLeave)
      clearDwellTimer()
      clearHideTimer()
    }
  }, [enabled])

  if (!enabled) {
    return null
  }

  const groupLabel = activeEntry
    ? GROUP_TITLE_BY_ID.get(activeEntry.groupId) || 'Studio Control'
    : 'Interactive Tutorial Mode'

  return (
    <div
      ref={barRef}
      className={`tutorial-bar-row ${visible ? 'open' : 'collapsed'}`}
      aria-hidden={!visible}
      onMouseEnter={() => {
        insideBarRef.current = true
        clearHideTimer()
      }}
      onMouseLeave={() => {
        insideBarRef.current = false
        if (!hoveredIdRef.current && visible) {
          clearHideTimer()
          hideTimerRef.current = setTimeout(() => {
            hideTimerRef.current = null
            if (!insideBarRef.current && !hoveredIdRef.current) {
              activeIdRef.current = null
              setIntroVisible(false)
              setVisible(false)
            }
          }, HIDE_GRACE_MS)
        }
      }}
    >
      <div className="tutorial-bar-track">
        {/* Card 1: Control Identity */}
        <div className="tutorial-bar-card identity">
          <div className="tutorial-bar-card-top">
            <span className="tutorial-bar-badge">
              <GraduationCap size={12} />
              <span>{introVisible && !activeEntry ? 'TUTORIAL ARMED' : `§${activeEntry?.sectionNumber || '5.1'}`}</span>
            </span>
            {activeEntry?.shortcut && (
              <span className="tutorial-bar-shortcut">{activeEntry.shortcut}</span>
            )}
          </div>
          <div className="tutorial-bar-title">
            {activeEntry
              ? activeEntry.title
              : 'Interactive Hover Tutorial Ready'}
          </div>
          <div className="tutorial-bar-subtitle">
            {activeEntry ? `${groupLabel} • ${activeEntry.controlType}` : 'Hover any control for 2 seconds'}
          </div>
        </div>

        {/* Card 2: Walkthrough & Key Tips */}
        <div className="tutorial-bar-card walkthrough">
          <div className="tutorial-bar-summary">
            {activeEntry
              ? activeEntry.tutorialSummary
              : 'Tutorial Mode is active. Rest your cursor on any button, toggle, shuttle, or panel for 2.0 seconds to reveal live walkthrough instructions here.'}
          </div>
          {activeEntry && activeEntry.tutorialSteps.length > 0 ? (
            <ul className="tutorial-bar-steps">
              {activeEntry.tutorialSteps.slice(0, 3).map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          ) : (
            <div className="tutorial-bar-armed-hint">
              Move cursor off this bar when ready — it will reappear automatically whenever you pause on a control. Click <strong>×</strong> or the Master Tutorial LED to exit.
            </div>
          )}
        </div>

        {/* Card 3: Guide Jump + Discrete Close/Hide */}
        <div className="tutorial-bar-card actions">
          <button
            type="button"
            className="tutorial-bar-close-btn"
            onClick={onDisable}
            title="Hide & Disable Tutorial Mode (same as clicking the Tutorial LED toggle)"
            aria-label="Hide and disable Interactive Tutorial Mode"
          >
            <X size={13} />
          </button>

          <button
            type="button"
            className="tutorial-bar-guide-btn"
            onClick={() => onOpenGuideSection(activeEntry?.id || 'tutorial-bar-overview')}
            title="Open this control's full documentation & cropped screenshot in the User Guide"
          >
            <BookOpen size={12} />
            <span>Full Guide →</span>
          </button>
        </div>
      </div>
    </div>
  )
}
