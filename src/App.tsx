import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityBar } from './components/ActivityBar'
import { AudioPlayerBar } from './components/AudioPlayerBar'
import { BrandLogo } from './components/BrandLogo'
import { LayerManagerModal } from './components/LayerInstanceSelector'
import { MusicWorkspace } from './components/MusicWorkspace'
import { OutputLogPanel } from './components/OutputLogPanel'
import { PreferencesModal } from './components/PreferencesModal'
import { PresetWorkspace } from './components/PresetWorkspace'
import { SetupWizardModal } from './components/SetupWizardModal'
import { StatusBar } from './components/StatusBar'
import { TitleBar, type PanelViewItem } from './components/TitleBar'
import { TutorialBar } from './components/TutorialBar'
import { UserGuideModal } from './components/UserGuideModal'
import { VideoWorkspace } from './components/VideoWorkspace'
import type {
  AppSettings,
  EffectiveLocalPlaybackConfig,
  LayerInstance,
  LayerType,
  LogEntry,
  Mp3Track,
  MusicWorkspaceState,
  ObsConnectionState,
  PresetWorkspaceState,
  VideoWorkspaceState,
  WorkspaceMode
} from './types'

export const App: React.FC = () => {
  const [workspace, setWorkspace] = useState<WorkspaceMode>('music')
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [musicState, setMusicState] = useState<MusicWorkspaceState | null>(null)
  const [videoState, setVideoState] = useState<VideoWorkspaceState | null>(null)
  const [presetState, setPresetState] = useState<PresetWorkspaceState | null>(null)
  const [showPreferences, setShowPreferences] = useState(false)
  const [showSetupWizard, setShowSetupWizard] = useState(false)
  const [showUserGuide, setShowUserGuide] = useState(false)
  const [guideTargetSectionId, setGuideTargetSectionId] = useState<string | null>(null)
  const [tutorialMode, setTutorialMode] = useState(false)
  const [statusMessage, setStatusMessage] = useState('Ready')
  const [layoutResetCounter, setLayoutResetCounter] = useState(0)

  // Multi-Instance Compositing Layer state (A01.., V01.., P01.., + future layer types)
  const [layers, setLayers] = useState<LayerInstance[]>([])
  const [activeLayerIds, setActiveLayerIds] = useState<Record<LayerType, string>>({
    audio: 'A01',
    video: 'V01',
    preset: 'P01'
  })
  const [liveByLayerId, setLiveByLayerId] = useState<Record<string, boolean>>({})
  const [managingLayerType, setManagingLayerType] = useState<LayerType | null>(null)

  const audioLayers = useMemo(() => layers.filter((l) => l.layerType === 'audio'), [layers])
  const videoLayers = useMemo(() => layers.filter((l) => l.layerType === 'video'), [layers])
  const presetLayers = useMemo(() => layers.filter((l) => l.layerType === 'preset'), [layers])

  const activeAudioLayer = useMemo(
    () => audioLayers.find((l) => l.id === activeLayerIds.audio) || audioLayers[0] || null,
    [audioLayers, activeLayerIds.audio]
  )
  const activeVideoLayer = useMemo(
    () => videoLayers.find((l) => l.id === activeLayerIds.video) || videoLayers[0] || null,
    [videoLayers, activeLayerIds.video]
  )
  const activePresetLayer = useMemo(
    () => presetLayers.find((l) => l.id === activeLayerIds.preset) || presetLayers[0] || null,
    [presetLayers, activeLayerIds.preset]
  )

  const obsAudioMode = Boolean(activeAudioLayer && liveByLayerId[activeAudioLayer.id])
  const obsClipMode = Boolean(activeVideoLayer && liveByLayerId[activeVideoLayer.id])
  const obsVideoMode = Boolean(activePresetLayer && liveByLayerId[activePresetLayer.id])

  const [obsConnection, setObsConnection] = useState<ObsConnectionState>({
    connected: false,
    sessionId: null,
    endpoint: 'ws://127.0.0.1:4455',
    capabilities: null,
    sources: []
  })

  // Output & Activity Log state
  const [showOutputLog, setShowOutputLog] = useState(false)
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])
  const [logFilePath, setLogFilePath] = useState('')
  const recentBackendMsgRef = useRef<string>('')

  // Panels for View Menu
  const [musicPanels, setMusicPanels] = useState<PanelViewItem[]>([])
  const [videoPanels, setVideoPanels] = useState<PanelViewItem[]>([])
  const [presetPanels, setPresetPanels] = useState<PanelViewItem[]>([])
  const musicActionRef = useRef<{
    togglePanel: (id: string) => void
    showAllPanels: () => void
  } | null>(null)
  const videoActionRef = useRef<{
    togglePanel: (id: string) => void
    showAllPanels: () => void
  } | null>(null)
  const presetActionRef = useRef<{
    togglePanel: (id: string) => void
    showAllPanels: () => void
  } | null>(null)
  const milkLabActionRef = useRef<{
    openNew: () => void
    openEditSelected: () => void
    getSelectedPresetId: () => string | null
  } | null>(null)

  const activePanels =
    workspace === 'music'
      ? musicPanels
      : workspace === 'video'
        ? videoPanels
        : presetPanels
  const handleTogglePanel = (id: string) => {
    if (workspace === 'music') {
      musicActionRef.current?.togglePanel(id)
    } else if (workspace === 'video') {
      videoActionRef.current?.togglePanel(id)
    } else {
      presetActionRef.current?.togglePanel(id)
    }
  }
  const handleShowAllPanels = () => {
    if (workspace === 'music') {
      musicActionRef.current?.showAllPanels()
    } else if (workspace === 'video') {
      videoActionRef.current?.showAllPanels()
    } else {
      presetActionRef.current?.showAllPanels()
    }
  }

  // Audio player state
  const [currentTrack, setCurrentTrack] = useState<Mp3Track | null>(null)
  const [playQueue, setPlayQueue] = useState<Mp3Track[]>([])
  const [obsDriverSyncNonce, setObsDriverSyncNonce] = useState(0)
  const [obsMirroredLocal, setObsMirroredLocal] = useState<Partial<{
    audio: EffectiveLocalPlaybackConfig['audio']
    video: EffectiveLocalPlaybackConfig['video']
    preset: EffectiveLocalPlaybackConfig['preset']
  }>>({})

  // Mirror connected OBS driver settings into local preview config when master checkbox is checked
  useEffect(() => {
    if (!settings?.useObsDriverSettingsForLocalPreview || !obsConnection.connected) {
      return
    }
    let cancelled = false
    const audioSourceId =
      settings.selectedObsAudioSourceId ||
      obsConnection.sources.find((s) => s.kind === 'audio')?.sourceId ||
      ''
    const clipSourceId =
      settings.selectedObsClipSourceId ||
      obsConnection.sources.find((s) => s.kind === 'clip')?.sourceId ||
      ''
    const videoSourceId =
      settings.selectedObsVideoSourceId ||
      obsConnection.sources.find((s) => s.kind === 'video')?.sourceId ||
      ''

    const fetchDrivers = async () => {
      const next: Partial<{
        audio: EffectiveLocalPlaybackConfig['audio']
        video: EffectiveLocalPlaybackConfig['video']
        preset: EffectiveLocalPlaybackConfig['preset']
      }> = {}

      if (audioSourceId) {
        try {
          const [art, st] = await Promise.all([
            window.curationist.getObsAudioSettings(audioSourceId),
            window.curationist.getObsSourceStatus(audioSourceId)
          ])
          next.audio = {
            crossfadeSec: art.crossfadeSec ?? st.crossfadeSec ?? 0,
            loop: st.loop ?? true,
            shuffle: st.shuffle ?? false
          }
        } catch {
          // ignore transient OBS error
        }
      }

      if (clipSourceId) {
        try {
          const st = await window.curationist.getObsSourceStatus(clipSourceId)
          next.video = {
            crossfadeSec: st.crossfadeSec ?? 0,
            loop: st.loop ?? true,
            shuffle: st.shuffle ?? false,
            advanceOnSongChange: Boolean(st.advanceOnSongChange)
          }
        } catch {
          // ignore transient OBS error
        }
      }

      if (videoSourceId) {
        try {
          const [vs, st] = await Promise.all([
            window.curationist.getObsVideoSettings(videoSourceId),
            window.curationist.getObsSourceStatus(videoSourceId)
          ])
          next.preset = {
            autoAdvance: st.autoAdvance ?? true,
            intervalSec: Math.max(3, Math.round((st.presetIntervalMs || 15000) / 1000)),
            transitionMs: vs.transitionMs ?? 2500,
            loop: st.loop ?? true,
            shuffle: st.shuffle ?? false,
            advanceOnSongChange: Boolean(st.advanceOnSongChange)
          }
        } catch {
          // ignore transient OBS error
        }
      }

      if (!cancelled) {
        setObsMirroredLocal((prev) => ({
          audio: next.audio ?? prev.audio,
          video: next.video ?? prev.video,
          preset: next.preset ?? prev.preset
        }))
      }
    }

    void fetchDrivers()
    return () => {
      cancelled = true
    }
  }, [
    settings?.useObsDriverSettingsForLocalPreview,
    settings?.selectedObsAudioSourceId,
    settings?.selectedObsClipSourceId,
    settings?.selectedObsVideoSourceId,
    obsConnection.connected,
    obsConnection.sources.length,
    obsDriverSyncNonce
  ])

  const effectiveLocalPlayback: EffectiveLocalPlaybackConfig = useMemo(() => {
    const useObs = Boolean(settings?.useObsDriverSettingsForLocalPreview)
    const localAudio = {
      crossfadeSec: settings?.localAudioCrossfadeSec ?? 0,
      loop: settings?.localAudioLoop !== false,
      shuffle: Boolean(settings?.localAudioShuffle)
    }
    const localVideo = {
      crossfadeSec: settings?.localVideoCrossfadeSec ?? 0,
      loop: settings?.localVideoLoop !== false,
      shuffle: Boolean(settings?.localVideoShuffle),
      advanceOnSongChange: Boolean(settings?.localVideoAdvanceOnSongChange)
    }
    const localPreset = {
      autoAdvance: settings?.localPresetAutoAdvance !== false,
      intervalSec: Math.max(3, settings?.localPresetIntervalSec ?? 15),
      transitionMs: Math.max(0, settings?.localPresetTransitionMs ?? 2500),
      loop: settings?.localPresetLoop !== false,
      shuffle: Boolean(settings?.localPresetShuffle),
      advanceOnSongChange: Boolean(settings?.localPresetAdvanceOnSongChange)
    }
    return {
      source: useObs && obsConnection.connected ? 'obs' : 'local',
      audio: useObs && obsMirroredLocal.audio ? obsMirroredLocal.audio : localAudio,
      video: useObs && obsMirroredLocal.video ? obsMirroredLocal.video : localVideo,
      preset: useObs && obsMirroredLocal.preset ? obsMirroredLocal.preset : localPreset
    }
  }, [settings, obsConnection.connected, obsMirroredLocal])

  const notify = useCallback((msg: string) => {
    setStatusMessage(msg)
    const isError = /\berror\b|\bfailed\b|\bdeclined\b/i.test(msg)
    const isWarn = /\bwarn(?:ing|s)?\b|\brejected\b/i.test(msg)
    if (isError) {
      setShowOutputLog(true)
    }
    if (recentBackendMsgRef.current !== msg) {
      const level = isError ? 'error' : isWarn ? 'warn' : 'info'
      window.curationist.appendLog(level, 'Activity', msg).catch(() => {})
    }
  }, [])

  useEffect(() => {
    const loadAll = async () => {
      const [s, m, v, p, logs, obsConn, loadedLayers] = await Promise.all([
        window.curationist.getSettings(),
        window.curationist.getMusicState(),
        window.curationist.getVideoState(),
        window.curationist.getPresetState(),
        window.curationist.getLogsSnapshot(),
        window.curationist.getObsConnectionState(),
        window.curationist.getLayerInstances()
      ])
      setSettings(s)
      setMusicState(m)
      setVideoState(v)
      setPresetState(p)
      setLogEntries(logs.entries)
      setLogFilePath(logs.logFilePath)
      setObsConnection(obsConn)
      setLayers(loadedLayers)
      if (s.showSetupWizardOnStartup !== false || !s.setupWizardCompleted) {
        setShowSetupWizard(true)
      }
    }
    void loadAll()

    const unsubscribeMenu = window.curationist.onOpenPreferencesMenu(() => {
      setShowPreferences(true)
    })
    const unsubscribeLogToggle = window.curationist.onToggleOutputLogMenu(() => {
      setShowOutputLog((prev) => !prev)
    })
    const unsubscribePresetState = window.curationist.onPresetStateChanged((nextPresetState) => {
      setPresetState(nextPresetState)
      setStatusMessage('Preset library updated from milkLab Preset IDE')
    })
    const unsubscribeLogEntry = window.curationist.onLogEntry((entry) => {
      if (entry.category !== 'Activity') {
        recentBackendMsgRef.current = entry.message
      }
      if (entry.level === 'error') {
        setShowOutputLog(true)
      }
      setLogEntries((prev) => {
        if (prev.some((e) => e.id === entry.id)) return prev
        const next = [...prev, entry]
        return next.length > 600 ? next.slice(next.length - 600) : next
      })
    })
    return () => {
      unsubscribeMenu()
      unsubscribeLogToggle()
      unsubscribePresetState()
      unsubscribeLogEntry()
    }
  }, [])

  const handleNewPresetInMilkLab = useCallback(async () => {
    if (milkLabActionRef.current) {
      milkLabActionRef.current.openNew()
      return
    }
    try {
      const res = await window.curationist.openMilkLab({ mode: 'new' })
      notify(res.message)
    } catch (err: any) {
      notify(`milkLab error: ${err?.message || String(err)}`)
    }
  }, [notify])

  const handleEditSelectedPresetInMilkLab = useCallback(async () => {
    if (milkLabActionRef.current) {
      milkLabActionRef.current.openEditSelected()
      return
    }
    const firstId = presetState?.presets[0]?.id
    if (!firstId) {
      notify('Select a preset in the Preset Workspace to edit in milkLab')
      return
    }
    try {
      const res = await window.curationist.openMilkLab({
        mode: 'edit',
        presetId: firstId
      })
      notify(res.message)
    } catch (err: any) {
      notify(`milkLab error: ${err?.message || String(err)}`)
    }
  }, [presetState?.presets, notify])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault()
        setShowUserGuide((prev) => {
          if (prev) setGuideTargetSectionId(null)
          return !prev
        })
      } else if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault()
        setShowPreferences(true)
      } else if ((e.ctrlKey || e.metaKey) && e.key === '1') {
        e.preventDefault()
        setWorkspace('music')
      } else if ((e.ctrlKey || e.metaKey) && e.key === '2') {
        e.preventDefault()
        setWorkspace('video')
      } else if ((e.ctrlKey || e.metaKey) && e.key === '3') {
        e.preventDefault()
        setWorkspace('presets')
      } else if ((e.ctrlKey || e.metaKey) && (e.key === '`' || e.key.toLowerCase() === 'j')) {
        e.preventDefault()
        setShowOutputLog((prev) => !prev)
      } else if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'n' &&
        !(e.target as HTMLElement)?.closest('input, textarea, select')
      ) {
        e.preventDefault()
        void handleNewPresetInMilkLab()
      } else if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'e' &&
        !(e.target as HTMLElement)?.closest('input, textarea, select')
      ) {
        e.preventDefault()
        void handleEditSelectedPresetInMilkLab()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleNewPresetInMilkLab, handleEditSelectedPresetInMilkLab])

  // Persistent OBS WebSocket auto-connect & 3-second source endpoint polling
  useEffect(() => {
    if (!settings || settings.obsPersistentConnect === false) return
    let disposed = false
    let busyPolling = false

    const pollConnection = async () => {
      if (disposed || busyPolling) return
      busyPolling = true
      try {
        const cur = await window.curationist.getObsConnectionState()
        if (disposed) return
        if (!cur.connected) {
          const connected = await window.curationist.connectObs(
            settings.obsWebsocketUrl || 'ws://127.0.0.1:4455',
            settings.obsWebsocketPassword || ''
          )
          if (!disposed) {
            setObsConnection(connected)
            const [nextSettings, nextLayers] = await Promise.all([
              window.curationist.getSettings(),
              window.curationist.getLayerInstances()
            ])
            if (!disposed) {
              setSettings(nextSettings)
              setLayers(nextLayers)
            }
          }
        } else {
          await window.curationist.refreshObsSources()
          const refreshed = await window.curationist.getObsConnectionState()
          if (!disposed) {
            setObsConnection((prev) => {
              const prevSig = `${prev.connected}:${prev.endpoint}:${prev.sources.map((s) => `${s.sourceId}:${s.name}:${s.kind}`).join('|')}`
              const nextSig = `${refreshed.connected}:${refreshed.endpoint}:${refreshed.sources.map((s) => `${s.sourceId}:${s.name}:${s.kind}`).join('|')}`
              if (prevSig !== nextSig) {
                void window.curationist.getLayerInstances().then((nextL) => {
                  if (!disposed) setLayers(nextL)
                })
                return refreshed
              }
              return prev
            })
          }
        }
      } catch {
        // Silent retry on next poll interval when OBS is closed or unreachable
        try {
          const fallback = await window.curationist.getObsConnectionState()
          if (!disposed) {
            setObsConnection((prev) => (prev.connected !== fallback.connected ? fallback : prev))
          }
        } catch {
          // ignore
        }
      } finally {
        busyPolling = false
      }
    }

    void pollConnection()
    const timer = setInterval(() => {
      void pollConnection()
    }, 3000)

    return () => {
      disposed = true
      clearInterval(timer)
    }
  }, [
    settings?.obsPersistentConnect,
    settings?.obsWebsocketUrl,
    settings?.obsWebsocketPassword
  ])

  const ensureObsConnectedForToggle = useCallback(
    async (label: string) => {
      if (obsConnection.connected) return true
      try {
        const next = await window.curationist.connectObs(
          settings?.obsWebsocketUrl || 'ws://127.0.0.1:4455',
          settings?.obsWebsocketPassword || ''
        )
        setObsConnection(next)
        const nextSettings = await window.curationist.getSettings()
        setSettings(nextSettings)
        notify(`LIVE Mode Active (${label}) — Connected to OBS WebSocket`)
        return true
      } catch {
        notify(
          `LIVE Mode Enabled (${label}) — OBS WebSocket not connected yet (configure in Preferences -> OBS Integration)`
        )
        return false
      }
    },
    [obsConnection.connected, settings?.obsWebsocketUrl, settings?.obsWebsocketPassword, notify]
  )

  const handleSelectActiveLayerId = useCallback((layerType: LayerType, layerId: string) => {
    setActiveLayerIds((prev) => ({ ...prev, [layerType]: layerId }))
  }, [])

  const handleCreateLayer = useCallback(
    async (
      layerType: LayerType,
      opts?: { name?: string; obsSourceId?: string; obsSourceName?: string; stagedPlaylistId?: string | null }
    ): Promise<LayerInstance | null> => {
      try {
        const res = await window.curationist.createLayerInstance(layerType, opts)
        setLayers(res.layers)
        setActiveLayerIds((prev) => ({ ...prev, [layerType]: res.created.id }))
        notify(
          `Created layer ${res.created.code}${res.created.name ? ` (${res.created.name})` : ''}${
            res.created.obsSourceName ? ` bound to "${res.created.obsSourceName}"` : ''
          }`
        )
        return res.created
      } catch (err: any) {
        notify(`Failed to create layer: ${err?.message || String(err)}`)
        return null
      }
    },
    [notify]
  )

  const handleUpdateLayer = useCallback(
    async (
      layerId: string,
      patch: {
        name?: string
        obsSourceId?: string
        obsSourceName?: string
        stagedPlaylistId?: string | null
        isModified?: boolean
      }
    ) => {
      try {
        const nextLayers = await window.curationist.updateLayerInstance(layerId, patch)
        setLayers(nextLayers)
        const target = nextLayers.find((l) => l.id === layerId)
        if (patch.stagedPlaylistId !== undefined && target) {
          if (target.layerType === 'audio') {
            setMusicState(await window.curationist.getMusicState())
          } else if (target.layerType === 'video') {
            setVideoState(await window.curationist.getVideoState())
          } else if (target.layerType === 'preset') {
            setPresetState(await window.curationist.getPresetState())
          }
        }
        if (patch.obsSourceId !== undefined) {
          setSettings(await window.curationist.getSettings())
          setObsDriverSyncNonce((n) => n + 1)
        }
      } catch (err: any) {
        notify(`Failed to update layer ${layerId}: ${err?.message || String(err)}`)
      }
    },
    [notify]
  )

  const handleDeleteLayer = useCallback(
    async (layerId: string) => {
      try {
        const deleted = layers.find((l) => l.id === layerId)
        const nextLayers = await window.curationist.deleteLayerInstance(layerId)
        setLayers(nextLayers)
        setLiveByLayerId((prev) => {
          const copy = { ...prev }
          delete copy[layerId]
          return copy
        })
        if (deleted) {
          const remaining = nextLayers.filter((l) => l.layerType === deleted.layerType)
          if (activeLayerIds[deleted.layerType] === layerId && remaining[0]) {
            setActiveLayerIds((prev) => ({ ...prev, [deleted.layerType]: remaining[0].id }))
          }
        }
        notify(`Deleted layer ${layerId}`)
      } catch (err: any) {
        notify(`Delete layer failed: ${err?.message || String(err)}`)
      }
    },
    [layers, activeLayerIds, notify]
  )

  const handlePublishLayer = useCallback(
    async (layerId: string) => {
      try {
        const res = await window.curationist.publishLayerInstance(layerId)
        setLayers(res.layers)
        if (res.layer.layerType === 'audio') {
          setMusicState(await window.curationist.getMusicState())
        } else if (res.layer.layerType === 'video') {
          setVideoState(await window.curationist.getVideoState())
        } else if (res.layer.layerType === 'preset') {
          setPresetState(await window.curationist.getPresetState())
        }
        notify(res.message)
      } catch (err: any) {
        notify(`Publish layer ${layerId} failed: ${err?.message || String(err)}`)
      }
    },
    [notify]
  )

  const handleToggleLayerLive = useCallback(
    (layer: LayerInstance | null, fallbackLabel: string) => {
      const id = layer?.id
      if (!id) return
      const label = `${layer.code}${layer.name ? ` (${layer.name})` : ` (${fallbackLabel})`}`
      setLiveByLayerId((prev) => {
        const next = !prev[id]
        if (next) {
          void ensureObsConnectedForToggle(label)
        } else {
          notify(`${layer.code} LIVE OFF — Returned to local preview`)
        }
        return { ...prev, [id]: next }
      })
    },
    [ensureObsConnectedForToggle, notify]
  )

  const handleToggleObsAudioMode = useCallback(() => {
    handleToggleLayerLive(activeAudioLayer, 'Curationist Audio')
  }, [handleToggleLayerLive, activeAudioLayer])

  const handleToggleObsClipMode = useCallback(() => {
    handleToggleLayerLive(activeVideoLayer, 'Curationist Video')
  }, [handleToggleLayerLive, activeVideoLayer])

  const handleToggleObsVideoMode = useCallback(() => {
    handleToggleLayerLive(activePresetLayer, 'Curationist Visualizer')
  }, [handleToggleLayerLive, activePresetLayer])

  const handleSetAllObsModes = useCallback(
    (enabled: boolean) => {
      setLiveByLayerId((prev) => {
        const next = { ...prev }
        if (enabled) {
          if (activeAudioLayer) next[activeAudioLayer.id] = true
          if (activeVideoLayer) next[activeVideoLayer.id] = true
          if (activePresetLayer) next[activePresetLayer.id] = true
        } else {
          for (const l of layers) {
            next[l.id] = false
          }
        }
        return next
      })
      if (enabled) {
        void ensureObsConnectedForToggle('All Active Layers')
        notify(
          `Master LIVE Toggle ON — ${activeAudioLayer?.code || 'A01'}, ${activeVideoLayer?.code || 'V01'} & ${activePresetLayer?.code || 'P01'} linked to OBS`
        )
      } else {
        notify('Master LIVE Toggle OFF — All layers returned to local preview')
      }
    },
    [
      activeAudioLayer,
      activeVideoLayer,
      activePresetLayer,
      layers,
      ensureObsConnectedForToggle,
      notify
    ]
  )

  // Resolved OBS source ID for each currently focused layer instance
  const activeObsAudioSourceId =
    activeAudioLayer?.obsSourceId ||
    (activeAudioLayer?.orderIndex === 0
      ? settings?.selectedObsAudioSourceId ||
        obsConnection.sources.find((s) => s.kind === 'audio')?.sourceId ||
        ''
      : '')
  const activeObsClipSourceId =
    activeVideoLayer?.obsSourceId ||
    (activeVideoLayer?.orderIndex === 0
      ? settings?.selectedObsClipSourceId ||
        obsConnection.sources.find((s) => s.kind === 'clip')?.sourceId ||
        ''
      : '')
  const activeObsVideoSourceId =
    activePresetLayer?.obsSourceId ||
    (activePresetLayer?.orderIndex === 0
      ? settings?.selectedObsVideoSourceId ||
        obsConnection.sources.find((s) => s.kind === 'video')?.sourceId ||
        ''
      : '')

  // All LIVE-armed OBS source IDs per layer type for Master Play/Fade macros
  const armedObsSourceIds = useMemo(() => {
    const collect = (list: LayerInstance[], fallbackId: string) => {
      const armed = list
        .filter((l) => liveByLayerId[l.id] && l.obsSourceId)
        .map((l) => l.obsSourceId)
      if (armed.length > 0) return Array.from(new Set(armed))
      return fallbackId ? [fallbackId] : []
    }
    return {
      audioSourceIds: collect(audioLayers, activeObsAudioSourceId),
      clipSourceIds: collect(videoLayers, activeObsClipSourceId),
      videoSourceIds: collect(presetLayers, activeObsVideoSourceId)
    }
  }, [
    audioLayers,
    videoLayers,
    presetLayers,
    liveByLayerId,
    activeObsAudioSourceId,
    activeObsClipSourceId,
    activeObsVideoSourceId
  ])

  const [focusTrackRequest, setFocusTrackRequest] = useState<{
    trackId?: string
    title?: string
    artist?: string
    nonce: number
  } | null>(null)

  const handleFocusTrackInLibrary = useCallback(
    (target: { trackId?: string; title?: string; artist?: string }) => {
      setWorkspace('music')
      setFocusTrackRequest({ ...target, nonce: Date.now() })
    },
    []
  )

  const logCounts = useMemo(() => {
    let warn = 0
    let error = 0
    for (const e of logEntries) {
      if (e.level === 'warn') warn++
      else if (e.level === 'error') error++
    }
    return { total: logEntries.length, warn, error }
  }, [logEntries])

  const handlePlayTrack = (
    track: Mp3Track,
    queue?: Mp3Track[],
    mode: 'play_now' | 'play_next' | 'append' = 'play_now'
  ) => {
    if (obsAudioMode) {
      const obsQueue = queue && queue.length > 0 ? queue : [track]
      let targetTracks = obsQueue
      if (mode === 'play_now') {
        const idx = obsQueue.findIndex(
          (t) => t.id === track.id || t.filePath === track.filePath
        )
        targetTracks =
          idx >= 0
            ? obsQueue.slice(idx).concat(obsQueue.slice(0, idx))
            : [track]
      }
      const targetSourceId =
        activeObsAudioSourceId ||
        settings?.selectedObsAudioSourceId ||
        obsConnection.sources.find((s) => s.kind === 'audio')?.sourceId

      void window.curationist
        .publishObsAudioQueue({
          sourceId: targetSourceId,
          trackIds: targetTracks.map((t) => t.id || t.filePath),
          mode
        })
        .then(() => {
          if (mode === 'play_now') {
            notify(
              obsConnection.connected
                ? `Playing "${track.title || track.filename}" now in OBS Curationist Audio (${targetTracks.length} in queue)`
                : `Published "${track.title || track.filename}" (${targetTracks.length} tracks) to OBS Curationist Audio queue`
            )
          } else if (mode === 'play_next') {
            notify(
              `Staged ${targetTracks.length} track(s) to play next in OBS Curationist Audio (current track uninterrupted)`
            )
          } else {
            notify(
              `Added ${targetTracks.length} track(s) to end of OBS Curationist Audio live queue (current track uninterrupted)`
            )
          }
        })
        .catch((err: any) => {
          notify(`OBS Audio broadcast error: ${err?.message || String(err)}`)
        })
      return
    }

    const incoming = queue && queue.length > 0 ? queue : [track]
    if (mode === 'play_next') {
      if (!currentTrack) {
        setCurrentTrack(incoming[0])
        setPlayQueue(incoming)
      } else {
        setPlayQueue((prev) => {
          const idx = prev.findIndex((t) => t.id === currentTrack.id)
          const insertAt = idx >= 0 ? idx + 1 : 1
          const next = [...prev]
          next.splice(insertAt, 0, ...incoming)
          return next
        })
      }
      notify(`Staged ${incoming.length} track(s) to play next in local preview queue`)
      return
    }
    if (mode === 'append') {
      if (!currentTrack) {
        setCurrentTrack(incoming[0])
        setPlayQueue(incoming)
      } else {
        setPlayQueue((prev) => [...prev, ...incoming])
      }
      notify(`Added ${incoming.length} track(s) to end of local preview queue`)
      return
    }

    const effectiveQueue =
      queue && queue.length > 0 ? queue : musicState?.tracks || [track]
    setCurrentTrack(track)
    setPlayQueue(effectiveQueue)
  }

  const handleStepTrack = (delta: -1 | 1, isAutoAdvance = false) => {
    if (!currentTrack || playQueue.length === 0) return
    const idx = playQueue.findIndex((t) => t.id === currentTrack.id)
    if (idx === -1) return
    if (effectiveLocalPlayback.audio.shuffle && playQueue.length > 1 && delta > 0) {
      let nextIdx = idx
      for (let attempt = 0; attempt < 8 && nextIdx === idx; attempt++) {
        nextIdx = Math.floor(Math.random() * playQueue.length)
      }
      if (nextIdx === idx) nextIdx = (idx + 1) % playQueue.length
      setCurrentTrack(playQueue[nextIdx])
      return
    }
    if (isAutoAdvance && delta > 0 && !effectiveLocalPlayback.audio.loop && idx >= playQueue.length - 1) {
      return
    }
    const nextIdx = (idx + delta + playQueue.length) % playQueue.length
    setCurrentTrack(playQueue[nextIdx])
  }

  const handleUpdateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    const next = await window.curationist.updateSettings(partial)
    setSettings(next)
    return next
  }, [])

  const handlePublishMusic = async () => {
    try {
      const res = await window.curationist.publishMusicPlaylists()
      setMusicState(res.state)
      setStatusMessage(
        `Published active audio playlist to saved-playlists.json & OBS Curationist Audio`
      )
    } catch (err: any) {
      notify(`Publish error: ${err?.message || String(err)}`)
    }
  }

  const handlePublishVideos = async () => {
    try {
      const res = await window.curationist.publishVideoPlaylists()
      setVideoState(res.state)
      setStatusMessage(
        `Published video playlist "${res.playlistName}" (${res.itemCount} videos) to OBS Curationist Video`
      )
    } catch (err: any) {
      notify(`Publish error: ${err?.message || String(err)}`)
    }
  }

  const handlePublishPresets = async () => {
    try {
      const res = await window.curationist.publishPresets()
      setPresetState(res.state)
      setStatusMessage(
        `Published ${res.libraryPresetsWritten} library presets, ${res.playlistItemsWritten} playlist.dat items & Curationist Visualizer`
      )
    } catch (err: any) {
      notify(`Publish error: ${err?.message || String(err)}`)
    }
  }

  if (!settings || !musicState || !videoState || !presetState) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1e1e1e',
          color: '#cccccc'
        }}
      >
        <BrandLogo size={54} />
        <span>Initializing Curationist SQLite Studio &amp; Discovering OBS Plugin Data...</span>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <TitleBar
        workspace={workspace}
        onSwitchWorkspace={setWorkspace}
        onOpenPreferences={() => setShowPreferences(true)}
        onOpenSetupWizard={() => setShowSetupWizard(true)}
        onResetLayout={() => setLayoutResetCounter((c) => c + 1)}
        showOutputLog={showOutputLog}
        onToggleOutputLog={() => setShowOutputLog((prev) => !prev)}
        panels={activePanels}
        onTogglePanel={handleTogglePanel}
        onShowAllPanels={handleShowAllPanels}
        musicModified={musicState.isModified}
        presetModified={presetState.isModified}
        onPublishMusic={handlePublishMusic}
        onPublishPresets={handlePublishPresets}
        onNewPresetInMilkLab={() => void handleNewPresetInMilkLab()}
        onEditSelectedPresetInMilkLab={() => void handleEditSelectedPresetInMilkLab()}
        canEditSelectedPreset={presetState.presets.length > 0}
        showUserGuide={showUserGuide}
        onToggleUserGuide={() => {
          setShowUserGuide((prev) => {
            if (prev) setGuideTargetSectionId(null)
            return !prev
          })
        }}
        tutorialMode={tutorialMode}
        onToggleTutorialMode={() => setTutorialMode((prev) => !prev)}
      />

      <div className="workbench" data-tutorial-id="layout-workbench">
        <ActivityBar
          workspace={workspace}
          onSelectWorkspace={setWorkspace}
          onOpenPreferences={() => setShowPreferences(true)}
          musicModified={musicState.isModified}
          videoModified={videoState.isModified}
          presetModified={presetState.isModified}
        />

        {workspace === 'music' ? (
          <MusicWorkspace
            state={musicState}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onStateChange={(next) => {
              setMusicState(next)
              void window.curationist.getLayerInstances().then(setLayers).catch(() => {})
            }}
            onPlayTrack={handlePlayTrack}
            playingTrackId={currentTrack?.id}
            focusTrackRequest={focusTrackRequest}
            onNotify={notify}
            layoutResetCounter={layoutResetCounter}
            onPanelsChange={setMusicPanels}
            panelActionRef={musicActionRef}
            layers={audioLayers}
            selectedLayerId={activeAudioLayer?.id || 'A01'}
            liveByLayerId={liveByLayerId}
            obsConnection={obsConnection}
            onSelectLayerId={(id) => handleSelectActiveLayerId('audio', id)}
            onCreateLayer={(opts) => handleCreateLayer('audio', opts)}
            onUpdateLayer={handleUpdateLayer}
            onDeleteLayer={handleDeleteLayer}
            onPublishLayer={handlePublishLayer}
          />
        ) : workspace === 'video' ? (
          <VideoWorkspace
            state={videoState}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onStateChange={(next) => {
              setVideoState(next)
              void window.curationist.getLayerInstances().then(setLayers).catch(() => {})
            }}
            onNotify={notify}
            layoutResetCounter={layoutResetCounter}
            onPanelsChange={setVideoPanels}
            panelActionRef={videoActionRef}
            obsClipMode={obsClipMode}
            onToggleObsClipMode={handleToggleObsClipMode}
            obsConnection={obsConnection}
            selectedObsClipSourceId={activeObsClipSourceId}
            onSelectObsClipSourceId={(id) => {
              if (activeVideoLayer) {
                const matched = obsConnection.sources.find((s) => s.sourceId === id)
                void handleUpdateLayer(activeVideoLayer.id, {
                  obsSourceId: id,
                  obsSourceName: matched?.name || ''
                })
              } else {
                void handleUpdateSettings({ selectedObsClipSourceId: id })
              }
            }}
            layers={videoLayers}
            selectedLayerId={activeVideoLayer?.id || 'V01'}
            liveByLayerId={liveByLayerId}
            onSelectLayerId={(id) => handleSelectActiveLayerId('video', id)}
            onCreateLayer={(opts) => handleCreateLayer('video', opts)}
            onUpdateLayer={handleUpdateLayer}
            onDeleteLayer={handleDeleteLayer}
            onPublishLayer={handlePublishLayer}
          />
        ) : (
          <PresetWorkspace
            state={presetState}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onStateChange={(next) => {
              setPresetState(next)
              void window.curationist.getLayerInstances().then(setLayers).catch(() => {})
            }}
            onNotify={notify}
            layoutResetCounter={layoutResetCounter}
            onPanelsChange={setPresetPanels}
            panelActionRef={presetActionRef}
            milkLabActionRef={milkLabActionRef}
            obsVideoMode={obsVideoMode}
            onToggleObsVideoMode={handleToggleObsVideoMode}
            obsConnection={obsConnection}
            selectedObsVideoSourceId={activeObsVideoSourceId}
            onSelectObsVideoSourceId={(id) => {
              if (activePresetLayer) {
                const matched = obsConnection.sources.find((s) => s.sourceId === id)
                void handleUpdateLayer(activePresetLayer.id, {
                  obsSourceId: id,
                  obsSourceName: matched?.name || ''
                })
              } else {
                void handleUpdateSettings({ selectedObsVideoSourceId: id })
              }
            }}
            layers={presetLayers}
            selectedLayerId={activePresetLayer?.id || 'P01'}
            liveByLayerId={liveByLayerId}
            onSelectLayerId={(id) => handleSelectActiveLayerId('preset', id)}
            onCreateLayer={(opts) => handleCreateLayer('preset', opts)}
            onUpdateLayer={handleUpdateLayer}
            onDeleteLayer={handleDeleteLayer}
            onPublishLayer={handlePublishLayer}
          />
        )}
      </div>

      {showOutputLog && (
        <OutputLogPanel
          entries={logEntries}
          logFilePath={logFilePath}
          onClear={async () => {
            const snap = await window.curationist.clearLogs()
            setLogEntries(snap.entries)
          }}
          onClose={() => setShowOutputLog(false)}
        />
      )}

      <TutorialBar
        enabled={tutorialMode}
        onDisable={() => setTutorialMode(false)}
        onOpenGuideSection={(secId) => {
          setGuideTargetSectionId(secId)
          setShowUserGuide(true)
        }}
      />

      <AudioPlayerBar
        currentTrack={currentTrack}
        playQueue={playQueue}
        musicState={musicState}
        videoState={videoState}
        presetState={presetState}
        localPlaybackConfig={effectiveLocalPlayback}
        layoutResetCounter={layoutResetCounter}
        onPrevTrack={() => handleStepTrack(-1, false)}
        onNextTrack={(isAutoAdvance?: boolean) => handleStepTrack(1, Boolean(isAutoAdvance))}
        onSelectCurrentTrack={(track) => setCurrentTrack(track)}
        onObsDriverSettingsSaved={() => setObsDriverSyncNonce((n) => n + 1)}
        onFocusTrackInLibrary={handleFocusTrackInLibrary}
        obsAudioMode={obsAudioMode}
        onToggleObsAudioMode={handleToggleObsAudioMode}
        obsClipMode={obsClipMode}
        onToggleObsClipMode={handleToggleObsClipMode}
        obsVideoMode={obsVideoMode}
        onToggleObsVideoMode={handleToggleObsVideoMode}
        onSetAllObsModes={handleSetAllObsModes}
        obsConnection={obsConnection}
        audioLayers={audioLayers}
        videoLayers={videoLayers}
        presetLayers={presetLayers}
        activeAudioLayerId={activeAudioLayer?.id || 'A01'}
        activeVideoLayerId={activeVideoLayer?.id || 'V01'}
        activePresetLayerId={activePresetLayer?.id || 'P01'}
        liveByLayerId={liveByLayerId}
        armedObsSourceIds={armedObsSourceIds}
        onSelectLayerId={handleSelectActiveLayerId}
        onCreateLayer={(layerType) => {
          void handleCreateLayer(layerType)
        }}
        onOpenLayerManager={(layerType) => setManagingLayerType(layerType)}
        selectedObsAudioSourceId={activeObsAudioSourceId}
        onSelectObsAudioSourceId={(id) => {
          if (activeAudioLayer) {
            const matched = obsConnection.sources.find((s) => s.sourceId === id)
            void handleUpdateLayer(activeAudioLayer.id, {
              obsSourceId: id,
              obsSourceName: matched?.name || ''
            })
          } else {
            void handleUpdateSettings({ selectedObsAudioSourceId: id })
          }
        }}
        selectedObsClipSourceId={activeObsClipSourceId}
        onSelectObsClipSourceId={(id) => {
          if (activeVideoLayer) {
            const matched = obsConnection.sources.find((s) => s.sourceId === id)
            void handleUpdateLayer(activeVideoLayer.id, {
              obsSourceId: id,
              obsSourceName: matched?.name || ''
            })
          } else {
            void handleUpdateSettings({ selectedObsClipSourceId: id })
          }
        }}
        selectedObsVideoSourceId={activeObsVideoSourceId}
        onSelectObsVideoSourceId={(id) => {
          if (activePresetLayer) {
            const matched = obsConnection.sources.find((s) => s.sourceId === id)
            void handleUpdateLayer(activePresetLayer.id, {
              obsSourceId: id,
              obsSourceName: matched?.name || ''
            })
          } else {
            void handleUpdateSettings({ selectedObsVideoSourceId: id })
          }
        }}
        onNotify={notify}
      />

      <StatusBar
        workspace={workspace}
        musicState={musicState}
        videoState={videoState}
        presetState={presetState}
        statusMessage={statusMessage}
        showOutputLog={showOutputLog}
        onToggleOutputLog={() => setShowOutputLog((prev) => !prev)}
        logTotalCount={logCounts.total}
        logWarnCount={logCounts.warn}
        logErrorCount={logCounts.error}
        onPublishMusic={handlePublishMusic}
        onPublishVideos={handlePublishVideos}
        onPublishPresets={handlePublishPresets}
      />

      {showPreferences && (
        <PreferencesModal
          settings={settings}
          obsConnection={obsConnection}
          onObsConnectionChange={setObsConnection}
          onObsDriverSettingsSaved={() => setObsDriverSyncNonce((n) => n + 1)}
          onOpenSetupWizard={() => {
            setShowPreferences(false)
            setShowSetupWizard(true)
          }}
          onNotify={notify}
          onClose={() => setShowPreferences(false)}
          onSave={async (updated) => {
            const nextSettings = await window.curationist.updateSettings(updated)
            setSettings(nextSettings)
            const [m, v, p] = await Promise.all([
              window.curationist.getMusicState(),
              window.curationist.getVideoState(),
              window.curationist.getPresetState()
            ])
            setMusicState(m)
            setVideoState(v)
            setPresetState(p)
            setStatusMessage('Saved Preferences')
          }}
        />
      )}

      {showSetupWizard && (
        <SetupWizardModal
          settings={settings}
          obsConnection={obsConnection}
          onObsConnectionChange={setObsConnection}
          onUpdateSettings={handleUpdateSettings}
          onNotify={notify}
          onClose={() => setShowSetupWizard(false)}
        />
      )}

      {showUserGuide && (
        <UserGuideModal
          initialSectionId={guideTargetSectionId}
          onClose={() => {
            setShowUserGuide(false)
            setGuideTargetSectionId(null)
          }}
        />
      )}

      {managingLayerType && (
        <LayerManagerModal
          layerType={managingLayerType}
          layers={
            managingLayerType === 'audio'
              ? audioLayers
              : managingLayerType === 'video'
                ? videoLayers
                : presetLayers
          }
          selectedLayerId={activeLayerIds[managingLayerType]}
          obsConnection={obsConnection}
          playlists={
            managingLayerType === 'audio'
              ? musicState.playlists.map((p) => ({
                  id: p.id,
                  name: p.name,
                  itemCount: p.itemCount
                }))
              : managingLayerType === 'video'
                ? videoState.playlists.map((p) => ({
                    id: p.id,
                    name: p.name,
                    itemCount: p.itemCount
                  }))
                : presetState.playlists.map((p) => ({
                    id: p.id,
                    name: p.name,
                    itemCount: p.itemCount
                  }))
          }
          onSelectLayerId={(id) => handleSelectActiveLayerId(managingLayerType, id)}
          onCreateLayer={(opts) => handleCreateLayer(managingLayerType, opts)}
          onUpdateLayer={handleUpdateLayer}
          onDeleteLayer={handleDeleteLayer}
          onPublishLayer={handlePublishLayer}
          onClose={() => setManagingLayerType(null)}
        />
      )}
    </div>
  )
}
