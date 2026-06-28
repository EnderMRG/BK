'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { SectionHeader } from '@/components/common'
import { GoalsBarChart, CompareBarChart } from '@/components/charts'

const teams: any[] = [];
const players: any[] = [];
const teamStats: any = {};
const playerStats: any = {};
const topScorers: any[] = [];
const topAssists: any[] = [];
const premierLeagueStandings: any[] = [];
const goalsDistribution: any[] = [];

const teamRankings = Object.entries(teamStats).map(([id, stats]: [string, any]) => ({
  id,
  team: teams.find(t => t.id === id),
  wins: stats?.wins || 0,
  goals: stats?.goalsScored || 0,
  possession: stats?.possession || 0,
  passAccuracy: stats?.passAccuracy || 0,
  cleanSheets: stats?.cleanSheets || 0,
})).filter(r => r.team)

const possessionData = teamRankings.map(r => ({
  metric: r.team?.shortName || '',
  teamA: r.possession,
  teamB: 100 - r.possession,
}))

const compareData = teamRankings.map(r => ({
  metric: r.team!.shortName,
  teamA: r.goals,
  teamB: r.cleanSheets * 4,
}))

export default function StatisticsPage() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* HEADER */}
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
        <h1 className="font-headline text-5xl text-white tracking-wide mb-2">STATISTICS DASHBOARD</h1>
        <p className="font-body text-[#E0E0E0]/50 text-sm">Central analytics hub — League, Team, and Player rankings</p>
      </motion.section>

      {/* LEAGUE STATS OVERVIEW */}
      <motion.section
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {[
          { label: 'TOTAL GOALS', value: '892', color: '#00FF41' },
          { label: 'TOTAL MATCHES', value: '192', color: '#1A1A1A' },
          { label: 'AVG GOALS/MATCH', value: '2.84', color: '#007AFF' },
          { label: 'TEAMS', value: '20', color: '#1A1A1A' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-[#1A1A1A] p-6 text-center border border-[#E0E0E0]/10">
            <div className="font-headline text-4xl" style={{ color }}>{value}</div>
            <div className="font-data text-xs text-[#E0E0E0]/40 tracking-widest mt-2">{label}</div>
          </div>
        ))}
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-8">

          {/* TEAM RANKINGS */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="p-6 border-b border-[#E0E0E0]">
              <SectionHeader title="TEAM RANKINGS" subtitle="All teams by key metrics" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>TEAM</th>
                    <th className="text-center">WINS</th>
                    <th className="text-center">GOALS</th>
                    <th className="text-center">POSS%</th>
                    <th className="text-center">PASS%</th>
                    <th className="text-center">CLEAN</th>
                  </tr>
                </thead>
                <tbody>
                  {teamRankings.sort((a, b) => b.wins - a.wins).map((row, i) => (
                    <tr key={row.id}>
                      <td className="font-data text-xs text-[#1A1A1A]/40">{i + 1}</td>
                      <td>
                        <Link href={`/team/${row.id}`} className="flex items-center gap-2 group">
                          <span>{row.team!.logo}</span>
                          <span className="font-body text-sm font-medium group-hover:text-[#00FF41] transition-colors">{row.team!.name}</span>
                        </Link>
                      </td>
                      <td className="text-center font-bold text-[#00FF41]">{row.wins}</td>
                      <td className="text-center">{row.goals}</td>
                      <td className="text-center">{row.possession}%</td>
                      <td className="text-center">{row.passAccuracy}%</td>
                      <td className="text-center">{row.cleanSheets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.section>

          {/* GOAL DISTRIBUTION */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionHeader title="GOALS DISTRIBUTION" subtitle="Goals scored by time period" />
            <GoalsBarChart data={goalsDistribution} />
          </motion.div>

          {/* HOME VS AWAY */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <SectionHeader title="FORM RANKINGS" subtitle="Based on last 5 matches" />
            <div className="space-y-2">
              {premierLeagueStandings.map((row: any) => (
                <div key={row.team.id} className="flex items-center gap-4 p-3 border border-[#E0E0E0] hover:bg-[#F9F9F9] transition-colors">
                  <span className="font-data text-xs font-bold text-[#1A1A1A]/30 w-5">{row.position}</span>
                  <Link href={`/team/${row.team.id}`} className="flex items-center gap-2 flex-1 group">
                    <span>{row.team.logo}</span>
                    <span className="font-body text-sm group-hover:text-[#00FF41] transition-colors">{row.team.name}</span>
                  </Link>
                  <div className="flex gap-1">
                    {row?.form?.map((f: any, i: number) => (
                      <span key={i} className={`inline-flex items-center justify-center w-5 h-5 font-data text-[10px] font-bold ${
                        f === 'W' ? 'bg-[#00FF41] text-[#1A1A1A]' :
                        f === 'D' ? 'bg-[#E0E0E0] text-[#1A1A1A]' :
                        'bg-[#1A1A1A] text-white'
                      }`}>{f}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">

          {/* PLAYER RANKINGS */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="p-5 border-b border-[#E0E0E0]">
              <SectionHeader title="TOP SCORERS" />
            </div>
            {topScorers.map((s: any) => (
              <Link href={`/player/${s.player.id}`} key={s.player.id}>
                <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors">
                  <span className="font-data text-xs font-bold text-[#1A1A1A]/30 w-5">{s.rank}</span>
                  <div className="flex-1">
                    <div className="font-body text-sm font-semibold">{s.player.name}</div>
                    <div className="font-data text-xs text-[#1A1A1A]/40">{s.player.club}</div>
                  </div>
                  <div className="font-headline text-2xl text-[#00FF41]">{s.goals}</div>
                </div>
              </Link>
            ))}
          </motion.section>

          {/* TOP ASSISTS */}
          <motion.section
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="p-5 border-b border-[#E0E0E0]">
              <SectionHeader title="TOP ASSISTS" />
            </div>
            {topAssists.map((a: any) => (
              <Link href={`/player/${a.player.id}`} key={a.player.id}>
                <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#E0E0E0] last:border-0 hover:bg-[#F9F9F9] transition-colors">
                  <span className="font-data text-xs font-bold text-[#1A1A1A]/30 w-5">{a.rank}</span>
                  <div className="flex-1">
                    <div className="font-body text-sm font-semibold">{a.player.name}</div>
                    <div className="font-data text-xs text-[#1A1A1A]/40">{a.player.club}</div>
                  </div>
                  <div className="font-headline text-2xl text-[#007AFF]">{a.assists}</div>
                </div>
              </Link>
            ))}
          </motion.section>

          {/* POSSESSION RANKINGS */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <SectionHeader title="POSSESSION RANKINGS" />
            <div className="space-y-3">
              {teamRankings.sort((a, b) => b.possession - a.possession).map((row, i) => (
                <div key={row.id} className="flex items-center gap-3">
                  <span className="font-data text-xs text-[#1A1A1A]/30 w-4">{i + 1}</span>
                  <span className="font-body text-xs font-medium flex-1">{row.team!.shortName}</span>
                  <div className="flex-1 h-1.5 bg-[#E0E0E0]">
                    <div className="h-full bg-[#007AFF]" style={{ width: `${row.possession}%` }} />
                  </div>
                  <span className="font-data text-xs font-bold w-10 text-right">{row.possession}%</span>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
