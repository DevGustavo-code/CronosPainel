// 2.5 -> "2h30"
export function horas(valor) {
  const min = Math.round(valor * 60)
  const resto = min % 60
  return `${Math.floor(min / 60)}h${resto ? String(resto).padStart(2, '0') : ''}`
}

// "2026-01-31" -> "31/01"
export const diaMes = (data) => data.split('-').reverse().slice(0, 2).join('/')
