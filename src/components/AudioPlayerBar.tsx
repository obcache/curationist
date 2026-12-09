import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  X
} from 'lucide-react'
import { DetachablePortal } from './DetachablePortal'
import { MasterObToggle } from './MasterObToggle'
import { ObsAudioSettingsModal, ObsLedToggle } from './ObsSourceSettingsModal'
import { UcsSummaryModule, type UcsPluginTelemetry } from './UcsSummaryModule'
import { UniversalPresetModule } from './UniversalPresetModule'
import { UniversalVideoModule } from './UniversalVideoModule'
import type {
  EffectiveLocalPlaybackConfig,
  LayerInstance,
  LayerType,
  Mp3Track,
  MusicWorkspaceState,
  ObsConnectionState,
  ObsMasterTransportMode,
  ObsQueue,
  ObsStatus,
  PresetWorkspaceState,
  VideoWorkspaceState
} from '../types'

interface FocusTrackTarget {
  trackId?: string
  title?: string
  artist?: string
}

export type UcsModuleId = 'master' | 'audio' | 'summary' | 'video' | 'preset'

const UCS_MODULE_ORDER_STORAGE_KEY = 'curationist:ucs-module-order:v1'
const UCS_HEIGHT_STORAGE_KEY = 'curationist:ucs-height:v1'
const DEFAULT_UCS_MODULE_ORDER: UcsModuleId[] = ['master', 'audio', 'summary', 'video', 'preset']
const UCS_MODULE_LABELS: Record<UcsModuleId, string> = {
  master: 'MASTER',
  audio: 'AUDIO',
  summary: 'ROUTINE',
  video: 'VIDEO',
  preset: 'VISUALS'
}
const DEFAULT_UCS_HEIGHT = 90
const MIN_UCS_HEIGHT = 82
const MAX_UCS_HEIGHT = 168

function loadInitialUcsModuleOrder(): UcsModuleId[] {
  try {
    const raw = localStorage.getItem(UCS_MODULE_ORDER_STORAGE_KEY)
    if (!raw) return DEFAULT_UCS_MODULE_ORDER
    const parsed = JSON.parse(raw) as UcsModuleId[]
    if (!Array.isArray(parsed)) return DEFAULT_UCS_MODULE_ORDER
    const validSet = new Set<UcsModuleId>(DEFAULT_UCS_MODULE_ORDER)
    const filtered = parsed.filter((id): id is UcsModuleId => validSet.has(id))
    for (const defId of DEFAULT_UCS_MODULE_ORDER) {
      if (!filtered.includes(defId)) filtered.push(defId)
    }
    return filtered
  } catch {
    return DEFAULT_UCS_MODULE_ORDER
  }
}

function loadInitialUcsHeight(): number {
  try {
    const saved = Number(localStorage.getItem(UCS_HEIGHT_STORAGE_KEY))
    if (Number.isFinite(saved) && saved >= MIN_UCS_HEIGHT && saved <= MAX_UCS_HEIGHT) {
      return Math.round(saved)
    }
  } catch {
    // ignore
  }
  return DEFAULT_UCS_HEIGHT
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const rem = total % 60
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`
}

function formatAudioArtistTitle(artist?: string, title?: string, fallback?: string): string {
  const a = (artist || '').trim()
  const t = (title || '').trim()
  if (a && t) return `${a} - ${t}`
  return t || a || fallback || 'IDLE'
}

// Custom SVG Icons matching the user-provided Play All, Fade In, and Fade Out graphics (using currentColor)
const PlayAllSvgIcon: React.FC = () => (
  <svg
    className="ucs-led-macro-svg"
    viewBox="0 0 28 16"
    width="26"
    height="15"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M 1.8 2.6 C 1.8 1.4 3.1 0.7 4.1 1.35 L 12.4 6.75 C 13.3 7.35 13.3 8.65 12.4 9.25 L 4.1 14.65 C 3.1 15.3 1.8 14.6 1.8 13.4 Z" />
    <rect x="15.4" y="2.4" width="2.9" height="11.2" rx="1.15" />
    <rect x="19.8" y="2.4" width="2.9" height="11.2" rx="1.15" />
    <rect x="24.2" y="2.4" width="2.9" height="11.2" rx="1.15" />
  </svg>
)

const FadeInSvgIcon: React.FC = () => (
  <svg
    className="ucs-led-macro-svg"
    viewBox="0 0 28 16"
    width="26"
    height="15"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M 1.8 2.6 C 1.8 1.4 3.1 0.7 4.1 1.35 L 12.4 6.75 C 13.3 7.35 13.3 8.65 12.4 9.25 L 4.1 14.65 C 3.1 15.3 1.8 14.6 1.8 13.4 Z" />
    <rect x="15.4" y="9.6" width="2.9" height="4.0" rx="1.15" />
    <rect x="19.8" y="6.0" width="2.9" height="7.6" rx="1.15" />
    <rect x="24.2" y="2.4" width="2.9" height="11.2" rx="1.15" />
  </svg>
)

const FadeOutSvgIcon: React.FC = () => (
  <svg
    className="ucs-led-macro-svg"
    viewBox="0 0 28 16"
    width="26"
    height="15"
    fill="currentColor"
    aria-hidden="true"
  >
    <rect x="1.8" y="2.2" width="11.0" height="11.6" rx="2.4" />
    <rect x="15.4" y="2.2" width="2.9" height="11.6" rx="1.15" />
    <rect x="19.8" y="6.0" width="2.9" height="7.8" rx="1.15" />
    <rect x="24.2" y="9.8" width="2.9" height="4.0" rx="1.15" />
  </svg>
)

interface AudioPlayerBarProps {
  currentTrack: Mp3Track | null
  playQueue?: Mp3Track[]
  musicState?: MusicWorkspaceState
  videoState: VideoWorkspaceState
  presetState: PresetWorkspaceState
  localPlaybackConfig: EffectiveLocalPlaybackConfig
  layoutResetCounter?: number
  onPrevTrack?: () => void
  onNextTrack?: (isAutoAdvance?: boolean) => void
  onSelectCurrentTrack?: (track: Mp3Track) => void
  onObsDriverSettingsSaved?: () => void
  onFocusTrackInLibrary?: (target: FocusTrackTarget) => void
  obsAudioMode: boolean
  onToggleObsAudioMode: () => void
  obsClipMode: boolean
  onToggleObsClipMode: () => void
  obsVideoMode: boolean
  onToggleObsVideoMode: () => void
  onSetAllObsModes: (enabled: boolean) => void
  obsConnection: ObsConnectionState
  audioLayers?: LayerInstance[]
  videoLayers?: LayerInstance[]
  presetLayers?: LayerInstance[]
  activeAudioLayerId?: string
  activeVideoLayerId?: string
  activePresetLayerId?: string
  liveByLayerId?: Record<string, boolean>
  armedObsSourceIds?: {
    audioSourceIds: string[]
    clipSourceIds: string[]
    videoSourceIds: string[]
  }
  onSelectLayerId?: (layerType: LayerType, layerId: string) => void
  onCreateLayer?: (layerType: LayerType) => void
  onOpenLayerManager?: (layerType: LayerType) => void
  selectedObsAudioSourceId: string
  onSelectObsAudioSourceId: (id: string) => void
  selectedObsClipSourceId: string
  onSelectObsClipSourceId: (id: string) => void
  selectedObsVideoSourceId: string
  onSelectObsVideoSourceId: (id: string) => void
  onNotify: (msg: string) => void
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentTrack,
  playQueue = [],
  musicState,
  videoState,
  presetState,
  localPlaybackConfig,
  layoutResetCounter = 0,
  onPrevTrack,
  onNextTrack,
  onSelectCurrentTrack,
  onObsDriverSettingsSaved,
  onFocusTrackInLibrary,
  obsAudioMode,
  onToggleObsAudioMode,
  obsClipMode,
  onToggleObsClipMode,
  obsVideoMode,
  onToggleObsVideoMode,
  onSetAllObsModes,
  obsConnection,
  audioLayers = [],
  videoLayers = [],
  presetLayers = [],
  activeAudioLayerId = 'A01',
  activeVideoLayerId = 'V01',
  activePresetLayerId = 'P01',
  liveByLayerId = {},
  armedObsSourceIds,
  onSelectLayerId,
  onCreateLayer,
  onOpenLayerManager,
  selectedObsAudioSourceId,
  onSelectObsAudioSourceId,
  selectedObsClipSourceId,
  onSelectObsClipSourceId,
  selectedObsVideoSourceId,
  onSelectObsVideoSourceId,
  onNotify
}) => {
  const deckARef = useRef<HTMLAudioElement | null>(null)
  const deckBRef = useRef<HTMLAudioElement | null>(null)
  const activeDeckRef = useRef<0 | 1>(0)
  const skipTrackLoadIdRef = useRef<string | null>(null)
  const pendingFadeInSecRef = useRef<number>(0)
  const crossfadeRef = useRef<{
    mode: 'idle' | 'overlap' | 'fadein'
    outgoingIdx: 0 | 1
    startMs: number
    durationMs: number
  }>({ mode: 'idle', outgoingIdx: 1, startMs: 0, durationMs: 0 })
  const masterVolRef = useRef<number>(0.85)
  const loadedLocalTrackKeyRef = useRef<string | null>(null)
  const localAudioTrackNonceRef = useRef<number>(0)
  const [localAudioTrackNonce, setLocalAudioTrackNonce] = useState(0)

  // Long-click Pause/Play = Stop & reset to 0:00 visual/timer state
  const [holdingAudioStop, setHoldingAudioStop] = useState(false)
  const [audioStoppedFlash, setAudioStoppedFlash] = useState(false)
  const audioStopVisualTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const audioStopFireTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const audioStopFiredRef = useRef(false)

  const getDeck = (idx: 0 | 1) => (idx === 0 ? deckARef.current : deckBRef.current)
  const getActiveAudio = () => getDeck(activeDeckRef.current)
  const getInactiveAudio = () => getDeck(activeDeckRef.current === 0 ? 1 : 0)

  const deckPopoutWinRef = useRef<Window | null>(null)
  const dockedBarRef = useRef<HTMLDivElement | null>(null)
  const detachedBarRef = useRef<HTMLDivElement | null>(null)
  const [detachedInitialWidth, setDetachedInitialWidth] = useState<number>(1480)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [muted, setMuted] = useState(false)

  // Detach whole bottom navbar & Performance Mode (fullscreen)
  const [deckDetached, setDeckDetached] = useState(false)
  const [performanceMode, setPerformanceMode] = useState(false)

  // Modular UCS state: draggable module ordering & top-border vertical resizing
  const [moduleOrder, setModuleOrder] = useState<UcsModuleId[]>(loadInitialUcsModuleOrder)
  const [draggedModuleId, setDraggedModuleId] = useState<UcsModuleId | null>(null)
  const [dragOverModuleId, setDragOverModuleId] = useState<UcsModuleId | null>(null)
  const [ucsHeight, setUcsHeight] = useState<number>(loadInitialUcsHeight)
  const [detachedLiveHeight, setDetachedLiveHeight] = useState<number | null>(null)
  const [isResizingTop, setIsResizingTop] = useState(false)

  // Master sequence ("Play All" / "Fade-In Play All" / "Fade-Out Stop All") state
  const [activeMasterMacro, setActiveMasterMacro] = useState<ObsMasterTransportMode | null>(null)
  const [fadeOutStaged, setFadeOutStaged] = useState(false)
  const stagedSongKeyRef = useRef<string>('')
  const suppressedAutoAdvanceRef = useRef<{ sourceId: string; loop: boolean; shuffle: boolean } | null>(null)
  const fadeOutLongPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fadeOutLongPressFiredRef = useRef(false)

  // OBS Remote state when obsAudioMode ('OB' LED) is ON
  const [obsStatus, setObsStatus] = useState<ObsStatus | null>(null)
  const [obsQueue, setObsQueue] = useState<ObsQueue | null>(null)
  const [obsSeekingSec, setObsSeekingSec] = useState<number | null>(null)
  const obsSeekOriginRef = useRef<{ epoch: number; mediaId: string } | null>(null)
  const [showObsAudioSettings, setShowObsAudioSettings] = useState(false)

  // Live telemetry reported by Video & Preset modules for the Amber LCD Summary module
  const [videoTelemetry, setVideoTelemetry] = useState<UcsPluginTelemetry>({
    kind: 'clip',
    activeKey: 'local:idle',
    isPlaying: false,
    elapsedSec: 0,
    remainSec: null,
    currentLabel: 'IDLE',
    nextLabel: '--'
  })
  const [presetTelemetry, setPresetTelemetry] = useState<UcsPluginTelemetry>({
    kind: 'video',
    activeKey: 'local:idle',
    isPlaying: false,
    elapsedSec: 0,
    remainSec: null,
    currentLabel: 'IDLE',
    nextLabel: '--'
  })

  useEffect(() => {
    if (layoutResetCounter > 0) {
      setModuleOrder(DEFAULT_UCS_MODULE_ORDER)
      setUcsHeight(DEFAULT_UCS_HEIGHT)
      try {
        localStorage.setItem(
          UCS_MODULE_ORDER_STORAGE_KEY,
          JSON.stringify(DEFAULT_UCS_MODULE_ORDER)
        )
        localStorage.setItem(UCS_HEIGHT_STORAGE_KEY, String(DEFAULT_UCS_HEIGHT))
      } catch {
        // ignore
      }
    }
  }, [layoutResetCounter])

  // Track detached popout container height so vertical resizing of the popout window scales previews cleanly
  useEffect(() => {
    if (!deckDetached || performanceMode) {
      setDetachedLiveHeight(null)
      return
    }
    const el = detachedBarRef.current
    if (!el) return
    const WinResizeObserver =
      (deckPopoutWinRef.current as any)?.ResizeObserver || window.ResizeObserver
    if (!WinResizeObserver) return
    const ro = new WinResizeObserver((entries: ResizeObserverEntry[]) => {
      const h = entries[0]?.contentRect?.height
      if (h && h >= 68) {
        setDetachedLiveHeight(Math.round(h))
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [deckDetached, performanceMode])

  const audioSources = obsConnection.sources.filter((s) => s.kind === 'audio')
  const activeObsSourceId =
    selectedObsAudioSourceId &&
    (audioSources.length === 0 || audioSources.some((s) => s.sourceId === selectedObsAudioSourceId))
      ? selectedObsAudioSourceId
      : audioSources[0]?.sourceId || ''

  // Exit Performance Mode on Escape key
  useEffect(() => {
    if (!performanceMode) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPerformanceMode(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    const popWin = deckPopoutWinRef.current
    if (popWin && !popWin.closed) {
      popWin.addEventListener('keydown', onKeyDown)
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (popWin && !popWin.closed) {
        popWin.removeEventListener('keydown', onKeyDown)
      }
    }
  }, [performanceMode, deckDetached])

  // Keep master volume ref synced and immediately reflect volume/mute on active deck(s)
  useEffect(() => {
    const masterVol = muted ? 0 : volume
    masterVolRef.current = masterVol
    if (crossfadeRef.current.mode === 'idle') {
      const active = getActiveAudio()
      if (active) active.volume = masterVol
    }
  }, [volume, muted])

  const stopBothDecks = useCallback(() => {
    crossfadeRef.current = { mode: 'idle', outgoingIdx: 1, startMs: 0, durationMs: 0 }
    pendingFadeInSecRef.current = 0
    loadedLocalTrackKeyRef.current = null
    for (const el of [deckARef.current, deckBRef.current]) {
      if (!el) continue
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
  }, [])

  // Pause local preview without wiping the active deck's src or playback position
  const pauseDecksPreservingPosition = useCallback(() => {
    crossfadeRef.current = { mode: 'idle', outgoingIdx: 1, startMs: 0, durationMs: 0 }
    pendingFadeInSecRef.current = 0
    const active = activeDeckRef.current === 0 ? deckARef.current : deckBRef.current
    const inactive = activeDeckRef.current === 0 ? deckBRef.current : deckARef.current
    if (active) {
      active.pause()
      active.volume = masterVolRef.current
    }
    if (inactive) {
      inactive.pause()
      inactive.removeAttribute('src')
      inactive.load()
    }
  }, [])

  // Immediately pause local preview audio when LIVE mode is turned ON (preserving currentTime!)
  useEffect(() => {
    if (obsAudioMode) {
      pauseDecksPreservingPosition()
      setIsPlaying(false)
    }
  }, [obsAudioMode, pauseDecksPreservingPosition])

  // Track local song transitions so Video & Visualizer local preview "Advance on Song Change" can react
  const prevTrackIdForNonceRef = useRef<string | null>(null)
  useEffect(() => {
    const id = currentTrack?.id || null
    if (prevTrackIdForNonceRef.current && id && prevTrackIdForNonceRef.current !== id) {
      localAudioTrackNonceRef.current += 1
      setLocalAudioTrackNonce(localAudioTrackNonceRef.current)
    }
    prevTrackIdForNonceRef.current = id
  }, [currentTrack?.id])

  // Load & play new track on active deck (skipped if already loaded or already started by overlap crossfade)
  useEffect(() => {
    if (obsAudioMode) {
      pauseDecksPreservingPosition()
      setIsPlaying(false)
      return
    }
    if (!currentTrack) {
      stopBothDecks()
      setIsPlaying(false)
      setCurrentTime(0)
      setDuration(0)
      return
    }
    const trackKey = `${currentTrack.id}|${currentTrack.filePath}`
    if (skipTrackLoadIdRef.current && skipTrackLoadIdRef.current === currentTrack.id) {
      skipTrackLoadIdRef.current = null
      loadedLocalTrackKeyRef.current = trackKey
      return
    }
    // Detaching from OBS back to local preview: preserve position and stay PAUSED (never auto-resume!)
    if (loadedLocalTrackKeyRef.current === trackKey) {
      setIsPlaying(false)
      return
    }

    // Genuine new track selection: clear outgoing deck and start cleanly on Deck A
    const fadeInSec = pendingFadeInSecRef.current
    pendingFadeInSecRef.current = 0
    if (deckBRef.current) {
      deckBRef.current.pause()
      deckBRef.current.removeAttribute('src')
      deckBRef.current.load()
    }
    activeDeckRef.current = 0
    const audio = deckARef.current
    if (!audio) return
    loadedLocalTrackKeyRef.current = trackKey
    const mediaUrl = `curationist-media://local?path=${encodeURIComponent(currentTrack.filePath)}`
    audio.src = mediaUrl
    if (fadeInSec > 0) {
      audio.volume = 0
      crossfadeRef.current = {
        mode: 'fadein',
        outgoingIdx: 1,
        startMs: performance.now(),
        durationMs: fadeInSec * 1000
      }
    } else {
      audio.volume = masterVolRef.current
      crossfadeRef.current = { mode: 'idle', outgoingIdx: 1, startMs: 0, durationMs: 0 }
    }
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false))
  }, [currentTrack?.id, currentTrack?.filePath, obsAudioMode, pauseDecksPreservingPosition, stopBothDecks])

  // 2-Deck Local Audio Crossfade & Auto-Fade Controller (runs at ~33Hz while playing locally)
  useEffect(() => {
    if (obsAudioMode || !isPlaying || !currentTrack) return
    const timer = setInterval(() => {
      const active = getActiveAudio()
      if (!active || active.paused) return
      const masterVol = masterVolRef.current
      const cfSec = localPlaybackConfig.audio.crossfadeSec || 0
      const now = performance.now()

      // 1. Progress active overlap crossfade
      if (crossfadeRef.current.mode === 'overlap') {
        const outEl = getDeck(crossfadeRef.current.outgoingIdx)
        const p = Math.min(
          1,
          Math.max(0, (now - crossfadeRef.current.startMs) / Math.max(1, crossfadeRef.current.durationMs))
        )
        const outGain = Math.cos(p * Math.PI * 0.5)
        const inGain = Math.sin(p * Math.PI * 0.5)
        if (outEl) {
          outEl.volume = Math.max(0, Math.min(1, masterVol * outGain))
        }
        active.volume = Math.max(0, Math.min(1, masterVol * inGain))
        if (p >= 1 || !outEl || outEl.ended) {
          if (outEl) {
            outEl.pause()
            outEl.removeAttribute('src')
            outEl.load()
          }
          active.volume = masterVol
          crossfadeRef.current = { mode: 'idle', outgoingIdx: 1, startMs: 0, durationMs: 0 }
        }
        return
      }

      // 2. Progress negative-crossfade sequential fade-in
      if (crossfadeRef.current.mode === 'fadein') {
        const p = Math.min(
          1,
          Math.max(0, (now - crossfadeRef.current.startMs) / Math.max(1, crossfadeRef.current.durationMs))
        )
        active.volume = Math.max(0, Math.min(1, masterVol * p))
        if (p >= 1) {
          active.volume = masterVol
          crossfadeRef.current = { mode: 'idle', outgoingIdx: 1, startMs: 0, durationMs: 0 }
        }
        return
      }

      // 3. Check if we should begin crossfade-out / overlap near end of current track
      const dur = Number.isFinite(active.duration) && active.duration > 0 ? active.duration : 0
      if (dur <= 1 || cfSec === 0) {
        if (Math.abs(active.volume - masterVol) > 0.005) active.volume = masterVol
        return
      }
      const remaining = Math.max(0, dur - active.currentTime)
      const absFade = Math.min(Math.abs(cfSec), dur * 0.45)

      if (cfSec > 0 && remaining <= absFade && remaining > 0.05) {
        // Compute next track respecting loop & shuffle
        if (playQueue.length === 0) return
        const idx = playQueue.findIndex((t) => t.id === currentTrack.id)
        if (idx === -1) return
        let nextTrack: Mp3Track | null = null
        if (localPlaybackConfig.audio.shuffle && playQueue.length > 1) {
          let nextIdx = idx
          for (let attempt = 0; attempt < 8 && nextIdx === idx; attempt++) {
            nextIdx = Math.floor(Math.random() * playQueue.length)
          }
          if (nextIdx === idx) nextIdx = (idx + 1) % playQueue.length
          nextTrack = playQueue[nextIdx]
        } else if (idx < playQueue.length - 1) {
          nextTrack = playQueue[idx + 1]
        } else if (localPlaybackConfig.audio.loop) {
          nextTrack = playQueue[0]
        }
        if (!nextTrack) return

        const outgoingIdx = activeDeckRef.current
        const incomingIdx: 0 | 1 = outgoingIdx === 0 ? 1 : 0
        const incomingEl = getDeck(incomingIdx)
        if (!incomingEl) return

        incomingEl.src = `curationist-media://local?path=${encodeURIComponent(nextTrack.filePath)}`
        incomingEl.volume = 0
        activeDeckRef.current = incomingIdx
        crossfadeRef.current = {
          mode: 'overlap',
          outgoingIdx,
          startMs: now,
          durationMs: Math.max(250, remaining * 1000)
        }
        skipTrackLoadIdRef.current = nextTrack.id
        setCurrentTime(0)
        setDuration(nextTrack.duration || 0)
        incomingEl.play().catch(() => {})
        if (onSelectCurrentTrack) {
          onSelectCurrentTrack(nextTrack)
        }
      } else if (cfSec < 0 && remaining <= absFade) {
        // Sequential fade-out: ramp down smoothly to 0 and arm fade-in for next track
        const frac = Math.max(0, Math.min(1, remaining / Math.max(0.1, absFade)))
        active.volume = Math.max(0, Math.min(1, masterVol * frac))
        pendingFadeInSecRef.current = Math.abs(cfSec)
      } else if (Math.abs(active.volume - masterVol) > 0.005) {
        active.volume = masterVol
      }
    }, 30)

    return () => clearInterval(timer)
  }, [
    obsAudioMode,
    isPlaying,
    currentTrack,
    playQueue,
    localPlaybackConfig.audio.crossfadeSec,
    localPlaybackConfig.audio.loop,
    localPlaybackConfig.audio.shuffle,
    onSelectCurrentTrack
  ])

  // Poll OBS Curationist Audio source when OB LED is ON and connected
  useEffect(() => {
    if (!obsAudioMode || !obsConnection.connected || !activeObsSourceId) {
      setObsStatus(null)
      setObsQueue(null)
      return
    }
    let disposed = false
    let timer: ReturnType<typeof setTimeout>
    let signature = ''

    const poll = async () => {
      try {
        const st = await window.curationist.getObsSourceStatus(activeObsSourceId)
        if (disposed) return
        setObsStatus(st)
        const sig = `${st.revision}:${st.playbackEpoch}:${st.remaining}:${st.state}`
        if (sig !== signature) {
          const q = await window.curationist.getObsSourceQueue(activeObsSourceId)
          if (!disposed) {
            setObsQueue(q)
            signature = sig
          }
        }
      } catch {
        // source may not be active yet
      } finally {
        if (!disposed) {
          timer = setTimeout(() => {
            void poll()
          }, 350)
        }
      }
    }

    void poll()
    return () => {
      disposed = true
      clearTimeout(timer)
    }
  }, [obsAudioMode, obsConnection.connected, activeObsSourceId])

  const sendObsCommand = async (
    action: 'play' | 'pause' | 'stop' | 'restart' | 'next' | 'previous'
  ) => {
    if (!obsConnection.connected) {
      onNotify('OBS WebSocket is not connected. Open Preferences -> OBS Integration to connect.')
      return
    }
    if (!activeObsSourceId) {
      onNotify(
        'No Curationist Audio source found in OBS. Add a "Curationist Audio" source in OBS first.'
      )
      return
    }
    try {
      const nextSt = await window.curationist.controlObsSource({
        sourceId: activeObsSourceId,
        action
      })
      setObsStatus(nextSt)
    } catch (err: any) {
      onNotify(`OBS Audio control error: ${err?.message || String(err)}`)
    }
  }

  const handleMasterMacro = useCallback(
    async (mode: ObsMasterTransportMode) => {
      setFadeOutStaged(false)
      if (mode === 'play_all' || mode === 'fade_in_all') {
        if (!(obsAudioMode && obsClipMode && obsVideoMode)) {
          onSetAllObsModes(true)
        }
      }
      setActiveMasterMacro(mode)
      if (mode === 'play_all') {
        onNotify('Master Play All — Starting Audio, Video & Visualizer in OBS...')
      } else if (mode === 'fade_in_all') {
        onNotify(
          'Master Sequenced Fade-In (6s): Video 3s fade-in -> +1.5s Audio 1.5s fade-in -> Preset 3s MilkDrop fade-in...'
        )
      } else {
        onNotify(
          'Master Sequenced Fade-Out (6s): Preset 3s fade-out -> Audio 1.5s + Video 3s fade-out...'
        )
      }

      try {
        const res = await window.curationist.executeObsMasterTransport(mode, {
          audioSourceId: selectedObsAudioSourceId || undefined,
          clipSourceId: selectedObsClipSourceId || undefined,
          videoSourceId: selectedObsVideoSourceId || undefined,
          audioSourceIds: armedObsSourceIds?.audioSourceIds,
          clipSourceIds: armedObsSourceIds?.clipSourceIds,
          videoSourceIds: armedObsSourceIds?.videoSourceIds
        })
        if (res.ok) {
          onNotify(res.message)
        }
      } catch (err: any) {
        onNotify(`Master transport error: ${err?.message || String(err)}`)
      } finally {
        setActiveMasterMacro((cur) => (cur === mode ? null : cur))
      }
    },
    [
      obsAudioMode,
      obsClipMode,
      obsVideoMode,
      onSetAllObsModes,
      onNotify,
      selectedObsAudioSourceId,
      selectedObsClipSourceId,
      selectedObsVideoSourceId
    ]
  )

  const clearAudioStopTimers = () => {
    if (audioStopVisualTimerRef.current) {
      clearTimeout(audioStopVisualTimerRef.current)
      audioStopVisualTimerRef.current = null
    }
    if (audioStopFireTimerRef.current) {
      clearTimeout(audioStopFireTimerRef.current)
      audioStopFireTimerRef.current = null
    }
    setHoldingAudioStop(false)
  }

  const handleStopAndResetAudio = () => {
    setAudioStoppedFlash(true)
    setTimeout(() => setAudioStoppedFlash(false), 380)
    const activeCode =
      audioLayers.find((l) => l.id === activeAudioLayerId)?.code || activeAudioLayerId || 'A01'
    if (obsAudioMode) {
      void sendObsCommand('stop')
      onNotify(`Stopped ${activeCode} OBS Audio & reset to 0:00`)
      return
    }
    pauseDecksPreservingPosition()
    const active = getActiveAudio()
    if (active) {
      try {
        active.currentTime = 0
      } catch {
        // ignore if not ready
      }
    }
    setCurrentTime(0)
    setIsPlaying(false)
    onNotify('Stopped local audio preview & reset to 0:00')
  }

  const handleAudioPlayPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    audioStopFiredRef.current = false
    clearAudioStopTimers()
    audioStopVisualTimerRef.current = setTimeout(() => {
      setHoldingAudioStop(true)
    }, 120)
    audioStopFireTimerRef.current = setTimeout(() => {
      audioStopFiredRef.current = true
      clearAudioStopTimers()
      handleStopAndResetAudio()
    }, 520)
  }

  const togglePlay = () => {
    clearAudioStopTimers()
    if (audioStopFiredRef.current) {
      audioStopFiredRef.current = false
      return
    }
    if (obsAudioMode) {
      const nextAction = obsStatus?.state === 'playing' ? 'pause' : 'play'
      void sendObsCommand(nextAction)
      return
    }
    const audio = getActiveAudio()
    if (!audio || !currentTrack) return
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
      if (crossfadeRef.current.mode === 'overlap') {
        const outEl = getDeck(crossfadeRef.current.outgoingIdx)
        outEl?.play().catch(() => {})
      }
    } else {
      audio.pause()
      const other = getInactiveAudio()
      other?.pause()
      setIsPlaying(false)
    }
  }

  const handlePrev = () => {
    if (obsAudioMode) {
      void sendObsCommand('previous')
      return
    }
    if (onPrevTrack) onPrevTrack()
  }

  const handleNext = () => {
    if (obsAudioMode) {
      void sendObsCommand('next')
      return
    }
    if (onNextTrack) onNextTrack()
  }

  const obsCurrentItem = obsQueue?.current ?? obsQueue?.stopped ?? null
  const obsDurationSec = (obsStatus?.durationMs || obsCurrentItem?.durationMs || 0) / 1000
  const obsCursorSec =
    obsSeekingSec !== null ? obsSeekingSec : (obsStatus?.cursorMs || 0) / 1000

  const effectiveCurrentSec = obsAudioMode ? obsCursorSec : currentTime
  const effectiveDuration = obsAudioMode
    ? obsDurationSec
    : duration || currentTrack?.duration || 0
  const effectiveIsPlaying = obsAudioMode ? obsStatus?.state === 'playing' : isPlaying

  const seekVal = Math.min(effectiveCurrentSec, effectiveDuration || 1)
  const seekPct =
    effectiveDuration > 0 ? Math.min(100, Math.max(0, (seekVal / effectiveDuration) * 100)) : 0
  const volVal = muted ? 0 : volume
  const volPct = Math.min(100, Math.max(0, volVal * 100))

  // Compute Audio Telemetry for Amber LCD UCS Summary Module
  const audioTelemetry: UcsPluginTelemetry = useMemo(() => {
    const activeStagedPl =
      musicState?.playlists
        ?.filter((p) => p.inActiveJson)
        .sort((a, b) => a.activeOrder - b.activeOrder)[0] ||
      musicState?.playlists?.[0] ||
      null
    const stagedItems = activeStagedPl?.items || []

    if (obsAudioMode) {
      const remSec =
        obsDurationSec > 0 ? Math.max(0, obsDurationSec - obsCursorSec) : null
      const nextObs =
        obsQueue?.upcoming?.[0] ??
        (obsStatus?.loop && obsCurrentItem ? obsCurrentItem : null)
      const currentLabel = obsCurrentItem
        ? formatAudioArtistTitle(obsCurrentItem.artist, obsCurrentItem.title)
        : stagedItems[0]
          ? formatAudioArtistTitle(stagedItems[0].artist, stagedItems[0].title)
          : obsConnection.connected
            ? 'IDLE'
            : 'OBS OFFLINE'
      const nextLabel = nextObs
        ? formatAudioArtistTitle(nextObs.artist, nextObs.title)
        : stagedItems[1]
          ? formatAudioArtistTitle(stagedItems[1].artist, stagedItems[1].title)
          : '--'
      const activeKey = obsCurrentItem
        ? `obs:${obsCurrentItem.entryId || obsCurrentItem.mediaId || obsCurrentItem.title}`
        : 'obs:idle'

      return {
        kind: 'audio',
        activeKey,
        isPlaying: obsStatus?.state === 'playing',
        elapsedSec: obsCursorSec,
        remainSec: remSec,
        currentLabel,
        nextLabel
      }
    }

    const remSec =
      effectiveDuration > 0 ? Math.max(0, effectiveDuration - currentTime) : null
    let nextLocalTrack: { artist?: string; title?: string; filename?: string } | null = null
    if (currentTrack && playQueue.length > 0) {
      const idx = playQueue.findIndex((t) => t.id === currentTrack.id)
      if (idx >= 0 && playQueue.length > 1) {
        nextLocalTrack = playQueue[(idx + 1) % playQueue.length]
      }
    }
    if (!nextLocalTrack && stagedItems.length > 1) {
      nextLocalTrack = stagedItems[1]
    }

    const currentLabel = currentTrack
      ? formatAudioArtistTitle(currentTrack.artist, currentTrack.title, currentTrack.filename)
      : stagedItems[0]
        ? formatAudioArtistTitle(stagedItems[0].artist, stagedItems[0].title)
        : 'IDLE'
    const nextLabel = nextLocalTrack
      ? formatAudioArtistTitle(
          nextLocalTrack.artist,
          nextLocalTrack.title,
          nextLocalTrack.filename
        )
      : '--'

    return {
      kind: 'audio',
      activeKey: currentTrack ? `local:${currentTrack.id}` : 'local:idle',
      isPlaying,
      elapsedSec: currentTime,
      remainSec: remSec,
      currentLabel,
      nextLabel
    }
  }, [
    obsAudioMode,
    obsConnection.connected,
    obsStatus?.state,
    obsStatus?.loop,
    obsCurrentItem,
    obsQueue?.upcoming,
    obsDurationSec,
    obsCursorSec,
    currentTrack,
    playQueue,
    musicState?.playlists,
    isPlaying,
    currentTime,
    effectiveDuration
  ])

  const suppressObsAudioAutoAdvance = useCallback(() => {
    if (!obsConnection.connected || !activeObsSourceId) return
    const loop = obsStatus?.loop ?? true
    const shuffle = obsStatus?.shuffle ?? false
    suppressedAutoAdvanceRef.current = { sourceId: activeObsSourceId, loop, shuffle }
    void window.curationist
      .setObsPlaybackModes(activeObsSourceId, loop, shuffle, undefined, undefined, false)
      .catch(() => {})
  }, [obsConnection.connected, activeObsSourceId, obsStatus?.loop, obsStatus?.shuffle])

  const restoreObsAudioAutoAdvance = useCallback(() => {
    const saved = suppressedAutoAdvanceRef.current
    if (!saved) return
    suppressedAutoAdvanceRef.current = null
    void window.curationist
      .setObsPlaybackModes(saved.sourceId, saved.loop, saved.shuffle, undefined, undefined, true)
      .catch(() => {})
  }, [])

  // Restore auto-advance if component unmounts while staged
  useEffect(() => {
    return () => {
      const saved = suppressedAutoAdvanceRef.current
      if (saved) {
        suppressedAutoAdvanceRef.current = null
        void window.curationist
          .setObsPlaybackModes(saved.sourceId, saved.loop, saved.shuffle, undefined, undefined, true)
          .catch(() => {})
      }
    }
  }, [])

  // Watch staged Fade-Out and trigger 6.0s before the natural end of the currently playing song
  useEffect(() => {
    if (!fadeOutStaged) return
    if (
      audioTelemetry.isPlaying &&
      audioTelemetry.remainSec !== null &&
      audioTelemetry.remainSec > 0 &&
      audioTelemetry.remainSec <= 6.0
    ) {
      setFadeOutStaged(false)
      suppressedAutoAdvanceRef.current = null // executeObsMasterTransport('fade_out_all') owns restoring autoAdvance
      void handleMasterMacro('fade_out_all')
      return
    }
    if (
      stagedSongKeyRef.current &&
      !stagedSongKeyRef.current.endsWith(':idle') &&
      audioTelemetry.activeKey !== stagedSongKeyRef.current
    ) {
      setFadeOutStaged(false)
      suppressedAutoAdvanceRef.current = null
      void handleMasterMacro('fade_out_all')
    }
  }, [
    fadeOutStaged,
    audioTelemetry.isPlaying,
    audioTelemetry.remainSec,
    audioTelemetry.activeKey,
    handleMasterMacro
  ])

  const clearFadeOutLongPressTimer = () => {
    if (fadeOutLongPressTimerRef.current) {
      clearTimeout(fadeOutLongPressTimerRef.current)
      fadeOutLongPressTimerRef.current = null
    }
  }

  const handleFadeOutPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    fadeOutLongPressFiredRef.current = false
    clearFadeOutLongPressTimer()
    fadeOutLongPressTimerRef.current = setTimeout(() => {
      fadeOutLongPressFiredRef.current = true
      fadeOutLongPressTimerRef.current = null
      setFadeOutStaged(false)
      suppressedAutoAdvanceRef.current = null
      void handleMasterMacro('fade_out_all')
    }, 520)
  }

  const handleFadeOutClick = () => {
    clearFadeOutLongPressTimer()
    if (fadeOutLongPressFiredRef.current) {
      fadeOutLongPressFiredRef.current = false
      return
    }
    if (fadeOutStaged) {
      setFadeOutStaged(false)
      stagedSongKeyRef.current = ''
      restoreObsAudioAutoAdvance()
      onNotify('Cancelled staged Fade-Out Stop All — playback will continue normally')
      return
    }
    if (activeMasterMacro === 'fade_out_all') {
      return
    }
    // If song already has <= 6s remaining, start fade-out immediately so it aligns with song end
    if (
      audioTelemetry.isPlaying &&
      audioTelemetry.remainSec !== null &&
      audioTelemetry.remainSec > 0 &&
      audioTelemetry.remainSec <= 6.0
    ) {
      void handleMasterMacro('fade_out_all')
      return
    }
    stagedSongKeyRef.current = audioTelemetry.activeKey
    setFadeOutStaged(true)
    suppressObsAudioAutoAdvance()
    const waitInfo =
      audioTelemetry.isPlaying &&
      audioTelemetry.remainSec !== null &&
      audioTelemetry.remainSec > 6
        ? ` (begins in ${formatSeconds(Math.max(0, audioTelemetry.remainSec - 6))})`
        : ''
    onNotify(
      `Fade-Out Stop All Staged${waitInfo} — waiting for natural end of current song. Click again to cancel, or long-press to fade out immediately.`
    )
  }

  const beginObsSeek = () => {
    if (obsAudioMode && obsStatus?.activeMediaId) {
      obsSeekOriginRef.current = {
        epoch: obsStatus.playbackEpoch,
        mediaId: obsStatus.activeMediaId
      }
    }
  }

  const commitObsSeek = async () => {
    if (!obsAudioMode || obsSeekingSec === null || !activeObsSourceId) {
      setObsSeekingSec(null)
      return
    }
    const origin = obsSeekOriginRef.current
    const targetMs = Math.round(obsSeekingSec * 1000)
    obsSeekOriginRef.current = null
    setObsSeekingSec(null)
    try {
      const nextSt = await window.curationist.controlObsSource({
        action: 'seek',
        sourceId: activeObsSourceId,
        cursorMs: targetMs,
        expectedEpoch: origin?.epoch,
        expectedMediaId: origin?.mediaId
      })
      setObsStatus(nextSt)
    } catch (err: any) {
      onNotify(`OBS seek error: ${err?.message || String(err)}`)
    }
  }

  const canHyperlinkSong = Boolean(
    onFocusTrackInLibrary &&
      ((obsAudioMode && obsCurrentItem?.title) || (!obsAudioMode && currentTrack))
  )

  const handleClickSongHyperlink = () => {
    if (!onFocusTrackInLibrary) return
    if (obsAudioMode && obsCurrentItem) {
      onFocusTrackInLibrary({
        trackId: obsCurrentItem.mediaId || undefined,
        title: obsCurrentItem.title || undefined,
        artist: obsCurrentItem.artist || undefined
      })
      if (performanceMode) setPerformanceMode(false)
    } else if (currentTrack) {
      onFocusTrackInLibrary({
        trackId: currentTrack.id,
        title: currentTrack.title || currentTrack.filename,
        artist: currentTrack.artist
      })
      if (performanceMode) setPerformanceMode(false)
    }
  }

  const toggleOsFullscreen = () => {
    const targetDoc =
      deckDetached && deckPopoutWinRef.current && !deckPopoutWinRef.current.closed
        ? deckPopoutWinRef.current.document
        : document
    if (targetDoc.fullscreenElement) {
      void targetDoc.exitFullscreen().catch(() => {})
    } else {
      void targetDoc.documentElement.requestFullscreen().catch(() => {})
    }
  }

  // Top border drag resize handler for vertical resizing of the UCS
  const handleStartTopResize = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const startY = e.clientY
    const startHeight = ucsHeight
    setIsResizingTop(true)
    document.body.style.cursor = 'ns-resize'
    document.body.style.userSelect = 'none'

    let latestHeight = startHeight
    const onMove = (ev: MouseEvent) => {
      const deltaY = startY - ev.clientY
      const clamped = Math.max(
        MIN_UCS_HEIGHT,
        Math.min(MAX_UCS_HEIGHT, Math.round(startHeight + deltaY))
      )
      latestHeight = clamped
      setUcsHeight(clamped)
    }
    const onUp = () => {
      setIsResizingTop(false)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      try {
        localStorage.setItem(UCS_HEIGHT_STORAGE_KEY, String(latestHeight))
      } catch {
        // ignore
      }
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const handleResetTopHeight = () => {
    setUcsHeight(DEFAULT_UCS_HEIGHT)
    try {
      localStorage.setItem(UCS_HEIGHT_STORAGE_KEY, String(DEFAULT_UCS_HEIGHT))
    } catch {
      // ignore
    }
  }

  // Module drag-and-drop reordering handlers
  const handleModuleDragStart = (id: UcsModuleId, e: React.DragEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null
    if (
      target &&
      target.closest('input, button, select, textarea, a, video, canvas, .master-ob-well, .master-ob-switch') &&
      !target.closest('.ucs-module-drag-handle')
    ) {
      e.preventDefault()
      return
    }
    setDraggedModuleId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
  }

  const handleModuleDragOver = (id: UcsModuleId, e: React.DragEvent<HTMLDivElement>) => {
    if (!draggedModuleId || draggedModuleId === id) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverModuleId !== id) {
      setDragOverModuleId(id)
    }
  }

  const handleModuleDrop = (targetId: UcsModuleId, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const sourceId = draggedModuleId || (e.dataTransfer.getData('text/plain') as UcsModuleId)
    setDraggedModuleId(null)
    setDragOverModuleId(null)
    if (!sourceId || sourceId === targetId) return

    setModuleOrder((prev) => {
      const fromIdx = prev.indexOf(sourceId)
      const toIdx = prev.indexOf(targetId)
      if (fromIdx === -1 || toIdx === -1) return prev
      const next = [...prev]
      const [moved] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, moved)
      try {
        localStorage.setItem(UCS_MODULE_ORDER_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const handleModuleDragEnd = () => {
    setDraggedModuleId(null)
    setDragOverModuleId(null)
  }

  const allObsOn = obsAudioMode && obsClipMode && obsVideoMode
  const allObsPlaying =
    allObsOn &&
    effectiveIsPlaying &&
    videoTelemetry.isPlaying &&
    presetTelemetry.isPlaying

  const handleToggleDetachDeck = () => {
    if (!deckDetached && dockedBarRef.current) {
      const rect = dockedBarRef.current.getBoundingClientRect()
      if (rect.width >= 400) {
        setDetachedInitialWidth(Math.round(rect.width))
      }
    }
    setDeckDetached((d) => !d)
  }

  const renderMasterModule = () => (
    <div className="ucs-master-module" data-tutorial-id="ucs-master-module">
      {/* Left: Borderless Vertical 3-Position Master LIVE Toggle with 3-LED Thumb */}
      <MasterObToggle
        obsAudioMode={obsAudioMode}
        obsClipMode={obsClipMode}
        obsVideoMode={obsVideoMode}
        obsConnected={obsConnection.connected}
        onSetAllObsModes={onSetAllObsModes}
        compact
        dataTutorialId="ucs-master-ob-toggle"
      />

      {/* Right: 3 Vertically Stacked Borderless Glowing Macro Icons parallel to LIVE Toggle */}
      <div className="ucs-master-macro-col">
        <button
          type="button"
          className={`ucs-master-icon-macro kind-play ${
            activeMasterMacro === 'play_all'
              ? 'state-running'
              : allObsPlaying
                ? 'state-active'
                : 'state-off'
          }`}
          onClick={() => void handleMasterMacro('play_all')}
          title="Play All (Standard) — Flips Master LIVE switch to ON and starts playing all 3 OBS sources automatically"
          aria-label="Play All"
          data-tutorial-id="ucs-master-play-all"
        >
          <PlayAllSvgIcon />
        </button>

        <button
          type="button"
          className={`ucs-master-icon-macro kind-fade-in ${
            activeMasterMacro === 'fade_in_all' ? 'state-running' : 'state-off'
          }`}
          onClick={() => void handleMasterMacro('fade_in_all')}
          title="Fade-In Play All (Sequenced 6s) — Flips Master LIVE switch to ON, fades in Video over 3s, starts Audio at 1.5s with a 1.5s fade-in (completing together at 3s), then fades in Preset Visualizer over 3s"
          aria-label="Fade-In Play All"
          data-tutorial-id="ucs-master-fade-in"
        >
          <FadeInSvgIcon />
        </button>

        <button
          type="button"
          className={`ucs-master-icon-macro kind-fade-out ${
            activeMasterMacro === 'fade_out_all'
              ? 'state-running'
              : fadeOutStaged
                ? 'state-staged'
                : 'state-off'
          }`}
          onPointerDown={handleFadeOutPointerDown}
          onPointerUp={clearFadeOutLongPressTimer}
          onPointerLeave={clearFadeOutLongPressTimer}
          onPointerCancel={clearFadeOutLongPressTimer}
          onClick={handleFadeOutClick}
          title={
            fadeOutStaged
              ? 'Fade-Out Staged & Waiting for Song End (auto-advance paused until stopped) — Click once to CANCEL staged fade-out, or LONG-CLICK (hold 0.5s) to skip waiting and fade out immediately'
              : 'Fade-Out Stop All — Click once to STAGE fade-out aligned with the natural end of the current song (click again while waiting to cancel). LONG-CLICK (hold 0.5s) to immediately fade out and stop all 3 plugins now'
          }
          aria-label="Fade-Out Stop All"
          data-tutorial-id="ucs-master-fade-out"
        >
          <FadeOutSvgIcon />
        </button>
      </div>
    </div>
  )

  const renderAudioSection = (isPerf: boolean) => (
    <div className={`ucs-audio-section ${isPerf ? 'perf' : ''}`} data-tutorial-id="ucs-audio-shuttle">
      <div className="ucs-audio-top-row">
        <div className="player-track-info compact">
          <div className="player-thumb">
            {!obsAudioMode && currentTrack?.coverArtBase64 ? (
              <img
                src={`data:${currentTrack.coverArtMime || 'image/jpeg'};base64,${currentTrack.coverArtBase64}`}
                alt="Cover"
              />
            ) : !obsAudioMode && currentTrack?.coverArtMime ? (
              <img
                src={`curationist-media://artwork?trackId=${encodeURIComponent(currentTrack.id)}`}
                alt="Cover"
              />
            ) : (
              <Music size={15} color={obsAudioMode ? '#22d3ee' : '#7d8590'} />
            )}
          </div>
          {obsAudioMode ? (
            <div className="player-track-meta">
              {canHyperlinkSong ? (
                <button
                  type="button"
                  className="player-track-title song-hyperlink"
                  onClick={handleClickSongHyperlink}
                  title={`Click to locate & focus "${obsCurrentItem?.title}" in MP3 Library`}
                >
                  {obsCurrentItem?.title}
                </button>
              ) : (
                <div
                  className="player-track-title"
                  title={
                    obsCurrentItem?.title ||
                    (obsConnection.connected
                      ? 'OBS Curationist Audio Ready'
                      : 'OBS WebSocket Disconnected')
                  }
                >
                  {obsCurrentItem?.title ||
                    (obsConnection.connected
                      ? 'OBS Curationist Audio (Idle)'
                      : 'OBS WebSocket Disconnected')}
                </div>
              )}
              <div className="player-track-artist">
                {obsCurrentItem?.artist
                  ? `${obsCurrentItem.artist} • OBS ${(obsStatus?.state || 'idle').toUpperCase()}`
                  : obsConnection.connected
                    ? `Broadcast Shuttle -> OBS (${obsStatus?.state || 'stopped'})`
                    : 'Connect to OBS in Preferences'}
              </div>
            </div>
          ) : currentTrack ? (
            <div className="player-track-meta">
              <button
                type="button"
                className="player-track-title song-hyperlink"
                onClick={handleClickSongHyperlink}
                title={`Click to locate & focus "${currentTrack.title || currentTrack.filename}" in MP3 Library`}
              >
                {currentTrack.title || currentTrack.filename}
              </button>
              <div className="player-track-artist" title={currentTrack.artist}>
                {currentTrack.artist || 'Unknown Artist'}
                {currentTrack.album ? ` • ${currentTrack.album}` : ''}
              </div>
            </div>
          ) : (
            <span className="player-idle-hint">
              Double-click or press Play on any MP3 track or playlist
            </span>
          )}
        </div>

        <div className="ucs-audio-transport-row">
          <ObsLedToggle
            active={obsAudioMode}
            connected={obsConnection.connected}
            kind="audio"
            layerCode={
              audioLayers.find((l) => l.id === activeAudioLayerId)?.code || activeAudioLayerId || 'A01'
            }
            layers={audioLayers}
            selectedLayerId={activeAudioLayerId}
            liveByLayerId={liveByLayerId}
            onSelectLayerId={(id) => onSelectLayerId?.('audio', id)}
            onCreateLayer={() => onCreateLayer?.('audio')}
            onManageLayers={() => onOpenLayerManager?.('audio')}
            onToggle={onToggleObsAudioMode}
            onOpenSettings={() => setShowObsAudioSettings(true)}
          />
          <div className="player-transport-btns compact">
            <button
              className="shuttle-btn"
              disabled={obsAudioMode ? !obsConnection.connected : !currentTrack || !onPrevTrack}
              onClick={handlePrev}
              title={obsAudioMode ? 'Previous Track in OBS' : 'Previous Track'}
            >
              <SkipBack size={14} />
            </button>
            <button
              className={`shuttle-btn play-toggle ${effectiveIsPlaying ? 'playing' : ''} ${
                holdingAudioStop ? 'holding-stop' : ''
              } ${audioStoppedFlash ? 'stopped-flash' : ''}`}
              disabled={obsAudioMode ? !obsConnection.connected : !currentTrack}
              onPointerDown={handleAudioPlayPointerDown}
              onPointerUp={clearAudioStopTimers}
              onPointerLeave={clearAudioStopTimers}
              onPointerCancel={clearAudioStopTimers}
              onClick={togglePlay}
              title={
                holdingAudioStop
                  ? 'Release to cancel — keep holding to Stop & reset to 0:00'
                  : obsAudioMode
                    ? effectiveIsPlaying
                      ? 'Pause OBS Audio (Long-click to Stop & reset to 0:00)'
                      : 'Play OBS Audio (Long-click to Stop & reset to 0:00)'
                    : effectiveIsPlaying
                      ? 'Pause (Long-click to Stop & reset to 0:00)'
                      : 'Play (Long-click to Stop & reset to 0:00)'
              }
            >
              {holdingAudioStop ? (
                <Square size={13} fill="currentColor" />
              ) : effectiveIsPlaying ? (
                <Pause size={15} />
              ) : (
                <Play size={15} />
              )}
            </button>
            <button
              className="shuttle-btn"
              disabled={obsAudioMode ? !obsConnection.connected : !currentTrack || !onNextTrack}
              onClick={handleNext}
              title={obsAudioMode ? 'Next Track in OBS' : 'Next Track'}
            >
              <SkipForward size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="ucs-audio-sliders-row">
        <div className="player-timeline-group compact">
          <span className="player-time current">{formatSeconds(effectiveCurrentSec)}</span>
          <input
            type="range"
            draggable={false}
            onDragStart={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            className="shuttle-slider timeline-slider"
            style={{ '--slider-pct': `${seekPct.toFixed(1)}%` } as React.CSSProperties}
            min={0}
            max={effectiveDuration > 0 ? effectiveDuration : 1}
            step={0.1}
            value={seekVal}
            disabled={
              obsAudioMode
                ? !obsConnection.connected || !obsStatus?.activeMediaId
                : !currentTrack
            }
            onPointerDown={beginObsSeek}
            onPointerUp={() => {
              if (obsAudioMode) void commitObsSeek()
            }}
            onChange={(e) => {
              const val = Number.parseFloat(e.target.value)
              if (obsAudioMode) {
                setObsSeekingSec(val)
              } else {
                setCurrentTime(val)
                const active = getActiveAudio()
                if (active) {
                  active.currentTime = val
                }
              }
            }}
          />
          <span className="player-time total">{formatSeconds(effectiveDuration)}</span>
        </div>

        <div className="player-volume-group compact">
          <button
            className="shuttle-btn volume-mute-btn"
            disabled={obsAudioMode}
            onClick={() => setMuted(!muted)}
            title={
              obsAudioMode
                ? 'Local Preview Muted while LIVE Mode is Active'
                : muted
                  ? 'Unmute'
                  : 'Mute'
            }
          >
            {obsAudioMode || muted || volume === 0 ? (
              <VolumeX size={13} />
            ) : (
              <Volume2 size={13} />
            )}
          </button>
          <input
            type="range"
            draggable={false}
            onDragStart={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            className="shuttle-slider volume-slider"
            style={
              {
                '--slider-pct': `${(obsAudioMode ? 0 : volPct).toFixed(1)}%`
              } as React.CSSProperties
            }
            min={0}
            max={1}
            step={0.01}
            value={obsAudioMode ? 0 : volVal}
            disabled={obsAudioMode}
            title={
              obsAudioMode
                ? 'Local Preview Stopped while LIVE Mode is Active'
                : `Volume: ${Math.round(volVal * 100)}%`
            }
            onChange={(e) => {
              setMuted(false)
              setVolume(Number.parseFloat(e.target.value))
            }}
          />
        </div>
      </div>
    </div>
  )

  const handleVideoTelemetryChange = useCallback((t: UcsPluginTelemetry) => {
    setVideoTelemetry(t)
  }, [])

  const handlePresetTelemetryChange = useCallback((t: UcsPluginTelemetry) => {
    setPresetTelemetry(t)
  }, [])

  const renderModuleContent = (id: UcsModuleId) => {
    switch (id) {
      case 'master':
        return renderMasterModule()
      case 'audio':
        return renderAudioSection(false)
      case 'summary':
        return (
          <UcsSummaryModule
            audioTelemetry={audioTelemetry}
            videoTelemetry={videoTelemetry}
            presetTelemetry={presetTelemetry}
          />
        )
      case 'video':
        return (
          <UniversalVideoModule
            videoState={videoState}
            localVideoConfig={localPlaybackConfig.video}
            localAudioTrackNonce={localAudioTrackNonce}
            layers={videoLayers}
            selectedLayerId={activeVideoLayerId}
            liveByLayerId={liveByLayerId}
            onSelectLayerId={(id) => onSelectLayerId?.('video', id)}
            onCreateLayer={() => onCreateLayer?.('video')}
            onManageLayers={() => onOpenLayerManager?.('video')}
            obsClipMode={obsClipMode}
            onToggleObsClipMode={onToggleObsClipMode}
            obsConnection={obsConnection}
            selectedObsClipSourceId={selectedObsClipSourceId}
            onSelectObsClipSourceId={onSelectObsClipSourceId}
            onObsDriverSettingsSaved={onObsDriverSettingsSaved}
            onNotify={onNotify}
            onTelemetryChange={handleVideoTelemetryChange}
          />
        )
      case 'preset':
        return (
          <UniversalPresetModule
            presetState={presetState}
            localPresetConfig={localPlaybackConfig.preset}
            localAudioTrackNonce={localAudioTrackNonce}
            layers={presetLayers}
            selectedLayerId={activePresetLayerId}
            liveByLayerId={liveByLayerId}
            onSelectLayerId={(id) => onSelectLayerId?.('preset', id)}
            onCreateLayer={() => onCreateLayer?.('preset')}
            onManageLayers={() => onOpenLayerManager?.('preset')}
            obsVideoMode={obsVideoMode}
            onToggleObsVideoMode={onToggleObsVideoMode}
            obsConnection={obsConnection}
            selectedObsVideoSourceId={selectedObsVideoSourceId}
            onSelectObsVideoSourceId={onSelectObsVideoSourceId}
            onObsDriverSettingsSaved={onObsDriverSettingsSaved}
            onNotify={onNotify}
            onTelemetryChange={handlePresetTelemetryChange}
          />
        )
    }
  }

  const renderControlDeck = (isPerf: boolean, isDetachedHost: boolean) => {
    if (isPerf) {
      return (
        <div className={`ucs-performance-shell ${isDetachedHost ? 'detached' : ''}`}>
          <div className="ucs-perf-topbar">
            <div className="ucs-perf-brand">
              <MonitorPlay size={16} color="#00f0b5" />
              <span className="ucs-perf-title">CURATIONIST PERFORMANCE MODE</span>
              <span
                className={`badge ${obsConnection.connected ? 'synced' : ''}`}
                style={{ fontSize: 10 }}
              >
                {obsConnection.connected
                  ? `OBS CONNECTED (${obsConnection.sources.length} SOURCES)`
                  : 'OBS STANDBY'}
              </span>
            </div>
            <div className="ucs-perf-actions">
              <button
                type="button"
                className="vscode-btn"
                onClick={toggleOsFullscreen}
                title="Toggle Fullscreen Monitor (F11 / Fullscreen)"
              >
                <Maximize2 size={12} /> Fullscreen Display
              </button>
              <button
                type="button"
                className="vscode-btn"
                onClick={() => setDeckDetached((d) => !d)}
                title={
                  deckDetached
                    ? 'Re-dock Control Deck into Main Window'
                    : 'Detach Performance Deck into Separate Window'
                }
              >
                <ExternalLink size={12} /> {deckDetached ? 'Re-dock Deck' : 'Detach Window'}
              </button>
              <button
                type="button"
                className="vscode-btn primary"
                onClick={() => setPerformanceMode(false)}
                title="Exit Performance Mode (Esc)"
              >
                <Minimize2 size={12} /> Exit Performance Mode
              </button>
            </div>
          </div>

          <div className="ucs-perf-monitors">
            <UniversalVideoModule
              videoState={videoState}
              localVideoConfig={localPlaybackConfig.video}
              localAudioTrackNonce={localAudioTrackNonce}
              layers={videoLayers}
              selectedLayerId={activeVideoLayerId}
              liveByLayerId={liveByLayerId}
              onSelectLayerId={(id) => onSelectLayerId?.('video', id)}
              onCreateLayer={() => onCreateLayer?.('video')}
              onManageLayers={() => onOpenLayerManager?.('video')}
              obsClipMode={obsClipMode}
              onToggleObsClipMode={onToggleObsClipMode}
              obsConnection={obsConnection}
              selectedObsClipSourceId={selectedObsClipSourceId}
              onSelectObsClipSourceId={onSelectObsClipSourceId}
              onObsDriverSettingsSaved={onObsDriverSettingsSaved}
              onNotify={onNotify}
              performanceMode
              onTelemetryChange={handleVideoTelemetryChange}
            />
            <UniversalPresetModule
              presetState={presetState}
              localPresetConfig={localPlaybackConfig.preset}
              localAudioTrackNonce={localAudioTrackNonce}
              layers={presetLayers}
              selectedLayerId={activePresetLayerId}
              liveByLayerId={liveByLayerId}
              onSelectLayerId={(id) => onSelectLayerId?.('preset', id)}
              onCreateLayer={() => onCreateLayer?.('preset')}
              onManageLayers={() => onOpenLayerManager?.('preset')}
              obsVideoMode={obsVideoMode}
              onToggleObsVideoMode={onToggleObsVideoMode}
              obsConnection={obsConnection}
              selectedObsVideoSourceId={selectedObsVideoSourceId}
              onSelectObsVideoSourceId={onSelectObsVideoSourceId}
              onObsDriverSettingsSaved={onObsDriverSettingsSaved}
              onNotify={onNotify}
              performanceMode
              onTelemetryChange={handlePresetTelemetryChange}
            />
          </div>

          <div className="ucs-perf-bottom-deck">
            {renderMasterModule()}
            {renderAudioSection(true)}
            <UcsSummaryModule
              audioTelemetry={audioTelemetry}
              videoTelemetry={videoTelemetry}
              presetTelemetry={presetTelemetry}
            />
          </div>
        </div>
      )
    }

    const effectiveBarHeight =
      isDetachedHost && detachedLiveHeight
        ? Math.max(MIN_UCS_HEIGHT, Math.min(260, detachedLiveHeight))
        : ucsHeight
    const cardHeight = Math.max(70, effectiveBarHeight - 12)
    const viewportWidth = Math.round(cardHeight * 1.46)
    const controlsWidth = 108
    const previewModuleWidth = viewportWidth + controlsWidth

    // Constrain Audio module width to its minimum-height baseline (Video + Preset combined at min height) so it stays constant as UCS scales vertically, while LCD absorbs preview width changes
    const minCardHeight = MIN_UCS_HEIGHT - 12
    const minPreviewModuleWidth = Math.round(minCardHeight * 1.46) + controlsWidth
    const audioTargetWidth = minPreviewModuleWidth * 2 + 12

    const barCssVars: React.CSSProperties = {
      height: isDetachedHost ? '100%' : `${ucsHeight}px`,
      '--ucs-height': `${effectiveBarHeight}px`,
      '--ucs-card-h': `${cardHeight}px`,
      '--ucs-viewport-w': `${viewportWidth}px`,
      '--ucs-controls-w': `${controlsWidth}px`,
      '--ucs-preview-module-w': `${previewModuleWidth}px`,
      '--ucs-audio-module-w': `${audioTargetWidth}px`
    } as React.CSSProperties

    return (
      <div
        ref={isDetachedHost ? detachedBarRef : dockedBarRef}
        className={`audio-player-bar universal-control-surface ${isDetachedHost ? 'detached-bar' : ''} ${isResizingTop ? 'resizing-top' : ''}`}
        style={barCssVars}
      >
        {!isDetachedHost && (
          <div
            className={`ucs-top-resize-handle ${isResizingTop ? 'active' : ''}`}
            onMouseDown={handleStartTopResize}
            onDoubleClick={handleResetTopHeight}
            title="Drag top border up/down to resize UCS & preview monitors (double-click to reset)"
            data-tutorial-id="ucs-resize-handle"
          />
        )}

        <div className="ucs-layout-controls-strip" data-tutorial-id="ucs-layout-controls">
          <button
            type="button"
            className="ucs-layout-strip-btn perf"
            onClick={() => setPerformanceMode(true)}
            title="Enter Fullscreen Performance Mode for live command & monitoring of all 3 OBS plugins"
            aria-label="Enter Fullscreen Performance Mode"
            data-tutorial-id="ucs-master-perf"
          >
            <MonitorPlay size={17} strokeWidth={2.05} />
          </button>
          <button
            type="button"
            className={`ucs-layout-strip-btn ${deckDetached ? 'active' : ''}`}
            onClick={handleToggleDetachDeck}
            title={
              deckDetached
                ? 'Re-dock Universal Control Deck into Main Window'
                : 'Pop out Universal Control Deck into a Separate Window'
            }
            aria-label={deckDetached ? 'Re-dock Control Deck' : 'Pop out Control Deck'}
            data-tutorial-id="ucs-master-detach"
          >
            {deckDetached ? (
              <X size={17} strokeWidth={2.2} />
            ) : (
              <ExternalLink size={17} strokeWidth={2.05} />
            )}
          </button>
        </div>

        <div className="ucs-modules-track">
          {moduleOrder.map((modId) => {
            const isDragging = draggedModuleId === modId
            const isDragOver = dragOverModuleId === modId && draggedModuleId !== modId
            return (
              <div
                key={modId}
                className={`ucs-module-slot mod-${modId} ${isDragging ? 'dragging' : ''} ${isDragOver ? 'drag-over' : ''}`}
                draggable
                onDragStart={(e) => handleModuleDragStart(modId, e)}
                onDragOver={(e) => handleModuleDragOver(modId, e)}
                onDragLeave={() => {
                  if (dragOverModuleId === modId) setDragOverModuleId(null)
                }}
                onDrop={(e) => handleModuleDrop(modId, e)}
                onDragEnd={handleModuleDragEnd}
              >
                <div
                  className="ucs-module-drag-handle"
                  title={`Drag to reorder ${UCS_MODULE_LABELS[modId]} module`}
                  data-tutorial-id="ucs-drag-handle"
                >
                  <span className="ucs-module-drag-label">{UCS_MODULE_LABELS[modId]}</span>
                </div>
                <div className="ucs-module-body">{renderModuleContent(modId)}</div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Persistent dual local <audio> decks for smooth equal-power crossfading & fade-out/in */}
      <audio
        ref={deckARef}
        style={{ display: 'none' }}
        onTimeUpdate={(e) => {
          if (activeDeckRef.current === 0) setCurrentTime(e.currentTarget.currentTime)
        }}
        onLoadedMetadata={(e) => {
          if (activeDeckRef.current === 0) {
            setDuration(e.currentTarget.duration || currentTrack?.duration || 0)
          }
        }}
        onEnded={() => {
          if (activeDeckRef.current === 0) {
            setIsPlaying(false)
            if (!obsAudioMode && onNextTrack) onNextTrack(true)
          }
        }}
      />
      <audio
        ref={deckBRef}
        style={{ display: 'none' }}
        onTimeUpdate={(e) => {
          if (activeDeckRef.current === 1) setCurrentTime(e.currentTarget.currentTime)
        }}
        onLoadedMetadata={(e) => {
          if (activeDeckRef.current === 1) {
            setDuration(e.currentTarget.duration || currentTrack?.duration || 0)
          }
        }}
        onEnded={() => {
          if (activeDeckRef.current === 1) {
            setIsPlaying(false)
            if (!obsAudioMode && onNextTrack) onNextTrack(true)
          }
        }}
      />

      {deckDetached ? (
        <>
          <div className="ucs-docked-strip-detached">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <MonitorPlay size={14} color="#00f0b5" />
              <span>
                <strong>Universal Control Deck Detached</strong> — controlling Audio, Video &amp;
                Presets in standalone window
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="vscode-btn"
                onClick={() => setPerformanceMode((p) => !p)}
              >
                <Maximize2 size={11} /> {performanceMode ? 'Compact Detached Deck' : 'Performance Mode'}
              </button>
              <button
                type="button"
                className="vscode-btn primary"
                onClick={() => setDeckDetached(false)}
              >
                Re-dock Control Surface
              </button>
            </div>
          </div>

          <DetachablePortal
            name="universal-control-deck"
            title={
              performanceMode
                ? 'Curationist — Performance Mode (Audio • Video • Visualizer)'
                : 'Curationist — Universal OBS Control Deck'
            }
            width={performanceMode ? 1280 : detachedInitialWidth}
            height={performanceMode ? 760 : ucsHeight}
            onWindowReady={(w) => {
              deckPopoutWinRef.current = w
            }}
            onClose={() => {
              setDeckDetached(false)
              setPerformanceMode(false)
            }}
          >
            {renderControlDeck(performanceMode, true)}
          </DetachablePortal>
        </>
      ) : performanceMode ? (
        <div className="ucs-performance-fullscreen-overlay">
          {renderControlDeck(true, false)}
        </div>
      ) : (
        renderControlDeck(false, false)
      )}

      {showObsAudioSettings && (
        <ObsAudioSettingsModal
          sourceId={activeObsSourceId}
          sources={obsConnection.sources}
          onSelectSourceId={onSelectObsAudioSourceId}
          onClose={() => setShowObsAudioSettings(false)}
          onNotify={onNotify}
          onSaved={onObsDriverSettingsSaved}
        />
      )}
    </>
  )
}
