'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Search, X, Users, Trophy, User, Loader2 } from 'lucide-react'

interface SearchResult {
  id: string;
  type: 'team' | 'league' | 'player';
  title: string;
  subtitle: string;
  image?: string;
  href: string;
}

const typeIcons: Record<string, React.ReactNode> = {
  team: <Users className="w-4 h-4" />,
  league: <Trophy className="w-4 h-4" />,
  player: <User className="w-4 h-4" />,
}

const typeColors: Record<string, string> = {
  team: '#00FF41',
  league: '#FFD700',
  player: '#007AFF',
}

const POPULAR_SEARCHES = [
  'Arsenal', 'Real Madrid', 'Bayern Munich',
  'Premier League', 'Champions League', 'World Cup',
  'Mbappe', 'Vinicius', 'Bellingham',
  'Barcelona', 'Manchester City', 'Liverpool',
]

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'team' | 'league' | 'player'>('all')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query || query.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`)
        const json = await res.json()
        if (json.success) {
          setResults(json.data)
        } else {
          setError(json.error || 'Search failed')
          setResults([])
        }
      } catch {
        setError('Network error — please try again')
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  const filtered = filter === 'all' ? results : results.filter(r => r.type === filter)

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">

      {/* HEADER */}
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
        <h1 className="font-headline text-5xl text-white tracking-wide mb-6">SEARCH</h1>

        {/* Search Input */}
        <div className="relative max-w-2xl">
          {loading ? (
            <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FF41] animate-spin" />
          ) : (
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#E0E0E0]/40" />
          )}
          <input
            type="text"
            placeholder="SEARCH TEAMS, LEAGUES..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#111111] text-white pl-12 pr-12 py-4 font-data text-sm border border-[#E0E0E0]/20 focus:border-[#00FF41] outline-none placeholder:text-[#E0E0E0]/30 tracking-wider transition-colors"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#E0E0E0]/40 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.section>

      {/* FILTERS */}
      <motion.div
        className="flex flex-wrap gap-2 mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {(['all', 'team', 'league', 'player'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`font-headline text-sm tracking-widest px-4 py-2 border transition-colors ${
              filter === f
                ? 'bg-[#1A1A1A] text-[#00FF41] border-[#00FF41]'
                : 'bg-white text-[#1A1A1A] border-[#E0E0E0] hover:border-[#1A1A1A]'
            }`}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </motion.div>

      {/* RESULTS */}
      <AnimatePresence mode="wait">
        {error ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center py-16"
          >
            <p className="font-data text-sm text-[#FF4141] tracking-widest">{error}</p>
          </motion.div>
        ) : query && query.trim().length >= 2 && !loading && filtered.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center py-20"
          >
            <Search className="w-12 h-12 text-[#E0E0E0] mx-auto mb-4" />
            <h3 className="font-headline text-2xl tracking-widest text-[#1A1A1A] mb-2">NO RESULTS FOUND</h3>
            <p className="font-body text-sm text-[#1A1A1A]/50">Try a different search term or adjust the filter</p>
          </motion.div>
        ) : filtered.length > 0 ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filtered.map((result, i) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link href={result.href}>
                  <div className="bg-white border border-[#E0E0E0] p-5 hover:border-[#1A1A1A] hover:shadow-md transition-all group cursor-pointer">
                    <div className="flex items-start gap-4">
                      {result.image ? (
                        <img src={result.image} alt={result.title} className="w-10 h-10 object-contain shrink-0" />
                      ) : (
                        <div className="w-10 h-10 flex items-center justify-center border border-[#E0E0E0] shrink-0"
                          style={{ color: typeColors[result.type] }}>
                          {typeIcons[result.type]}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="font-data text-[10px] px-2 py-0.5 tracking-widest"
                            style={{
                              backgroundColor: typeColors[result.type],
                              color: '#1A1A1A',
                            }}
                          >
                            {result.type.toUpperCase()}
                          </span>
                        </div>
                        <div className="font-headline text-xl tracking-wide group-hover:text-[#00FF41] transition-colors truncate">
                          {result.title}
                        </div>
                        {result.subtitle && (
                          <div className="font-data text-xs text-[#1A1A1A]/50 mt-1 truncate">{result.subtitle}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* SUGGESTIONS when no query */}
      {!query && (
        <motion.div
          className="mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-headline text-xl tracking-widest text-[#1A1A1A] mb-4">POPULAR SEARCHES</h3>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((s) => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="font-data text-xs px-4 py-2 border border-[#E0E0E0] text-[#1A1A1A]/70 hover:border-[#1A1A1A] hover:text-[#1A1A1A] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
