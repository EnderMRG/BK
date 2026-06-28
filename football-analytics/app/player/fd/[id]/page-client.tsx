'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowLeft, Calendar, MapPin, Flag, Briefcase, ChevronRight } from 'lucide-react'
import { SectionHeader } from '@/components/common'

interface FDMatch {
  id: string
  utcDate: string
  status: string
  competition: { id: string; name: string; logo?: string }
  homeTeam: { id: string; name: string; crest?: string }
  awayTeam: { id: string; name: string; crest?: string }
  score: { winner: string | null; fullTime: { home: number | null; away: number | null } }
}

interface FDPerson {
  id: number
  name: string
  firstName?: string | null
  lastName?: string | null
  dateOfBirth?: string | null
  nationality?: string | null
  section?: string | null
  position?: string | null
  shirtNumber?: number | null
  currentTeam?: {
    id: number
    name: string
    shortName: string
    tla: string
    crest: string
    contract?: { start: string; until: string } | null
  } | null
}

interface FDPlayerPageClientProps {
  person: FDPerson
  recentMatches: FDMatch[]
}

const POSITION_COLORS: Record<string, string> = {
  Goalkeeper: '#FFD700',
  Defence: '#007AFF',
  Midfield: '#00FF41',
  Offence: '#FF4141',
}

function calcAge(dob: string | null | undefined) {
  if (!dob) return null
  const diff = Date.now() - new Date(dob).getTime()
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))
}

export default function FDPlayerPageClient({ person, recentMatches }: FDPlayerPageClientProps) {
  const age = calcAge(person.dateOfBirth)
  const posColor = POSITION_COLORS[person.position ?? ''] ?? '#E0E0E0'
  const initials = person.name.split(' ').map(n => n[0]).join('').slice(0, 2)

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* Back */}
      {person.currentTeam && (
        <Link href={`/team/${person.currentTeam.id}`} className="inline-flex items-center gap-2 font-data text-xs text-[#1A1A1A]/50 hover:text-[#1A1A1A] transition-colors mb-6 tracking-widest">
          <ArrowLeft className="w-3 h-3" /> BACK TO {person.currentTeam.name.toUpperCase()}
        </Link>
      )}

      {/* HERO */}
      <motion.section
        className="p-8 mb-8 relative overflow-hidden border border-[#E0E0E0]/10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(26, 26, 26, 0.95) 40%, rgba(26, 26, 26, 0.4) 100%), url(/stadium_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#00FF41]/5 to-transparent pointer-events-none" />
        <div className="flex items-start gap-6 relative z-10">
          {/* Avatar */}
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center shrink-0 border-2"
            style={{ backgroundColor: posColor + '20', borderColor: posColor }}
          >
            <span className="font-headline text-3xl" style={{ color: posColor }}>{initials}</span>
          </div>

          <div className="flex-1">
            {person.position && (
              <span
                className="font-data text-[10px] tracking-widest px-2 py-1 mb-3 inline-block font-bold"
                style={{ backgroundColor: posColor + '20', color: posColor }}
              >
                {person.position.toUpperCase()}
              </span>
            )}
            <h1 className="font-headline text-4xl md:text-6xl text-white tracking-wide">{person.name}</h1>
            <div className="flex flex-wrap gap-4 mt-3 text-[#E0E0E0]/60 font-data text-xs">
              {person.nationality && (
                <span className="flex items-center gap-1"><Flag className="w-3 h-3" />{person.nationality}</span>
              )}
              {age && (
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{age} years old</span>
              )}
              {person.dateOfBirth && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(person.dateOfBirth).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              )}
              {person.shirtNumber && (
                <span className="flex items-center gap-1 text-[#00FF41]">#{person.shirtNumber}</span>
              )}
            </div>
            {/* Current team */}
            {person.currentTeam && (
              <Link href={`/team/${person.currentTeam.id}`} className="inline-flex items-center gap-2 mt-4 group">
                <img src={person.currentTeam.crest} alt={person.currentTeam.name} className="w-6 h-6 object-contain" />
                <span className="font-headline text-sm text-[#E0E0E0] tracking-wide group-hover:text-[#00FF41] transition-colors">
                  {person.currentTeam.name}
                </span>
                {person.currentTeam.contract && (
                  <span className="font-data text-[10px] text-[#E0E0E0]/40">
                    · Contract until {person.currentTeam.contract.until?.slice(0, 4)}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">

          {/* RECENT MATCHES */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="p-5 border-b border-[#E0E0E0]">
              <SectionHeader title="RECENT MATCHES" subtitle="Last 10 appearances" />
            </div>
            {recentMatches.length > 0 ? (
              <div>
                {recentMatches.map((match, i) => {
                  const home = match.homeTeam
                  const away = match.awayTeam
                  return (
                    <motion.div
                      key={match.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.04 }}
                    >
                      <Link href={`/match/fd/${match.id}`}>
                        <div className="flex items-center gap-3 p-4 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors group">
                          {/* Competition */}
                          <span className="font-data text-[10px] text-[#1A1A1A]/40 w-20 truncate hidden sm:block">
                            {match.competition.name}
                          </span>
                          {/* Date */}
                          <span className="font-data text-[10px] text-[#1A1A1A]/40 w-16 shrink-0" suppressHydrationWarning>
                            {new Date(match.utcDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                          {/* Match */}
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            {home.crest && <img src={home.crest} alt={home.name} className="w-5 h-5 object-contain shrink-0" />}
                            <span className="font-body text-sm truncate">{home.name}</span>
                          </div>
                          {/* Score */}
                          <div className="text-center shrink-0 px-3">
                            {match.status === 'FINISHED' ? (
                              <span className="font-data text-sm font-bold">
                                {match.score.fullTime.home ?? 0} – {match.score.fullTime.away ?? 0}
                              </span>
                            ) : (
                              <span className="font-data text-xs text-[#1A1A1A]/30">VS</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                            <span className="font-body text-sm truncate text-right">{away.name}</span>
                            {away.crest && <img src={away.crest} alt={away.name} className="w-5 h-5 object-contain shrink-0" />}
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#E0E0E0] group-hover:text-[#00FF41] transition-colors shrink-0" />
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="font-data text-xs text-[#1A1A1A]/40 tracking-widest">NO RECENT MATCH DATA</p>
              </div>
            )}
          </motion.section>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">

          {/* BIO */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <SectionHeader title="PLAYER PROFILE" />
            <div className="space-y-3 mt-3">
              {[
                { label: 'Full Name', value: person.name },
                { label: 'Position', value: person.position },
                { label: 'Nationality', value: person.nationality },
                { label: 'Date of Birth', value: person.dateOfBirth ? new Date(person.dateOfBirth).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' }) : null },
                { label: 'Age', value: age ? `${age} years` : null },
                { label: 'Shirt Number', value: person.shirtNumber ? `#${person.shirtNumber}` : null },
                { label: 'Section', value: person.section },
              ].filter(r => r.value).map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-[#E0E0E0] last:border-0">
                  <span className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest">{label}</span>
                  <span className="font-body text-xs font-medium">{value}</span>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Current Club */}
          {person.currentTeam && (
            <motion.section
              className="bg-[#1A1A1A] border border-[#E0E0E0]/10 p-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="font-data text-[10px] text-[#00FF41] tracking-widest mb-4">CURRENT CLUB</div>
              <Link href={`/team/${person.currentTeam.id}`} className="flex items-center gap-4 group">
                <img src={person.currentTeam.crest} alt={person.currentTeam.name} className="w-16 h-16 object-contain" />
                <div>
                  <div className="font-headline text-2xl text-white tracking-wide group-hover:text-[#00FF41] transition-colors">
                    {person.currentTeam.name}
                  </div>
                  <div className="font-data text-xs text-[#E0E0E0]/40 mt-1">{person.currentTeam.tla}</div>
                  {person.currentTeam.contract && (
                    <div className="font-data text-xs text-[#E0E0E0]/40 mt-1 flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />
                      Contract: {person.currentTeam.contract.start?.slice(0, 4)} – {person.currentTeam.contract.until?.slice(0, 4)}
                    </div>
                  )}
                </div>
              </Link>
            </motion.section>
          )}

          {/* Compare CTA */}
          <motion.div
            className="border border-[#E0E0E0] p-5 bg-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h3 className="font-headline text-lg tracking-wider mb-2">COMPARE PLAYERS</h3>
            <p className="font-body text-xs text-[#1A1A1A]/50 mb-4">Compare {person.name} head-to-head with another player.</p>
            <Link
              href="/compare/players"
              className="block w-full text-center bg-[#1A1A1A] text-[#00FF41] py-2.5 font-headline tracking-widest text-sm hover:bg-[#00FF41] hover:text-[#1A1A1A] transition-colors"
            >
              GO TO COMPARISON
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
