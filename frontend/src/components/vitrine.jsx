import { useEffect, useState } from 'react'
import { CalendarDaysIcon, TargetIcon, TimerIcon } from 'lucide-react'
import { Logo } from '@/components/marca'

const DESTAQUES = [
  { icone: TimerIcon, titulo: 'Cronômetro', texto: 'Estude e registre o tempo com um clique.' },
  { icone: TargetIcon, titulo: 'Metas', texto: 'Acompanhe semana, mês e ano.' },
  { icone: CalendarDaysIcon, titulo: 'Constância', texto: 'Veja sua sequência de dias crescer.' },
]

function Relogio() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const s = agora.getSeconds()
  const m = agora.getMinutes() + s / 60
  const h = (agora.getHours() % 12) + m / 60
  const ponteiro = (graus, comprimento, largura, classe) => (
    <line x1="100" y1="100" x2="100" y2={100 - comprimento} strokeWidth={largura} strokeLinecap="round"
      className={classe} transform={`rotate(${graus} 100 100)`} />
  )

  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="w-full max-w-60 drop-shadow-[0_0_40px_rgba(0,212,255,0.25)]">
      <circle cx="100" cy="100" r="94" className="fill-white/[0.03] stroke-white/10" strokeWidth="2" />
      <circle cx="100" cy="100" r="94" fill="none" className="stroke-[#00d4ff]" strokeWidth="3" strokeLinecap="round"
        pathLength="60" strokeDasharray={`${s} 60`} transform="rotate(-90 100 100)" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="100" y1="14" x2="100" y2={i % 3 ? 20 : 26} className="stroke-white/40" strokeWidth="2"
          strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
      ))}
      {ponteiro(h * 30, 46, 5, 'stroke-white')}
      {ponteiro(m * 6, 66, 3, 'stroke-white/80')}
      {ponteiro(s * 6, 74, 1.5, 'stroke-[#00d4ff]')}
      <circle cx="100" cy="100" r="4" className="fill-[#00d4ff]" />
    </svg>
  )
}

// painel da marca: escuro nos dois temas
export default function Vitrine() {
  return (
    <aside className="dark relative hidden flex-col justify-between gap-8 overflow-hidden bg-[#0b0b12] p-12 text-white lg:flex [--primary:#00d4ff]">
      <div aria-hidden="true" className="absolute -top-32 -left-32 size-[28rem] rounded-full bg-[#00d4ff]/15 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-40 -bottom-40 size-[30rem] rounded-full bg-[#5b5bff]/20 blur-3xl" />

      <Logo className="relative" />

      <div className="relative flex flex-col items-center gap-8 text-center">
        <Relogio />
        <div>
          <p className="text-4xl font-bold">Cada hora conta.</p>
          <p className="mt-2 text-base text-white/60">Organize seus estudos e veja o quanto você já avançou.</p>
        </div>
      </div>

      <ul className="relative grid grid-cols-3 gap-3">
        {DESTAQUES.map(({ icone: Icone, titulo, texto }) => (
          <li key={titulo} className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
            <Icone className="mb-2 size-5 text-[#00d4ff]" aria-hidden="true" />
            <p className="font-semibold">{titulo}</p>
            <p className="text-xs text-white/60">{texto}</p>
          </li>
        ))}
      </ul>
    </aside>
  )
}
