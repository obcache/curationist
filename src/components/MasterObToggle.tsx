import React from 'react'

interface MasterObToggleProps {
  obsAudioMode: boolean
  obsClipMode: boolean
  obsVideoMode: boolean
  obsConnected: boolean
  onSetAllObsModes: (enabled: boolean) => void
  compact?: boolean
  horizontal?: boolean
  dataTutorialId?: string
}

export const MasterObToggle: React.FC<MasterObToggleProps> = ({
  obsAudioMode,
  obsClipMode,
  obsVideoMode,
  obsConnected,
  onSetAllObsModes,
  compact = false,
  horizontal = false,
  dataTutorialId = 'ucs-master-ob-toggle'
}) => {
  const allOn = obsAudioMode && obsClipMode && obsVideoMode
  const allOff = !obsAudioMode && !obsClipMode && !obsVideoMode
  const position: 'up' | 'middle' | 'down' = allOn ? 'up' : allOff ? 'down' : 'middle'

  const statusTooltip =
    `Master LIVE Toggle (${position === 'up' ? 'ALL ON' : position === 'down' ? 'ALL OFF' : 'MIXED'})\n` +
    `• Audio LIVE: ${obsAudioMode ? 'ON' : 'OFF'}\n` +
    `• Video LIVE: ${obsClipMode ? 'ON' : 'OFF'}\n` +
    `• Visuals LIVE: ${obsVideoMode ? 'ON' : 'OFF'}\n` +
    (horizontal
      ? `Click the toggle thumb to flip all 3 channels ON/OFF, or click left (OFF) / right (ON) on the track.`
      : `Click top (ON) to enable all 3 LIVE channels, or bottom (OFF) to disable all 3.`)

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (horizontal) {
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width)
      if (relX > 0.52) {
        onSetAllObsModes(true)
      } else if (relX < 0.48) {
        onSetAllObsModes(false)
      } else {
        onSetAllObsModes(!allOn)
      }
      return
    }
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height)
    if (relY < 0.48) {
      onSetAllObsModes(true)
    } else if (relY > 0.52) {
      onSetAllObsModes(false)
    } else {
      onSetAllObsModes(!allOn)
    }
  }

  if (horizontal) {
    return (
      <div
        className={`master-ob-switch horizontal pos-${position} ${obsConnected ? 'connected' : 'standby'} ${compact ? 'compact' : ''}`}
        title={statusTooltip}
        data-tutorial-id={dataTutorialId}
      >
        <div
          className="master-ob-well"
          role="switch"
          aria-label="Master OBS Remote Toggle"
          aria-checked={position === 'up' ? true : position === 'down' ? false : 'mixed'}
          tabIndex={0}
          onClick={handleTrackClick}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSetAllObsModes(position !== 'up')
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault()
              onSetAllObsModes(false)
            }
          }}
        >
          <div className="master-ob-slot-notch bot" />
          <div className="master-ob-slot-notch mid" />
          <div className="master-ob-slot-notch top" />
          <button
            type="button"
            className="master-ob-lever"
            onClick={(e) => {
              e.stopPropagation()
              onSetAllObsModes(!allOn)
            }}
            aria-label={allOn ? 'Turn all OBS remote controls OFF' : 'Turn all OBS remote controls ON'}
          >
            <span className="master-ob-lever-grip" />
            <span className="master-ob-lever-led" />
          </button>
        </div>
      </div>
    )
  }

  const getChannelLedState = (channelOn: boolean): 'green' | 'amber' | 'off' => {
    if (!channelOn) return 'off'
    if (position === 'up' && obsConnected) return 'green'
    return 'amber'
  }

  return (
    <div
      className={`master-ob-switch vertical-live pos-${position} ${obsConnected ? 'connected' : 'standby'} ${compact ? 'compact' : ''}`}
      title={statusTooltip}
      data-tutorial-id={dataTutorialId}
    >
      <button
        type="button"
        className={`master-ob-live-label ${
          position === 'up' ? 'is-on' : position === 'middle' ? 'is-mixed' : 'is-off'
        }`}
        onClick={() => onSetAllObsModes(position !== 'up')}
        aria-label={position === 'up' ? 'Turn all LIVE controls OFF' : 'Turn all LIVE controls ON'}
      >
        LIVE
      </button>

      <div
        className="master-ob-well"
        role="switch"
        aria-label="Master LIVE Toggle"
        aria-checked={position === 'up' ? true : position === 'down' ? false : 'mixed'}
        tabIndex={0}
        onClick={handleTrackClick}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSetAllObsModes(position !== 'up')
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            onSetAllObsModes(false)
          }
        }}
      >
        <div className="master-ob-slot-notch top" />
        <div className="master-ob-slot-notch mid" />
        <div className="master-ob-slot-notch bot" />
        <button
          type="button"
          className="master-ob-lever tri-led"
          onClick={(e) => {
            e.stopPropagation()
            onSetAllObsModes(!allOn)
          }}
          aria-label={allOn ? 'Turn all LIVE controls OFF' : 'Turn all LIVE controls ON'}
        >
          <span
            className={`master-tri-bezel led-${getChannelLedState(obsAudioMode)}`}
            title={`Audio LIVE: ${obsAudioMode ? 'ON' : 'OFF'}`}
          >
            <span className="master-tri-lamp" />
          </span>
          <span
            className={`master-tri-bezel led-${getChannelLedState(obsClipMode)}`}
            title={`Video LIVE: ${obsClipMode ? 'ON' : 'OFF'}`}
          >
            <span className="master-tri-lamp" />
          </span>
          <span
            className={`master-tri-bezel led-${getChannelLedState(obsVideoMode)}`}
            title={`Visuals LIVE: ${obsVideoMode ? 'ON' : 'OFF'}`}
          >
            <span className="master-tri-lamp" />
          </span>
        </button>
      </div>
    </div>
  )
}
