'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Search, Menu, X, ChevronDown, Activity } from 'lucide-react'
import { motion, AnimatePresence, Variants } from 'framer-motion'

const navLinks = [
  { label: 'HOME', href: '/' },
  { label: 'MATCHES', href: '/matches' },
  { label: 'LEAGUES', href: '/league/pl' },
  { label: 'STATISTICS', href: '/statistics' },
]

const compareLinks = [
  { label: 'PLAYER COMPARISON', href: '/compare/players' },
  { label: 'TEAM COMPARISON', href: '/compare/teams' },
]

const moreLinks = [
  { label: 'SEARCH', href: '/search' },
  { label: 'ABOUT', href: '/about' },
]

const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.15, ease: 'easeOut' } },
  exit: { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.1 } },
}

/** Reusable desktop dropdown */
function NavDropdown({
  label,
  links,
  align = 'left',
}: {
  label: string
  links: { label: string; href: string }[]
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClick)
    }
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  // Close on Escape key
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        className={`flex items-center gap-1 font-headline text-sm px-3 py-2 tracking-wider transition-colors select-none ${
          open ? 'text-[#00FF41]' : 'text-[#E0E0E0] hover:text-white'
        }`}
      >
        {label}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex items-center"
        >
          <ChevronDown className="w-3 h-3" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`absolute top-[calc(100%+4px)] ${
              align === 'right' ? 'right-0' : 'left-0'
            } bg-[#111111] border border-[#00FF41]/20 min-w-[200px] z-50 shadow-xl shadow-black/40 overflow-hidden`}
          >
            {/* Green top accent line */}
            <div className="h-[2px] bg-[#00FF41] w-full" />
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 font-headline text-xs px-5 py-3.5 text-[#E0E0E0] hover:text-[#00FF41] hover:bg-white/5 tracking-widest transition-colors border-b border-[#E0E0E0]/10 last:border-0"
              >
                <span className="w-1 h-1 rounded-full bg-[#00FF41]/50 shrink-0" />
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileCompareOpen, setMobileCompareOpen] = useState(false)
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)

  const isActive = (href: string) => pathname === href

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <nav className="sticky top-0 z-50 bg-[#1A1A1A] border-b border-[#00FF41]/20">
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="flex items-center justify-between h-16">

          {/* ===== LOGO ===== */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <Activity className="w-5 h-5 text-[#00FF41]" />
            <span className="font-headline text-2xl text-white tracking-wider group-hover:text-[#00FF41] transition-colors">
              BallKnowledge
            </span>
          </Link>

          {/* ===== DESKTOP NAV ===== */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`font-headline text-sm px-3 py-2 transition-colors tracking-wider ${
                  isActive(link.href)
                    ? 'text-[#00FF41]'
                    : 'text-[#E0E0E0] hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <NavDropdown label="COMPARE" links={compareLinks} align="left" />
            <NavDropdown label="MORE" links={moreLinks} align="right" />

            {/* Search icon */}
            <Link
              href="/search"
              className="ml-2 p-2 text-[#E0E0E0] hover:text-[#00FF41] transition-colors"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </Link>
          </div>

          {/* ===== MOBILE BUTTON ===== */}
          <button
            className="lg:hidden text-[#E0E0E0] hover:text-[#00FF41] transition-colors p-1"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* ===== MOBILE DRAWER ===== */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="lg:hidden bg-[#111111] border-t border-[#E0E0E0]/10 overflow-hidden"
          >
            <div className="px-6 py-4 space-y-0">

              {/* Main links */}
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center font-headline text-sm py-3.5 border-b border-[#E0E0E0]/10 tracking-widest transition-colors ${
                    isActive(link.href) ? 'text-[#00FF41]' : 'text-[#E0E0E0]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Compare accordion */}
              <div className="border-b border-[#E0E0E0]/10">
                <button
                  onClick={() => setMobileCompareOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between font-headline text-sm py-3.5 text-[#E0E0E0] tracking-widest"
                >
                  COMPARE
                  <motion.span animate={{ rotate: mobileCompareOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className="w-3 h-3" />
                  </motion.span>
                </button>
                <AnimatePresence>
                  {mobileCompareOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      {compareLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 font-headline text-xs py-3 pl-6 text-[#E0E0E0]/70 tracking-widest hover:text-[#00FF41] transition-colors"
                        >
                          <span className="w-1 h-1 rounded-full bg-[#00FF41]/50" />
                          {link.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* More accordion */}
              <div className="border-b border-[#E0E0E0]/10">
                <button
                  onClick={() => setMobileMoreOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between font-headline text-sm py-3.5 text-[#E0E0E0] tracking-widest"
                >
                  MORE
                  <motion.span animate={{ rotate: mobileMoreOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className="w-3 h-3" />
                  </motion.span>
                </button>
                <AnimatePresence>
                  {mobileMoreOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      {moreLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 font-headline text-xs py-3 pl-6 text-[#E0E0E0]/70 tracking-widest hover:text-[#00FF41] transition-colors"
                        >
                          <span className="w-1 h-1 rounded-full bg-[#00FF41]/50" />
                          {link.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
