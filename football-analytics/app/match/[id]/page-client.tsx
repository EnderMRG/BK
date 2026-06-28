'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, MapPin, User } from 'lucide-react'
import { LiveBadge, StatBar, SectionHeader } from '@/components/common'
import { MomentumGraph, PossessionChart } from '@/components/charts'
import FootballPitch from '@/components/lineup/FootballPitch'
import type { NormalizedMatch, NormalizedMatchStatistic, NormalizedLineup } from '@/types/api'

const momentumData: any[] = []; // disabled for real API for now
const headToHead: any = { homeWins: 0, draws: 0, awayWins: 0, recentMeetings: [] }; // disabled for now
const matchEvents: any[] = []; // disabled for now, events array not fetched yet

const eventIcons: Record<string, string> = {
  GOAL: '⚽',
  YELLOW_CARD: '🟨',
  RED_CARD: '🟥',
  SUBSTITUTION: '🔄',
  VAR: '📺',
}

interface MatchPageClientProps {
  match: NormalizedMatch;
  stats: NormalizedMatchStatistic[];
  lineups: NormalizedLineup[];
}

export default function MatchPageClient({ match, stats, lineups }: MatchPageClientProps) {
  // Extract simple possession logic from stats array
  const homeStatsArr = stats.find(s => s.team.id === match.homeTeam.id)?.statistics || [];
  const awayStatsArr = stats.find(s => s.team.id === match.awayTeam.id)?.statistics || [];
  
  const homeStats = Object.fromEntries(homeStatsArr.map((s: any) => [s.type, s.value])) as any;
  const awayStats = Object.fromEntries(awayStatsArr.map((s: any) => [s.type, s.value])) as any;

  const possessionHome = parseInt(homeStats["Ball Possession"]?.toString() || "50");
  const possessionAway = parseInt(awayStats["Ball Possession"]?.toString() || "50");

  const homeLineup = lineups.find(l => l.team.id === match.homeTeam.id);

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* ===== MATCH HEADER ===== */}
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
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-6 text-[#E0E0E0]/50 font-data text-xs">
          <span>{match.competition.name}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{match.venue || "TBD"}</span>
          <span className="flex items-center gap-1"><User className="w-3 h-3" />Ref: {match.referee || "TBD"}</span>
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(match.utcDate).toLocaleDateString()}</span>
          <div className="ml-auto"><LiveBadge status={match.status} minute={0} /></div>
        </div>

        {/* LIVE SCOREBOARD */}
        <div className="flex items-center justify-center gap-8 md:gap-16">
          <div className="flex items-center gap-4 text-right">
            <div>
              <div className="font-headline text-3xl md:text-5xl text-white tracking-wider">{match.homeTeam.name}</div>
            </div>
            <img src={match.homeTeam.crest || match.homeTeam.logo} alt={match.homeTeam.name} className="w-16 h-16 object-contain" />
          </div>

          <div className="text-center">
            <div className="font-data text-5xl md:text-7xl font-bold text-[#00FF41] tracking-widest">
              {match.score.fullTime.home ?? "-"}<span className="text-[#E0E0E0]/30 mx-2">–</span>{match.score.fullTime.away ?? "-"}
            </div>
            {["IN_PLAY", "PAUSED"].includes(match.status) && (
              <div className="font-data text-sm text-[#00FF41] mt-2 animate-[livePulse_1.5s_ease-in-out_infinite]">
                LIVE
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 text-left">
            <img src={match.awayTeam.crest || match.awayTeam.logo} alt={match.awayTeam.name} className="w-16 h-16 object-contain" />
            <div>
              <div className="font-headline text-3xl md:text-5xl text-white tracking-wider">{match.awayTeam.name}</div>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* ===== MAIN CONTENT ===== */}
        <div className="xl:col-span-8 space-y-6">

          {/* MATCH STATISTICS */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <SectionHeader title="MATCH STATISTICS" />
            <div className="space-y-4">
              <StatBar label="POSSESSION" homeValue={possessionHome} awayValue={possessionAway} suffix="%" delay={0} />
              <StatBar label="TOTAL SHOTS" homeValue={parseInt(homeStats["Total Shots"]?.toString() || "0")} awayValue={parseInt(awayStats["Total Shots"]?.toString() || "0")} delay={0.1} />
              <StatBar label="SHOTS ON TARGET" homeValue={parseInt(homeStats["Shots on Goal"]?.toString() || "0")} awayValue={parseInt(awayStats["Shots on Goal"]?.toString() || "0")} delay={0.15} />
              <StatBar label="CORNERS" homeValue={parseInt(homeStats["Corner Kicks"]?.toString() || "0")} awayValue={parseInt(awayStats["Corner Kicks"]?.toString() || "0")} delay={0.2} />
              <StatBar label="FOULS" homeValue={parseInt(homeStats["Fouls"]?.toString() || "0")} awayValue={parseInt(awayStats["Fouls"]?.toString() || "0")} delay={0.25} />
              <StatBar label="OFFSIDES" homeValue={parseInt(homeStats["Offsides"]?.toString() || "0")} awayValue={parseInt(awayStats["Offsides"]?.toString() || "0")} delay={0.3} />
              <StatBar label="PASS ACCURACY" homeValue={parseInt(homeStats["Passes %"]?.toString() || "0")} awayValue={parseInt(awayStats["Passes %"]?.toString() || "0")} suffix="%" delay={0.35} />
              <StatBar label="SAVES" homeValue={parseInt(homeStats["Goalkeeper Saves"]?.toString() || "0")} awayValue={parseInt(awayStats["Goalkeeper Saves"]?.toString() || "0")} delay={0.4} />
            </div>
          </motion.section>

          {/* MATCH CHARTS */}
          <motion.section
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="bg-white border border-[#E0E0E0] p-6">
              <SectionHeader title="MOMENTUM GRAPH" />
              <MomentumGraph data={momentumData} />
            </div>
            <div className="bg-white border border-[#E0E0E0] p-6">
              <SectionHeader title="POSSESSION" />
              <PossessionChart
                home={possessionHome}
                away={possessionAway}
                homeName={match.homeTeam.name}
                awayName={match.awayTeam.name}
              />
            </div>
          </motion.section>

          {/* LINEUPS — TACTICAL PITCH */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            {homeLineup && (
              <>
                <SectionHeader
                  title="TACTICAL LINEUPS"
                  subtitle={`${match.homeTeam.name} (${homeLineup.formation})  ·  Coach: ${homeLineup.coach?.name || 'TBD'}`}
                />
                <FootballPitch
                  homeLineup={homeLineup as any}
                  homeTeamName={match.homeTeam.name}
                  awayTeamName={match.awayTeam.name}
                />
              </>
            )}
          </motion.section>
        </div>

        {/* ===== SIDEBAR ===== */}
        <div className="xl:col-span-4 space-y-6">

          {/* MATCH TIMELINE */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <SectionHeader title="MATCH TIMELINE" />
            <div className="relative">
              <div className="absolute left-8 top-0 bottom-0 w-px bg-[#E0E0E0]" />
              <div className="space-y-3">
                {matchEvents.map((event) => (
                  <div key={event.id} className={`flex items-start gap-3 ${event.team === 'away' ? 'flex-row-reverse' : ''}`}>
                    <div className="relative z-10 flex items-center justify-center w-8 h-8 bg-white border border-[#E0E0E0]">
                      <span className="text-sm">{eventIcons[event.type]}</span>
                    </div>
                    <div className={`flex-1 pb-2 ${event.team === 'away' ? 'text-right' : ''}`}>
                      <div className="font-body text-sm font-medium">{event.player}</div>
                      {event.detail && <div className="font-data text-xs text-[#1A1A1A]/50">{event.detail}</div>}
                    </div>
                    <div className="font-data text-xs font-bold text-[#00FF41] w-10 pt-1 shrink-0">{event.minute}'</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* HEAD TO HEAD */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <SectionHeader title="HEAD TO HEAD" />
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { label: 'HOME WINS', value: headToHead.homeWins, color: '#00FF41' },
                { label: 'DRAWS', value: headToHead.draws, color: '#E0E0E0' },
                { label: 'AWAY WINS', value: headToHead.awayWins, color: '#007AFF' },
              ].map(({ label, value, color }) => (
                <div key={label} className="text-center p-3 bg-[#F9F9F9] border border-[#E0E0E0]">
                  <div className="font-headline text-3xl" style={{ color }}>{value}</div>
                  <div className="font-data text-xs text-[#1A1A1A]/50 mt-1">{label}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {headToHead.recentMeetings.map((meeting: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-[#E0E0E0] text-xs font-data">
                  <span className="text-[#1A1A1A]/50">{meeting.date}</span>
                  <span className="font-body text-xs">{meeting.homeTeam}</span>
                  <span className="font-bold text-[#1A1A1A]">{meeting.score}</span>
                  <span className="font-body text-xs">{meeting.awayTeam}</span>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
