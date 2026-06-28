'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Search, MapPin, Trophy, Users, Calendar, Clock, ChevronRight, Shirt, Star } from 'lucide-react'
import { SectionHeader } from '@/components/common'

interface SquadMember {
  id: number
  name: string
  position: string
  dateOfBirth?: string | null
  nationality?: string | null
  marketValue?: number | null
  contract?: { start: string; until: string } | null
}

interface MatchRef {
  id: string
  utcDate: string
  status: string
  competition: { id: string; name: string; logo?: string }
  homeTeam: { id: string; name: string; crest?: string }
  awayTeam: { id: string; name: string; crest?: string }
  score: { winner: string | null; fullTime: { home: number | null; away: number | null } }
}

interface TeamPageClientProps {
  teamDetails: {
    id: string
    name: string
    shortName?: string
    tla?: string
    crest?: string
    country?: string
    founded?: number
    clubColors?: string
    venueName?: string
    website?: string
    address?: string
    runningCompetitions?: Array<{ id: number; name: string; code: string; type: string; emblem: string }>
    squad?: SquadMember[]
  }
  recentResults: MatchRef[]
  upcomingFixtures: MatchRef[]
}

const POSITION_ORDER = ['Goalkeeper', 'Defence', 'Midfield', 'Offence', 'Coaching']
const POSITION_COLORS: Record<string, string> = {
  Goalkeeper: '#FFD700',
  Defence: '#007AFF',
  Midfield: '#00FF41',
  Offence: '#FF4141',
  Coaching: '#E0E0E0',
}

function calcAge(dob: string | null | undefined) {
  if (!dob) return null
  const diff = Date.now() - new Date(dob).getTime()
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))
}

function MatchRow({ match, teamId }: { match: MatchRef; teamId: string }) {
  const isHome = match.homeTeam.id === teamId
  const opponent = isHome ? match.awayTeam : match.homeTeam
  const myScore = isHome ? match.score.fullTime.home : match.score.fullTime.away
  const oppScore = isHome ? match.score.fullTime.away : match.score.fullTime.home
  const isFinished = match.status === 'FINISHED'

  let result = null
  if (isFinished && match.score.winner) {
    if (match.score.winner === 'DRAW') result = 'D'
    else if ((match.score.winner === 'HOME_TEAM') === isHome) result = 'W'
    else result = 'L'
  }

  const resultColor = result === 'W' ? '#00B341' : result === 'L' ? '#FF4141' : '#E0E0E0'

  return (
    <Link href={`/match/fd/${match.id}`}>
      <div className="flex items-center gap-3 p-3 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors group">
        {result && (
          <span className="font-data text-xs font-bold w-5 text-center" style={{ color: resultColor }}>{result}</span>
        )}
        {!result && <Clock className="w-3 h-3 text-[#1A1A1A]/30 shrink-0" />}
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {opponent.crest && <img src={opponent.crest} alt={opponent.name} className="w-5 h-5 object-contain shrink-0" />}
          <span className="font-body text-xs truncate">{isHome ? 'vs' : '@'} {opponent.name}</span>
        </div>
        {isFinished ? (
          <span className="font-data text-sm font-bold shrink-0">{myScore ?? 0}–{oppScore ?? 0}</span>
        ) : (
          <span className="font-data text-xs text-[#1A1A1A]/40 shrink-0" suppressHydrationWarning>
            {new Date(match.utcDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </span>
        )}
        <span className="font-data text-[10px] text-[#1A1A1A]/30 hidden sm:block truncate max-w-[80px]">{match.competition.name}</span>
        <ChevronRight className="w-3 h-3 text-[#1A1A1A]/20 group-hover:text-[#00FF41] transition-colors shrink-0" />
      </div>
    </Link>
  )
}

export default function TeamPageClient({ teamDetails: team, recentResults, upcomingFixtures }: TeamPageClientProps) {
  const [squadQuery, setSquadQuery] = useState('')
  const [positionFilter, setPositionFilter] = useState<string>('All')
  const [activeTab, setActiveTab] = useState<'results' | 'fixtures'>('results')

  const squad: SquadMember[] = (team as any).squad ?? []

  const positions = useMemo(() => {
    const seen = new Set<string>()
    squad.forEach(p => seen.add(p.position ?? 'Unknown'))
    return ['All', ...POSITION_ORDER.filter(p => seen.has(p))]
  }, [squad])

  const filteredSquad = useMemo(() => {
    const q = squadQuery.toLowerCase()
    return squad.filter(p => {
      const matchesQ = !q || p.name.toLowerCase().includes(q) || (p.nationality?.toLowerCase().includes(q) ?? false)
      const matchesPos = positionFilter === 'All' || p.position === positionFilter
      return matchesQ && matchesPos
    }).sort((a, b) => {
      const ai = POSITION_ORDER.indexOf(a.position ?? '')
      const bi = POSITION_ORDER.indexOf(b.position ?? '')
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })
  }, [squad, squadQuery, positionFilter])

  // Build a "formation" lineup — group GK/DEF/MID/FWD (first 11 by position order)
  const lineup = useMemo(() => {
    const groups: Record<string, SquadMember[]> = {}
    filteredSquad.slice(0, 30).forEach(p => {
      const pos = p.position ?? 'Unknown'
      if (!groups[pos]) groups[pos] = []
      if (groups[pos].length < 4) groups[pos].push(p)
    })
    return groups
  }, [filteredSquad])

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* ===== CLUB HEADER ===== */}
      <motion.section
        className="p-8 mb-8 relative overflow-hidden border border-[#E0E0E0]/10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(26, 26, 26, 0.95) 40%, rgba(26, 26, 26, 0.4) 100%), url(/pitch_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#00FF41]/5 to-transparent pointer-events-none" />
        <div className="flex items-start gap-6 relative z-10">
          {team.crest ? (
            <img src={team.crest} alt={team.name} className="w-24 h-24 object-contain" />
          ) : (
            <div className="w-24 h-24 bg-[#111111] border border-[#00FF41]/20 flex items-center justify-center">
              <span className="font-headline text-3xl text-[#00FF41]">{team.tla || team.name[0]}</span>
            </div>
          )}
          <div className="flex-1">
            {team.country && <div className="font-data text-xs text-[#00FF41] tracking-widest mb-2">{team.country}</div>}
            <h1 className="font-headline text-4xl md:text-6xl text-white tracking-wide">{team.name}</h1>
            <div className="flex flex-wrap gap-4 mt-3 text-[#E0E0E0]/60 font-data text-xs">
              {team.venueName && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{team.venueName}</span>}
              {team.founded && <span className="flex items-center gap-1"><Trophy className="w-3 h-3" />Est. {team.founded}</span>}
              {team.clubColors && <span className="flex items-center gap-1"><Star className="w-3 h-3" />{team.clubColors}</span>}
              {squad.length > 0 && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{squad.length} players</span>}
            </div>
            {/* Running competitions */}
            {team.runningCompetitions && team.runningCompetitions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {team.runningCompetitions.slice(0, 4).map((c) => (
                  <Link key={c.id} href={`/league/${c.code?.toLowerCase() || c.id}`}>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 transition-colors px-3 py-1 text-[#E0E0E0] font-data text-[10px] tracking-widest">
                      {c.emblem && <img src={c.emblem} alt={c.name} className="w-4 h-4 object-contain" />}
                      {c.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">

          {/* SQUAD — with search */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="p-5 border-b border-[#E0E0E0]">
              <SectionHeader title="SQUAD" subtitle={`${squad.length} registered players`} />
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1A1A1A]/30" />
                  <input
                    type="text"
                    placeholder="Search players..."
                    value={squadQuery}
                    onChange={e => setSquadQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-[#E0E0E0] font-data text-xs text-[#1A1A1A] focus:border-[#1A1A1A] outline-none tracking-wider"
                  />
                </div>
                {/* Position filter */}
                <div className="flex gap-1 flex-wrap">
                  {positions.map(pos => (
                    <button
                      key={pos}
                      onClick={() => setPositionFilter(pos)}
                      className={`font-data text-[10px] tracking-widest px-3 py-2 border transition-colors ${
                        positionFilter === pos
                          ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                          : 'bg-white text-[#1A1A1A]/60 border-[#E0E0E0] hover:border-[#1A1A1A]'
                      }`}
                      style={positionFilter === pos ? {} : {}}
                    >
                      {pos === 'Goalkeeper' ? 'GK' : pos === 'Defence' ? 'DEF' : pos === 'Midfield' ? 'MID' : pos === 'Offence' ? 'FWD' : pos}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Squad table */}
            <div className="overflow-x-auto">
              {filteredSquad.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-[#F9F9F9]">
                    <tr>
                      <th className="text-left p-3 font-data text-[10px] tracking-widest text-[#1A1A1A]/40 w-8">POS</th>
                      <th className="text-left p-3 font-data text-[10px] tracking-widest text-[#1A1A1A]/40">PLAYER</th>
                      <th className="text-center p-3 font-data text-[10px] tracking-widest text-[#1A1A1A]/40">AGE</th>
                      <th className="text-left p-3 font-data text-[10px] tracking-widest text-[#1A1A1A]/40">NATIONALITY</th>
                      <th className="text-left p-3 font-data text-[10px] tracking-widest text-[#1A1A1A]/40 hidden md:table-cell">CONTRACT</th>
                      <th className="p-3 w-8"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {filteredSquad.map((player, i) => {
                        const age = calcAge(player.dateOfBirth)
                        const posColor = POSITION_COLORS[player.position ?? ''] ?? '#E0E0E0'
                        return (
                          <motion.tr
                            key={player.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: i * 0.02 }}
                            className="border-b border-[#E0E0E0] hover:bg-[#F9F9F9] transition-colors group"
                          >
                            <td className="p-3">
                              <span
                                className="font-data text-[10px] font-bold px-1.5 py-0.5"
                                style={{ color: posColor, backgroundColor: posColor + '15' }}
                              >
                                {player.position === 'Goalkeeper' ? 'GK'
                                  : player.position === 'Defence' ? 'DEF'
                                  : player.position === 'Midfield' ? 'MID'
                                  : player.position === 'Offence' ? 'FWD'
                                  : player.position ?? '—'}
                              </span>
                            </td>
                            <td className="p-3">
                              <Link href={`/player/fd/${player.id}`} className="flex items-center gap-2 group/link">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-headline"
                                  style={{ backgroundColor: posColor + '20', color: posColor }}>
                                  {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <span className="font-body text-sm font-medium group-hover/link:text-[#00FF41] transition-colors">
                                  {player.name}
                                </span>
                              </Link>
                            </td>
                            <td className="p-3 text-center font-data text-xs text-[#1A1A1A]/60">
                              {age ?? '—'}
                            </td>
                            <td className="p-3 font-data text-xs text-[#1A1A1A]/60">
                              {player.nationality ?? '—'}
                            </td>
                            <td className="p-3 font-data text-xs text-[#1A1A1A]/40 hidden md:table-cell">
                              {player.contract ? `Until ${player.contract.until?.slice(0, 4)}` : '—'}
                            </td>
                            <td className="p-3">
                              <Link href={`/player/fd/${player.id}`}>
                                <ChevronRight className="w-4 h-4 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors" />
                              </Link>
                            </td>
                          </motion.tr>
                        )
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              ) : (
                <div className="py-12 text-center">
                  <Shirt className="w-8 h-8 text-[#E0E0E0] mx-auto mb-3" />
                  <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">
                    {squad.length === 0 ? 'NO SQUAD DATA AVAILABLE' : 'NO PLAYERS MATCH YOUR SEARCH'}
                  </p>
                </div>
              )}
            </div>
          </motion.section>

          {/* LINEUP VIEW — positional display */}
          {squad.length > 0 && (
            <motion.section
              className="bg-white border border-[#E0E0E0] p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <SectionHeader title="SQUAD BY POSITION" subtitle="Current registered squad" />
              <div className="space-y-6 mt-4">
                {POSITION_ORDER.filter(pos => lineup[pos]?.length > 0).map(pos => (
                  <div key={pos}>
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="font-data text-[10px] tracking-widest px-2 py-1 font-bold"
                        style={{ backgroundColor: POSITION_COLORS[pos] + '20', color: POSITION_COLORS[pos] }}
                      >
                        {pos === 'Goalkeeper' ? 'GOALKEEPERS'
                          : pos === 'Defence' ? 'DEFENDERS'
                          : pos === 'Midfield' ? 'MIDFIELDERS'
                          : pos === 'Offence' ? 'FORWARDS'
                          : pos.toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {(squad.filter(p => p.position === pos) ?? []).map(player => (
                        <Link key={player.id} href={`/player/fd/${player.id}`}>
                          <div className="border border-[#E0E0E0] p-3 hover:border-[#00FF41] transition-all group cursor-pointer">
                            <div className="flex items-center gap-2 mb-1">
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-headline shrink-0"
                                style={{ backgroundColor: POSITION_COLORS[pos] + '20', color: POSITION_COLORS[pos] }}
                              >
                                {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-body text-xs font-semibold truncate group-hover:text-[#00FF41] transition-colors">
                                  {player.name}
                                </div>
                                <div className="font-data text-[10px] text-[#1A1A1A]/40">{player.nationality ?? ''}</div>
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">

          {/* RESULTS / FIXTURES TABS */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex border-b border-[#E0E0E0]">
              {(['results', 'fixtures'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 font-data text-[10px] tracking-widest py-3 transition-colors ${
                    activeTab === tab
                      ? 'bg-[#1A1A1A] text-[#00FF41]'
                      : 'text-[#1A1A1A]/60 hover:bg-[#F9F9F9]'
                  }`}
                >
                  {tab === 'results' ? 'RECENT RESULTS' : 'UPCOMING'}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === 'results' ? (
                  recentResults.length > 0 ? (
                    recentResults.map(m => <MatchRow key={m.id} match={m} teamId={team.id} />)
                  ) : (
                    <div className="py-8 text-center">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO RECENT RESULTS</p>
                    </div>
                  )
                ) : (
                  upcomingFixtures.length > 0 ? (
                    upcomingFixtures.map(m => <MatchRow key={m.id} match={m} teamId={team.id} />)
                  ) : (
                    <div className="py-8 text-center">
                      <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO UPCOMING FIXTURES</p>
                    </div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          </motion.section>

          {/* CLUB INFO */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <SectionHeader title="CLUB INFO" />
            <div className="space-y-3 mt-3">
              {[
                { label: 'Full Name', value: team.name },
                { label: 'Short Name', value: team.shortName },
                { label: 'TLA', value: team.tla },
                { label: 'Country', value: team.country },
                { label: 'Founded', value: team.founded ? String(team.founded) : null },
                { label: 'Colors', value: team.clubColors },
                { label: 'Stadium', value: team.venueName },
                { label: 'Website', value: team.website ? (
                  <a href={team.website} target="_blank" rel="noopener noreferrer" className="text-[#007AFF] hover:underline truncate block">
                    {team.website.replace(/^https?:\/\//, '')}
                  </a>
                ) : null },
              ].filter(r => r.value).map(({ label, value }) => (
                <div key={label} className="flex justify-between items-start gap-3 py-2 border-b border-[#E0E0E0] last:border-0">
                  <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest shrink-0">{label}</span>
                  {typeof value === 'string' ? (
                    <span className="font-body text-xs font-medium text-right">{value}</span>
                  ) : value}
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
