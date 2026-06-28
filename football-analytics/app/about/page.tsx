'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Activity, Code2, ExternalLink } from 'lucide-react'

const technologies = [
  { name: 'Next.js 15', description: 'React framework with App Router', category: 'Frontend' },
  { name: 'TypeScript', description: 'Type-safe development', category: 'Frontend' },
  { name: 'Tailwind CSS', description: 'Utility-first CSS framework', category: 'Frontend' },
  { name: 'shadcn/ui', description: 'Accessible component library', category: 'Frontend' },
  { name: 'Recharts', description: 'Composable charting library', category: 'Charts' },
  { name: 'Framer Motion', description: 'Animation and transitions', category: 'Animation' },
  { name: 'API-Football', description: 'Live match data & statistics', category: 'Data' },
  { name: 'football-data.org', description: 'Competition & fixture data', category: 'Data' },
  { name: 'FastAPI', description: 'Python backend framework', category: 'Backend' },
  { name: 'PostgreSQL', description: 'Primary database', category: 'Backend' },
  { name: 'Redis', description: 'Caching layer', category: 'Backend' },
]

const roadmap = [
  { phase: '01', title: 'CORE PLATFORM', status: 'COMPLETE', items: ['Home Dashboard', 'League Standings', 'Team Profiles', 'Player Profiles'] },
  { phase: '02', title: 'ANALYTICS', status: 'COMPLETE', items: ['Live Matches', 'Match Statistics', 'Player Comparison', 'Team Comparison'] },
  { phase: '03', title: 'ADVANCED', status: 'IN PROGRESS', items: ['Historical Analytics', 'Head-to-Head Analysis', 'Form Analysis', 'Advanced Charts'] },
  { phase: '04', title: 'AI FEATURES', status: 'PLANNED', items: ['Match Predictions', 'AI Insights', 'Fantasy Analytics', 'Player Similarity Engine'] },
]

export default function AboutPage() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      <motion.section
        className="p-12 mb-8 relative overflow-hidden border border-[#E0E0E0]/10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(26, 26, 26, 0.95) 40%, rgba(26, 26, 26, 0.4) 100%), url(/wall.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#00FF41]/5 to-transparent pointer-events-none" />
        <div className="relative z-10 flex items-start gap-6">
          <Activity className="w-12 h-12 text-[#00FF41] shrink-0 mt-2" />
          <div>
            <h1 className="font-headline text-6xl text-white tracking-wide mb-4">BALLKNOWLEDGE</h1>
            <p className="font-body text-[#E0E0E0]/70 text-lg leading-relaxed max-w-2xl">
              A modern football analytics platform combining live match data, historical statistics,
              tactical visualizations, and interactive dashboards — built as a portfolio-quality
              full-stack application.
            </p>
            <div className="flex gap-4 mt-6">
              <Link href="/" className="flex items-center gap-2 bg-[#00FF41] text-[#1A1A1A] px-5 py-2.5 font-headline tracking-wider text-sm hover:bg-[#00FF41]/90 transition-colors">
                VIEW PLATFORM
              </Link>
              <a href="#" className="flex items-center gap-2 border border-[#E0E0E0]/30 text-white px-5 py-2.5 font-headline tracking-wider text-sm hover:border-[#00FF41]/50 transition-colors">
                <Code2 className="w-4 h-4" /> SOURCE CODE
              </a>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        {/* TECHNOLOGIES */}
        <motion.section
          className="bg-white border border-[#E0E0E0] p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="font-headline text-2xl tracking-widest mb-6 border-b border-[#E0E0E0] pb-4">TECHNOLOGIES USED</h2>
          {['Frontend', 'Charts', 'Animation', 'Data', 'Backend'].map((cat) => (
            <div key={cat} className="mb-4">
              <div className="font-data text-xs text-[#00FF41] tracking-widest mb-2">{cat.toUpperCase()}</div>
              <div className="space-y-2">
                {technologies.filter(t => t.category === cat).map((tech) => (
                  <div key={tech.name} className="flex items-center justify-between py-2 border-b border-[#E0E0E0]">
                    <span className="font-body text-sm font-semibold">{tech.name}</span>
                    <span className="font-data text-xs text-[#1A1A1A]/50">{tech.description}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </motion.section>

        {/* DATA SOURCES + ROADMAP */}
        <div className="space-y-6">
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <h2 className="font-headline text-2xl tracking-widest mb-6 border-b border-[#E0E0E0] pb-4">DATA SOURCES</h2>
            {[
              { name: 'API-Football', url: 'https://api-football.com', desc: 'Live matches, player stats, lineups, events', limit: '100 req/day (free)' },
              { name: 'football-data.org', url: 'https://football-data.org', desc: 'Competitions, standings, fixtures, results', limit: 'Higher free tier' },
            ].map((source) => (
              <div key={source.name} className="mb-4 p-4 border border-[#E0E0E0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-headline text-lg tracking-wider">{source.name}</span>
                  <a href={source.url} className="text-[#007AFF] hover:text-[#00FF41] transition-colors"><ExternalLink className="w-4 h-4" /></a>
                </div>
                <p className="font-body text-sm text-[#1A1A1A]/70 mb-1">{source.desc}</p>
                <span className="font-data text-xs bg-[#E0E0E0] px-2 py-0.5">{source.limit}</span>
              </div>
            ))}
          </motion.section>

          {/* ROADMAP */}
          <motion.section
            className="bg-white border border-[#E0E0E0] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="font-headline text-2xl tracking-widest mb-6 border-b border-[#E0E0E0] pb-4">DEVELOPMENT ROADMAP</h2>
            <div className="space-y-4">
              {roadmap.map((phase) => (
                <div key={phase.phase} className="flex gap-4">
                  <div className="font-headline text-3xl text-[#1A1A1A]/20 w-10 shrink-0">{phase.phase}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-headline text-base tracking-wider">{phase.title}</span>
                      <span className={`font-data text-[9px] tracking-widest px-2 py-0.5 ${
                        phase.status === 'COMPLETE' ? 'bg-[#00FF41] text-[#1A1A1A]' :
                        phase.status === 'IN PROGRESS' ? 'bg-[#007AFF] text-white' :
                        'bg-[#E0E0E0] text-[#1A1A1A]'
                      }`}>{phase.status}</span>
                    </div>
                    <ul className="space-y-1">
                      {phase.items.map((item) => (
                        <li key={item} className="font-body text-xs text-[#1A1A1A]/60 flex items-center gap-2">
                          <span className="w-1 h-1 bg-[#00FF41] rounded-full shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>

      {/* CREDITS */}
      <motion.section
        className="bg-[#1A1A1A] p-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="font-data text-xs text-[#E0E0E0]/40 tracking-widest mb-2">CREATED BY</p>
        <h3 className="font-headline text-3xl text-white tracking-wider mb-2">MOHARNAB GOGOI</h3>
        <p className="font-body text-sm text-[#E0E0E0]/50">BallKnowledge · Version 1.0 · MIT License</p>
      </motion.section>
    </div>
  )
}
