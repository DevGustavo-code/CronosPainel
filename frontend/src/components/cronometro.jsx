import { useEffect, useState } from 'react'
import { PauseIcon, PlayIcon, RotateCcwIcon, SaveIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { horas } from '@/lib/format'

const ZERADO = { materia: '', acumulado: 0, desde: null }
const MINIMO = 60_000
const MAXIMO = 24 * 3_600_000
// acima disso é provável que o cronômetro tenha sido esquecido ligado
const CONFIRMAR = 6 * 3_600_000

// guarda o horário de início, e não uma contagem: fechar a aba não perde tempo
function ler(chave) {
  try {
    return { ...ZERADO, ...JSON.parse(localStorage.getItem(chave)) }
  } catch {
    return ZERADO
  }
}

const relogio = (ms) => {
  const s = Math.floor(ms / 1000)
  return [s / 3600, (s / 60) % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':')
}

export default function Cronometro({ usuario, sugestoes, aoSalvar }) {
  const chave = `cronos:cronometro:${usuario}`
  const [estado, setEstado] = useState(() => ler(chave))
  const [agora, setAgora] = useState(Date.now)
  const [aviso, setAviso] = useState({ texto: '', erro: false })
  const [salvando, setSalvando] = useState(false)

  const rodando = estado.desde !== null
  const decorrido = estado.acumulado + (rodando ? Math.max(0, agora - estado.desde) : 0)

  function mudar(novo) {
    localStorage.setItem(chave, JSON.stringify(novo))
    setAgora(Date.now())
    setEstado(novo)
  }

  useEffect(() => {
    // mantém duas abas abertas em sincronia
    const sincronizar = (e) => e.key === chave && setEstado(ler(chave))
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [chave])

  useEffect(() => {
    if (!rodando) return
    const id = setInterval(() => setAgora(Date.now()), 500)
    return () => clearInterval(id)
  }, [rodando])

  useEffect(() => {
    document.title = rodando ? `${relogio(decorrido)} · Cronos Painel` : 'Cronos Painel'
    return () => {
      document.title = 'Cronos Painel'
    }
  }, [rodando, decorrido])

  function alternar() {
    setAviso({ texto: '', erro: false })
    mudar(rodando ? { ...estado, acumulado: decorrido, desde: null } : { ...estado, desde: Date.now() })
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (decorrido < MINIMO) {
      return setAviso({ texto: 'Estude pelo menos 1 minuto antes de salvar.', erro: true })
    }
    const total = Math.round((Math.min(decorrido, MAXIMO) / 3_600_000) * 100) / 100
    if (decorrido > CONFIRMAR && !window.confirm(`Registrar ${horas(total)} de estudo? Se o cronômetro ficou ligado sem querer, cancele e zere.`)) {
      return
    }
    setSalvando(true)
    try {
      await aoSalvar({
        materia: estado.materia,
        horas: total,
        data: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }),
      })
      mudar({ ...ZERADO, materia: estado.materia })
      setAviso({ texto: `${horas(total)} de ${estado.materia} registrado.`, erro: false })
    } catch (e) {
      setAviso({ texto: e.message, erro: true })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Card className={rodando ? 'ring-primary/60' : undefined}>
      <CardContent>
        <form onSubmit={salvar} className="flex flex-wrap items-center gap-3">
          <div className="mr-auto">
            <h2 className="text-muted-foreground">Cronômetro</h2>
            <p role="timer" className={`font-mono text-4xl font-bold tabular-nums ${rodando ? 'text-primary' : ''}`}>
              {relogio(decorrido)}
            </p>
          </div>
          <Input
            className="h-9 w-full sm:w-56"
            aria-label="Matéria do cronômetro"
            placeholder="O que você vai estudar?"
            list="materias-cronometro"
            maxLength={100}
            autoComplete="off"
            required
            value={estado.materia}
            onChange={(e) => mudar({ ...estado, materia: e.target.value })}
          />
          <datalist id="materias-cronometro">
            {sugestoes.map((s) => <option key={s} value={s} />)}
          </datalist>
          <Button size="lg" onClick={alternar}>
            {rodando ? <PauseIcon data-icon="inline-start" /> : <PlayIcon data-icon="inline-start" />}
            {rodando ? 'Pausar' : decorrido ? 'Continuar' : 'Iniciar'}
          </Button>
          <Button type="submit" size="lg" variant="outline" disabled={!decorrido || salvando}>
            <SaveIcon data-icon="inline-start" /> Salvar
          </Button>
          <Button
            size="icon-lg"
            variant="ghost"
            title="Zerar"
            aria-label="Zerar cronômetro"
            disabled={!decorrido}
            onClick={() => window.confirm('Descartar o tempo do cronômetro?') && mudar({ ...ZERADO, materia: estado.materia })}
          >
            <RotateCcwIcon />
          </Button>
        </form>
        {aviso.texto && (
          <p role="alert" className={`mt-2 ${aviso.erro ? 'text-destructive' : 'text-primary'}`}>{aviso.texto}</p>
        )}
      </CardContent>
    </Card>
  )
}
