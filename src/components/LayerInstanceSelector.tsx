import React, { useMemo, useState } from 'react'
import {
  Check,
  Layers,
  Link2,
  Plus,
  Trash2,
  UploadCloud,
  X
} from 'lucide-react'
import { ContextMenu, type ContextMenuEntry } from './ContextMenu'
import {
  LAYER_TYPE_REGISTRY,
  type LayerInstance,
  type LayerType,
  type ObsConnectionState
} from '../types'

interface LayerManagerModalProps {
  layerType: LayerType
  layers: LayerInstance[]
  selectedLayerId: string
  obsConnection: ObsConnectionState
  playlists: Array<{ id: string; name: string; itemCount: number }>
  onSelectLayerId: (layerId: string) => void
  onCreateLayer: (opts?: {
    name?: string
    obsSourceId?: string
    obsSourceName?: string
  }) => Promise<LayerInstance | null>
  onUpdateLayer: (
    layerId: string,
    patch: {
      name?: string
      obsSourceId?: string
      obsSourceName?: string
      stagedPlaylistId?: string | null
    }
  ) => Promise<void>
  onDeleteLayer: (layerId: string) => Promise<void>
  onPublishLayer: (layerId: string) => Promise<void>
  onClose: () => void
}

export const LayerManagerModal: React.FC<LayerManagerModalProps> = ({
  layerType,
  layers,
  selectedLayerId,
  obsConnection,
  playlists,
  onSelectLayerId,
  onCreateLayer,
  onUpdateLayer,
  onDeleteLayer,
  onPublishLayer,
  onClose
}) => {
  const meta = LAYER_TYPE_REGISTRY[layerType]
  const [newAlias, setNewAlias] = useState('')
  const [newObsSourceId, setNewObsSourceId] = useState('')
  const [busy, setBusy] = useState(false)

  const matchingObsSources = useMemo(
    () => obsConnection.sources.filter((s) => s.kind === meta.obsKind),
    [obsConnection.sources, meta.obsKind]
  )

  const boundSourceIds = useMemo(
    () => new Set(layers.map((l) => l.obsSourceId).filter(Boolean)),
    [layers]
  )

  const unboundObsSources = useMemo(
    () => matchingObsSources.filter((s) => !boundSourceIds.has(s.sourceId)),
    [matchingObsSources, boundSourceIds]
  )

  const nextPreviewCode = useMemo(() => {
    const used = new Set(layers.map((l) => l.code.toUpperCase()))
    for (let n = 1; n <= 99; n++) {
      const candidate = `${meta.prefix}${String(n).padStart(2, '0')}`
      if (!used.has(candidate)) return candidate
    }
    return `${meta.prefix}${layers.length + 1}`
  }, [layers, meta.prefix])

  const playlistNameById = useMemo(
    () => new Map(playlists.map((p) => [p.id, `${p.name} (${p.itemCount})`])),
    [playlists]
  )

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const obsMatch = matchingObsSources.find((s) => s.sourceId === newObsSourceId)
      const created = await onCreateLayer({
        name: newAlias.trim(),
        obsSourceId: obsMatch?.sourceId || '',
        obsSourceName: obsMatch?.name || ''
      })
      if (created) {
        onSelectLayerId(created.id)
      }
      setNewAlias('')
      setNewObsSourceId('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        e.currentTarget.dataset.backdropDown = e.target === e.currentTarget ? '1' : '0'
      }}
      onClick={(e) => {
        if (!busy && e.target === e.currentTarget && e.currentTarget.dataset.backdropDown === '1') {
          onClose()
        }
        e.currentTarget.dataset.backdropDown = '0'
      }}
    >
      <div
        className="modal-window"
        style={{ width: 690, maxWidth: '94vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Layers size={15} color={meta.accentColor} />
            <span>
              {meta.label} Compositing Layers &amp; OBS Thread Attachment ({layers.length})
            </span>
          </span>
          <button type="button" className="icon-btn" onClick={onClose} disabled={busy}>
            <X size={15} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 11.5, color: '#9ca3af', lineHeight: 1.45 }}>
            Each <strong>{meta.label} Layer</strong> (<code>{meta.prefix}01</code>,{' '}
            <code>{meta.prefix}02</code>, ...) represents an independent compositing channel with
            its own <strong>OBS source binding</strong> and <strong>staged playlist</strong>{' '}
            (marked <code>ACTIVE {meta.prefix}XX</code>). Right-click or long-click the{' '}
            <code>{meta.prefix}01</code> LED button in the bottom deck to switch controlled layers
            on the fly.
          </div>

          {unboundObsSources.length > 0 && (
            <div
              style={{
                padding: '8px 10px',
                background: 'rgba(0, 240, 181, 0.06)',
                border: '1px solid rgba(0, 240, 181, 0.3)',
                borderRadius: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 6
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: '#4ec9b0' }}>
                Unattached OBS {meta.label} Sources Discovered — Quick Attach:
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {unboundObsSources.map((src) => (
                  <button
                    key={src.sourceId}
                    type="button"
                    className="vscode-btn"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true)
                      try {
                        const created = await onCreateLayer({
                          name: src.name,
                          obsSourceId: src.sourceId,
                          obsSourceName: src.name
                        })
                        if (created) onSelectLayerId(created.id)
                      } finally {
                        setBusy(false)
                      }
                    }}
                    title={`Create layer ${nextPreviewCode} bound directly to OBS source "${src.name}"`}
                  >
                    <Link2 size={11} /> Attach &ldquo;{src.name}&rdquo; as {nextPreviewCode}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Create New Layer Form */}
          <form
            onSubmit={handleCreate}
            style={{
              padding: '10px 12px',
              background: '#1a1b1f',
              border: '1px solid #343740',
              borderLeft: `3px solid ${meta.accentColor}`,
              borderRadius: 4,
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, color: '#e5e7eb' }}>
              Create New {meta.label} Layer (<code style={{ color: meta.accentColor }}>{nextPreviewCode}</code>)
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                className="vscode-input"
                style={{ width: 170 }}
                placeholder={`Optional alias (e.g. Overlay)`}
                value={newAlias}
                disabled={busy}
                onChange={(e) => setNewAlias(e.target.value)}
              />
              <select
                className="vscode-select"
                style={{ flex: 1, minWidth: 200 }}
                value={newObsSourceId}
                disabled={busy}
                onChange={(e) => setNewObsSourceId(e.target.value)}
              >
                <option value="">(Unattached — bind OBS source later)</option>
                {matchingObsSources.map((src) => (
                  <option key={src.sourceId} value={src.sourceId}>
                    {src.name}
                    {boundSourceIds.has(src.sourceId) ? ' (already bound)' : ''}
                  </option>
                ))}
              </select>
              <button type="submit" className="vscode-btn primary" disabled={busy}>
                <Plus size={12} /> Create {nextPreviewCode}
              </button>
            </div>
          </form>

          {/* Existing Layers List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 330, overflowY: 'auto' }}>
            {layers.map((layer) => {
              const isSelected = layer.id === selectedLayerId
              const isLiveSourcePresent = Boolean(
                layer.obsSourceId &&
                  matchingObsSources.some((s) => s.sourceId === layer.obsSourceId)
              )
              const stagedLabel = layer.stagedPlaylistId
                ? playlistNameById.get(layer.stagedPlaylistId) || 'Staged Playlist'
                : 'None staged'

              return (
                <div
                  key={layer.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    padding: '8px 10px',
                    background: isSelected ? 'rgba(14, 99, 156, 0.16)' : '#1a1b1f',
                    border: `1px solid ${isSelected ? meta.accentColor : '#303440'}`,
                    borderRadius: 4
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={`vscode-btn ${isSelected ? 'primary' : ''}`}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700,
                        minWidth: 50,
                        justifyContent: 'center'
                      }}
                      onClick={() => onSelectLayerId(layer.id)}
                      title="Focus this layer in workspace"
                    >
                      {isSelected && <Check size={11} />}
                      {layer.code}
                    </button>

                    <input
                      className="vscode-input"
                      style={{ width: 155 }}
                      placeholder="Friendly alias..."
                      value={layer.name}
                      disabled={busy}
                      onChange={(e) => {
                        void onUpdateLayer(layer.id, { name: e.target.value })
                      }}
                    />

                    <select
                      className="vscode-select"
                      style={{ flex: 1, minWidth: 190 }}
                      value={layer.obsSourceId}
                      disabled={busy}
                      onChange={(e) => {
                        const nextId = e.target.value
                        const matched = matchingObsSources.find((s) => s.sourceId === nextId)
                        void onUpdateLayer(layer.id, {
                          obsSourceId: nextId,
                          obsSourceName: matched?.name || ''
                        })
                      }}
                      title="Attach this layer to an OBS Source thread"
                    >
                      <option value="">(Unattached — Local / Unbound)</option>
                      {matchingObsSources.map((src) => (
                        <option key={src.sourceId} value={src.sourceId}>
                          {src.name} ({src.sourceId.slice(0, 8)}…)
                        </option>
                      ))}
                      {layer.obsSourceId && !isLiveSourcePresent && (
                        <option value={layer.obsSourceId}>
                          {layer.obsSourceName || 'Offline OBS Source'} (offline)
                        </option>
                      )}
                    </select>

                    <button
                      type="button"
                      className={`vscode-btn ${layer.isModified ? 'publish' : ''}`}
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true)
                        try {
                          await onPublishLayer(layer.id)
                        } finally {
                          setBusy(false)
                        }
                      }}
                      title={`Publish ${layer.code}'s staged playlist to OBS`}
                    >
                      <UploadCloud size={12} /> Publish
                    </button>

                    <button
                      type="button"
                      className="vscode-btn danger"
                      disabled={busy || layers.length <= 1}
                      onClick={async () => {
                        setBusy(true)
                        try {
                          await onDeleteLayer(layer.id)
                        } finally {
                          setBusy(false)
                        }
                      }}
                      title={
                        layers.length <= 1
                          ? 'At least one layer must remain'
                          : `Delete layer ${layer.code}`
                      }
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 10.5,
                      color: '#8b949e',
                      paddingLeft: 4
                    }}
                  >
                    <span>
                      Staged:{' '}
                      <strong style={{ color: '#d4d8de' }}>{stagedLabel}</strong>
                    </span>
                    <span className={`badge ${layer.isModified ? 'modified' : 'synced'}`}>
                      {layer.isModified ? 'MODIFIED' : 'SYNCED'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="vscode-btn primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

interface LayerInstanceSelectorProps {
  layerType: LayerType
  layers: LayerInstance[]
  selectedLayerId: string
  obsConnection: ObsConnectionState
  liveByLayerId: Record<string, boolean>
  playlists: Array<{ id: string; name: string; itemCount: number }>
  onSelectLayerId: (layerId: string) => void
  onCreateLayer: (opts?: {
    name?: string
    obsSourceId?: string
    obsSourceName?: string
  }) => Promise<LayerInstance | null>
  onUpdateLayer: (
    layerId: string,
    patch: {
      name?: string
      obsSourceId?: string
      obsSourceName?: string
      stagedPlaylistId?: string | null
    }
  ) => Promise<void>
  onDeleteLayer: (layerId: string) => Promise<void>
  onPublishLayer: (layerId: string) => Promise<void>
}

export const LayerInstanceSelector: React.FC<LayerInstanceSelectorProps> = ({
  layerType,
  layers,
  selectedLayerId,
  obsConnection,
  liveByLayerId,
  playlists,
  onSelectLayerId,
  onCreateLayer,
  onUpdateLayer,
  onDeleteLayer,
  onPublishLayer
}) => {
  const meta = LAYER_TYPE_REGISTRY[layerType]
  const [showModal, setShowModal] = useState(false)
  const [ctxMenu, setCtxMenu] = useState<{
    x: number
    y: number
    entries: ContextMenuEntry[]
  } | null>(null)

  const currentLayer = layers.find((l) => l.id === selectedLayerId) || layers[0] || null
  const isLive = Boolean(currentLayer && liveByLayerId[currentLayer.id])
  const matchingObsSources = useMemo(
    () => obsConnection.sources.filter((s) => s.kind === meta.obsKind),
    [obsConnection.sources, meta.obsKind]
  )
  const isSourceOnline = Boolean(
    obsConnection.connected &&
      currentLayer &&
      (currentLayer.obsSourceId
        ? matchingObsSources.some((s) => s.sourceId === currentLayer.obsSourceId)
        : matchingObsSources.length > 0)
  )

  const openContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const layerEntries: ContextMenuEntry[] = layers.map((layer) => {
      const active = layer.id === currentLayer?.id
      const armed = Boolean(liveByLayerId[layer.id])
      const labelSuffix = layer.name
        ? ` — ${layer.name}`
        : layer.obsSourceName
          ? ` — ${layer.obsSourceName}`
          : ''
      return {
        id: `select-layer-${layer.id}`,
        label: `${layer.code}${labelSuffix}${armed ? ' [LIVE]' : ''}`,
        icon: active ? <Check size={12} color={meta.accentColor} /> : <Layers size={12} />,
        onClick: () => onSelectLayerId(layer.id)
      }
    })

    const entries: ContextMenuEntry[] = [
      ...layerEntries,
      { type: 'separator', id: 'sep-layer-actions' },
      {
        id: 'layer-new-quick',
        label: `New ${meta.label} Layer...`,
        icon: <Plus size={12} />,
        onClick: async () => {
          const created = await onCreateLayer()
          if (created) onSelectLayerId(created.id)
        }
      },
      {
        id: 'layer-attach-modal',
        label: 'Attach OBS Thread / Manage Layers...',
        icon: <Link2 size={12} />,
        onClick: () => setShowModal(true)
      },
      ...(currentLayer
        ? [
            {
              id: 'layer-publish-now',
              label: `Publish ${currentLayer.code} to OBS`,
              icon: <UploadCloud size={12} />,
              onClick: () => {
                void onPublishLayer(currentLayer.id)
              }
            } as ContextMenuEntry
          ]
        : []),
      ...(currentLayer && layers.length > 1
        ? [
            { type: 'separator', id: 'sep-layer-del' } as ContextMenuEntry,
            {
              id: 'layer-delete-cur',
              label: `Delete Layer ${currentLayer.code}`,
              icon: <Trash2 size={12} />,
              danger: true,
              onClick: () => {
                void onDeleteLayer(currentLayer.id)
              }
            } as ContextMenuEntry
          ]
        : [])
    ]

    setCtxMenu({ x: e.clientX, y: e.clientY, entries })
  }

  return (
    <>
      <div
        className={`layer-instance-filter kind-${layerType}`}
        style={{ '--layer-accent': meta.accentColor } as React.CSSProperties}
        onContextMenu={openContextMenu}
        title={
          currentLayer
            ? `Active ${meta.label} Layer: ${currentLayer.code}${currentLayer.name ? ` (${currentLayer.name})` : ''}${
                currentLayer.obsSourceName ? ` • OBS: ${currentLayer.obsSourceName}` : ' • Local / Unattached'
              } — Right-click to switch, create, or attach OBS thread`
            : `Select ${meta.label} Layer`
        }
      >
        <span
          className={`layer-instance-dot ${
            !isLive ? 'off' : isSourceOnline ? 'live' : 'standby'
          }`}
        />
        <select
          className="vscode-select layer-instance-select"
          value={currentLayer?.id || ''}
          onChange={(e) => onSelectLayerId(e.target.value)}
        >
          {layers.map((layer) => (
            <option key={layer.id} value={layer.id}>
              {layer.code}
              {layer.name ? ` • ${layer.name}` : layer.obsSourceName ? ` • ${layer.obsSourceName}` : ''}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="icon-btn layer-instance-manage-btn"
          onClick={() => setShowModal(true)}
          title={`Create ${meta.label} Layer or Attach OBS Thread (${layers.length} defined)`}
        >
          <Layers size={12} />
        </button>
      </div>

      {ctxMenu && (
        <ContextMenu
          x={ctxMenu.x}
          y={ctxMenu.y}
          headerLabel={`${meta.label} Layers (${layers.length})`}
          entries={ctxMenu.entries}
          onClose={() => setCtxMenu(null)}
        />
      )}

      {showModal && (
        <LayerManagerModal
          layerType={layerType}
          layers={layers}
          selectedLayerId={selectedLayerId}
          obsConnection={obsConnection}
          playlists={playlists}
          onSelectLayerId={onSelectLayerId}
          onCreateLayer={onCreateLayer}
          onUpdateLayer={onUpdateLayer}
          onDeleteLayer={onDeleteLayer}
          onPublishLayer={onPublishLayer}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  )
}
