import { MoonIcon, SunIcon, TimerIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

function alternarTema() {
  const escuro = document.documentElement.classList.toggle('dark')
  document.cookie = `theme=${escuro ? 'dark' : 'light'}; path=/; max-age=31536000`
}

export function BotaoTema({ className }) {
  return (
    <Button variant="outline" size="icon" className={className} onClick={alternarTema} title="Alternar tema" aria-label="Alternar tema">
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  )
}

export function Logo({ className = '' }) {
  return (
    <p className={`flex items-center gap-2 text-lg font-bold tracking-widest ${className}`}>
      <TimerIcon className="size-6 text-primary" aria-hidden="true" />
      <span>
        CRONOS <span className="text-primary">PAINEL</span>
      </span>
    </p>
  )
}
