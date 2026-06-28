'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Calendar, Clock, ChevronRight } from 'lucide-react'
import { LiveBadge, SectionHeader } from '@/components/common'
import type { NormalizedMatch } from '@/types/api'

interface Competition {
  code: string
  label: string
  season: number
  results: NormalizedMatch[]
  fixtures: NormalizedMatch[]
}

interface MatchesPageClientProps {
  liveMatches: NormalizedMatch[]
  competitions: Competition[]
}

// Group an array of matches by date (local date string, e.g. "Sunday, 28 June 2026")
function groupByDate(matches: NormalizedMatch[]): Array<{ dateKey: string; dateLabel: string; matches: NormalizedMatch[] }> {
  const map = new Map<string, { dateLabel: string; matches: NormalizedMatch[] }>()
  for (const m of matches) {
    const d = new Date(m.utcDate)
    const dateKey = d.toISOString().slice(0, 10) // YYYY-MM-DD for stable sort key
    const dateLabel = d.toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    if (!map.has(dateKey)) map.set(dateKey, { dateLabel, matches: [] })
    map.get(dateKey)!.matches.push(m)
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a)) // newest first for results
    .map(([dateKey, v]) => ({ dateKey, ...v }))
}

function groupByDateAsc(matches: NormalizedMatch[]): Array<{ dateKey: string; dateLabel: string; matches: NormalizedMatch[] }> {
  const groups = groupByDate(matches)
  return groups.reverse() // soonest first for fixtures
}

// Score display with winner colouring
function ScoreDisplay({ match }: { match: NormalizedMatch }) {
  const h = match.score?.fullTime?.home
  const a = match.score?.fullTime?.away
  if (h === null || h === undefined) return <span className="font-data text-xs text-[#1A1A1A]/30 tracking-widest">VS</span>
  const color =
    match.score.winner === 'HOME_TEAM' ? '#00B341' :
    match.score.winner === 'AWAY_TEAM' ? '#FF4141' : '#1A1A1A'
  return (
    <div className="text-center">
      <span className="font-data text-base font-bold" style={{ color }}>{h} – {a}</span>
      <div className="font-data text-[9px] text-[#1A1A1A]/40 tracking-widest">FT</div>
    </div>
  )
}

function MatchRow({ match, showComp = false }: { match: NormalizedMatch; showComp?: boolean }) {
  const isScheduled = ['SCHEDULED', 'TIMED'].includes(match.status)
  const isLive = ['IN_PLAY', 'PAUSED'].includes(match.status)
  return (
    <Link href={`/match/fd/${match.id}`}>
      <div className={`flex items-center gap-3 p-3.5 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors group ${isLive ? 'bg-[#00FF41]/5' : ''}`}>
        {/* Competition label */}
        {showComp && (
          <span className="font-data text-[10px] text-[#1A1A1A]/40 w-16 shrink-0 truncate hidden sm:block">
            {match.competition.name}
          </span>
        )}

        {/* Home team */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {match.homeTeam.crest && (
            <img src={match.homeTeam.crest} alt={match.homeTeam.name} className="w-5 h-5 object-contain shrink-0" />
          )}
          <span className="font-body text-sm font-medium truncate">{match.homeTeam.name}</span>
        </div>

        {/* Score / time */}
        <div className="text-center shrink-0 px-3 min-w-[60px]">
          {isLive ? (
            <div>
              <span className="font-data text-base font-bold text-[#00FF41]">
                {match.score?.fullTime?.home ?? 0} – {match.score?.fullTime?.away ?? 0}
              </span>
              <div className="font-data text-[9px] text-[#00FF41] tracking-widest animate-pulse">LIVE</div>
            </div>
          ) : isScheduled ? (
            <div>
              <span className="font-data text-xs text-[#007AFF]" suppressHydrationWarning>
                {new Date(match.utcDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <div className="font-data text-[9px] text-[#1A1A1A]/30 tracking-widest">KO</div>
            </div>
          ) : (
            <ScoreDisplay match={match} />
          )}
        </div>

        {/* Away team */}
        <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
          <span className="font-body text-sm font-medium truncate text-right">{match.awayTeam.name}</span>
          {match.awayTeam.crest && (
            <img src={match.awayTeam.crest} alt={match.awayTeam.name} className="w-5 h-5 object-contain shrink-0" />
          )}
        </div>

        <ChevronRight className="w-4 h-4 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors shrink-0" />
      </div>
    </Link>
  )
}

export default function MatchesPageClient({ liveMatches, competitions }: MatchesPageClientProps) {
  const [activeComp, setActiveComp] = useState<string>(competitions[0]?.code ?? 'WC')
  const [matchTab, setMatchTab] = useState<'results' | 'fixtures'>('results')

  const selectedComp = competitions.find(c => c.code === activeComp)

  const resultGroups = useMemo(() =>
    groupByDate(selectedComp?.results ?? []),
    [selectedComp, matchTab]
  )
  const fixtureGroups = useMemo(() =>
    groupByDateAsc(selectedComp?.fixtures ?? []),
    [selectedComp, matchTab]
  )

  const displayGroups = matchTab === 'results' ? resultGroups : fixtureGroups

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* HERO */}
      <motion.section
        className="p-8 mb-8 relative overflow-hidden border border-[#E0E0E0]/10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(26,26,26,0.95) 40%, rgba(26,26,26,0.4) 100%), url(/stadium_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#00FF41]/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            {liveMatches.length > 0 ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#00FF41] animate-[livePulse_1.5s_ease-in-out_infinite]" />
                <span className="font-data text-xs text-[#00FF41] tracking-widest">{liveMatches.length} MATCH{liveMatches.length !== 1 ? 'ES' : ''} LIVE NOW</span>
              </div>
            ) : (
              <span className="font-data text-xs text-[#E0E0E0]/40 tracking-widest">MATCH CENTRE</span>
            )}
          </div>
          <h1 className="font-headline text-5xl md:text-6xl text-white tracking-wide">MATCHES</h1>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">

          {/* LIVE MATCHES */}
          {liveMatches.length > 0 && (
            <motion.section
              className="bg-white border border-[#1A1A1A]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="p-4 border-b border-[#E0E0E0] flex items-center gap-2">
                <div className="w-2 h-2 bg-[#00FF41] animate-[livePulse_1.5s_ease-in-out_infinite]" />
                <span className="font-data text-xs text-[#00FF41] tracking-widest">LIVE NOW</span>
              </div>
              {liveMatches.map(m => <MatchRow key={m.id} match={m} showComp />)}
            </motion.section>
          )}

          {/* COMPETITION TABS */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            {/* Competition selector */}
            <div className="flex flex-wrap gap-2 mb-4">
              {competitions.map(comp => (
                <button
                  key={comp.code}
                  onClick={() => setActiveComp(comp.code)}
                  className={`font-data text-xs tracking-widest px-4 py-1.5 border transition-all ${
                    activeComp === comp.code
                      ? 'bg-[#1A1A1A] text-[#00FF41] border-[#1A1A1A]'
                      : 'bg-white text-[#1A1A1A]/70 border-[#E0E0E0] hover:border-[#1A1A1A]'
                  }`}
                >
                  {comp.label}
                </button>
              ))}
            </div>

            {/* Results / Fixtures toggle */}
            <div className="flex border border-[#E0E0E0] overflow-hidden mb-4">
              {(['results', 'fixtures'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setMatchTab(tab)}
                  className={`flex-1 font-data text-xs tracking-widest py-3 transition-colors ${
                    matchTab === tab
                      ? 'bg-[#1A1A1A] text-[#00FF41]'
                      : 'text-[#1A1A1A]/60 hover:bg-[#F9F9F9]'
                  }`}
                >
                  {tab === 'results'
                    ? `RESULTS (${selectedComp?.results.length ?? 0})`
                    : `FIXTURES (${selectedComp?.fixtures.length ?? 0})`}
                </button>
              ))}
            </div>

            {/* Date-grouped matches */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeComp}-${matchTab}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className="bg-white border border-[#E0E0E0]"
              >
                {displayGroups.length > 0 ? (
                  displayGroups.map(({ dateKey, dateLabel, matches }) => (
                    <div key={dateKey}>
                      {/* Date separator */}
                      <div className="px-4 py-2.5 bg-[#F9F9F9] border-b border-[#E0E0E0] flex items-center justify-between">
                        <span className="font-data text-[10px] text-[#1A1A1A]/60 tracking-widest">{dateLabel}</span>
                        <span className="font-data text-[10px] text-[#1A1A1A]/30">{matches.length} match{matches.length !== 1 ? 'es' : ''}</span>
                      </div>
                      {matches.map(m => <MatchRow key={m.id} match={m} />)}
                    </div>
                  ))
                ) : (
                  <div className="py-16 text-center">
                    {matchTab === 'fixtures'
                      ? <Calendar className="w-10 h-10 text-[#E0E0E0] mx-auto mb-3" />
                      : <Clock className="w-10 h-10 text-[#E0E0E0] mx-auto mb-3" />
                    }
                    <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">
                      {matchTab === 'fixtures' ? 'NO UPCOMING FIXTURES' : 'NO RESULTS AVAILABLE'}
                    </p>
                    {matchTab === 'results' && (
                      <p className="font-body text-xs text-[#1A1A1A]/30 mt-2">
                        Season may not have started yet
                      </p>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">

          {/* Today's matches across all comps */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="p-4 border-b border-[#E0E0E0]">
              <SectionHeader title="TODAY'S MATCHES" subtitle={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} />
            </div>
            {(() => {
              const today = new Date().toISOString().slice(0, 10)
              const seen = new Set<string>()
              const todayMatches = [
                ...liveMatches.filter(m => m.utcDate.startsWith(today)),
                ...competitions.flatMap(c => [
                  ...c.results.filter(m => m.utcDate.startsWith(today)),
                  ...c.fixtures.filter(m => m.utcDate.startsWith(today)),
                ]),
              ].filter(m => {
                if (seen.has(m.id)) return false
                seen.add(m.id)
                return true
              })
              return todayMatches.length > 0 ? (
                todayMatches.map(m => <MatchRow key={m.id} match={m} showComp />)
              ) : (
                <div className="py-8 text-center">
                  <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO MATCHES TODAY</p>
                </div>
              )
            })()}

          </motion.section>

          {/* Competition quick links */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <SectionHeader title="COMPETITIONS" />
            <div className="space-y-2 mt-3">
              {competitions.map(comp => (
                <Link key={comp.code} href={`/league/${comp.code.toLowerCase()}`}>
                  <div className="flex items-center justify-between p-3 border border-[#E0E0E0] hover:border-[#1A1A1A] transition-all group">
                    <span className="font-body text-sm font-medium">{comp.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-data text-[10px] text-[#1A1A1A]/40">{comp.results.length} results</span>
                      <ChevronRight className="w-3 h-3 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
