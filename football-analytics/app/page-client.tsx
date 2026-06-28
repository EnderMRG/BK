'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Trophy, Zap, BarChart2, Calendar, Clock } from 'lucide-react'
import { LiveBadge, SectionHeader } from '@/components/common'
import type { NormalizedMatch, NormalizedStanding } from "@/types/api"

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 }
}

interface CompetitionData {
  code: string;
  label: string;
  name: string;
  fixtures: NormalizedMatch[];
  results: NormalizedMatch[];
}

interface HomePageClientProps {
  liveMatches: NormalizedMatch[];
  premierLeagueStandings: NormalizedStanding[];
  competitions: CompetitionData[];
  season: number;
  wcResults: NormalizedMatch[];
  wcFixtures: NormalizedMatch[];
}

function MatchCard({ match, type }: { match: NormalizedMatch; type: 'fixture' | 'result' }) {
  const isResult = type === 'result'
  const homeScore = match.score?.fullTime?.home
  const awayScore = match.score?.fullTime?.away
  const hasScore = isResult && homeScore !== null && homeScore !== undefined

  return (
    <Link href={`/match/fd/${match.id}`}>
      <div className="bg-white border border-[#E0E0E0] p-4 hover:border-[#1A1A1A] hover:shadow-md transition-all group cursor-pointer">
        <div className="flex items-center justify-between gap-2">
          {/* Home team */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {(match.homeTeam.crest || (match.homeTeam as any).logo) && (
              <img src={match.homeTeam.crest || (match.homeTeam as any).logo} alt={match.homeTeam.name} className="w-6 h-6 object-contain shrink-0" />
            )}
            <span className="font-headline text-sm tracking-wide truncate">{match.homeTeam.name}</span>
          </div>

          {/* Score / VS */}
          <div className="text-center shrink-0 px-3">
            {hasScore ? (
              <div>
                <span className={`font-data text-lg font-bold ${
                  match.score.winner === 'HOME_TEAM' ? 'text-[#00B341]' :
                  match.score.winner === 'AWAY_TEAM' ? 'text-[#FF4141]' :
                  match.score.winner === 'DRAW' ? 'text-[#1A1A1A]' : 'text-[#1A1A1A]'
                }`}>
                  {homeScore} – {awayScore}
                </span>
                <div className="font-data text-[9px] text-[#1A1A1A]/40 tracking-widest">FT</div>
              </div>
            ) : (
              <div>
                <span className="font-data text-xs text-[#007AFF] tracking-widest" suppressHydrationWarning>
                  {new Date(match.utcDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className="font-data text-[9px] text-[#1A1A1A]/30 tracking-widest">VS</div>
              </div>
            )}
          </div>

          {/* Away team */}
          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
            <span className="font-headline text-sm tracking-wide truncate text-right">{match.awayTeam.name}</span>
            {(match.awayTeam.crest || (match.awayTeam as any).logo) && (
              <img src={match.awayTeam.crest || (match.awayTeam as any).logo} alt={match.awayTeam.name} className="w-6 h-6 object-contain shrink-0" />
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

// Group matches by local date string
function groupByDate(matches: NormalizedMatch[]): Array<{ dateLabel: string; matches: NormalizedMatch[] }> {
  const map = new Map<string, NormalizedMatch[]>()
  for (const m of matches) {
    const key = new Date(m.utcDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(m)
  }
  return Array.from(map.entries()).map(([dateLabel, matches]) => ({ dateLabel, matches }))
}


export default function HomePageClient({
  liveMatches,
  premierLeagueStandings,
  competitions,
  season,
  wcResults,
  wcFixtures,
}: HomePageClientProps) {
  const [activeTab, setActiveTab] = useState<string>(competitions[0]?.code ?? 'PL')
  const [matchTab, setMatchTab] = useState<'fixtures' | 'results'>('results')
  const [wcTab, setWcTab] = useState<'results' | 'fixtures'>('results')

  const activeComp = competitions.find(c => c.code === activeTab)
  const seasonLabel = `${season}/${String(season + 1).slice(2)}`

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* ===== HERO SECTION ===== */}
      <section className="mb-10">
        <motion.section
          className="p-12 mb-8 relative overflow-hidden border border-[#E0E0E0]/10"
          style={{
            backgroundImage: 'linear-gradient(to right, rgba(26, 26, 26, 0.95) 30%, rgba(26, 26, 26, 0.4) 100%), url(/wall.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#00FF41]/5 to-transparent pointer-events-none" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#00FF41]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-[#00FF41] animate-[livePulse_1.5s_ease-in-out_infinite]" />
              <span className="font-data text-xs text-[#00FF41] tracking-widest uppercase">{seasonLabel} Season</span>
            </div>
            <h1 className="font-headline text-5xl md:text-7xl text-white tracking-wide leading-tight mb-4">
              FOOTBALL<br />
              <span className="text-[#00FF41]">ANALYTICS</span>
            </h1>
            <p className="font-body text-[#E0E0E0]/70 text-base mb-6 leading-relaxed">
              Live matches, historical statistics, tactical visualizations, and player analytics — all in one platform.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/statistics" className="flex items-center gap-2 bg-[#00FF41] text-[#1A1A1A] px-5 py-2.5 font-headline tracking-wider hover:bg-[#00FF41]/90 transition-colors text-sm">
                VIEW STATISTICS <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/matches" className="flex items-center gap-2 border border-[#E0E0E0]/30 text-white px-5 py-2.5 font-headline tracking-wider hover:border-[#00FF41]/50 transition-colors text-sm">
                LIVE MATCHES
              </Link>
            </div>
          </div>

          {/* Stats strip */}
          <div className="relative z-10 grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-[#E0E0E0]/10">
            {[
              { icon: Zap, label: 'LIVE MATCHES', value: liveMatches.length.toString() },
              { icon: Trophy, label: 'COMPETITIONS', value: competitions.length.toString() },
              { icon: BarChart2, label: 'SEASON', value: seasonLabel },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-[#00FF41]" />
                <div>
                  <div className="font-headline text-2xl text-white">{value}</div>
                  <div className="font-data text-xs text-[#E0E0E0]/50 tracking-widest">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* ===== MAIN CONTENT ===== */}
        <div className="xl:col-span-8 space-y-8">

          {/* LIVE MATCHES */}
          {liveMatches.length > 0 && (
            <motion.section {...fadeInUp}>
              <SectionHeader title="LIVE NOW" subtitle="Currently in progress" />
              <div className="space-y-3">
                {liveMatches.map((match) => (
                  <Link href={`/match/${match.id}`} key={match.id}>
                    <div className="bg-[#111111] border border-[#E0E0E0]/10 p-5 hover:border-[#00FF41]/50 transition-all group cursor-pointer">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-data text-xs text-[#E0E0E0]/50">{match.competition.name}</span>
                        <LiveBadge status={match.status} minute={0} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={match.homeTeam.crest || match.homeTeam.logo} alt={match.homeTeam.name} className="w-8 h-8 object-contain" />
                          <span className="font-headline text-xl text-white tracking-wide">{match.homeTeam.name}</span>
                        </div>
                        <div className="text-center">
                          <div className="font-data text-3xl font-bold text-[#00FF41] tracking-wider">
                            {match.score.fullTime.home ?? 0} – {match.score.fullTime.away ?? 0}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-headline text-xl text-white tracking-wide">{match.awayTeam.name}</span>
                          <img src={match.awayTeam.crest || match.awayTeam.logo} alt={match.awayTeam.name} className="w-8 h-8 object-contain" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#E0E0E0]/10">
                        <span className="font-data text-xs text-[#E0E0E0]/40">{match.venue || ''}</span>
                        <span className="font-data text-xs text-[#00FF41] group-hover:underline">VIEW MATCH →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.section>
          )}

          {/* WORLD CUP 2026 SECTION */}
          {(wcResults.length > 0 || wcFixtures.length > 0) && (
            <motion.section {...fadeInUp} transition={{ delay: 0.02 }}>
              {/* WC Header Banner */}
              <div className="mb-4 p-5 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1A1A1A 0%, #0a2a0a 100%)', border: '1px solid rgba(0,255,65,0.2)' }}>
                <div className="absolute inset-0 bg-gradient-to-r from-[#00FF41]/5 to-transparent" />
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">🏆</div>
                    <div>
                      <div className="font-data text-[10px] text-[#00FF41] tracking-widest">LIVE TOURNAMENT · 2026</div>
                      <h2 className="font-headline text-2xl text-white tracking-widest">FIFA WORLD CUP 2026</h2>
                    </div>
                  </div>
                  <Link href="/league/wc" className="font-data text-[10px] text-[#00FF41] hover:underline tracking-widest">VIEW ALL →</Link>
                </div>
              </div>

              {/* WC Tabs */}
              <div className="flex border border-[#E0E0E0] overflow-hidden mb-4">
                {(['results', 'fixtures'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setWcTab(tab)}
                    className={`flex-1 font-data text-[10px] tracking-widest py-2.5 transition-colors ${
                      wcTab === tab ? 'bg-[#1A1A1A] text-[#00FF41]' : 'bg-white text-[#1A1A1A]/60 hover:bg-[#F9F9F9]'
                    }`}
                  >
                    {tab === 'results' ? `RESULTS (${wcResults.length})` : `UPCOMING (${wcFixtures.length})`}
                  </button>
                ))}
              </div>

              {/* Date-grouped match list */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={wcTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                >
                  {groupByDate(wcTab === 'results' ? wcResults : wcFixtures).map(({ dateLabel, matches: dayMatches }) => (
                    <div key={dateLabel} className="mb-6">
                      {/* Date header */}
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-px flex-1 bg-[#E0E0E0]" />
                        <span className="font-data text-[10px] text-[#1A1A1A]/50 tracking-widest px-2">{dateLabel}</span>
                        <div className="h-px flex-1 bg-[#E0E0E0]" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {dayMatches.map(match => (
                          <MatchCard key={match.id} match={match} type={wcTab === 'results' ? 'result' : 'fixture'} />
                        ))}
                      </div>
                    </div>
                  ))}
                  {(wcTab === 'results' ? wcResults : wcFixtures).length === 0 && (
                    <div className="py-8 text-center border border-[#E0E0E0]">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">
                        {wcTab === 'results' ? 'NO RESULTS YET' : 'NO UPCOMING FIXTURES'}
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.section>
          )}

          {/* COMPETITION TABS */}
          <motion.section {...fadeInUp} transition={{ delay: 0.05 }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-headline text-lg tracking-widest text-[#1A1A1A]">COMPETITIONS</h2>
                <p className="font-data text-xs text-[#1A1A1A]/50 mt-0.5">{seasonLabel} Season</p>
              </div>
              <div className="flex border border-[#E0E0E0] overflow-hidden">
                {(['results', 'fixtures'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setMatchTab(tab)}
                    className={`font-data text-[10px] tracking-widest px-3 py-2 transition-colors ${
                      matchTab === tab
                        ? 'bg-[#1A1A1A] text-[#00FF41]'
                        : 'bg-white text-[#1A1A1A]/60 hover:bg-[#F9F9F9]'
                    }`}
                  >
                    {tab === 'results' ? 'RESULTS' : 'FIXTURES'}
                  </button>
                ))}
              </div>
            </div>

            {/* Competition filter pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              {competitions.map((comp) => (
                <button
                  key={comp.code}
                  onClick={() => setActiveTab(comp.code)}
                  className={`font-data text-xs tracking-widest px-4 py-1.5 border transition-all ${
                    activeTab === comp.code
                      ? 'bg-[#1A1A1A] text-[#00FF41] border-[#1A1A1A]'
                      : 'bg-white text-[#1A1A1A]/70 border-[#E0E0E0] hover:border-[#1A1A1A]'
                  }`}
                >
                  {comp.label}
                </button>
              ))}
            </div>

            {/* Match list */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${matchTab}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {activeComp ? (
                  <>
                    {matchTab === 'results' && activeComp.results.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeComp.results.map((match) => (
                          <MatchCard key={match.id} match={match} type="result" />
                        ))}
                      </div>
                    ) : matchTab === 'fixtures' && activeComp.fixtures.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeComp.fixtures.map((match) => (
                          <MatchCard key={match.id} match={match} type="fixture" />
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center border border-[#E0E0E0] bg-white">
                        {matchTab === 'fixtures' ? (
                          <>
                            <Calendar className="w-8 h-8 text-[#E0E0E0] mx-auto mb-3" />
                            <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO UPCOMING FIXTURES</p>
                          </>
                        ) : (
                          <>
                            <Clock className="w-8 h-8 text-[#E0E0E0] mx-auto mb-3" />
                            <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO RECENT RESULTS</p>
                          </>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-12 text-center border border-[#E0E0E0] bg-white">
                    <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">SELECT A COMPETITION</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        </div>

        {/* ===== SIDEBAR ===== */}
        <div className="xl:col-span-4 space-y-6">

          {/* LEAGUE STANDINGS PREVIEW */}
          <motion.section {...fadeInUp} transition={{ delay: 0.15 }}>
            <SectionHeader title="PREMIER LEAGUE" subtitle={`${seasonLabel} Standings`} />
            {premierLeagueStandings.length > 0 ? (
              <div className="bg-white border border-[#E0E0E0]">
                <table className="w-full data-table">
                  <thead>
                    <tr>
                      <th className="w-8">#</th>
                      <th>CLUB</th>
                      <th className="text-center">P</th>
                      <th className="text-center">GD</th>
                      <th className="text-center">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {premierLeagueStandings.slice(0, 6).map((row) => (
                      <tr key={row.team.id} className="hover:bg-[#F9F9F9] transition-colors">
                        <td className="font-data text-xs text-[#1A1A1A]/50">{row.position}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <img src={row.team.crest || (row.team as any).logo} alt={row.team.name} className="w-5 h-5 object-contain" />
                            <Link href={`/team/${row.team.id}`} className="font-body text-xs font-medium hover:text-[#00FF41] transition-colors">
                              {row.team.name}
                            </Link>
                          </div>
                        </td>
                        <td className="font-data text-xs text-center text-[#1A1A1A]/60">{row.playedGames}</td>
                        <td className="font-data text-xs text-center text-[#1A1A1A]/60">{row.goalDifference > 0 ? '+' : ''}{row.goalDifference}</td>
                        <td className="font-data text-xs font-bold text-center text-[#1A1A1A]">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-3 border-t border-[#E0E0E0]">
                  <Link href="/league/pl" className="font-data text-xs text-[#007AFF] hover:text-[#1A1A1A] transition-colors">VIEW FULL TABLE →</Link>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#E0E0E0] p-6 text-center">
                <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">STANDINGS UNAVAILABLE</p>
                <p className="font-body text-xs text-[#1A1A1A]/30 mt-1">Season data loading or not yet available</p>
              </div>
            )}
          </motion.section>

          {/* COMPETITION QUICK LINKS */}
          <motion.section {...fadeInUp} transition={{ delay: 0.2 }}>
            <SectionHeader title="COMPETITIONS" subtitle="Browse by league" />
            <div className="space-y-2">
              {[
                { code: 'pl', label: 'Premier League', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
                { code: 'cl', label: 'Champions League', flag: '⭐' },
                { code: 'bl1', label: 'Bundesliga', flag: '🇩🇪' },
                { code: 'pd', label: 'La Liga', flag: '🇪🇸' },
                { code: 'sa', label: 'Serie A', flag: '🇮🇹' },
                { code: 'fl1', label: 'Ligue 1', flag: '🇫🇷' },
              ].map((comp) => (
                <Link href={`/league/${comp.code}`} key={comp.code}>
                  <div className="bg-white border border-[#E0E0E0] p-3 flex items-center justify-between hover:border-[#1A1A1A] hover:shadow-sm transition-all group">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{comp.flag}</span>
                      <span className="font-body text-sm font-medium">{comp.label}</span>
                    </div>
                    <span className="font-data text-[10px] text-[#1A1A1A]/40 group-hover:text-[#00FF41] transition-colors tracking-widest">VIEW →</span>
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
