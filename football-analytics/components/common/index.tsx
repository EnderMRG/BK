import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface StatBarProps {
  label: string
  homeValue: number
  awayValue: number
  homeColor?: string
  awayColor?: string
  suffix?: string
  delay?: number
}

export function StatBar({ label, homeValue, awayValue, homeColor = '#00FF41', awayColor = '#007AFF', suffix = '', delay = 0 }: StatBarProps) {
  const total = homeValue + awayValue
  const homePercent = total > 0 ? (homeValue / total) * 100 : 50
  const awayPercent = 100 - homePercent

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="font-data text-sm font-semibold" style={{ color: homeColor }}>{homeValue}{suffix}</span>
        <span className="font-headline text-xs tracking-widest text-[#1A1A1A]/60 uppercase">{label}</span>
        <span className="font-data text-sm font-semibold" style={{ color: awayColor }}>{awayValue}{suffix}</span>
      </div>
      <div className="flex h-1.5 gap-0.5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${homePercent}%` }}
          transition={{ duration: 0.8, delay, ease: 'easeOut' }}
          className="rounded-l-sm"
          style={{ backgroundColor: homeColor }}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${awayPercent}%` }}
          transition={{ duration: 0.8, delay, ease: 'easeOut' }}
          className="rounded-r-sm"
          style={{ backgroundColor: awayColor }}
        />
      </div>
    </div>
  )
}

interface LiveBadgeProps {
  minute?: number
  status: string
}

export function LiveBadge({ minute, status }: LiveBadgeProps) {
  if (status === 'LIVE') {
    return (
      <div className="flex items-center gap-1.5 bg-[#00FF41] px-2.5 py-0.5">
        <div className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A] animate-[livePulse_1.5s_ease-in-out_infinite]" />
        <span className="font-headline text-xs text-[#1A1A1A] tracking-widest">LIVE {minute ? `${minute}'` : ''}</span>
      </div>
    )
  }
  if (status === 'HT') {
    return <div className="bg-[#007AFF] px-2.5 py-0.5 font-headline text-xs text-white tracking-widest">HT</div>
  }
  if (status === 'FT') {
    return <div className="bg-[#1A1A1A] px-2.5 py-0.5 font-headline text-xs text-white tracking-widest">FT</div>
  }
  if (status === 'NS') {
    return <div className="bg-[#E0E0E0] px-2.5 py-0.5 font-headline text-xs text-[#1A1A1A] tracking-widest">UPCOMING</div>
  }
  return <div className="bg-[#E0E0E0] px-2.5 py-0.5 font-headline text-xs text-[#1A1A1A] tracking-widest">{status}</div>
}

interface FormBadgeProps {
  result: string
}

export function FormBadge({ result }: FormBadgeProps) {
  const colors: Record<string, string> = {
    W: 'bg-[#00FF41] text-[#1A1A1A]',
    D: 'bg-[#E0E0E0] text-[#1A1A1A]',
    L: 'bg-[#1A1A1A] text-white',
  }
  return (
    <span className={cn('inline-flex items-center justify-center w-6 h-6 font-data text-xs font-semibold', colors[result] ?? 'bg-[#E0E0E0]')}>
      {result}
    </span>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse bg-[#E0E0E0]/50 rounded-none', className)} />
  )
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 border-2 border-[#E0E0E0] flex items-center justify-center mb-4">
        <span className="font-headline text-xl text-[#E0E0E0]">—</span>
      </div>
      <h3 className="font-headline text-xl tracking-widest text-[#1A1A1A] mb-2">{title}</h3>
      <p className="text-sm text-[#1A1A1A]/50 font-body">{message}</p>
    </div>
  )
}

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6 pb-4 border-b border-[#E0E0E0]">
      <h2 className="font-headline text-3xl tracking-wider text-[#1A1A1A]">{title}</h2>
      {subtitle && <p className="font-body text-sm text-[#1A1A1A]/50 mt-1">{subtitle}</p>}
    </div>
  )
}
