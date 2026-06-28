'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ChevronDown, Calendar, Trophy } from 'lucide-react'
import { FormBadge, SectionHeader } from '@/components/common'
import type { NormalizedStanding, NormalizedMatch, NormalizedCompetition } from '@/types/api'

// Available season options (year = start of season, e.g. 2025 = 25/26)
const SEASON_OPTIONS = [
  { value: 2026, label: '2026 (World Cup)' },
  { value: 2025, label: '2025/26' },
  { value: 2024, label: '2024/25' },
  { value: 2023, label: '2023/24' },
  { value: 2022, label: '2022/23' },
  { value: 2021, label: '2021/22' },
]

function seasonLabel(year: number) {
  // World Cup uses single year
  if (year === 2026 || year === 2024) return String(year)
  return `${year}/${String(year + 1).slice(2)}`
}

interface LeaguePageClientProps {
  leagueId: string
  season: number
  leagueDetails: NormalizedCompetition
  standings: NormalizedStanding[]
  fixtures: NormalizedMatch[]
  results: NormalizedMatch[]
  competitions: NormalizedCompetition[]
}

export default function LeaguePageClient({
  leagueId,
  season,
  leagueDetails,
  standings,
  fixtures,
  results,
  competitions,
}: LeaguePageClientProps) {
  const router = useRouter()
  const [seasonOpen, setSeasonOpen] = useState(false)
  const [matchTab, setMatchTab] = useState<'fixtures' | 'results'>('results')

  const league = leagueDetails || competitions[0]
  const isKnockout = standings.length === 0 // e.g. WC knockout, CL knockout

  function handleSeasonChange(year: number) {
    setSeasonOpen(false)
    router.push(`/league/${leagueId.toLowerCase()}?season=${year}`)
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* ===== LEAGUE SELECTOR + SEASON BAR ===== */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* League tabs */}
          <div className="flex flex-wrap gap-2">
            {competitions.slice(0, 8).map((l) => {
              const isActive = l.code === leagueId
              return (
                <Link
                  key={l.id}
                  href={`/league/${l.code?.toLowerCase()}`}
                  className={`font-headline text-sm tracking-widest px-4 py-2 border transition-all ${
                    isActive
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-white text-[#1A1A1A] border-[#E0E0E0] hover:border-[#1A1A1A]'
                  }`}
                >
                  {l.code}
                </Link>
              )
            })}
          </div>

          {/* Season picker — NOW FUNCTIONAL */}
          <div className="relative">
            <button
              onClick={() => setSeasonOpen(prev => !prev)}
              className="flex items-center gap-2 border border-[#E0E0E0] px-4 py-2 bg-white hover:border-[#1A1A1A] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-[#1A1A1A]/50" />
              <span className="font-data text-xs font-semibold tracking-widest text-[#1A1A1A]">
                {seasonLabel(season)} SEASON
              </span>
              <motion.span animate={{ rotate: seasonOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex items-center">
                <ChevronDown className="w-3.5 h-3.5 text-[#1A1A1A]/50" />
              </motion.span>
            </button>

            <AnimatePresence>
              {seasonOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-[calc(100%+4px)] right-0 bg-white border border-[#E0E0E0] min-w-[180px] z-30 shadow-lg"
                >
                  <div className="h-[2px] bg-[#1A1A1A] w-full" />
                  {SEASON_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleSeasonChange(opt.value)}
                      className={`w-full text-left font-data text-xs px-4 py-3 tracking-widest border-b border-[#E0E0E0] last:border-0 transition-colors ${
                        opt.value === season
                          ? 'text-[#1A1A1A] font-bold bg-[#F9F9F9]'
                          : 'text-[#1A1A1A]/60 hover:bg-[#F9F9F9] hover:text-[#1A1A1A]'
                      }`}
                    >
                      {opt.value === season ? '▸ ' : ''}{opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* ===== LEAGUE HEADER ===== */}
      <motion.section
        key={league?.id}
        className="p-8 mb-8 relative overflow-hidden border border-[#E0E0E0]/10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(26, 26, 26, 0.95) 40%, rgba(26, 26, 26, 0.4) 100%), url(/pitch_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#00FF41]/5 to-transparent pointer-events-none" />
        <div className="flex items-center gap-6 relative z-10">
          {league?.logo && <img src={league.logo} alt={league.name} className="w-16 h-16 object-contain" />}
          <div>
            <div className="font-data text-xs text-[#00FF41] tracking-widest mb-1">
              {league?.country || ''} · {seasonLabel(season)} SEASON
            </div>
            <h1 className="font-headline text-5xl text-white tracking-wide">{league?.name || leagueId}</h1>
            {league?.currentMatchday && (
              <p className="font-data text-xs text-[#E0E0E0]/40 mt-2 tracking-widest">
                MATCHDAY {league.currentMatchday}
              </p>
            )}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-8">

          {/* STANDINGS (only for leagues with table) */}
          {standings.length > 0 && (
            <motion.section
              className="bg-white border border-[#E0E0E0]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="p-6 border-b border-[#E0E0E0]">
                <SectionHeader title="LEAGUE STANDINGS" subtitle={`${league?.name || leagueId} · ${seasonLabel(season)}`} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full data-table">
                  <thead>
                    <tr>
                      <th className="w-10">#</th>
                      <th>CLUB</th>
                      <th className="text-center">P</th>
                      <th className="text-center">W</th>
                      <th className="text-center">D</th>
                      <th className="text-center">L</th>
                      <th className="text-center">GF</th>
                      <th className="text-center">GA</th>
                      <th className="text-center">GD</th>
                      <th className="text-center">PTS</th>
                      <th>FORM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row) => (
                      <tr key={row.team.id}>
                        <td>
                          <span className={`font-data text-xs font-bold ${
                            row.position <= 4 ? 'text-[#00FF41]'
                            : row.position <= 6 ? 'text-[#007AFF]'
                            : row.position >= standings.length - 2 ? 'text-[#FF4141]'
                            : 'text-[#1A1A1A]/40'
                          }`}>
                            {row.position}
                          </span>
                        </td>
                        <td>
                          <Link href={`/team/${row.team.id}`} className="flex items-center gap-2 group">
                            {row.team.crest && <img src={row.team.crest} alt={row.team.name} className="w-6 h-6 object-contain" />}
                            <span className="font-body text-sm font-medium group-hover:text-[#00FF41] transition-colors">
                              {row.team.name}
                            </span>
                          </Link>
                        </td>
                        <td className="text-center text-[#1A1A1A]/60">{row.playedGames}</td>
                        <td className="text-center text-[#00FF41]">{row.won}</td>
                        <td className="text-center text-[#1A1A1A]/60">{row.draw}</td>
                        <td className="text-center text-[#FF4141]">{row.lost}</td>
                        <td className="text-center text-[#1A1A1A]/60">{row.goalsFor}</td>
                        <td className="text-center text-[#1A1A1A]/60">{row.goalsAgainst}</td>
                        <td className={`text-center font-bold ${row.goalDifference >= 0 ? 'text-[#00FF41]' : 'text-[#FF4141]'}`}>
                          {row.goalDifference > 0 ? '+' : ''}{row.goalDifference}
                        </td>
                        <td className="text-center font-bold text-[#1A1A1A]">{row.points}</td>
                        <td>
                          <div className="flex gap-0.5">
                            {row.form?.split(',').map((f, i) => <FormBadge key={i} result={f} />) || "—"}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-3 border-t border-[#E0E0E0] flex flex-wrap gap-4">
                {[
                  { color: '#00FF41', label: 'Champions League / Advance' },
                  { color: '#007AFF', label: 'Europa League' },
                  { color: '#FF4141', label: 'Relegation' },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span className="w-2 h-2 inline-block" style={{ backgroundColor: color }} />
                    <span className="font-data text-xs text-[#1A1A1A]/50">{label}</span>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {/* MATCHES (results + fixtures) */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center border-b border-[#E0E0E0]">
              {(['results', 'fixtures'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setMatchTab(tab)}
                  className={`flex-1 font-data text-xs tracking-widest py-4 transition-colors border-b-2 ${
                    matchTab === tab
                      ? 'border-[#00FF41] text-[#1A1A1A] font-bold'
                      : 'border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
                  }`}
                >
                  {tab === 'results' ? `RESULTS (${results.length})` : `FIXTURES (${fixtures.length})`}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={matchTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {matchTab === 'results' ? (
                  results.length > 0 ? (
                    results.map(match => (
                      <Link href={`/match/fd/${match.id}`} key={match.id}>
                        <div className="flex items-center justify-between p-4 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors group">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            {match.homeTeam.crest && <img src={match.homeTeam.crest} alt="" className="w-5 h-5 object-contain shrink-0" />}
                            <span className="font-body text-sm truncate">{match.homeTeam.name}</span>
                          </div>
                          <div className="text-center px-4 shrink-0">
                            <span className="font-data text-base font-bold">
                              {match.score.fullTime.home ?? '–'}–{match.score.fullTime.away ?? '–'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                            <span className="font-body text-sm truncate text-right">{match.awayTeam.name}</span>
                            {match.awayTeam.crest && <img src={match.awayTeam.crest} alt="" className="w-5 h-5 object-contain shrink-0" />}
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-12 text-center">
                      <Trophy className="w-8 h-8 text-[#E0E0E0] mx-auto mb-3" />
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO RESULTS FOR {seasonLabel(season)}</p>
                    </div>
                  )
                ) : (
                  fixtures.length > 0 ? (
                    fixtures.map(match => (
                      <Link href={`/match/fd/${match.id}`} key={match.id}>
                        <div className="flex items-center justify-between p-4 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors group">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            {match.homeTeam.crest && <img src={match.homeTeam.crest} alt="" className="w-5 h-5 object-contain shrink-0" />}
                            <span className="font-body text-sm truncate">{match.homeTeam.name}</span>
                          </div>
                          <div className="text-center px-4 shrink-0">
                            <span className="font-data text-xs text-[#1A1A1A]/40" suppressHydrationWarning>
                              {new Date(match.utcDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                            <span className="font-body text-sm truncate text-right">{match.awayTeam.name}</span>
                            {match.awayTeam.crest && <img src={match.awayTeam.crest} alt="" className="w-5 h-5 object-contain shrink-0" />}
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-12 text-center">
                      <Calendar className="w-8 h-8 text-[#E0E0E0] mx-auto mb-3" />
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO UPCOMING FIXTURES</p>
                    </div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">
          {/* OTHER COMPETITIONS */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="p-5 border-b border-[#E0E0E0]">
              <SectionHeader title="OTHER COMPETITIONS" />
            </div>
            {competitions.filter(c => c.code !== leagueId).slice(0, 8).map(comp => (
              <Link key={comp.id} href={`/league/${comp.code?.toLowerCase()}`}>
                <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors group">
                  {comp.logo && <img src={comp.logo} alt={comp.name} className="w-6 h-6 object-contain shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-body text-sm font-medium truncate group-hover:text-[#00FF41] transition-colors">{comp.name}</div>
                    <div className="font-data text-[10px] text-[#1A1A1A]/40">{comp.country}</div>
                  </div>
                </div>
              </Link>
            ))}
          </motion.section>
        </div>
      </div>
    </div>
  )
}
