import { useState } from 'react'
import type { VisualGuide } from '../data/visualGuides'

interface VisualGuideAccordionProps {
  guide: VisualGuide
  defaultOpen?: boolean
}

export function VisualGuideAccordion({ guide, defaultOpen = false }: VisualGuideAccordionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [fullView, setFullView] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  const hasSteps = Boolean(guide.steps && guide.steps.length > 1)
  const currentStep = hasSteps ? guide.steps![stepIndex] : null
  const activeImageUrl = currentStep?.imageUrl ?? guide.imageUrl
  const activeTitle = currentStep ? `Step ${currentStep.stepNumber} · ${currentStep.label}` : guide.title

  const handlePrevStep = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!guide.steps) return
    setStepIndex((idx) => (idx > 0 ? idx - 1 : guide.steps!.length - 1))
  }

  const handleNextStep = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!guide.steps) return
    setStepIndex((idx) => (idx < guide.steps!.length - 1 ? idx + 1 : 0))
  }

  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 text-[11px] font-medium text-[#D4EC8A] hover:text-[#E7F8B4] py-1.5 px-3 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] transition-all active:scale-95"
      >
        <svg className="w-3.5 h-3.5 text-[#B4D654]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
        <span>Form guide</span>
        {hasSteps && (
          <span className="text-[10px] text-white/50 tabular-nums">{guide.steps!.length} steps</span>
        )}
        <svg
          className={`w-3 h-3 text-white/45 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="mt-3 rounded-[20px] border border-white/[0.08] bg-[#0B0C0B] p-3.5 overflow-hidden">
          {hasSteps && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 mb-2.5 border-b border-white/[0.07]">
              {guide.steps!.map((step, idx) => (
                <button
                  key={step.stepNumber}
                  onClick={() => setStepIndex(idx)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                    stepIndex === idx
                      ? 'bg-[#B4D654] text-[#141714]'
                      : 'bg-white/[0.05] text-white/55 hover:text-white'
                  }`}
                >
                  {step.stepNumber}. {step.label}
                </button>
              ))}
            </div>
          )}

          <div className="relative group cursor-pointer overflow-hidden rounded-xl" onClick={() => setFullView(true)}>
            <img
              src={activeImageUrl}
              alt={activeTitle}
              className="w-full aspect-video object-cover rounded-xl border border-white/[0.08]"
              loading="lazy"
            />

            {hasSteps && (
              <>
                <button
                  onClick={handlePrevStep}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/75 hover:bg-[#B4D654] hover:text-[#141714] text-white text-sm flex items-center justify-center transition-all"
                  aria-label="Previous step"
                >
                  ‹
                </button>
                <button
                  onClick={handleNextStep}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/75 hover:bg-[#B4D654] hover:text-[#141714] text-white text-sm flex items-center justify-center transition-all"
                  aria-label="Next step"
                >
                  ›
                </button>
                <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-sm text-[10px] text-[#D4EC8A] font-medium border border-white/10">
                  {stepIndex + 1} / {guide.steps!.length}
                </div>
              </>
            )}

            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/75 text-[10px] text-white/70">
              Expand
            </div>
          </div>

          <div className="mt-3">
            <div className="text-xs font-medium text-white/90">{activeTitle}</div>
            <p className="text-[11px] text-[#D4EC8A]/85 mt-1 leading-relaxed">
              {currentStep?.cue ?? guide.keyFocus}
            </p>
          </div>

          <div className="mt-2.5 space-y-1.5 border-t border-white/[0.07] pt-2.5">
            {guide.cues.map((cue, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[11px] text-white/60 leading-relaxed">
                <span className="w-1 h-1 rounded-full bg-[#B4D654] shrink-0 mt-1.5" />
                <span>{cue}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {fullView && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0C0B]/95 backdrop-blur-md p-4"
          onClick={() => setFullView(false)}
        >
          <button
            onClick={() => setFullView(false)}
            className="absolute top-6 right-6 w-9 h-9 rounded-full bg-white/10 text-white/80 hover:text-white flex items-center justify-center"
            aria-label="Close full view"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <div className="relative max-w-full max-h-[75vh]" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImageUrl}
              alt={activeTitle}
              className="max-w-full max-h-[70vh] object-contain rounded-2xl border border-white/15 shadow-2xl"
            />
            {hasSteps && (
              <>
                <button
                  onClick={handlePrevStep}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 hover:bg-[#B4D654] hover:text-[#141714] text-white text-xl flex items-center justify-center transition-all"
                  aria-label="Previous step"
                >
                  ‹
                </button>
                <button
                  onClick={handleNextStep}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 hover:bg-[#B4D654] hover:text-[#141714] text-white text-xl flex items-center justify-center transition-all"
                  aria-label="Next step"
                >
                  ›
                </button>
              </>
            )}
          </div>

          <div className="mt-4 text-center max-w-md px-4">
            <div className="text-sm font-medium text-white">{activeTitle}</div>
            <div className="text-xs text-[#D4EC8A] mt-1">{currentStep?.cue ?? guide.keyFocus}</div>
            {hasSteps && (
              <div className="flex justify-center gap-1.5 mt-3">
                {guide.steps!.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1 rounded-full transition-all ${
                      stepIndex === idx ? 'w-6 bg-[#B4D654]' : 'w-2 bg-white/20'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
