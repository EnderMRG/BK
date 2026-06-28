'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { SectionHeader } from '@/components/common'
import { CompareRadarChart, CompareBarChart } from '@/components/charts'
const players: any[] = [];
const playerStats: any = { haaland: {}, mbappe: {} };
const radarData: any[] = [];

export default function PlayerComparisonPage() {
  const [playerAId, setPlayerAId] = useState('haaland')
  const [playerBId, setPlayerBId] = useState('salah')
  const [player1, setPlayer1] = useState<any>(players[0])
  const [player2, setPlayer2] = useState<any>(players[1])

  const playerA = players.find(p => p.id === playerAId) ?? players[0]
  const playerB = players.find(p => p.id === playerBId) ?? players[1]
  const statsA = playerStats[playerAId] ?? playerStats.haaland
  const statsB = playerStats[playerBId] ?? playerStats.salah

  const barData = [
    { metric: 'Goals', teamA: statsA.goals, teamB: statsB.goals },
    { metric: 'Assists', teamA: statsA.assists, teamB: statsB.assists },
    { metric: 'Shots', teamA: statsA.shots, teamB: statsB.shots },
    { metric: 'Tackles', teamA: statsA.tackles, teamB: statsB.tackles },
    { metric: 'Dribbles', teamA: statsA.dribbles, teamB: statsB.dribbles },
  ]

  const metrics = [
    { label: 'GOALS', a: statsA.goals, b: statsB.goals },
    { label: 'ASSISTS', a: statsA.assists, b: statsB.assists },
    { label: 'APPEARANCES', a: statsA.appearances, b: statsB.appearances },
    { label: 'MINUTES', a: statsA.minutes, b: statsB.minutes },
    { label: 'PASS ACC', a: `${statsA.passAccuracy}%`, b: `${statsB.passAccuracy}%` },
    { label: 'SHOTS', a: statsA.shots, b: statsB.shots },
    { label: 'TACKLES', a: statsA.tackles, b: statsB.tackles },
    { label: 'DRIBBLES', a: statsA.dribbles, b: statsB.dribbles },
    { label: 'YELLOW CARDS', a: statsA.yellowCards, b: statsB.yellowCards },
  ]

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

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
        <h1 className="font-headline text-5xl text-white tracking-wide mb-2">PLAYER COMPARISON</h1>
        <p className="font-body text-[#E0E0E0]/50 text-sm">Compare two players head-to-head across all metrics</p>
      </motion.section>

      {/* ===== PLAYER SELECTORS ===== */}
      <motion.div
        className="grid grid-cols-2 gap-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {[
          { id: playerAId, setId: setPlayerAId, color: '#00FF41', label: 'PLAYER A' },
          { id: playerBId, setId: setPlayerBId, color: '#007AFF', label: 'PLAYER B' },
        ].map(({ id, setId, color, label }) => {
          const p = players.find(pl => pl.id === id) ?? players[0]
          return (
            <div key={label} className="bg-[#111111] border p-6 text-center" style={{ borderColor: color + '40' }}>
              <div className="font-data text-xs tracking-widest mb-3" style={{ color }}>{label}</div>
              <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center border-2" style={{ borderColor: color, background: '#1A1A1A' }}>
                <span className="font-headline text-xl" style={{ color }}>
                  {p?.name?.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="font-headline text-2xl text-white tracking-wide mb-1">{p.name}</div>
              <div className="font-data text-xs text-[#E0E0E0]/40 mb-4">{p.club} · {p.position}</div>
              <div className="relative">
                <select
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="w-full bg-[#1A1A1A] text-white font-data text-xs p-2.5 border border-[#E0E0E0]/20 appearance-none cursor-pointer"
                >
                  {players.map(pl => (
                    <option key={pl.id} value={pl.id}>{pl.name}</option>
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

          {/* RADAR CHART */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionHeader title="PERFORMANCE RADAR" subtitle="Normalized 0–100 scale" />
            <CompareRadarChart data={radarData} nameA={playerA.name} nameB={playerB.name} />
          </motion.div>

          {/* BAR CHART */}
          <motion.div
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <SectionHeader title="STAT COMPARISON" />
            <CompareBarChart data={barData} nameA={playerA.name} nameB={playerB.name} />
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
              <div className="p-4 text-center font-data text-xs text-[#00FF41] tracking-widest">{playerA.name.split(' ')[1]}</div>
              <div className="p-4 text-center font-data text-xs text-[#E0E0E0]/40 tracking-widest">METRIC</div>
              <div className="p-4 text-center font-data text-xs text-[#007AFF] tracking-widest">{playerB.name.split(' ')[1]}</div>
            </div>
            {metrics.map(({ label, a, b }) => {
              const numA = typeof a === 'number' ? a : parseFloat(String(a))
              const numB = typeof b === 'number' ? b : parseFloat(String(b))
              const aWins = !isNaN(numA) && !isNaN(numB) && numA > numB
              const bWins = !isNaN(numA) && !isNaN(numB) && numB > numA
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
