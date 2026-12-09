import React from 'react'
import { Disc3, Film, Settings, Sparkles } from 'lucide-react'
import type { WorkspaceMode } from '../types'

interface ActivityBarProps {
  workspace: WorkspaceMode
  onSelectWorkspace: (mode: WorkspaceMode) => void
  onOpenPreferences: () => void
  musicModified: boolean
  videoModified?: boolean
  presetModified: boolean
}

export const ActivityBar: React.FC<ActivityBarProps> = ({
  workspace,
  onSelectWorkspace,
  onOpenPreferences,
  musicModified,
  videoModified = false,
  presetModified
}) => {
  return (
    <aside className="activitybar">
      <div className="activitybar-group">
        <button
          className={`activity-btn ${workspace === 'music' ? 'active' : ''}`}
          onClick={() => onSelectWorkspace('music')}
          title="Curationist Audio — MP3 Libraries & Saved Playlists (Ctrl+1)"
          data-tutorial-id="activity-audio"
        >
          <Disc3 size={22} />
          {musicModified && <span className="activity-badge" title="Draft changes pending publish" />}
        </button>

        <button
          className={`activity-btn ${workspace === 'video' ? 'active' : ''}`}
          onClick={() => onSelectWorkspace('video')}
          title="Curationist Video — Video Clip Libraries & Playlists (Ctrl+2)"
          data-tutorial-id="activity-video"
        >
          <Film size={21} />
          {videoModified && <span className="activity-badge" title="Draft changes pending publish" />}
        </button>

        <button
          className={`activity-btn ${workspace === 'presets' ? 'active' : ''}`}
          onClick={() => onSelectWorkspace('presets')}
          title="Curationist Visualizer — projectM Preset Libraries & Playlist (Ctrl+3)"
          data-tutorial-id="activity-presets"
        >
          <Sparkles size={22} />
          {presetModified && <span className="activity-badge" title="Draft changes pending publish" />}
        </button>
      </div>

      <div className="activitybar-group">
        <button
          className="activity-btn"
          onClick={onOpenPreferences}
          title="Preferences — Managed Storage & OBS Plugin File Paths (Ctrl+,)"
          data-tutorial-id="activity-preferences"
        >
          <Settings size={20} />
        </button>
      </div>
    </aside>
  )
}
