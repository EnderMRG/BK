'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { SectionHeader } from '@/components/common'
import { SeasonStatsChart } from '@/components/charts'
import type { NormalizedPlayerStatistics } from '@/types/api'

// Mock previous seasons for charts until backend supports historical player stats
const previousSeasons = [
  { season: '2023/24', appearances: 31, goals: 27, assists: 5, minutes: 2558 },
  { season: '2022/23', appearances: 35, goals: 36, assists: 8, minutes: 2776 },
  { season: '2021/22', appearances: 24, goals: 22, assists: 7, minutes: 1911 },
];

interface PlayerPageClientProps {
  playerDetails: NormalizedPlayerStatistics;
}

export default function PlayerPageClient({ playerDetails: stats }: PlayerPageClientProps) {
  // stats is actually our NormalizedPlayerProfile containing stats for the year
  const statCards = [
    { label: 'GOALS', value: stats.goals || 0, color: '#00FF41' },
    { label: 'ASSISTS', value: stats.assists || 0, color: '#007AFF' },
    { label: 'APPEARANCES', value: stats.appearances || 0, color: '#1A1A1A' },
    { label: 'MINUTES', value: stats.minutes || 0, color: '#1A1A1A' },
    { label: 'YELLOW CARDS', value: stats.yellowCards || 0, color: '#E0E0E0' },
    { label: 'RED CARDS', value: stats.redCards || 0, color: '#FF4141' },
    { label: 'SHOTS', value: stats.shots || 0, color: '#1A1A1A' },
    { label: 'PASS ACC.', value: `${stats.passAccuracy || 0}%`, color: '#007AFF' },
    { label: 'TACKLES', value: stats.tackles || 0, color: '#1A1A1A' },
  ]

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* ===== PLAYER PROFILE ===== */}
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
          <div className="w-24 h-24 rounded-full bg-[#111111] border-2 border-[#00FF41] flex items-center justify-center shrink-0 overflow-hidden">
            <span className="font-headline text-3xl text-[#00FF41]">
              {stats.playerName.split(' ').map((n: string) => n[0]).join('')}
            </span>
          </div>

          <div className="flex-1">
            <h1 className="font-headline text-5xl md:text-6xl text-white tracking-wide">{stats.playerName}</h1>
            <div className="flex flex-wrap gap-4 mt-3 text-[#E0E0E0]/60 font-data text-xs">
              <Link href={`/team/${stats.teamId}`} className="hover:text-[#00FF41] transition-colors">
                 {stats.teamName}
              </Link>
            </div>
          </div>

          <div className="hidden md:block text-right">
            <div className="font-headline text-6xl text-[#00FF41]">{stats.goals}</div>
            <div className="font-data text-xs text-[#E0E0E0]/40 tracking-widest">GOALS THIS SEASON</div>
            <div className="font-headline text-3xl text-[#007AFF] mt-1">{stats.assists}</div>
            <div className="font-data text-xs text-[#E0E0E0]/40 tracking-widest">ASSISTS</div>
          </div>
        </div>
      </motion.section>

      {/* ===== SEASON STATS GRID ===== */}
      <motion.section
        className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {statCards.map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-[#E0E0E0] p-3 text-center">
            <div className="font-headline text-2xl md:text-3xl" style={{ color }}>{value}</div>
            <div className="font-data text-[10px] text-[#1A1A1A]/40 tracking-widest mt-1 leading-tight">{label}</div>
          </div>
        ))}
      </motion.section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">

          {/* PERFORMANCE CHARTS */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionHeader title="PERFORMANCE TREND" subtitle="Goals & Assists by Season" />
            <SeasonStatsChart data={previousSeasons} />
          </motion.div>

          {/* PREVIOUS SEASONS */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <SectionHeader title="PREVIOUS SEASONS" />
            <table className="w-full data-table">
              <thead>
                <tr>
                  <th>SEASON</th>
                  <th>APPS</th>
                  <th>GOALS</th>
                  <th>ASSISTS</th>
                  <th>MINUTES</th>
                </tr>
              </thead>
              <tbody>
                {previousSeasons.map((season) => (
                  <tr key={season.season}>
                    <td className="font-data font-semibold text-[#1A1A1A]">{season.season}</td>
                    <td className="text-center">{season.appearances}</td>
                    <td className="text-center font-bold text-[#00FF41]">{season.goals}</td>
                    <td className="text-center font-bold text-[#007AFF]">{season.assists}</td>
                    <td className="text-center">{season.minutes.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>

        {/* SIDEBAR */}
        <div className="xl:col-span-4 space-y-6">

          {/* DETAILED STATS */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionHeader title="SEASON DETAILS" />
            <div className="space-y-3">
              {[
                { label: 'Shots on Target', value: `${stats.shotsOnTarget || 0} / ${stats.shots || 0}` },
                { label: 'Shot Accuracy', value: `${stats.shots ? Math.round(((stats.shotsOnTarget || 0) / stats.shots) * 100) : 0}%` },
                { label: 'Goals per Game', value: stats.appearances ? ((stats.goals || 0) / stats.appearances).toFixed(2) : '0' },
                { label: 'Dribbles', value: stats.dribbles || 0 },
                { label: 'Duels Won', value: stats.duelsWon || 0 },
                { label: 'Match Rating', value: stats.rating || 'N/A' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2.5 border-b border-[#E0E0E0]">
                  <span className="font-body text-sm text-[#1A1A1A]/70">{label}</span>
                  <span className="font-data text-sm font-bold text-[#1A1A1A]">{value}</span>
                </div>
              ))}
            </div>
          </motion.section>

          {/* COMPARE CTA */}
          <motion.div
            className="bg-[#1A1A1A] p-6 border border-[#E0E0E0]/10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="font-headline text-xl text-white tracking-wider mb-2">COMPARE PLAYERS</h3>
            <p className="font-body text-sm text-[#E0E0E0]/60 mb-4">Compare {stats.playerName} head-to-head with any other player.</p>
            <Link
              href="/compare/players"
              className="block w-full text-center bg-[#00FF41] text-[#1A1A1A] py-2.5 font-headline tracking-widest text-sm hover:bg-[#00FF41]/90 transition-colors"
            >
              GO TO COMPARISON
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
