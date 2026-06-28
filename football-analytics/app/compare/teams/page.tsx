'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { FormBadge, SectionHeader } from '@/components/common'
import { CompareRadarChart, CompareBarChart } from '@/components/charts'
const teams: any[] = [];
const teamStats: any = { mci: {}, ars: {} };
const teamRadarData: any[] = [];

export default function TeamComparisonPage() {
  const [teamAId, setTeamAId] = useState('mci')
  const [teamBId, setTeamBId] = useState('ars')

  const teamA = teams.find((t: any) => t.id === teamAId) ?? teams[0]
  const teamB = teams.find((t: any) => t.id === teamBId) ?? teams[1]
  const statsA = teamStats[teamAId] ?? teamStats.mci
  const statsB = teamStats[teamBId] ?? teamStats.ars

  const barData = [
    { metric: 'Goals', teamA: statsA.goalsScored, teamB: statsB.goalsScored },
    { metric: 'Wins', teamA: statsA.wins, teamB: statsB.wins },
    { metric: 'Clean Sheets', teamA: statsA.cleanSheets, teamB: statsB.cleanSheets },
    { metric: 'Shots', teamA: statsA.shots, teamB: statsB.shots },
    { metric: 'Corners', teamA: statsA.corners, teamB: statsB.corners },
  ]

  const metrics = [
    { label: 'WINS', a: statsA.wins, b: statsB.wins },
    { label: 'DRAWS', a: statsA.draws, b: statsB.draws },
    { label: 'LOSSES', a: statsA.losses, b: statsB.losses },
    { label: 'GOALS', a: statsA.goalsScored, b: statsB.goalsScored },
    { label: 'CONCEDED', a: statsA.goalsConceded, b: statsB.goalsConceded },
    { label: 'CLEAN SHEETS', a: statsA.cleanSheets, b: statsB.cleanSheets },
    { label: 'POSSESSION', a: `${statsA.possession}%`, b: `${statsB.possession}%` },
    { label: 'PASS ACCURACY', a: `${statsA.passAccuracy}%`, b: `${statsB.passAccuracy}%` },
    { label: 'HOME WINS', a: statsA.homeWins ?? 0, b: statsB.homeWins ?? 0 },
    { label: 'AWAY WINS', a: statsA.awayWins ?? 0, b: statsB.awayWins ?? 0 },
  ]

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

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
        <h1 className="font-headline text-5xl text-white tracking-wide mb-2">TEAM COMPARISON</h1>
        <p className="font-body text-[#E0E0E0]/50 text-sm">Compare two clubs across all key metrics</p>
      </motion.section>

      {/* TEAM SELECTORS */}
      <motion.div
        className="grid grid-cols-2 gap-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {[
          { id: teamAId, setId: setTeamAId, color: '#00FF41', label: 'TEAM A' },
          { id: teamBId, setId: setTeamBId, color: '#007AFF', label: 'TEAM B' },
        ].map(({ id, setId, color, label }) => {
          const t = teams.find(tm => tm.id === id) ?? teams[0]
          return (
            <div key={label} className="bg-[#111111] border p-6 text-center" style={{ borderColor: color + '40' }}>
              <div className="font-data text-xs tracking-widest mb-3" style={{ color }}>{label}</div>
              <span className="text-6xl block mb-3">{t.logo}</span>
              <div className="font-headline text-3xl text-white tracking-wide mb-1">{t.name}</div>
              <div className="font-data text-xs text-[#E0E0E0]/40 mb-4">{t.country} · #{t.leaguePosition}</div>
              <div className="flex gap-1 justify-center mt-2">
                {t?.form?.map((f: any, i: number) => <FormBadge key={i} result={f} />)}
              </div>
              <div className="relative">
                <select
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="w-full bg-[#1A1A1A] text-white font-data text-xs p-2.5 border border-[#E0E0E0]/20 appearance-none cursor-pointer"
                >
                  {teams.map(tm => (
                    <option key={tm.id} value={tm.id}>{tm.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[#E0E0E0]/40 pointer-events-none" />
              </div>
            </div>
          )
        })}
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-6">

          {/* RADAR */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionHeader title="PERFORMANCE RADAR" />
            <CompareRadarChart data={teamRadarData} nameA={teamA.name} nameB={teamB.name} />
          </motion.div>

          {/* BAR */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <SectionHeader title="STAT COMPARISON" />
            <CompareBarChart data={barData} nameA={teamA.name} nameB={teamB.name} />
          </motion.div>
        </div>

        {/* METRICS TABLE */}
        <div className="xl:col-span-5">
          <motion.div
            className="bg-white border border-[#E0E0E0]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="grid grid-cols-3 bg-[#1A1A1A]">
              <div className="p-4 text-center">
                <span className="text-2xl">{teamA.logo}</span>
                <div className="font-data text-xs text-[#00FF41] tracking-widest mt-1">{teamA.shortName}</div>
              </div>
              <div className="p-4 text-center font-data text-xs text-[#E0E0E0]/40 tracking-widest flex items-center justify-center">METRIC</div>
              <div className="p-4 text-center">
                <span className="text-2xl">{teamB.logo}</span>
                <div className="font-data text-xs text-[#007AFF] tracking-widest mt-1">{teamB.shortName}</div>
              </div>
            </div>
            {metrics.map(({ label, a, b }) => {
              const numA = typeof a === 'number' ? a : parseFloat(String(a))
              const numB = typeof b === 'number' ? b : parseFloat(String(b))
              const lowerIsBetter = ['CONCEDED', 'LOSSES'].includes(label)
              const aWins = !isNaN(numA) && !isNaN(numB) && (lowerIsBetter ? numA < numB : numA > numB)
              const bWins = !isNaN(numA) && !isNaN(numB) && (lowerIsBetter ? numB < numA : numB > numA)
              return (
                <div key={label} className="grid grid-cols-3 border-b border-[#E0E0E0] hover:bg-[#F9F9F9] transition-colors">
                  <div className={`p-4 text-center font-data text-base font-bold ${aWins ? 'text-[#00FF41]' : 'text-[#1A1A1A]'}`}>{a}</div>
                  <div className="p-4 text-center font-headline text-xs tracking-widest text-[#1A1A1A]/50">{label}</div>
                  <div className={`p-4 text-center font-data text-base font-bold ${bWins ? 'text-[#007AFF]' : 'text-[#1A1A1A]'}`}>{b}</div>
                </div>
              )
            })}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
