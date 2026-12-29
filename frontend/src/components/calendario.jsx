import { useEffect, useRef } from 'react'
import { diaMes, horas } from '@/lib/format'

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

// 0 = sem estudo; 1 a 4 = até 1h, até 2h, até 4h, mais que isso
const nivel = (h) => (h === 0 ? 0 : h <= 1 ? 1 : h <= 2 ? 2 : h <= 4 ? 3 : 4)
const cor = (n) => (n ? `color-mix(in oklab, var(--primary) ${n * 25}%, var(--muted))` : 'var(--muted)')

export default function Calendario({ dias }) {
  const rolagem = useRef(null)
  const semanas = []
  for (let i = 0; i < dias.length; i += 7) semanas.push(dias.slice(i, i + 7))

  // em telas estreitas, começa mostrando as semanas mais recentes
  useEffect(() => {
    rolagem.current.scrollLeft = rolagem.current.scrollWidth
  }, [])

  const estudados = dias.filter((d) => d.horas > 0)
  const resumo = `${estudados.length} ${estudados.length === 1 ? 'dia' : 'dias'} com estudo, ${horas(
    estudados.reduce((total, d) => total + d.horas, 0),
  )} no total`
  const mes = (semana) => Number(semana[0].data.slice(5, 7)) - 1

  return (
    <div>
      <div ref={rolagem} className="overflow-x-auto pb-1">
        <div role="img" aria-label={resumo} className="flex min-w-[44rem] gap-[3px]">
          {semanas.map((semana, i) => (
            <div key={semana[0].data} className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="h-4 text-xs whitespace-nowrap text-muted-foreground">
                {i > 0 && mes(semana) !== mes(semanas[i - 1]) ? MESES[mes(semana)] : ''}
              </span>
              {semana.map((d) => (
                <span
                  key={d.data}
                  title={`${diaMes(d.data)}: ${d.horas ? horas(d.horas) : 'sem estudo'}`}
                  className="aspect-square rounded-[3px]"
                  style={{ background: cor(nivel(d.horas)) }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{resumo}</span>
        <span className="flex items-center gap-1">
          Menos
          {[0, 1, 2, 3, 4].map((n) => (
            <span key={n} className="size-3 rounded-[3px]" style={{ background: cor(n) }} />
          ))}
          Mais
        </span>
      </div>
    </div>
  )
}
