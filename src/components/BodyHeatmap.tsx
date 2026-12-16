import { useState } from 'react'
import body3dImg from '../assets/body-3d.png'
import type { BodyRegionId, BodyRegionState } from '../lib/bodyRecovery'

interface BodyFigureSvgProps {
  regions: BodyRegionState[]
  selectedId?: BodyRegionId | null
  onSelectRegion?: (id: BodyRegionId) => void
  interactive?: boolean
  showHalo?: boolean
  upperBodyOnly?: boolean
}

function getRegion(regions: BodyRegionState[], id: BodyRegionId) {
  return regions.find((r) => r.id === id)
}

export function BodyFigureSvg({
  regions,
  selectedId,
  onSelectRegion,
  interactive = false,
  showHalo = true,
  upperBodyOnly = false,
}: BodyFigureSvgProps) {
  const fillFor = (id: BodyRegionId) => {
    const r = getRegion(regions, id)
    if (!r) return 0
    return r.fatigue
  }

  const renderMuscle = (id: BodyRegionId, d: string) => {
    const fatigue = fillFor(id)
    const isSelected = selectedId === id
    const intensity = Math.max(fatigue, isSelected ? 0.55 : 0)

    return (
      <g
        key={id}
        onClick={
          interactive && onSelectRegion
            ? (e) => {
                e.stopPropagation()
                onSelectRegion(id)
              }
            : undefined
        }
        className={interactive ? 'cursor-pointer' : undefined}
      >
        {/* Invisible wider hit area in interactive mode */}
        {interactive && <path d={d} fill="transparent" stroke="transparent" strokeWidth="6" />}

        {/* Soft luminous subsurface glow that fades over recovery days */}
        {intensity > 0.04 && (
          <path
            d={d}
            fill="#A3C639"
            fillOpacity={intensity * 0.72}
            filter="url(#muscleAura)"
          />
        )}

        {/* Smooth muscle tint preserving porcelain highlights */}
        <path
          d={d}
          fill={intensity > 0.04 ? '#9EC431' : 'transparent'}
          fillOpacity={intensity > 0.04 ? 0.18 + intensity * 0.48 : 0}
          stroke={isSelected ? '#5C7C10' : intensity > 0.12 ? '#7DA31B' : 'transparent'}
          strokeOpacity={isSelected ? 0.75 : intensity > 0.12 ? 0.35 : 0}
          strokeWidth={isSelected ? 1.2 : 0.7}
        />
      </g>
    )
  }

  return (
    <div
      className={`relative h-full aspect-[3/4] mx-auto select-none flex items-center justify-center ${
        upperBodyOnly ? 'scale-[1.78] origin-[50%_10%]' : ''
      }`}
    >
      {/* Subtle architectural halo ring behind the transparent 3D porcelain figure */}
      {showHalo && (
        <div
          className="absolute w-[74%] aspect-square rounded-full pointer-events-none"
          style={{
            top: '21%',
            border: '18px solid rgba(163, 198, 57, 0.14)',
            boxShadow: 'inset 0 0 24px rgba(163, 198, 57, 0.08)',
          }}
        />
      )}

      {/* Transparent Glossy 3D Porcelain Human Render */}
      <img
        src={body3dImg}
        alt="3D Human Recovery Model"
        className="relative z-10 w-full h-full object-contain pointer-events-none"
      />

      {/* Pixel-aligned Soft Muscle Heatmap Overlay (3:4 viewBox matching 864x1152) */}
      <svg
        viewBox="0 0 300 400"
        className="absolute inset-0 z-20 w-full h-full mix-blend-multiply"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="muscleAura" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Shoulders & Delts (y=93..126, outer edges x=99..115 and 185..201) */}
        {renderMuscle(
          'shoulders',
          'M108 93 C101 97, 98 109, 100 124 C106 125, 112 117, 116 105 C115 98, 112 94, 108 93 Z M192 93 C199 97, 202 109, 200 124 C194 125, 188 117, 184 105 C185 98, 188 94, 192 93 Z',
        )}

        {/* Upper Back & Lats (outer ribcage wings y=126..160, x=119..128 and 172..181) */}
        {renderMuscle(
          'upper_back',
          'M118 128 C117 139, 119 152, 125 162 C127 151, 126 138, 122 127 Z M182 128 C183 139, 181 152, 175 162 C173 151, 174 138, 178 127 Z',
        )}

        {/* Chest & Upper Arms (pecs y=103..131, arms y=126..166) */}
        {renderMuscle(
          'chest_arms',
          'M120 105 C132 101, 146 104, 148 116 C148 127, 134 132, 121 127 C116 120, 116 111, 120 105 Z M180 105 C168 101, 154 104, 152 116 C152 127, 166 132, 179 127 C184 120, 184 111, 180 105 Z M98 128 C95 140, 95 154, 98 164 C104 162, 108 148, 109 130 Z M202 128 C205 140, 205 154, 202 164 C196 162, 192 148, 191 130 Z',
        )}

        {/* Core & Obliques (y=133..190, x=127..173) */}
        {renderMuscle(
          'core',
          'M129 134 C140 132, 160 132, 171 134 C174 152, 173 173, 168 189 C158 193, 142 193, 132 189 C127 173, 126 152, 129 134 Z',
        )}

        {/* Hips & Adductors (pelvis + upper inner thigh y=191..248) */}
        {renderMuscle(
          'hips_adductors',
          'M124 192 C136 190, 164 190, 176 192 C178 205, 167 215, 157 218 L150 210 L143 218 C133 215, 122 205, 124 192 Z M136 220 C141 232, 142 246, 140 254 C135 247, 133 233, 134 221 Z M164 220 C159 232, 158 246, 160 254 C165 247, 167 233, 166 221 Z',
        )}

        {/* Quads & Glutes (front thighs y=214..272, left x=116..138, right x=162..184) */}
        {renderMuscle(
          'quads_glutes',
          'M118 216 C115 234, 117 257, 123 272 C130 272, 136 260, 137 241 C138 227, 132 217, 118 216 Z M182 216 C185 234, 183 257, 177 272 C170 272, 164 260, 163 241 C162 227, 168 217, 182 216 Z',
        )}

        {/* Shins & Calves (lower legs y=288..344, left x=118..137, right x=163..182) */}
        {renderMuscle(
          'calves_shins',
          'M121 290 C118 306, 120 328, 125 344 C131 344, 134 328, 135 308 C135 296, 129 289, 121 290 Z M179 290 C182 306, 180 328, 175 344 C169 344, 166 328, 165 308 C165 296, 171 289, 179 290 Z',
        )}
      </svg>
    </div>
  )
}

interface BodyHeatmapModalProps {
  regions: BodyRegionState[]
  onClose: () => void
}

export function BodyHeatmapModal({ regions, onClose }: BodyHeatmapModalProps) {
  const mostActive =
    [...regions].sort((a, b) => b.fatigue - a.fatigue)[0]?.id ?? 'hips_adductors'
  const [selectedId, setSelectedId] = useState<BodyRegionId>(mostActive)
  const activeRegion = regions.find((r) => r.id === selectedId) ?? regions[0]

  const activeCount = regions.filter((r) => r.fatigue > 0.08).length

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0C0B]/95 backdrop-blur-md flex flex-col max-w-[480px] mx-auto"
      onClick={onClose}
    >
      <div
        className="flex-1 flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Light Studio Stage */}
        <div className="bg-[#F2F3F1] text-[#141714] rounded-b-[32px] px-5 pt-5 pb-5 relative">
          <div className="flex items-center justify-between mb-1">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[#8E928C] font-medium">
                Muscle Recovery Map
              </div>
              <h2 className="text-lg font-medium text-[#141714]">
                {activeCount > 0 ? `${activeCount} zones recovering` : 'Fully recovered'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-[#141714] transition-colors"
              aria-label="Close body map"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="h-[310px] flex items-center justify-center py-1">
            <BodyFigureSvg
              regions={regions}
              selectedId={selectedId}
              onSelectRegion={setSelectedId}
              interactive
            />
          </div>

          <div className="text-center text-[11px] text-[#8E928C]">
            Tap any muscle zone · Glow fades over 3 days as you recover
          </div>
        </div>

        {/* Selected Region Detail + All Regions List */}
        <div className="px-5 pt-5 pb-8 space-y-4">
          {activeRegion && (
            <div className="rounded-[24px] bg-[#14180F] border border-[#2C361B] p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-base font-medium text-white">{activeRegion.label}</div>
                <div className="text-2xl font-extralight text-[#D4EC8A] tabular-nums">
                  {activeRegion.recoveryPct}%
                </div>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2.5">
                <div
                  className="h-full bg-[#B4D654] rounded-full transition-all"
                  style={{ width: `${activeRegion.recoveryPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-white/55">
                <span>
                  {activeRegion.lastHitLabel
                    ? `Last trained: ${activeRegion.lastHitLabel}`
                    : activeRegion.plannedToday
                    ? 'Targeted in today’s session'
                    : 'Fresh & recovered'}
                </span>
                <span>
                  {activeRegion.daysAgo === 0
                    ? 'Peak load'
                    : activeRegion.daysAgo === 1
                    ? 'Fading (1d)'
                    : activeRegion.daysAgo === 2
                    ? 'Nearly fresh (2d)'
                    : 'Recovered'}
                </span>
              </div>
            </div>
          )}

          {/* Region Chips */}
          <div className="grid grid-cols-2 gap-2">
            {regions.map((r) => {
              const isSelected = r.id === selectedId
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`rounded-2xl px-3.5 py-2.5 text-left border transition-all flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#14180F] border-[#B4D654]/50 text-white'
                      : 'bg-white/[0.04] border-white/[0.08] text-white/70 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          r.fatigue > 0.65
                            ? '#B4D654'
                            : r.fatigue > 0.25
                            ? 'rgba(180,214,84,0.55)'
                            : r.fatigue > 0.05
                            ? 'rgba(180,214,84,0.28)'
                            : 'rgba(255,255,255,0.2)',
                      }}
                    />
                    <span className="text-xs truncate">{r.label}</span>
                  </div>
                  <span className="text-[11px] text-white/45 tabular-nums shrink-0">
                    {r.recoveryPct}%
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
