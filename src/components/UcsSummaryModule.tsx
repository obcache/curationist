import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Film, Music, Sparkles } from 'lucide-react'

export interface UcsPluginTelemetry {
  kind: 'audio' | 'clip' | 'video'
  activeKey: string
  isPlaying: boolean
  elapsedSec: number
  remainSec: number | null
  currentLabel: string
  nextLabel: string
}

interface UcsSummaryModuleProps {
  audioTelemetry: UcsPluginTelemetry
  videoTelemetry: UcsPluginTelemetry
  presetTelemetry: UcsPluginTelemetry
}

function formatLcdClock(sec: number | null, prefix = ''): string {
  if (sec === null || !Number.isFinite(sec) || sec < 0) return `${prefix}--:--`
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const rem = total % 60
  const mStr = mins < 10 ? `0${mins}` : String(mins)
  const sStr = rem < 10 ? `0${rem}` : String(rem)
  return `${prefix}${mStr}:${sStr}`
}

interface LcdRowProps {
  telemetry: UcsPluginTelemetry
  sigil: React.ReactNode
  tooltipLabel: string
}

const LcdSummaryRow: React.FC<LcdRowProps> = ({ telemetry, sigil, tooltipLabel }) => {
  const prevKeyRef = useRef<string>(telemetry.activeKey)
  const prevCurrentLabelRef = useRef<string>(telemetry.currentLabel)
  const [transitionState, setTransitionState] = useState<{
    outgoingCurrent: string
    incomingCurrent: string
    incomingNext: string
    nonce: number
  } | null>(null)

  useEffect(() => {
    const prevKey = prevKeyRef.current
    const prevLabel = prevCurrentLabelRef.current
    const nextKey = telemetry.activeKey
    const nextLabel = telemetry.currentLabel

    if (
      prevKey &&
      nextKey &&
      prevKey !== nextKey &&
      prevLabel &&
      prevLabel !== nextLabel &&
      !prevKey.endsWith(':idle') &&
      !nextKey.endsWith(':idle')
    ) {
      setTransitionState({
        outgoingCurrent: prevLabel,
        incomingCurrent: nextLabel,
        incomingNext: telemetry.nextLabel,
        nonce: Date.now()
      })
      const timer = setTimeout(() => {
        setTransitionState(null)
      }, 560)
      prevKeyRef.current = nextKey
      prevCurrentLabelRef.current = nextLabel
      return () => clearTimeout(timer)
    }

    prevKeyRef.current = nextKey
    prevCurrentLabelRef.current = nextLabel
  }, [telemetry.activeKey, telemetry.currentLabel, telemetry.nextLabel])

  const hasValidRemain =
    telemetry.remainSec !== null &&
    Number.isFinite(telemetry.remainSec) &&
    telemetry.remainSec > 0
  const isLowRemainWarning =
    telemetry.isPlaying && hasValidRemain && (telemetry.remainSec as number) < 30

  const elapsedStr = formatLcdClock(
    telemetry.elapsedSec > 0 || telemetry.isPlaying ? telemetry.elapsedSec : null
  )
  const remainStr = formatLcdClock(
    hasValidRemain || telemetry.isPlaying ? telemetry.remainSec : null,
    '-'
  )

  return (
    <div
      className={`ucs-lcd-row ${telemetry.isPlaying ? 'playing' : 'idle'}`}
      title={`${tooltipLabel} — Now: ${telemetry.currentLabel} | Next: ${telemetry.nextLabel}`}
    >
      <span className="ucs-lcd-sigil" aria-label={tooltipLabel}>
        {sigil}
      </span>

      <span className={`ucs-lcd-time ${isLowRemainWarning ? 'warn-flash' : ''}`}>
        {elapsedStr}/{remainStr}
      </span>

      <div className="ucs-lcd-current-slot">
        {transitionState ? (
          <div key={transitionState.nonce} className="ucs-lcd-transition-stage">
            <span className="ucs-lcd-text outgoing">{transitionState.outgoingCurrent}</span>
            <span className="ucs-lcd-text incoming-slide">{transitionState.incomingCurrent}</span>
          </div>
        ) : (
          <span className="ucs-lcd-text">{telemetry.currentLabel || '--'}</span>
        )}
      </div>

      <span className="ucs-lcd-arrow" aria-hidden="true">
        <ArrowLeft size={11} strokeWidth={2.4} />
      </span>

      <div className="ucs-lcd-next-slot">
        <span
          key={transitionState ? `next-${transitionState.nonce}` : 'next-steady'}
          className={`ucs-lcd-text next ${transitionState ? 'incoming-fade' : ''}`}
        >
          {telemetry.nextLabel || '--'}
        </span>
      </div>
    </div>
  )
}

export const UcsSummaryModule: React.FC<UcsSummaryModuleProps> = ({
  audioTelemetry,
  videoTelemetry,
  presetTelemetry
}) => {
  return (
    <div className="ucs-summary-lcd-module" data-tutorial-id="ucs-amber-lcd">
      <div className="ucs-lcd-screen">
        <div className="ucs-lcd-scanlines" aria-hidden="true" />
        <LcdSummaryRow
          telemetry={audioTelemetry}
          sigil={<Music size={11} strokeWidth={2.2} />}
          tooltipLabel="Audio Layer"
        />
        <LcdSummaryRow
          telemetry={videoTelemetry}
          sigil={<Film size={11} strokeWidth={2.2} />}
          tooltipLabel="Video Layer"
        />
        <LcdSummaryRow
          telemetry={presetTelemetry}
          sigil={<Sparkles size={11} strokeWidth={2.2} />}
          tooltipLabel="Visualizer Preset Layer"
        />
      </div>
    </div>
  )
}
