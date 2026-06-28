import Link from 'next/link'
import { Activity, Globe, Code2, Share2 } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] border-t border-[#E0E0E0]/10 mt-16">
      <div className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-[#00FF41]" />
              <span className="font-headline text-2xl text-white tracking-wider">BallKnowledge</span>
            </div>
            <p className="text-[#E0E0E0]/60 text-sm leading-relaxed font-body">
              Elite football analytics platform combining live data, historical statistics, and interactive visualizations.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-headline text-sm tracking-widest text-[#00FF41] mb-4">PLATFORM</h4>
            <ul className="space-y-2">
              {[
                { label: 'Home Dashboard', href: '/' },
                { label: 'Live Matches', href: '/matches' },
                { label: 'Statistics', href: '/statistics' },
                { label: 'Search', href: '/search' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[#E0E0E0]/60 hover:text-white text-sm transition-colors font-body">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Comparisons */}
          <div>
            <h4 className="font-headline text-sm tracking-widest text-[#00FF41] mb-4">ANALYTICS</h4>
            <ul className="space-y-2">
              {[
                { label: 'Player Comparison', href: '/compare/players' },
                { label: 'Team Comparison', href: '/compare/teams' },
                { label: 'League Dashboard', href: '/league/pl' },
                { label: 'Player Profiles', href: '/player/haaland' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[#E0E0E0]/60 hover:text-white text-sm transition-colors font-body">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Data Sources */}
          <div>
            <h4 className="font-headline text-sm tracking-widest text-[#00FF41] mb-4">DATA SOURCES</h4>
            <ul className="space-y-2 text-sm font-body text-[#E0E0E0]/60">
              <li>API-Football (Live Data)</li>
              <li>football-data.org</li>
              <li>Open Football Data</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E0E0E0]/10 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-data text-xs text-[#E0E0E0]/40">
            © 2025 BALLKNOWLEDGE. Built with Next.js, Tailwind CSS & Recharts.
          </p>
          <div className="flex items-center gap-4 text-[#E0E0E0]/40">
            <Globe className="w-4 h-4 hover:text-[#00FF41] cursor-pointer transition-colors" />
            <Share2 className="w-4 h-4 hover:text-[#00FF41] cursor-pointer transition-colors" />
            <Code2 className="w-4 h-4 hover:text-[#00FF41] cursor-pointer transition-colors" />
          </div>
        </div>
      </div>
    </footer>
  )
}
