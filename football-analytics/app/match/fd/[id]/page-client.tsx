'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Calendar, Clock, ArrowLeft, Goal, CreditCard, ArrowLeftRight, User, ChevronRight } from 'lucide-react'
import { LiveBadge, SectionHeader } from '@/components/common'
import type { NormalizedMatch } from '@/types/api'

interface MatchEvent {
  minute: number
  injuryTime?: number | null
  type: string
  team?: { id: number; name: string } | null
  player?: { id: number; name: string } | null
  scorer?: { id: number; name: string } | null
  assist?: { id: number; name: string } | null
  playerOut?: { id: number; name: string } | null
  playerIn?: { id: number; name: string } | null
  card?: string
}

interface Referee {
  id: number
  name: string
  type: string
  nationality: string | null
}

interface FDMatchPageClientProps {
  match: NormalizedMatch
  goals: MatchEvent[]
  bookings: MatchEvent[]
  substitutions: MatchEvent[]
  referees: Referee[]
}

function MinuteBadge({ minute, injuryTime }: { minute: number; injuryTime?: number | null }) {
  return (
    <span className="font-data text-[10px] text-[#1A1A1A]/40 w-10 shrink-0 text-right">
      {minute}{injuryTime ? `+${injuryTime}` : ''}'
    </span>
  )
}

function GoalRow({ event, homeTeamId }: { event: MatchEvent; homeTeamId: string }) {
  const isHome = String(event.team?.id) === homeTeamId
  const scorer = event.scorer?.name ?? event.player?.name ?? 'Unknown'
  const assist = event.assist?.name

  return (
    <div className={`flex items-center gap-2 py-2 ${isHome ? '' : 'flex-row-reverse'}`}>
      <div className={`flex items-center gap-2 ${isHome ? '' : 'flex-row-reverse'}`}>
        <span className="text-base">⚽</span>
        <div className={isHome ? 'text-left' : 'text-right'}>
          <div className="font-body text-sm font-semibold">{scorer}</div>
          {assist && (
            <div className="font-data text-[10px] text-[#1A1A1A]/40">Assist: {assist}</div>
          )}
        </div>
      </div>
      <MinuteBadge minute={event.minute} injuryTime={event.injuryTime} />
    </div>
  )
}

// Merge goals, bookings, subs into a timeline sorted by minute
function buildTimeline(goals: MatchEvent[], bookings: MatchEvent[], subs: MatchEvent[]) {
  return [
    ...goals.map(e => ({ ...e, _type: 'goal' as const })),
    ...bookings.map(e => ({ ...e, _type: 'booking' as const })),
    ...subs.map(e => ({ ...e, _type: 'sub' as const })),
  ].sort((a, b) => {
    const am = a.minute * 100 + (a.injuryTime ?? 0)
    const bm = b.minute * 100 + (b.injuryTime ?? 0)
    return am - bm
  })
}

const EVENT_ICONS: Record<string, string> = {
  goal: '⚽',
  GOAL: '⚽',
  PENALTY: '⚽ (P)',
  OWN_GOAL: '⚽ (OG)',
  YELLOW_CARD: '🟨',
  RED_CARD: '🟥',
  YELLOW_RED_CARD: '🟥 (2Y)',
  sub: '🔄',
  booking: '🟨',
}

export default function FDMatchPageClient({ match, goals, bookings, substitutions, referees }: FDMatchPageClientProps) {
  const [tab, setTab] = useState<'events' | 'timeline' | 'referees'>('events')

  const isLive = ['IN_PLAY', 'PAUSED'].includes(match.status)
  const isFinished = match.status === 'FINISHED'
  const isScheduled = ['SCHEDULED', 'TIMED'].includes(match.status)

  const homeId = match.homeTeam.id
  const awayId = match.awayTeam.id

  const homeGoals = goals.filter(g => String(g.team?.id) === homeId)
  const awayGoals = goals.filter(g => String(g.team?.id) === awayId)
  const homeBookings = bookings.filter(b => String(b.team?.id) === homeId)
  const awayBookings = bookings.filter(b => String(b.team?.id) === awayId)
  const homeSubs = substitutions.filter(s => String(s.team?.id) === homeId)
  const awaySubs = substitutions.filter(s => String(s.team?.id) === awayId)

  const timeline = buildTimeline(goals, bookings, substitutions)
  const hasEvents = goals.length > 0 || bookings.length > 0 || substitutions.length > 0

  const homeScore = match.score.fullTime.home
  const awayScore = match.score.fullTime.away

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* Back */}
      <button onClick={() => history.back()} className="inline-flex items-center gap-2 font-data text-xs text-[#1A1A1A]/50 hover:text-[#1A1A1A] transition-colors mb-6 tracking-widest">
        <ArrowLeft className="w-3 h-3" /> BACK
      </button>

      {/* ===== SCOREBOARD HERO ===== */}
      <motion.section
        className="p-8 mb-6 relative overflow-hidden border border-[#E0E0E0]/10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(26,26,26,0.97) 0%, rgba(26,26,26,0.85) 100%), url(/stadium_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#00FF41]/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          {/* Competition + meta */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-6 text-[#E0E0E0]/50 font-data text-xs">
            {match.competition.logo && (
              <img src={match.competition.logo} alt="" className="w-4 h-4 object-contain" />
            )}
            <span className="text-[#00FF41]">{match.competition.name}</span>
            {match.stage && match.stage !== 'REGULAR_SEASON' && (
              <span>{match.stage.replace(/_/g, ' ')}</span>
            )}
            {match.matchday && <span>Round {match.matchday}</span>}
            {match.group && <span>Group {match.group}</span>}
            <span className="flex items-center gap-1" suppressHydrationWarning>
              <Calendar className="w-3 h-3" />
              {new Date(match.utcDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            {isScheduled && (
              <span className="flex items-center gap-1" suppressHydrationWarning>
                <Clock className="w-3 h-3" />
                {new Date(match.utcDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
              </span>
            )}
            <div className="ml-auto">
              <LiveBadge status={match.status} minute={0} />
            </div>
          </div>

          {/* Teams + Score */}
          <div className="flex items-center justify-between gap-4 md:gap-8">
            {/* Home */}
            <div className="flex flex-col items-center gap-2 text-center flex-1 min-w-0">
              <Link href={`/team/${match.homeTeam.id}`}>
                {(match.homeTeam.crest || (match.homeTeam as any).logo) ? (
                  <img src={match.homeTeam.crest || (match.homeTeam as any).logo} alt={match.homeTeam.name} className="w-16 h-16 md:w-20 md:h-20 object-contain hover:scale-105 transition-transform" />
                ) : (
                  <div className="w-16 h-16 bg-[#E0E0E0]/10 flex items-center justify-center font-headline text-xl text-white">
                    {match.homeTeam.name[0]}
                  </div>
                )}
              </Link>
              <Link href={`/team/${match.homeTeam.id}`}>
                <div className="font-headline text-xl md:text-3xl text-white tracking-wide hover:text-[#00FF41] transition-colors leading-tight">{match.homeTeam.name}</div>
              </Link>
              {isFinished && match.score.winner === 'HOME_TEAM' && (
                <span className="font-data text-[10px] px-2 py-0.5 bg-[#00B341]/20 text-[#00B341] tracking-widest">WINNER</span>
              )}
              {isFinished && match.score.winner === 'DRAW' && (
                <span className="font-data text-[10px] px-2 py-0.5 bg-white/10 text-white/60 tracking-widest">DRAW</span>
              )}
              {/* Home goal scorers under the badge */}
              {homeGoals.length > 0 && (
                <div className="mt-1 space-y-0.5">
                  {homeGoals.map((g, i) => (
                    <div key={i} className="font-data text-[10px] text-[#E0E0E0]/60 text-center">
                      ⚽ {g.scorer?.name ?? g.player?.name} {g.minute}'
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Score */}
            <div className="text-center shrink-0 px-2 md:px-6">
              {isScheduled ? (
                <div className="font-data text-4xl md:text-6xl font-bold text-[#E0E0E0]/30 tracking-widest">VS</div>
              ) : (
                <>
                  <div className={`font-data text-5xl md:text-7xl font-bold tracking-wider ${isLive ? 'text-[#00FF41]' : 'text-white'}`}>
                    {homeScore ?? 0}<span className="text-[#E0E0E0]/30 mx-2">–</span>{awayScore ?? 0}
                  </div>
                  {isLive && (
                    <div className="font-data text-sm text-[#00FF41] mt-1 animate-[livePulse_1.5s_ease-in-out_infinite] tracking-widest">LIVE</div>
                  )}
                  {isFinished && (
                    <div className="font-data text-xs text-[#E0E0E0]/30 mt-1 tracking-widest">FULL TIME</div>
                  )}
                  {/* HT score */}
                  {match.score.halfTime && (isFinished || isLive) && (
                    <div className="font-data text-xs text-[#E0E0E0]/25 mt-2 tracking-widest">
                      HT {match.score.halfTime.home ?? 0} – {match.score.halfTime.away ?? 0}
                    </div>
                  )}
                  {/* Extra time / Penalties */}
                  {match.score.duration && match.score.duration !== 'REGULAR' && (
                    <div className="font-data text-[10px] text-[#007AFF] mt-1 tracking-widest">
                      {match.score.duration.replace(/_/g, ' ')}
                    </div>
                  )}
                  {(match.score as any).penalties?.home !== null && (match.score as any).penalties?.home !== undefined && (
                    <div className="font-data text-xs text-[#FFD700] mt-1 tracking-widest">
                      (PEN {(match.score as any).penalties.home} – {(match.score as any).penalties.away})
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Away */}
            <div className="flex flex-col items-center gap-2 text-center flex-1 min-w-0">
              <Link href={`/team/${match.awayTeam.id}`}>
                {(match.awayTeam.crest || (match.awayTeam as any).logo) ? (
                  <img src={match.awayTeam.crest || (match.awayTeam as any).logo} alt={match.awayTeam.name} className="w-16 h-16 md:w-20 md:h-20 object-contain hover:scale-105 transition-transform" />
                ) : (
                  <div className="w-16 h-16 bg-[#E0E0E0]/10 flex items-center justify-center font-headline text-xl text-white">
                    {match.awayTeam.name[0]}
                  </div>
                )}
              </Link>
              <Link href={`/team/${match.awayTeam.id}`}>
                <div className="font-headline text-xl md:text-3xl text-white tracking-wide hover:text-[#00FF41] transition-colors leading-tight">{match.awayTeam.name}</div>
              </Link>
              {isFinished && match.score.winner === 'AWAY_TEAM' && (
                <span className="font-data text-[10px] px-2 py-0.5 bg-[#00B341]/20 text-[#00B341] tracking-widest">WINNER</span>
              )}
              {isFinished && match.score.winner === 'DRAW' && (
                <span className="font-data text-[10px] px-2 py-0.5 bg-white/10 text-white/60 tracking-widest">DRAW</span>
              )}
              {awayGoals.length > 0 && (
                <div className="mt-1 space-y-0.5">
                  {awayGoals.map((g, i) => (
                    <div key={i} className="font-data text-[10px] text-[#E0E0E0]/60 text-center">
                      ⚽ {g.scorer?.name ?? g.player?.name} {g.minute}'
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">

          {/* TABS */}
          <div className="flex border border-[#E0E0E0] overflow-hidden">
            {([
              { key: 'events', label: 'MATCH EVENTS' },
              { key: 'timeline', label: 'TIMELINE' },
              { key: 'referees', label: 'OFFICIALS' },
            ] as const).filter(t => {
              if (t.key === 'events' || t.key === 'timeline') return hasEvents || !isScheduled
              return true
            }).map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex-1 font-data text-[10px] tracking-widest py-3 transition-colors border-r border-[#E0E0E0] last:border-0 ${
                  tab === t.key ? 'bg-[#1A1A1A] text-[#00FF41]' : 'text-[#1A1A1A]/60 hover:bg-[#F9F9F9]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {/* ── EVENTS TAB ─────────────────────────────────────────────── */}
              {tab === 'events' && (
                <div className="space-y-4">
                  {/* Goals */}
                  {(homeGoals.length > 0 || awayGoals.length > 0) && (
                    <section className="bg-white border border-[#E0E0E0]">
                      <div className="p-4 border-b border-[#E0E0E0] flex items-center gap-2">
                        <span className="text-base">⚽</span>
                        <SectionHeader title="GOALS" />
                      </div>
                      {/* Side-by-side goal lists */}
                      <div className="grid grid-cols-2 divide-x divide-[#E0E0E0]">
                        {/* Home goals */}
                        <div className="p-4">
                          <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mb-3 truncate">{match.homeTeam.name}</div>
                          {homeGoals.length > 0 ? (
                            <div className="space-y-3">
                              {homeGoals.map((g, i) => (
                                <div key={i} className="flex items-start gap-2">
                                  <span className="font-data text-[10px] text-[#00B341] w-8 shrink-0">{g.minute}{g.injuryTime ? `+${g.injuryTime}` : ''}'</span>
                                  <div>
                                    <div className="font-body text-sm font-semibold">{g.scorer?.name ?? g.player?.name}</div>
                                    {g.assist?.name && <div className="font-data text-[10px] text-[#1A1A1A]/40">↪ {g.assist.name}</div>}
                                    {g.type === 'OWN_GOAL' && <div className="font-data text-[10px] text-[#FF4141]">Own Goal</div>}
                                    {g.type === 'PENALTY' && <div className="font-data text-[10px] text-[#007AFF]">Penalty</div>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="font-data text-[10px] text-[#1A1A1A]/20 tracking-widest">–</div>
                          )}
                        </div>
                        {/* Away goals */}
                        <div className="p-4">
                          <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mb-3 truncate">{match.awayTeam.name}</div>
                          {awayGoals.length > 0 ? (
                            <div className="space-y-3">
                              {awayGoals.map((g, i) => (
                                <div key={i} className="flex items-start gap-2">
                                  <span className="font-data text-[10px] text-[#00B341] w-8 shrink-0">{g.minute}{g.injuryTime ? `+${g.injuryTime}` : ''}'</span>
                                  <div>
                                    <div className="font-body text-sm font-semibold">{g.scorer?.name ?? g.player?.name}</div>
                                    {g.assist?.name && <div className="font-data text-[10px] text-[#1A1A1A]/40">↪ {g.assist.name}</div>}
                                    {g.type === 'OWN_GOAL' && <div className="font-data text-[10px] text-[#FF4141]">Own Goal</div>}
                                    {g.type === 'PENALTY' && <div className="font-data text-[10px] text-[#007AFF]">Penalty</div>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="font-data text-[10px] text-[#1A1A1A]/20 tracking-widest">–</div>
                          )}
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Cards */}
                  {bookings.length > 0 && (
                    <section className="bg-white border border-[#E0E0E0]">
                      <div className="p-4 border-b border-[#E0E0E0] flex items-center gap-2">
                        <span className="text-base">🟨</span>
                        <SectionHeader title="BOOKINGS" />
                      </div>
                      <div className="grid grid-cols-2 divide-x divide-[#E0E0E0]">
                        <div className="p-4">
                          <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mb-3 truncate">{match.homeTeam.name}</div>
                          <div className="space-y-2">
                            {homeBookings.length > 0 ? homeBookings.map((b, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <span className="text-sm">{b.card === 'RED_CARD' || b.card === 'YELLOW_RED_CARD' ? '🟥' : '🟨'}</span>
                                <span className="font-body text-sm">{b.player?.name}</span>
                                <span className="font-data text-[10px] text-[#1A1A1A]/40 ml-auto">{b.minute}'</span>
                              </div>
                            )) : <div className="font-data text-[10px] text-[#1A1A1A]/20">–</div>}
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mb-3 truncate">{match.awayTeam.name}</div>
                          <div className="space-y-2">
                            {awayBookings.length > 0 ? awayBookings.map((b, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <span className="text-sm">{b.card === 'RED_CARD' || b.card === 'YELLOW_RED_CARD' ? '🟥' : '🟨'}</span>
                                <span className="font-body text-sm">{b.player?.name}</span>
                                <span className="font-data text-[10px] text-[#1A1A1A]/40 ml-auto">{b.minute}'</span>
                              </div>
                            )) : <div className="font-data text-[10px] text-[#1A1A1A]/20">–</div>}
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Substitutions */}
                  {substitutions.length > 0 && (
                    <section className="bg-white border border-[#E0E0E0]">
                      <div className="p-4 border-b border-[#E0E0E0] flex items-center gap-2">
                        <span className="text-base">🔄</span>
                        <SectionHeader title="SUBSTITUTIONS" />
                      </div>
                      <div className="grid grid-cols-2 divide-x divide-[#E0E0E0]">
                        <div className="p-4">
                          <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mb-3 truncate">{match.homeTeam.name}</div>
                          <div className="space-y-3">
                            {homeSubs.length > 0 ? homeSubs.map((s, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <span className="font-data text-[10px] text-[#1A1A1A]/40 w-8 shrink-0">{s.minute}'</span>
                                <div>
                                  <div className="font-body text-xs text-[#00B341]">▲ {s.playerIn?.name}</div>
                                  <div className="font-body text-xs text-[#FF4141]">▼ {s.playerOut?.name}</div>
                                </div>
                              </div>
                            )) : <div className="font-data text-[10px] text-[#1A1A1A]/20">–</div>}
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mb-3 truncate">{match.awayTeam.name}</div>
                          <div className="space-y-3">
                            {awaySubs.length > 0 ? awaySubs.map((s, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <span className="font-data text-[10px] text-[#1A1A1A]/40 w-8 shrink-0">{s.minute}'</span>
                                <div>
                                  <div className="font-body text-xs text-[#00B341]">▲ {s.playerIn?.name}</div>
                                  <div className="font-body text-xs text-[#FF4141]">▼ {s.playerOut?.name}</div>
                                </div>
                              </div>
                            )) : <div className="font-data text-[10px] text-[#1A1A1A]/20">–</div>}
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* No events message */}
                  {!hasEvents && isFinished && (
                    <div className="py-12 text-center bg-white border border-[#E0E0E0]">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">EVENT DATA NOT AVAILABLE FOR THIS MATCH</p>
                      <p className="font-body text-xs text-[#1A1A1A]/30 mt-2">football-data.org free tier may not include detailed events</p>
                    </div>
                  )}

                  {isScheduled && (
                    <div className="py-12 text-center bg-white border border-[#E0E0E0]">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">MATCH NOT STARTED YET</p>
                    </div>
                  )}
                </div>
              )}

              {/* ── TIMELINE TAB ───────────────────────────────────────────── */}
              {tab === 'timeline' && (
                <section className="bg-white border border-[#E0E0E0]">
                  {timeline.length > 0 ? (
                    <div className="divide-y divide-[#E0E0E0]">
                      {/* First half marker */}
                      <div className="px-4 py-2 bg-[#F9F9F9] flex items-center gap-2">
                        <div className="h-px flex-1 bg-[#E0E0E0]" />
                        <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">FIRST HALF</span>
                        <div className="h-px flex-1 bg-[#E0E0E0]" />
                      </div>
                      {timeline.filter(e => e.minute <= 45 || (e.minute === 45 && (e.injuryTime ?? 0) > 0)).map((event, i) => {
                        const isHome = String(event.team?.id) === homeId
                        const name = event._type === 'sub'
                          ? (event.playerIn?.name ?? 'Unknown')
                          : (event.scorer?.name ?? event.player?.name ?? 'Unknown')
                        const icon = event._type === 'goal'
                          ? (event.type === 'PENALTY' ? '⚽P' : event.type === 'OWN_GOAL' ? '⚽OG' : '⚽')
                          : event._type === 'booking'
                          ? (event.card === 'RED_CARD' ? '🟥' : event.card === 'YELLOW_RED_CARD' ? '🟥' : '🟨')
                          : '🔄'
                        return (
                          <div key={i} className={`flex items-center gap-3 px-4 py-3 ${isHome ? '' : 'flex-row-reverse'}`}>
                            {isHome ? (
                              <>
                                <span className="font-data text-[10px] text-[#1A1A1A]/50 w-8">{event.minute}{event.injuryTime ? `+${event.injuryTime}` : ''}'</span>
                                <span className="text-base">{icon}</span>
                                <span className="font-body text-sm">{name}</span>
                              </>
                            ) : (
                              <>
                                <span className="font-body text-sm text-right">{name}</span>
                                <span className="text-base">{icon}</span>
                                <span className="font-data text-[10px] text-[#1A1A1A]/50 w-8 text-right">{event.minute}{event.injuryTime ? `+${event.injuryTime}` : ''}'</span>
                              </>
                            )}
                          </div>
                        )
                      })}
                      {/* Second half marker */}
                      <div className="px-4 py-2 bg-[#F9F9F9] flex items-center gap-2">
                        <div className="h-px flex-1 bg-[#E0E0E0]" />
                        <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">SECOND HALF</span>
                        <div className="h-px flex-1 bg-[#E0E0E0]" />
                      </div>
                      {timeline.filter(e => e.minute > 45).map((event, i) => {
                        const isHome = String(event.team?.id) === homeId
                        const name = event._type === 'sub'
                          ? (event.playerIn?.name ?? 'Unknown')
                          : (event.scorer?.name ?? event.player?.name ?? 'Unknown')
                        const icon = event._type === 'goal'
                          ? (event.type === 'PENALTY' ? '⚽P' : event.type === 'OWN_GOAL' ? '⚽OG' : '⚽')
                          : event._type === 'booking'
                          ? (event.card === 'RED_CARD' ? '🟥' : event.card === 'YELLOW_RED_CARD' ? '🟥' : '🟨')
                          : '🔄'
                        return (
                          <div key={i} className={`flex items-center gap-3 px-4 py-3 ${isHome ? '' : 'flex-row-reverse'}`}>
                            {isHome ? (
                              <>
                                <span className="font-data text-[10px] text-[#1A1A1A]/50 w-8">{event.minute}{event.injuryTime ? `+${event.injuryTime}` : ''}'</span>
                                <span className="text-base">{icon}</span>
                                <span className="font-body text-sm">{name}</span>
                              </>
                            ) : (
                              <>
                                <span className="font-body text-sm text-right">{name}</span>
                                <span className="text-base">{icon}</span>
                                <span className="font-data text-[10px] text-[#1A1A1A]/50 w-8 text-right">{event.minute}{event.injuryTime ? `+${event.injuryTime}` : ''}'</span>
                              </>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="py-12 text-center">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO TIMELINE DATA</p>
                    </div>
                  )}
                </section>
              )}

              {/* ── OFFICIALS TAB ─────────────────────────────────────────── */}
              {tab === 'referees' && (
                <section className="bg-white border border-[#E0E0E0]">
                  {referees.length > 0 ? (
                    <div className="divide-y divide-[#E0E0E0]">
                      {referees.map((ref, i) => (
                        <div key={i} className="flex items-center gap-4 px-5 py-4">
                          <div className="w-8 h-8 bg-[#FFD700]/20 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4 text-[#FFD700]" />
                          </div>
                          <div className="flex-1">
                            <div className="font-body text-sm font-medium">{ref.name}</div>
                            {ref.nationality && (
                              <div className="font-data text-[10px] text-[#1A1A1A]/40">{ref.nationality}</div>
                            )}
                          </div>
                          <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">{ref.type}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO REFEREE INFORMATION</p>
                    </div>
                  )}
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">

          {/* SCORE BREAKDOWN */}
          {isFinished && (
            <motion.section
              className="bg-white border border-[#E0E0E0] p-5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <SectionHeader title="SCORE BREAKDOWN" />
              <div className="mt-4 space-y-3">
                {match.score.halfTime && (
                  <div className="flex items-center justify-between py-2 border-b border-[#E0E0E0]">
                    <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">HALF TIME</span>
                    <span className="font-data text-sm font-bold">
                      {match.score.halfTime.home ?? 0} – {match.score.halfTime.away ?? 0}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between py-2 border-b border-[#E0E0E0]">
                  <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">FULL TIME</span>
                  <span className="font-data text-sm font-bold text-[#00FF41]">
                    {homeScore ?? 0} – {awayScore ?? 0}
                  </span>
                </div>
                {(match.score as any).extraTime?.home !== null && (match.score as any).extraTime?.home !== undefined && (
                  <div className="flex items-center justify-between py-2 border-b border-[#E0E0E0]">
                    <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">EXTRA TIME</span>
                    <span className="font-data text-sm font-bold text-[#007AFF]">
                      {(match.score as any).extraTime.home} – {(match.score as any).extraTime.away}
                    </span>
                  </div>
                )}
                {(match.score as any).penalties?.home !== null && (match.score as any).penalties?.home !== undefined && (
                  <div className="flex items-center justify-between py-2">
                    <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">PENALTIES</span>
                    <span className="font-data text-sm font-bold text-[#FFD700]">
                      {(match.score as any).penalties.home} – {(match.score as any).penalties.away}
                    </span>
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {/* MATCH STATS SUMMARY */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <SectionHeader title="MATCH INFO" />
            <div className="mt-4 space-y-3">
              {[
                { label: 'Competition', value: match.competition.name },
                { label: 'Stage', value: match.stage?.replace(/_/g, ' ') },
                { label: 'Group', value: match.group },
                { label: 'Round', value: match.matchday ? `Matchday ${match.matchday}` : null },
                { label: 'Status', value: match.status },
                { label: 'Goals', value: isFinished ? `${goals.length} total` : null },
                { label: 'Yellow Cards', value: bookings.filter(b => b.card === 'YELLOW_CARD').length > 0 ? `${bookings.filter(b => b.card === 'YELLOW_CARD').length}` : null },
                { label: 'Red Cards', value: bookings.filter(b => b.card !== 'YELLOW_CARD').length > 0 ? `${bookings.filter(b => b.card !== 'YELLOW_CARD').length}` : null },
                { label: 'Substitutions', value: substitutions.length > 0 ? `${substitutions.length}` : null },
              ].filter(r => r.value).map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[#E0E0E0] last:border-0">
                  <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">{label.toUpperCase()}</span>
                  <span className="font-body text-xs font-medium">{value}</span>
                </div>
              ))}
            </div>
          </motion.section>

          {/* QUICK LINKS */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionHeader title="QUICK LINKS" />
            <div className="mt-4 space-y-2">
              <Link href={`/team/${match.homeTeam.id}`} className="flex items-center justify-between p-3 border border-[#E0E0E0] hover:border-[#1A1A1A] transition-all group">
                <div className="flex items-center gap-2">
                  {(match.homeTeam.crest || (match.homeTeam as any).logo) && (
                    <img src={match.homeTeam.crest || (match.homeTeam as any).logo} alt="" className="w-5 h-5 object-contain" />
                  )}
                  <span className="font-body text-xs font-medium">{match.homeTeam.name}</span>
                </div>
                <ChevronRight className="w-3 h-3 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors" />
              </Link>
              <Link href={`/team/${match.awayTeam.id}`} className="flex items-center justify-between p-3 border border-[#E0E0E0] hover:border-[#1A1A1A] transition-all group">
                <div className="flex items-center gap-2">
                  {(match.awayTeam.crest || (match.awayTeam as any).logo) && (
                    <img src={match.awayTeam.crest || (match.awayTeam as any).logo} alt="" className="w-5 h-5 object-contain" />
                  )}
                  <span className="font-body text-xs font-medium">{match.awayTeam.name}</span>
                </div>
                <ChevronRight className="w-3 h-3 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors" />
              </Link>
              <Link href={`/league/${(match.competition as any).code?.toLowerCase() || ''}`} className="flex items-center justify-between p-3 border border-[#E0E0E0] hover:border-[#1A1A1A] transition-all group">
                <span className="font-body text-xs font-medium">{match.competition.name} Page</span>
                <ChevronRight className="w-3 h-3 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors" />
              </Link>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
