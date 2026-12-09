import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ExternalLink,
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  X
} from 'lucide-react'
import { DetachablePortal } from './DetachablePortal'
import { ObsClipSettingsModal, ObsLedToggle } from './ObsSourceSettingsModal'
import type { UcsPluginTelemetry } from './UcsSummaryModule'
import type {
  EffectiveLocalPlaybackConfig,
  LayerInstance,
  ObsConnectionState,
  ObsQueue,
  ObsStatus,
  VideoWorkspaceState
} from '../types'

interface UniversalVideoModuleProps {
  videoState: VideoWorkspaceState
  localVideoConfig?: EffectiveLocalPlaybackConfig['video']
  localAudioTrackNonce?: number
  layers?: LayerInstance[]
  selectedLayerId?: string
  liveByLayerId?: Record<string, boolean>
  onSelectLayerId?: (layerId: string) => void
  onCreateLayer?: () => void
  onManageLayers?: () => void
  obsClipMode: boolean
  onToggleObsClipMode: () => void
  obsConnection: ObsConnectionState
  selectedObsClipSourceId: string
  onSelectObsClipSourceId: (id: string) => void
  onObsDriverSettingsSaved?: () => void
  onNotify: (msg: string) => void
  performanceMode?: boolean
  onTelemetryChange?: (telemetry: UcsPluginTelemetry) => void
}

export const UniversalVideoModule: React.FC<UniversalVideoModuleProps> = ({
  videoState,
  localVideoConfig,
  localAudioTrackNonce = 0,
  layers = [],
  selectedLayerId = 'V01',
  liveByLayerId = {},
  onSelectLayerId,
  onCreateLayer,
  onManageLayers,
  obsClipMode,
  onToggleObsClipMode,
  obsConnection,
  selectedObsClipSourceId,
  onSelectObsClipSourceId,
  onObsDriverSettingsSaved,
  onNotify,
  performanceMode = false,
  onTelemetryChange
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const outgoingVideoRef = useRef<HTMLVideoElement | null>(null)
  const popoutWinRef = useRef<Window | null>(null)
  const [localVideoOpacity, setLocalVideoOpacity] = useState(1)
  const [outgoingClipPath, setOutgoingClipPath] = useState<string | null>(null)
  const [outgoingOpacity, setOutgoingOpacity] = useState(0)
  const fadeTriggerKeyRef = useRef<string>('')
  const prevAudioNonceRef = useRef<number>(localAudioTrackNonce)
  const videoFadeInRef = useRef<{ active: boolean; startMs: number; durationMs: number }>({
    active: false,
    startMs: 0,
    durationMs: 0
  })

  const [obsStatus, setObsStatus] = useState<ObsStatus | null>(null)
  const [obsQueue, setObsQueue] = useState<ObsQueue | null>(null)
  const [obsMirroredPath, setObsMirroredPath] = useState<string | null>(null)
  const [localIndex, setLocalIndex] = useState(0)
  const [localPlaying, setLocalPlaying] = useState(false)
  const [localCurrentSec, setLocalCurrentSec] = useState(0)
  const [localDurationSec, setLocalDurationSec] = useState(0)
  const [detached, setDetached] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [holdingStop, setHoldingStop] = useState(false)
  const [stoppedFlash, setStoppedFlash] = useState(false)
  const stopVisualTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stopFireTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stopFiredRef = useRef(false)
  const savedLocalTimeRef = useRef<number>(0)

  // Pause local preview when attaching to OBS so detaching back never auto-resumes local playback
  useEffect(() => {
    if (obsClipMode) {
      if (videoRef.current && Number.isFinite(videoRef.current.currentTime)) {
        savedLocalTimeRef.current = videoRef.current.currentTime
      }
      setLocalPlaying(false)
    }
  }, [obsClipMode])

  const clipSources = useMemo(
    () => obsConnection.sources.filter((s) => s.kind === 'clip'),
    [obsConnection.sources]
  )
  const activeObsClipSourceId =
    selectedObsClipSourceId &&
    (clipSources.length === 0 || clipSources.some((s) => s.sourceId === selectedObsClipSourceId))
      ? selectedObsClipSourceId
      : clipSources[0]?.sourceId || ''

  const currentLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) || layers[0] || null,
    [layers, selectedLayerId]
  )
  const activeLayerCode = currentLayer?.code || selectedLayerId || 'V01'

  // Local fallback list from active layer's staged playlist (or active OBS video playlist / library clips)
  const localPlaylistClips = useMemo(() => {
    const activePl =
      (currentLayer?.stagedPlaylistId &&
        videoState.playlists.find((p) => p.id === currentLayer.stagedPlaylistId)) ||
      videoState.playlists.find((p) => p.isActive) ||
      videoState.playlists[0] ||
      null
    if (activePl && activePl.items && activePl.items.length > 0) {
      return activePl.items.map((it) => ({
        id: it.clipId || it.id,
        title: it.title,
        filePath: it.value
      }))
    }
    return videoState.clips.slice(0, 50).map((c) => ({
      id: c.id,
      title: c.title,
      filePath: c.filePath
    }))
  }, [videoState, currentLayer?.stagedPlaylistId])

  const localClip =
    localPlaylistClips.length > 0
      ? localPlaylistClips[((localIndex % localPlaylistClips.length) + localPlaylistClips.length) % localPlaylistClips.length]
      : null

  const localNextClip =
    localPlaylistClips.length > 1
      ? localPlaylistClips[(((localIndex + 1) % localPlaylistClips.length) + localPlaylistClips.length) % localPlaylistClips.length]
      : localClip

  const pickNextLocalIndex = (curIdx: number, isAutoAdvance: boolean): number | null => {
    const len = localPlaylistClips.length
    if (len === 0) return null
    const shuffle = Boolean(localVideoConfig?.shuffle)
    const loop = localVideoConfig?.loop !== false
    if (shuffle && len > 1) {
      let nextIdx = curIdx
      for (let i = 0; i < 8 && nextIdx === curIdx; i++) {
        nextIdx = Math.floor(Math.random() * len)
      }
      return nextIdx === curIdx ? (curIdx + 1) % len : nextIdx
    }
    if (isAutoAdvance && !loop && curIdx >= len - 1) return null
    return (curIdx + 1) % len
  }

  // Advance local video clip on local audio song change when configured
  useEffect(() => {
    if (localAudioTrackNonce === prevAudioNonceRef.current) return
    prevAudioNonceRef.current = localAudioTrackNonce
    if (obsClipMode || !localPlaying || !localVideoConfig?.advanceOnSongChange) return
    if (localPlaylistClips.length <= 1) return
    const nextIdx = pickNextLocalIndex(localIndex, true)
    if (nextIdx !== null) {
      const cfSec = localVideoConfig?.crossfadeSec || 0
      if (cfSec > 0 && localClip?.filePath) {
        setOutgoingClipPath(localClip.filePath)
        setOutgoingOpacity(1)
        setLocalVideoOpacity(0)
        videoFadeInRef.current = { active: true, startMs: performance.now(), durationMs: cfSec * 1000 }
      }
      setLocalIndex(nextIdx)
    }
  }, [localAudioTrackNonce, obsClipMode, localPlaying, localVideoConfig?.advanceOnSongChange])

  // Drive local video crossfade / fade-out -> fade-in opacity smoothly
  useEffect(() => {
    if (obsClipMode) {
      setLocalVideoOpacity(1)
      setOutgoingClipPath(null)
      setOutgoingOpacity(0)
      videoFadeInRef.current.active = false
      return
    }
    if (!localPlaying) return
    const cfSec = localVideoConfig?.crossfadeSec || 0
    if (cfSec === 0 && !videoFadeInRef.current.active && !outgoingClipPath) {
      setLocalVideoOpacity(1)
      return
    }
    const timer = setInterval(() => {
      const now = performance.now()
      if (videoFadeInRef.current.active) {
        const p = Math.min(
          1,
          Math.max(0, (now - videoFadeInRef.current.startMs) / Math.max(1, videoFadeInRef.current.durationMs))
        )
        setLocalVideoOpacity(p)
        if (outgoingClipPath) {
          setOutgoingOpacity(1 - p)
        }
        if (p >= 1) {
          videoFadeInRef.current.active = false
          setLocalVideoOpacity(1)
          setOutgoingOpacity(0)
          setOutgoingClipPath(null)
        }
        return
      }
      const vid = videoRef.current
      if (!vid || vid.paused || !Number.isFinite(vid.duration) || vid.duration <= 1 || cfSec === 0) {
        setLocalVideoOpacity(1)
        return
      }
      const rem = Math.max(0, vid.duration - vid.currentTime)
      const absFade = Math.min(Math.abs(cfSec), vid.duration * 0.45)
      if (cfSec > 0 && rem <= absFade && rem > 0.05) {
        const key = `${localIndex}:${localClip?.filePath || ''}`
        if (fadeTriggerKeyRef.current !== key) {
          const nextIdx = pickNextLocalIndex(localIndex, true)
          if (nextIdx !== null) {
            fadeTriggerKeyRef.current = key
            const prevPath = localClip?.filePath || null
            const prevTime = vid.currentTime
            setOutgoingClipPath(prevPath)
            setOutgoingOpacity(1)
            setLocalVideoOpacity(0)
            videoFadeInRef.current = {
              active: true,
              startMs: now,
              durationMs: Math.max(250, rem * 1000)
            }
            requestAnimationFrame(() => {
              const outVid = outgoingVideoRef.current
              if (outVid && prevPath) {
                outVid.src = `curationist-media://local?path=${encodeURIComponent(prevPath)}`
                outVid.muted = true
                outVid.currentTime = prevTime
                outVid.play().catch(() => {})
              }
            })
            setLocalIndex(nextIdx)
          }
        }
      } else if (cfSec < 0 && rem <= absFade) {
        setLocalVideoOpacity(Math.max(0, Math.min(1, rem / Math.max(0.1, absFade))))
      } else {
        setLocalVideoOpacity(1)
      }
    }, 33)
    return () => clearInterval(timer)
  }, [
    obsClipMode,
    localPlaying,
    localIndex,
    localClip?.filePath,
    localPlaylistClips.length,
    localVideoConfig?.crossfadeSec,
    localVideoConfig?.loop,
    localVideoConfig?.shuffle,
    outgoingClipPath
  ])

  // Poll OBS Curationist Video source when OB mode is ON & connected
  useEffect(() => {
    if (!obsClipMode || !obsConnection.connected || !activeObsClipSourceId) {
      setObsStatus(null)
      setObsQueue(null)
      setObsMirroredPath(null)
      return
    }
    let disposed = false
    let timer: ReturnType<typeof setTimeout>
    let signature = ''

    const poll = async () => {
      try {
        const st = await window.curationist.getObsSourceStatus(activeObsClipSourceId)
        if (disposed) return
        setObsStatus(st)
        const sig = `${st.revision}:${st.playbackEpoch}:${st.remaining}:${st.state}`
        if (sig !== signature) {
          const q = await window.curationist.getObsSourceQueue(activeObsClipSourceId)
          if (!disposed) {
            setObsQueue(q)
            signature = sig
          }
        }
      } catch {
        // ignore transient poll error
      } finally {
        if (!disposed) {
          timer = setTimeout(() => {
            void poll()
          }, 450)
        }
      }
    }

    void poll()
    return () => {
      disposed = true
      clearTimeout(timer)
    }
  }, [obsClipMode, obsConnection.connected, activeObsClipSourceId])

  const obsCurrentItem = obsQueue?.current ?? obsQueue?.stopped ?? null

  // Resolve mirrored OBS asset path for live <video> preview
  useEffect(() => {
    if (!obsClipMode || !obsCurrentItem?.asset) {
      setObsMirroredPath(null)
      return
    }
    let cancelled = false
    const resolveAsset = async () => {
      try {
        const abs = await window.curationist.resolveObsPublishedAssetPath(obsCurrentItem.asset)
        if (!cancelled && abs) {
          setObsMirroredPath(abs)
          return
        }
      } catch {
        // fallback below
      }
      const matched = videoState.clips.find(
        (c) =>
          c.title.toLowerCase() === (obsCurrentItem.title || '').toLowerCase() ||
          c.filePath.toLowerCase() === obsCurrentItem.asset.toLowerCase()
      )
      if (!cancelled) {
        setObsMirroredPath(matched?.filePath || null)
      }
    }
    void resolveAsset()
    return () => {
      cancelled = true
    }
  }, [obsClipMode, obsCurrentItem?.asset, obsCurrentItem?.title, videoState.clips])

  const effectivePath = obsClipMode ? obsMirroredPath : localClip?.filePath || null
  const effectiveTitle = obsClipMode
    ? obsCurrentItem?.title ||
      (obsConnection.connected ? 'OBS Video (Idle)' : 'OBS Disconnected')
    : localClip?.title || 'No Video Selected'
  const effectivePlaying = obsClipMode ? obsStatus?.state === 'playing' : localPlaying

  // Emit live telemetry to UCS Summary LCD module
  useEffect(() => {
    if (!onTelemetryChange) return
    if (obsClipMode) {
      const durSec = (obsStatus?.durationMs || obsCurrentItem?.durationMs || 0) / 1000
      const curSec = (obsStatus?.cursorMs || 0) / 1000
      const remSec = durSec > 0 ? Math.max(0, durSec - curSec) : null
      const nextObsItem =
        obsQueue?.upcoming?.[0] ?? (obsStatus?.loop && obsCurrentItem ? obsCurrentItem : null)
      const currentLabel =
        obsCurrentItem?.title || (obsConnection.connected ? 'IDLE' : 'OBS OFFLINE')
      const nextLabel = nextObsItem?.title || localNextClip?.title || '--'
      const activeKey = obsCurrentItem
        ? `obs:${obsCurrentItem.entryId || obsCurrentItem.mediaId || obsCurrentItem.title}`
        : 'obs:idle'
      onTelemetryChange({
        kind: 'clip',
        activeKey,
        isPlaying: obsStatus?.state === 'playing',
        elapsedSec: curSec,
        remainSec: remSec,
        currentLabel,
        nextLabel
      })
    } else {
      const remSec =
        localDurationSec > 0 ? Math.max(0, localDurationSec - localCurrentSec) : null
      onTelemetryChange({
        kind: 'clip',
        activeKey: localClip ? `local:${localClip.id}:${localIndex}` : 'local:idle',
        isPlaying: localPlaying,
        elapsedSec: localCurrentSec,
        remainSec: remSec,
        currentLabel: localClip?.title || 'IDLE',
        nextLabel: localNextClip?.title || '--'
      })
    }
  }, [
    onTelemetryChange,
    obsClipMode,
    obsConnection.connected,
    obsStatus?.state,
    obsStatus?.cursorMs,
    obsStatus?.durationMs,
    obsStatus?.loop,
    obsCurrentItem,
    obsQueue?.upcoming,
    localClip,
    localNextClip,
    localIndex,
    localPlaying,
    localCurrentSec,
    localDurationSec
  ])

  // Keep <video> source synced
  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return
    if (!effectivePath) {
      vid.pause()
      vid.removeAttribute('src')
      vid.load()
      return
    }
    const nextUrl = `curationist-media://local?path=${encodeURIComponent(effectivePath)}`
    if (vid.dataset.loadedPath !== effectivePath) {
      vid.dataset.loadedPath = effectivePath
      vid.src = nextUrl
      vid.muted = true
      vid.loop = false
      vid.load()
    }
    if (effectivePlaying) {
      vid.play().catch(() => {})
    } else {
      vid.pause()
    }
  }, [effectivePath, effectivePlaying, detached, maximized, performanceMode])

  // Keep OBS cursor roughly aligned when OB mode is active
  useEffect(() => {
    const vid = videoRef.current
    if (!vid || !obsClipMode || !obsStatus) return
    const targetSec = (obsStatus.cursorMs || 0) / 1000
    if (
      vid.readyState >= 1 &&
      Number.isFinite(vid.duration) &&
      vid.duration > 0 &&
      Math.abs(vid.currentTime - targetSec) > 1.35
    ) {
      try {
        vid.currentTime = Math.min(targetSec, Math.max(0, vid.duration - 0.1))
      } catch {
        // ignore seek before ready
      }
    }
  }, [obsClipMode, obsStatus?.cursorMs, obsStatus?.playbackEpoch])

  const sendObsCommand = async (action: 'play' | 'pause' | 'stop' | 'next' | 'previous') => {
    if (!obsConnection.connected) {
      onNotify('OBS WebSocket is not connected. Open Preferences -> OBS Integration to connect.')
      return
    }
    if (!activeObsClipSourceId) {
      onNotify('No Curationist Video source found in OBS.')
      return
    }
    try {
      const next = await window.curationist.controlObsSource({
        sourceId: activeObsClipSourceId,
        action
      })
      setObsStatus(next)
    } catch (err: any) {
      onNotify(`OBS Video control error: ${err?.message || String(err)}`)
    }
  }

  const clearStopTimers = () => {
    if (stopVisualTimerRef.current) {
      clearTimeout(stopVisualTimerRef.current)
      stopVisualTimerRef.current = null
    }
    if (stopFireTimerRef.current) {
      clearTimeout(stopFireTimerRef.current)
      stopFireTimerRef.current = null
    }
    setHoldingStop(false)
  }

  const handleStopAndReset = () => {
    setStoppedFlash(true)
    setTimeout(() => setStoppedFlash(false), 380)
    if (obsClipMode) {
      void sendObsCommand('stop')
      onNotify(`Stopped ${activeLayerCode} OBS Video & reset to 0:00`)
      return
    }
    setLocalPlaying(false)
    savedLocalTimeRef.current = 0
    setLocalCurrentSec(0)
    if (videoRef.current) {
      videoRef.current.pause()
      try {
        videoRef.current.currentTime = 0
      } catch {
        // ignore
      }
    }
    onNotify('Stopped local video preview & reset to 0:00')
  }

  const handlePlayPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    stopFiredRef.current = false
    clearStopTimers()
    stopVisualTimerRef.current = setTimeout(() => setHoldingStop(true), 120)
    stopFireTimerRef.current = setTimeout(() => {
      stopFiredRef.current = true
      clearStopTimers()
      handleStopAndReset()
    }, 520)
  }

  const handlePrev = () => {
    if (obsClipMode) {
      void sendObsCommand('previous')
      return
    }
    if (localPlaylistClips.length > 0) {
      setLocalIndex((i) => (i - 1 + localPlaylistClips.length) % localPlaylistClips.length)
      setLocalPlaying(true)
    }
  }

  const handleTogglePlay = () => {
    clearStopTimers()
    if (stopFiredRef.current) {
      stopFiredRef.current = false
      return
    }
    if (obsClipMode) {
      void sendObsCommand(obsStatus?.state === 'playing' ? 'pause' : 'play')
      return
    }
    if (!localClip) return
    setLocalPlaying((p) => !p)
  }

  const handleNext = () => {
    if (obsClipMode) {
      void sendObsCommand('next')
      return
    }
    if (localPlaylistClips.length > 0) {
      const nextIdx = pickNextLocalIndex(localIndex, false)
      if (nextIdx !== null) {
        setLocalIndex(nextIdx)
        setLocalPlaying(true)
      }
    }
  }

  const handleToggleMaximize = () => {
    if (detached && popoutWinRef.current && !popoutWinRef.current.closed) {
      const doc = popoutWinRef.current.document
      if (doc.fullscreenElement) {
        void doc.exitFullscreen().catch(() => {})
      } else {
        void doc.documentElement.requestFullscreen().catch(() => {})
      }
      return
    }
    setMaximized((m) => !m)
  }

  const renderSurface = (mode: 'compact' | 'expanded' | 'detached') => {
    const isLarge = mode !== 'compact'
    return (
      <div className={`ucs-preview-card video ${mode}`} data-tutorial-id="ucs-video-module">
        <div className="ucs-preview-header">
          <div className="ucs-preview-label-group">
            {mode === 'compact' ? (
              <ObsLedToggle
                active={obsClipMode}
                connected={obsConnection.connected}
                kind="clip"
                layerCode={activeLayerCode}
                layers={layers}
                selectedLayerId={selectedLayerId}
                liveByLayerId={liveByLayerId}
                onSelectLayerId={onSelectLayerId}
                onCreateLayer={onCreateLayer}
                onManageLayers={onManageLayers}
                onToggle={onToggleObsClipMode}
                onOpenSettings={() => setShowSettings(true)}
              />
            ) : (
              <>
                <span className="ucs-layer-badge video" title={effectiveTitle}>
                  VIDEO
                </span>
                <span className="ucs-preview-title" title={effectiveTitle}>
                  {effectiveTitle}
                </span>
              </>
            )}
          </div>
          <div className="ucs-preview-win-actions">
            {obsClipMode && mode !== 'compact' && (
              <span className={`ucs-state-pill ${obsStatus?.state === 'playing' ? 'live' : ''}`}>
                {(obsStatus?.state || 'IDLE').toUpperCase()}
              </span>
            )}
            {mode !== 'compact' && (
              <button
                type="button"
                className="ucs-mini-btn"
                onClick={handleToggleMaximize}
                title={maximized ? 'Restore Video Preview' : 'Maximize Video Preview'}
              >
                {maximized ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
              </button>
            )}
            <button
              type="button"
              className={`ucs-mini-btn ${detached ? 'active' : ''}`}
              onClick={() => {
                setMaximized(false)
                setDetached((d) => !d)
              }}
              title={
                detached
                  ? 'Re-dock Video Preview into Bottom Deck'
                  : 'Detach Video Preview into Separate Window'
              }
            >
              {detached ? <X size={12} /> : <ExternalLink size={12} />}
            </button>
          </div>
        </div>

        <div
          className={`ucs-preview-viewport ${isLarge ? 'large' : ''}`}
          style={{ position: 'relative' }}
          onDoubleClick={handleToggleMaximize}
          title="Double-click to maximize/restore Video Monitor"
        >
          {!obsClipMode && outgoingClipPath && (
            <video
              ref={outgoingVideoRef}
              muted
              playsInline
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                opacity: outgoingOpacity,
                pointerEvents: 'none'
              }}
            />
          )}
          <video
            ref={videoRef}
            muted
            playsInline
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: obsClipMode ? 1 : localVideoOpacity,
              display: effectivePath ? 'block' : 'none'
            }}
            onTimeUpdate={(e) => {
              if (!obsClipMode) {
                setLocalCurrentSec(e.currentTarget.currentTime || 0)
              }
            }}
            onLoadedMetadata={(e) => {
              if (!obsClipMode) {
                const dur = Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0
                setLocalDurationSec(dur)
                if (savedLocalTimeRef.current > 0 && savedLocalTimeRef.current < dur) {
                  try {
                    e.currentTarget.currentTime = savedLocalTimeRef.current
                    setLocalCurrentSec(savedLocalTimeRef.current)
                  } catch {
                    // ignore
                  }
                  savedLocalTimeRef.current = 0
                }
              }
            }}
            onEnded={() => {
              if (!obsClipMode && localPlaylistClips.length > 0) {
                const nextIdx = pickNextLocalIndex(localIndex, true)
                if (nextIdx !== null) {
                  const cfSec = localVideoConfig?.crossfadeSec || 0
                  if (cfSec < 0) {
                    setLocalVideoOpacity(0)
                    videoFadeInRef.current = {
                      active: true,
                      startMs: performance.now(),
                      durationMs: Math.abs(cfSec) * 1000
                    }
                  }
                  setLocalIndex(nextIdx)
                } else {
                  setLocalPlaying(false)
                }
              }
            }}
          />
          {!effectivePath && (
            <div className="ucs-preview-empty">
              <Film size={isLarge ? 26 : 15} color="#00cc00" />
              {isLarge && <span>No active video clip</span>}
            </div>
          )}
        </div>

        <div className="ucs-preview-controls">
          {mode !== 'compact' && (
            <ObsLedToggle
              active={obsClipMode}
              connected={obsConnection.connected}
              kind="clip"
              layerCode={activeLayerCode}
              layers={layers}
              selectedLayerId={selectedLayerId}
              liveByLayerId={liveByLayerId}
              onSelectLayerId={onSelectLayerId}
              onCreateLayer={onCreateLayer}
              onManageLayers={onManageLayers}
              onToggle={onToggleObsClipMode}
              onOpenSettings={() => setShowSettings(true)}
            />
          )}
          <div className="ucs-transport-cluster">
            <button
              type="button"
              className="ucs-transport-btn"
              onClick={handlePrev}
              disabled={obsClipMode ? !obsConnection.connected : localPlaylistClips.length === 0}
              title={obsClipMode ? 'Previous Video in OBS' : 'Previous Local Video'}
            >
              <SkipBack size={mode === 'compact' ? 13 : 11} />
            </button>
            <button
              type="button"
              className={`ucs-transport-btn play ${effectivePlaying ? 'playing' : ''} ${
                holdingStop ? 'holding-stop' : ''
              } ${stoppedFlash ? 'stopped-flash' : ''}`}
              onPointerDown={handlePlayPointerDown}
              onPointerUp={clearStopTimers}
              onPointerLeave={clearStopTimers}
              onPointerCancel={clearStopTimers}
              onClick={handleTogglePlay}
              disabled={obsClipMode ? !obsConnection.connected : !localClip}
              title={
                holdingStop
                  ? 'Keep holding to Stop & reset to 0:00'
                  : effectivePlaying
                    ? 'Pause Video (Long-click to Stop & reset to 0:00)'
                    : 'Play Video (Long-click to Stop & reset to 0:00)'
              }
            >
              {holdingStop ? (
                <Square size={mode === 'compact' ? 11 : 10} fill="currentColor" />
              ) : effectivePlaying ? (
                <Pause size={mode === 'compact' ? 13 : 11} />
              ) : (
                <Play size={mode === 'compact' ? 13 : 11} />
              )}
            </button>
            <button
              type="button"
              className="ucs-transport-btn"
              onClick={handleNext}
              disabled={obsClipMode ? !obsConnection.connected : localPlaylistClips.length === 0}
              title={obsClipMode ? 'Next Video in OBS' : 'Next Local Video'}
            >
              <SkipForward size={mode === 'compact' ? 13 : 11} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      {detached ? (
        <>
          <div
            className="ucs-detached-placeholder"
            onClick={() => setDetached(false)}
            title="Video Preview is detached in its own window — click to re-dock"
          >
            <span className="ucs-layer-badge video">VIDEO</span>
            <span className="ucs-detached-text">Detached Window</span>
            <ObsLedToggle
              active={obsClipMode}
              connected={obsConnection.connected}
              kind="clip"
              layerCode={activeLayerCode}
              layers={layers}
              selectedLayerId={selectedLayerId}
              liveByLayerId={liveByLayerId}
              onSelectLayerId={onSelectLayerId}
              onCreateLayer={onCreateLayer}
              onManageLayers={onManageLayers}
              onToggle={onToggleObsClipMode}
              onOpenSettings={() => setShowSettings(true)}
            />
          </div>
          <DetachablePortal
            name="video-monitor"
            title={`Curationist Video Monitor — ${effectiveTitle}`}
            width={680}
            height={440}
            onWindowReady={(w) => {
              popoutWinRef.current = w
            }}
            onClose={() => setDetached(false)}
          >
            {renderSurface('detached')}
          </DetachablePortal>
        </>
      ) : maximized ? (
        <>
          <div
            className="ucs-detached-placeholder"
            onClick={() => setMaximized(false)}
            title="Video Preview is maximized — click to restore"
          >
            <span className="ucs-layer-badge video">VIDEO</span>
            <span className="ucs-detached-text">Maximized</span>
          </div>
          <div
            className="ucs-maximized-overlay"
            onMouseDown={(e) => {
              e.currentTarget.dataset.backdropDown = e.target === e.currentTarget ? '1' : '0'
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget && e.currentTarget.dataset.backdropDown === '1') {
                setMaximized(false)
              }
              e.currentTarget.dataset.backdropDown = '0'
            }}
          >
            <div className="ucs-maximized-stage" onClick={(e) => e.stopPropagation()}>
              {renderSurface('expanded')}
            </div>
          </div>
        </>
      ) : (
        renderSurface(performanceMode ? 'expanded' : 'compact')
      )}

      {showSettings && (
        <ObsClipSettingsModal
          sourceId={activeObsClipSourceId}
          sources={obsConnection.sources}
          onSelectSourceId={onSelectObsClipSourceId}
          onClose={() => setShowSettings(false)}
          onNotify={onNotify}
          onSaved={onObsDriverSettingsSaved}
        />
      )}
    </>
  )
}
