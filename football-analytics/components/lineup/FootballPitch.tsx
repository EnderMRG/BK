'use client'

import { Player, Lineup } from '@/types'

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Parse formation string "4-3-3" → [1, 4, 3, 3] (GK prepended) */
function parseFormation(formation: string): number[] {
  const rows = formation.split('-').map(Number)
  return [1, ...rows]
}

/** Return mock rating per player (deterministic based on player number) */
function mockRating(player: Player): number {
  return parseFloat((6.0 + ((player.number * 17) % 30) / 10).toFixed(1))
}

interface PlayerPos {
  player: Player
  x: number  // 0–100% of pitch width
  y: number  // 0–100% of pitch height
  rating: number
  color: string
  textColor: string
}

/**
 * Convert lineup + formation into x/y positions.
 * side: 'home' = left half, 'away' = right half (mirrored)
 */
function buildPositions(
  lineup: Lineup,
  side: 'home' | 'away',
  color: string,
  textColor: string,
): PlayerPos[] {
  const rows = parseFormation(lineup.formation)        // e.g. [1,4,3,3]
  const totalCols = rows.length                         // 4 for a 4-3-3
  const positions: PlayerPos[] = []
  let playerIndex = 0
  const xi = side === 'home' ? 1 : -1                 // direction

  rows.forEach((count, colIdx) => {
    // x: spread columns across half-pitch
    // home: 5% → 45%, away: 95% → 55%
    const xBase = side === 'home' ? 5 : 95
    const xStep = side === 'home'
      ? (44 / (totalCols - 1)) * colIdx
      : -(44 / (totalCols - 1)) * colIdx
    const x = xBase + xStep

    for (let i = 0; i < count; i++) {
      const player = lineup.startingXI[playerIndex++]
      if (!player) continue
      // distribute vertically: center if 1, evenly spaced otherwise
      const spacing = count === 1 ? 50 : (80 / (count + 1)) * (i + 1) + 10
      positions.push({
        player,
        x,
        y: spacing,
        rating: mockRating(player),
        color,
        textColor,
      })
    }
  })

  return positions
}

// ── Pitch SVG markings ───────────────────────────────────────────────────────
function PitchMarkings() {
  const W = 1000
  const H = 600
  const lw = 2          // line width
  const lc = 'rgba(255,255,255,0.35)'

  return (
    <g>
      {/* Outer border */}
      <rect x={10} y={10} width={W - 20} height={H - 20} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Centre line */}
      <line x1={W / 2} y1={10} x2={W / 2} y2={H - 10} stroke={lc} strokeWidth={lw} />
      {/* Centre circle */}
      <circle cx={W / 2} cy={H / 2} r={80} fill="none" stroke={lc} strokeWidth={lw} />
      <circle cx={W / 2} cy={H / 2} r={4} fill={lc} />
      {/* Left penalty area */}
      <rect x={10} y={H / 2 - 132} width={150} height={264} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Left goal area */}
      <rect x={10} y={H / 2 - 58} width={55} height={116} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Left penalty spot */}
      <circle cx={120} cy={H / 2} r={4} fill={lc} />
      {/* Left penalty arc */}
      <path d={`M 155 ${H / 2 - 62} A 80 80 0 0 1 155 ${H / 2 + 62}`} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Right penalty area */}
      <rect x={W - 160} y={H / 2 - 132} width={150} height={264} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Right goal area */}
      <rect x={W - 65} y={H / 2 - 58} width={55} height={116} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Right penalty spot */}
      <circle cx={W - 120} cy={H / 2} r={4} fill={lc} />
      {/* Right penalty arc */}
      <path d={`M ${W - 155} ${H / 2 - 62} A 80 80 0 0 0 ${W - 155} ${H / 2 + 62}`} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Left goal */}
      <rect x={0} y={H / 2 - 36} width={12} height={72} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Right goal */}
      <rect x={W - 12} y={H / 2 - 36} width={12} height={72} fill="none" stroke={lc} strokeWidth={lw} />
      {/* Corner arcs */}
      {[
        [10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10],
      ].map(([cx, cy], i) => {
        const startX = cx === 10 ? 10 : W - 10
        const startY = cy === 10 ? 10 : H - 10
        const sx = cx === 10 ? 22 : W - 22
        const sy = cy === 10 ? 10 : H - 10
        const ex = cx === 10 ? 10 : W - 10
        const ey = cy === 10 ? 22 : H - 22
        return <path key={i} d={`M ${sx} ${sy} A 12 12 0 0 ${cx === 10 ? (cy === 10 ? 0 : 1) : (cy === 10 ? 1 : 0)} ${ex} ${ey}`} fill="none" stroke={lc} strokeWidth={lw} />
      })}
    </g>
  )
}

// ── Pitch stripes ─────────────────────────────────────────────────────────────
function PitchStripes() {
  const stripes = []
  const darkGreen = '#2d6e2d'
  const lightGreen = '#2f7a2f'
  for (let i = 0; i < 10; i++) {
    stripes.push(
      <rect key={i} x={i * 100} y={0} width={100} height={600}
        fill={i % 2 === 0 ? darkGreen : lightGreen} />
    )
  }
  return <>{stripes}</>
}

// ── Player dot ────────────────────────────────────────────────────────────────
function PlayerDot({ pos, pitchW, pitchH }: { pos: PlayerPos; pitchW: number; pitchH: number }) {
  const cx = (pos.x / 100) * pitchW
  const cy = (pos.y / 100) * pitchH
  const r = 22

  // Rating badge angle (like in screenshot — pie-fill effect)
  const ratingFrac = Math.min((pos.rating - 5) / 4, 1)   // 5→0%, 9→100%
  const angle = ratingFrac * 360
  const rad = (angle - 90) * (Math.PI / 180)
  const arcX = cx + r * Math.cos(rad)
  const arcY = cy + r * Math.sin(rad)
  const largeArc = angle > 180 ? 1 : 0

  const ratingColor = pos.rating >= 8 ? '#00FF41' : pos.rating >= 7 ? '#7FD67F' : '#C8C8C8'

  return (
    <g>
      {/* Shadow */}
      <circle cx={cx + 1} cy={cy + 1} r={r + 2} fill="rgba(0,0,0,0.25)" />
      {/* Base circle */}
      <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.92)" />
      {/* Rating arc */}
      {angle > 0 && angle < 360 && (
        <path
          d={`M ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${arcX} ${arcY}`}
          fill="none"
          stroke={ratingColor}
          strokeWidth={4}
          strokeLinecap="round"
        />
      )}
      {angle >= 360 && (
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={ratingColor} strokeWidth={4} />
      )}
      {/* Jersey number */}
      <text
        x={cx}
        y={cy + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={10}
        fontWeight="700"
        fontFamily="'JetBrains Mono', monospace"
        fill="#1A1A1A"
      >
        {pos.player.number}
      </text>
      {/* Rating badge */}
      <rect x={cx - 13} y={cy - r - 13} width={26} height={13} rx={2} fill={ratingColor} />
      <text
        x={cx}
        y={cy - r - 6}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={8}
        fontWeight="700"
        fontFamily="'JetBrains Mono', monospace"
        fill="#1A1A1A"
      >
        {pos.rating}
      </text>
      {/* Player name below */}
      <text
        x={cx}
        y={cy + r + 12}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={9}
        fontWeight="600"
        fontFamily="'Bebas Neue', sans-serif"
        letterSpacing={1}
        fill="white"
        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
      >
        {pos.player.name.split(' ').pop()?.toUpperCase()}
      </text>
    </g>
  )
}

// ── Bench row ─────────────────────────────────────────────────────────────────
function BenchRow({ player, teamColor }: { player: Player; teamColor: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[#E0E0E0] last:border-0">
      <div
        className="w-7 h-7 flex items-center justify-center shrink-0 text-xs font-bold"
        style={{ background: teamColor, color: teamColor === '#00FF41' ? '#1A1A1A' : 'white', fontFamily: 'JetBrains Mono' }}
      >
        {player.number}
      </div>
      <div className="w-5 h-5 flex items-center justify-center border border-[#E0E0E0] shrink-0">
        <span className="font-headline text-[8px] tracking-wide text-[#1A1A1A]/60">{player.position}</span>
      </div>
      <span className="font-body text-sm text-[#1A1A1A] flex-1">{player.name}</span>
      <span className="font-data text-xs text-[#1A1A1A]/40">{player.nationality}</span>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────
interface FootballPitchProps {
  homeLineup: Lineup
  awayLineup?: Lineup
  homeTeamName: string
  awayTeamName: string
}

export default function FootballPitch({
  homeLineup,
  awayLineup,
  homeTeamName,
  awayTeamName,
}: FootballPitchProps) {
  const W = 1000
  const H = 600

  const homePositions = buildPositions(homeLineup, 'home', '#00FF41', '#1A1A1A')

  // Mirror away lineup (use homeLineup as fallback with swapped colors if no away data)
  const awayPositions = buildPositions(
    awayLineup ?? {
      ...homeLineup,
      formation: '4-2-3-1',
      startingXI: homeLineup.startingXI.map((p, i) => ({
        ...p,
        id: `away-${p.id}`,
        name: ['Raya', 'White', 'Saliba', 'Gabriel', 'Zinchenko', 'Ødegaard', 'Rice', 'Havertz', 'Saka', 'Jesus', 'Martinelli'][i] ?? p.name,
        number: [1, 4, 12, 6, 35, 8, 41, 29, 7, 9, 11][i] ?? p.number,
      })),
    },
    'away',
    '#007AFF',
    '#ffffff',
  )

  return (
    <div className="w-full">
      {/* ── Legend ── */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-white border-2 border-[#E0E0E0] inline-block" />
          <span className="font-data text-xs text-[#1A1A1A]/60">{homeTeamName} ({homeLineup.formation})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-data text-xs text-[#1A1A1A]/60">{awayTeamName} ({awayLineup?.formation ?? '4-2-3-1'})</span>
          <span className="w-3 h-3 rounded-full bg-[#007AFF] inline-block" />
        </div>
      </div>

      {/* ── Pitch SVG ── */}
      <div className="w-full overflow-x-auto rounded-none border border-[#1A1A1A]/20">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          style={{ display: 'block', minWidth: 560 }}
          aria-label="Tactical lineup pitch"
        >
          {/* Background stripes */}
          <PitchStripes />
          {/* Pitch lines */}
          <PitchMarkings />
          {/* Home players */}
          {homePositions.map((pos) => (
            <PlayerDot key={pos.player.id} pos={pos} pitchW={W} pitchH={H} />
          ))}
          {/* Away players */}
          {awayPositions.map((pos) => (
            <PlayerDot key={pos.player.id} pos={pos} pitchW={W} pitchH={H} />
          ))}
        </svg>
      </div>

      {/* ── Bench ── */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Home bench */}
        <div>
          <div className="flex items-center gap-2 mb-3 pb-2 border-b-2 border-[#00FF41]">
            <span className="w-2 h-2 bg-[#00FF41] inline-block" />
            <h4 className="font-headline text-sm tracking-widest text-[#1A1A1A]">{homeTeamName} — BENCH</h4>
          </div>
          {homeLineup.bench.map((p) => (
            <BenchRow key={p.id} player={p} teamColor="#00FF41" />
          ))}
        </div>
        {/* Away bench (use same bench as fallback) */}
        <div>
          <div className="flex items-center gap-2 mb-3 pb-2 border-b-2 border-[#007AFF]">
            <span className="w-2 h-2 bg-[#007AFF] inline-block" />
            <h4 className="font-headline text-sm tracking-widest text-[#1A1A1A]">{awayTeamName} — BENCH</h4>
          </div>
          {(awayLineup?.bench ?? homeLineup.bench).map((p) => (
            <BenchRow key={`away-bench-${p.id}`} player={p} teamColor="#007AFF" />
          ))}
        </div>
      </div>
    </div>
  )
}
