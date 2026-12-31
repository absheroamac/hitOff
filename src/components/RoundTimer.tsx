import { useEffect, useRef, useState, useCallback } from 'react'
import {
  playTimerStartSound,
  playTimerEndSound,
  playRestSound,
  playSegmentSound,
  playCountdownTick,
  unlockAudio,
  isSoundEnabled,
  setSoundEnabled,
} from '../lib/sound'
import type { VisualGuide } from '../data/visualGuides'

interface RoundTimerProps {
  workSec: number
  restSec: number
  rounds: number
  modeLabel?: string
  turnBased?: boolean
  roles?: [string, string]
  myName?: string
  partnerName?: string
  startsFirst?: 'me' | 'partner'
  segments?: { label: string; sec: number }[]
  roundLabels?: string[]
  swapEverySec?: number
  guidedInfo?: { index: number; total: number; title: string; nextTitle?: string }
  autoStart?: boolean
  guide?: VisualGuide
  onClose: () => void
  onComplete?: () => void
  onSkip?: () => void
}

type Phase = 'work' | 'rest' | 'done'

function formatTime(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function RoundTimer({
  workSec,
  restSec,
  rounds,
  modeLabel,
  turnBased = false,
  roles,
  myName = 'You',
  partnerName = 'Partner',
  startsFirst = 'me',
  segments,
  roundLabels,
  swapEverySec,
  guidedInfo,
  autoStart = false,
  guide,
  onClose,
  onComplete,
  onSkip,
}: RoundTimerProps) {
  const totalRounds = turnBased ? rounds * 2 : rounds
  const [running, setRunning] = useState(autoStart)
  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState<Phase>('work')
  const [segmentIndex, setSegmentIndex] = useState(0)
  const [remaining, setRemaining] = useState(segments?.[0]?.sec ?? workSec)
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled())
  const [showGuide, setShowGuide] = useState(false)
  const [guideStep, setGuideStep] = useState(0)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    unlockAudio()
  }, [])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    setSoundEnabled(next)
    if (next) unlockAudio()
  }

  const advanceRound = useCallback(() => {
    if (round >= totalRounds) {
      playTimerEndSound()
      setPhase('done')
      setRunning(false)
      onComplete?.()
    } else {
      playTimerStartSound()
      setRound((r) => r + 1)
      setPhase('work')
      setSegmentIndex(0)
      setRemaining(segments?.[0]?.sec ?? workSec)
    }
  }, [round, totalRounds, segments, workSec, onComplete])

  const advancePhaseOrSegment = useCallback(() => {
    if (phase === 'work' && segments && segmentIndex < segments.length - 1) {
      playSegmentSound()
      setSegmentIndex((i) => i + 1)
      setRemaining(segments[segmentIndex + 1].sec)
      return
    }

    if (phase === 'work') {
      if (restSec > 0 && round < totalRounds) {
        playRestSound()
        setPhase('rest')
        setRemaining(restSec)
      } else {
        advanceRound()
      }
    } else if (phase === 'rest') {
      advanceRound()
    }
  }, [phase, segments, segmentIndex, restSec, round, totalRounds, advanceRound])

  useEffect(() => {
    if (!running) return
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => r - 1)
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running])

  useEffect(() => {
    if (remaining > 0) {
      if (remaining <= 3 && running) playCountdownTick()
      if (
        running &&
        phase === 'work' &&
        swapEverySec &&
        swapEverySec > 0 &&
        remaining < workSec &&
        remaining % swapEverySec === 0
      ) {
        playSegmentSound()
      }
      return
    }
    if (!running) return

    advancePhaseOrSegment()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining])

  const handleToggleRunning = () => {
    unlockAudio()
    if (!running) playTimerStartSound()
    setRunning((r) => !r)
  }

  const handleSkipSegmentOrRound = () => {
    unlockAudio()
    if (phase === 'rest') advanceRound()
    else advancePhaseOrSegment()
  }

  const handleManualDone = () => {
    unlockAudio()
    playTimerEndSound()
    setPhase('done')
    setRunning(false)
    onComplete?.()
    setTimeout(() => onClose(), 550)
  }

  const handleSkipWorkout = () => {
    onSkip?.()
    onClose()
  }

  const currentSegment = segments?.[segmentIndex]
  const total = phase === 'work' ? (currentSegment?.sec ?? workSec) : restSec
  const progress = phase === 'done' ? 1 : 1 - remaining / (total || 1)
  const currentRoundLabel = roundLabels?.[(round - 1) % roundLabels.length]
  const segmentsRemainingSec =
    segments && phase === 'work'
      ? Math.max(remaining, 0) + segments.slice(segmentIndex + 1).reduce((sum, s) => sum + s.sec, 0)
      : 0

  const elapsedInWork = phase === 'work' ? Math.max(0, workSec - remaining) : 0
  const swapStep = swapEverySec && swapEverySec > 0 ? Math.floor(elapsedInWork / swapEverySec) : 0
  const swapsPerRound = swapEverySec && swapEverySec > 0 ? Math.max(1, Math.round(workSec / swapEverySec)) : 1
  const turnOffset = startsFirst === 'partner' ? 1 : 0
  const totalSlot = swapEverySec ? (round - 1) * swapsPerRound + swapStep : round - 1
  const isMyTurn = (totalSlot + turnOffset) % 2 === 0
  const activeName = isMyTurn ? myName : partnerName
  const otherName = isMyTurn ? partnerName : myName
  const activeRole = roles ? (isMyTurn ? roles[0] : roles[1]) : null
  const otherRole = roles ? (isMyTurn ? roles[1] : roles[0]) : null
  const yourTurnNumber = Math.ceil(round / 2)
  const swapCountdown = swapEverySec && phase === 'work' ? remaining % swapEverySec || swapEverySec : null

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0C0B] text-white px-6 overflow-hidden">
      {/* Subtle luminous olive-lime ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            phase === 'rest'
              ? 'radial-gradient(circle at 50% 44%, rgba(245, 158, 11, 0.14) 0%, rgba(11,12,11,0) 62%)'
              : 'radial-gradient(circle at 50% 44%, rgba(180, 214, 84, 0.16) 0%, rgba(11,12,11,0) 62%)',
        }}
      />

      {/* Top Bar */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            className="h-9 px-3.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-white/75 hover:text-white flex items-center gap-2 text-xs font-medium transition-colors"
          >
            {soundOn ? (
              <svg className="w-3.5 h-3.5 text-[#B4D654]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
              </svg>
            )}
            <span>{soundOn ? 'Sound' : 'Muted'}</span>
          </button>

          {guide && (
            <button
              onClick={() => setShowGuide((s) => !s)}
              className={`h-9 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition-all ${
                showGuide
                  ? 'bg-[#B4D654] text-[#141714] border-[#B4D654]'
                  : 'bg-white/[0.06] border-white/[0.08] text-white/75 hover:text-white'
              }`}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
              <span>Form</span>
            </button>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/[0.08] text-white/70 hover:text-white flex items-center justify-center transition-colors"
          aria-label="Close timer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-xs">
        {guidedInfo && (
          <div className="mb-3 text-center">
            <div className="text-[11px] uppercase tracking-widest text-[#B4D654] font-medium">
              Block {guidedInfo.index + 1} / {guidedInfo.total}
            </div>
            <div className="text-base font-medium text-white mt-0.5">{guidedInfo.title}</div>
            {guidedInfo.nextTitle && (
              <div className="text-xs text-white/40 mt-0.5">Next: {guidedInfo.nextTitle}</div>
            )}
          </div>
        )}

        {segments ? (
          <div className="text-xs uppercase tracking-widest text-white/45 mb-2">
            Step {segmentIndex + 1} of {segments.length}
          </div>
        ) : turnBased ? (
          <div className="text-xs uppercase tracking-widest text-white/45 mb-2 text-center">
            {activeName} · Round {yourTurnNumber} / {rounds}
          </div>
        ) : (
          <div className="text-xs uppercase tracking-widest text-white/45 mb-2">
            Round {round} / {totalRounds}
          </div>
        )}

        {currentRoundLabel && phase !== 'done' && (
          <div className="text-sm font-medium text-[#D4EC8A] mb-1 text-center">{currentRoundLabel}</div>
        )}

        {(turnBased || swapEverySec) && activeRole && phase !== 'done' && (
          <div className="mb-3 text-center">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border ${
              isMyTurn
                ? 'bg-[#14180F] border-[#B4D654]/40 text-[#D4EC8A]'
                : 'bg-sky-500/15 border-sky-400/35 text-sky-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isMyTurn ? 'bg-[#B4D654]' : 'bg-sky-400'}`} />
              <span>
                <strong>{activeName}</strong> {activeRole}
              </span>
              {swapCountdown !== null && (
                <span className="text-white/45 tabular-nums">· swap in {swapCountdown}s</span>
              )}
            </div>
            {otherRole && (
              <div className="text-[11px] text-white/45 mt-1">
                {otherName}: {otherRole}
              </div>
            )}
          </div>
        )}

        <div
          className={`text-[84px] leading-none font-extralight tracking-[-0.04em] tabular-nums my-3 ${
            phase === 'work' ? 'text-[#D4EC8A]' : phase === 'rest' ? 'text-amber-300' : 'text-white'
          }`}
        >
          {phase === 'done' ? 'Done' : formatTime(Math.max(remaining, 0))}
        </div>

        <div className="text-xs uppercase tracking-[0.2em] text-white/55 mb-2">
          {phase === 'work' ? 'Work' : phase === 'rest' ? 'Rest' : 'Session complete'}
        </div>

        {currentSegment && phase === 'work' && (
          <div className="text-lg font-normal text-white mb-1 text-center leading-snug">{currentSegment.label}</div>
        )}
        {currentSegment && phase === 'work' && (
          <div className="text-white/40 text-xs mb-1">{formatTime(segmentsRemainingSec)} left</div>
        )}
        {segments && phase === 'work' && segmentIndex < segments.length - 1 && (
          <div className="text-white/40 text-xs mb-3 text-center">Up next: {segments[segmentIndex + 1].label}</div>
        )}
        {!(currentSegment && phase === 'work') && <div className="mb-3" />}

        {segments && phase !== 'done' && (
          <div className="flex gap-1.5 mb-4">
            {segments.map((s, i) => (
              <div
                key={s.label}
                className={`h-1 w-5 rounded-full transition-colors ${
                  i < segmentIndex ? 'bg-[#B4D654]' : i === segmentIndex ? 'bg-[#B4D654]/60' : 'bg-white/15'
                }`}
              />
            ))}
          </div>
        )}

        {phase === 'rest' && turnBased && round < totalRounds && (
          <div className="text-amber-300 text-xs font-medium mb-4 text-center">
            Swap — {otherName}’s turn{otherRole ? `: ${otherRole}` : ''}
          </div>
        )}

        {modeLabel && phase !== 'done' && (
          <div className="text-white/35 text-xs text-center mb-6 leading-relaxed">{modeLabel}</div>
        )}

        {/* Minimalist Hairline Progress Track */}
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-8">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${phase === 'work' ? 'bg-[#B4D654]' : 'bg-amber-400'}`}
            style={{ width: `${Math.min(progress, 1) * 100}%` }}
          />
        </div>

        {phase !== 'done' ? (
          <div className="flex flex-col items-center gap-4 w-full">
            <div className="flex items-center justify-center gap-2.5 w-full">
              <button
                onClick={handleToggleRunning}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#B4D654] hover:bg-[#c3e268] active:scale-95 text-[#141714] font-semibold text-sm shadow-[0_0_28px_rgba(180,214,84,0.28)] transition-all"
              >
                {running ? 'Pause' : remaining === total ? 'Start' : 'Resume'}
              </button>

              <button
                onClick={handleSkipSegmentOrRound}
                className="py-3.5 px-4 rounded-full bg-white/[0.07] border border-white/[0.08] hover:bg-white/[0.12] active:scale-95 text-white/85 font-medium text-xs transition-all"
              >
                {phase === 'rest' ? 'Skip rest' : 'Next'}
              </button>

              <button
                onClick={() => {
                  setRunning(false)
                  setRound(1)
                  setPhase('work')
                  setSegmentIndex(0)
                  setRemaining(segments?.[0]?.sec ?? workSec)
                }}
                className="w-11 h-11 rounded-full border border-white/[0.12] hover:bg-white/[0.06] active:scale-95 text-white/65 flex items-center justify-center transition-all"
                aria-label="Reset timer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
            </div>

            <div className="flex items-center justify-between w-full pt-3 border-t border-white/[0.08]">
              <button
                onClick={handleManualDone}
                className="text-xs font-medium text-[#D4EC8A] hover:text-[#E7F8B4] py-1.5 px-3 rounded-full bg-[#B4D654]/10 hover:bg-[#B4D654]/20 transition-all"
              >
                ✓ Complete block
              </button>

              {onSkip && (
                <button
                  onClick={handleSkipWorkout}
                  className="text-xs text-white/40 hover:text-white/75 py-1.5 px-3 rounded-full hover:bg-white/5 transition-all"
                >
                  Skip block
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="text-[#D4EC8A] text-sm font-medium">Block completed</div>
            <button
              onClick={onClose}
              className="px-10 py-3.5 rounded-full bg-[#B4D654] text-[#141714] font-semibold text-sm hover:bg-[#c3e268] active:scale-95 transition-all"
            >
              Done
            </button>
          </div>
        )}
      </div>

      {showGuide && guide && (() => {
        const hasSteps = Boolean(guide.steps && guide.steps.length > 1)
        const currentStep = hasSteps ? guide.steps![guideStep] : null
        const activeImageUrl = currentStep?.imageUrl ?? guide.imageUrl
        const activeTitle = currentStep ? `Step ${currentStep.stepNumber} · ${currentStep.label}` : guide.title

        return (
          <div
            className="fixed inset-0 z-60 bg-black/90 p-5 flex flex-col items-center justify-center"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-md bg-[#12150E] border border-white/15 rounded-[24px] p-4 shadow-2xl overflow-y-auto max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-white truncate pr-2">{activeTitle}</h3>
                <button
                  onClick={() => setShowGuide(false)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/70 hover:text-white flex items-center justify-center shrink-0"
                  aria-label="Close form guide"
                >
                  ✕
                </button>
              </div>

              {hasSteps && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 border-b border-white/10">
                  {guide.steps!.map((step, idx) => (
                    <button
                      key={step.stepNumber}
                      onClick={() => setGuideStep(idx)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                        guideStep === idx
                          ? 'bg-[#B4D654] text-[#141714]'
                          : 'bg-white/5 text-white/60 hover:text-white'
                      }`}
                    >
                      {step.stepNumber}. {step.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="relative overflow-hidden rounded-xl mb-3">
                <img
                  src={activeImageUrl}
                  alt={activeTitle}
                  className="w-full aspect-video object-cover rounded-xl border border-white/10"
                />
              </div>

              <div className="text-xs text-[#D4EC8A] mb-2">
                {currentStep?.cue ? currentStep.cue : guide.keyFocus}
              </div>

              <div className="space-y-1.5 border-t border-white/10 pt-2.5 mb-4">
                {guide.cues.map((c, i) => (
                  <div key={i} className="text-xs text-white/65 flex items-start gap-2">
                    <span className="w-1 h-1 rounded-full bg-[#B4D654] shrink-0 mt-1.5" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-all"
              >
                Back to timer
              </button>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
