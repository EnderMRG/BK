'use client'

import {
  RadarChart as ReRadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts'
import { RadarMetric, MomentumPoint, FormPoint } from '@/types'

// ===== RADAR CHART =====
interface RadarProps {
  data: RadarMetric[]
  nameA: string
  nameB: string
}

export function CompareRadarChart({ data, nameA, nameB }: RadarProps) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <ReRadarChart data={data}>
        <PolarGrid stroke="#E0E0E0" strokeDasharray="3 3" />
        <PolarAngleAxis dataKey="metric" tick={{ fontFamily: 'Bebas Neue', fontSize: 11, letterSpacing: 2, fill: '#1A1A1A' }} />
        <Radar name={nameA} dataKey="playerA" stroke="#00FF41" fill="#00FF41" fillOpacity={0.25} strokeWidth={2} />
        <Radar name={nameB} dataKey="playerB" stroke="#007AFF" fill="#007AFF" fillOpacity={0.2} strokeWidth={2} />
        <Legend wrapperStyle={{ fontFamily: 'Bebas Neue', fontSize: 12, letterSpacing: 2 }} />
      </ReRadarChart>
    </ResponsiveContainer>
  )
}

// ===== POSSESSION PIE =====
interface PossessionProps {
  home: number
  away: number
  homeName: string
  awayName: string
}

export function PossessionChart({ home, away, homeName, awayName }: PossessionProps) {
  const data = [
    { name: homeName, value: home },
    { name: awayName, value: away },
  ]
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" startAngle={90} endAngle={-270}>
          <Cell fill="#00FF41" />
          <Cell fill="#007AFF" />
        </Pie>
        <Tooltip
          contentStyle={{ background: '#111111', border: '1px solid #E0E0E0', borderRadius: 0, fontFamily: 'JetBrains Mono', fontSize: 12 }}
          labelStyle={{ color: '#E0E0E0' }}
          itemStyle={{ color: '#E0E0E0' }}
          formatter={(value: any) => [`${value}%`, '']}
        />
        <Legend wrapperStyle={{ fontFamily: 'Bebas Neue', fontSize: 11, letterSpacing: 2 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ===== MOMENTUM GRAPH =====
interface MomentumProps {
  data: MomentumPoint[]
}

export function MomentumGraph({ data }: MomentumProps) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" vertical={false} />
        <XAxis dataKey="minute" tick={{ fontFamily: 'JetBrains Mono', fontSize: 10, fill: '#1A1A1A' }} tickFormatter={(v) => `${v}'`} />
        <YAxis domain={[0, 100]} tick={{ fontFamily: 'JetBrains Mono', fontSize: 10, fill: '#1A1A1A' }} tickFormatter={(v) => `${v}%`} />
        <Tooltip
          contentStyle={{ background: '#111111', border: '1px solid #E0E0E0', borderRadius: 0, fontFamily: 'JetBrains Mono', fontSize: 11 }}
          formatter={(value: any, name: any) => [`${value}%`, name === 'home' ? 'Home' : 'Away']}
          labelFormatter={(label) => `${label}'`}
          labelStyle={{ color: '#E0E0E0' }}
          itemStyle={{ color: '#E0E0E0' }}
        />
        <Area type="monotone" dataKey="home" stroke="#00FF41" fill="#00FF41" fillOpacity={0.15} strokeWidth={2} />
        <Area type="monotone" dataKey="away" stroke="#007AFF" fill="#007AFF" fillOpacity={0.1} strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ===== FORM TREND =====
interface FormTrendProps {
  data: FormPoint[]
}

export function FormTrendChart({ data }: FormTrendProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" vertical={false} />
        <XAxis dataKey="matchday" tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <YAxis tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <Tooltip
          contentStyle={{ background: '#111111', border: '1px solid #E0E0E0', borderRadius: 0, fontFamily: 'JetBrains Mono', fontSize: 11 }}
          labelStyle={{ color: '#E0E0E0' }}
          itemStyle={{ color: '#E0E0E0' }}
        />
        <Line type="monotone" dataKey="cumulative" stroke="#00FF41" strokeWidth={2} dot={{ fill: '#00FF41', r: 3 }} name="Points" />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ===== GOALS BAR CHART =====
interface GoalsBarProps {
  data: { period: string; home: number; away: number }[]
}

export function GoalsBarChart({ data }: GoalsBarProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" vertical={false} />
        <XAxis dataKey="period" tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <YAxis tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <Tooltip
          contentStyle={{ background: '#111111', border: '1px solid #E0E0E0', borderRadius: 0, fontFamily: 'JetBrains Mono', fontSize: 11 }}
          labelStyle={{ color: '#E0E0E0' }}
          itemStyle={{ color: '#E0E0E0' }}
        />
        <Bar dataKey="home" fill="#00FF41" name="Home" radius={[0, 0, 0, 0]} />
        <Bar dataKey="away" fill="#007AFF" name="Away" radius={[0, 0, 0, 0]} />
        <Legend wrapperStyle={{ fontFamily: 'Bebas Neue', fontSize: 11, letterSpacing: 2 }} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ===== COMPARE BAR =====
interface CompareBarProps {
  data: { metric: string; teamA: number; teamB: number }[]
  nameA: string
  nameB: string
}

export function CompareBarChart({ data, nameA, nameB }: CompareBarProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, left: 60, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" horizontal={false} />
        <XAxis type="number" tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <YAxis type="category" dataKey="metric" tick={{ fontFamily: 'Bebas Neue', fontSize: 10, letterSpacing: 1, fill: '#1A1A1A' }} width={80} />
        <Tooltip
          contentStyle={{ background: '#111111', border: '1px solid #E0E0E0', borderRadius: 0, fontFamily: 'JetBrains Mono', fontSize: 11 }}
          labelStyle={{ color: '#E0E0E0' }}
          itemStyle={{ color: '#E0E0E0' }}
        />
        <Bar dataKey="teamA" fill="#00FF41" name={nameA} />
        <Bar dataKey="teamB" fill="#007AFF" name={nameB} />
        <Legend wrapperStyle={{ fontFamily: 'Bebas Neue', fontSize: 11, letterSpacing: 2 }} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ===== SEASON STATS BAR =====
interface SeasonBarProps {
  data: { season: string; goals: number; assists: number; appearances: number }[]
}

export function SeasonStatsChart({ data }: SeasonBarProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" vertical={false} />
        <XAxis dataKey="season" tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <YAxis tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#1A1A1A' }} />
        <Tooltip
          contentStyle={{ background: '#111111', border: '1px solid #E0E0E0', borderRadius: 0, fontFamily: 'JetBrains Mono', fontSize: 11 }}
          labelStyle={{ color: '#E0E0E0' }}
          itemStyle={{ color: '#E0E0E0' }}
        />
        <Bar dataKey="goals" fill="#00FF41" name="Goals" />
        <Bar dataKey="assists" fill="#007AFF" name="Assists" />
        <Legend wrapperStyle={{ fontFamily: 'Bebas Neue', fontSize: 11, letterSpacing: 2 }} />
      </BarChart>
    </ResponsiveContainer>
  )
}
