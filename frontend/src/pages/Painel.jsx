import { useCallback, useEffect, useState } from 'react'
import {
  CheckIcon, ClockIcon, FlameIcon, LogOutIcon, PlusIcon, TargetIcon, XIcon,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import Calendario from '@/components/calendario'
import { Campo, CamposPerguntas } from '@/components/campo'
import Cronometro from '@/components/cronometro'
import { BotaoTema, Logo } from '@/components/marca'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardAction } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { buscar, enviar } from '@/lib/api'
import { dadosDoForm } from '@/lib/form'
import { diaMes, horas } from '@/lib/format'

const PERIODOS = {
  semana: { nome: 'Semana', meta: 'Meta da semana', intervalo: 'nos últimos 7 dias' },
  mes: { nome: 'Mês', meta: 'Meta do mês', intervalo: 'neste mês' },
  ano: { nome: 'Ano', meta: 'Meta do ano', intervalo: 'neste ano' },
}

function Bloco({ titulo, acao, className, children }) {
  return (
    <Card className={`min-w-0 ${className ?? ''}`}>
      <CardHeader>
        <CardTitle className="text-muted-foreground">{titulo}</CardTitle>
        {acao && <CardAction>{acao}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function Trilho({ valor }) {
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
      <div className="h-full bg-primary" style={{ width: `${valor}%` }} />
    </div>
  )
}

function Indicador({ icone: Icone, titulo, valor, detalhe, acao, children }) {
  return (
    <Card className="min-w-0 transition-shadow hover:ring-primary/40">
      <CardContent className="flex items-start gap-3">
        <span className="rounded-lg bg-primary/10 p-2 text-primary">
          <Icone className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-muted-foreground">{titulo}</h2>
            {acao}
          </div>
          <p className="text-3xl font-bold tabular-nums">{valor}</p>
          {children}
          <p className="mt-1 text-muted-foreground">{detalhe}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function Modal({ titulo, aberto, aoFechar, aoEnviar, children }) {
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      await aoEnviar(dadosDoForm(evento.currentTarget))
      aoFechar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(abrir) => {
        if (!abrir) {
          setErro('')
          aoFechar()
        }
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
        </DialogHeader>
        <form onSubmit={salvar} className="grid gap-4">
          {children}
          {erro && <p role="alert" className="text-destructive">{erro}</p>}
          <div className="flex justify-end gap-2">
            <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={enviando}>Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function Painel({ usuario, perguntas, aoSair }) {
  const [periodo, setPeriodo] = useState('semana')
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')
  const [modal, setModal] = useState(null)
  const [versao, setVersao] = useState(0)

  const tratar = useCallback(
    (e) => (e.status === 401 ? aoSair() : setErro(e.message)),
    [aoSair],
  )

  useEffect(() => {
    let atual = true // ignora respostas de um período que já foi trocado
    buscar(`painel.php?p=${periodo}`).then(
      (d) => {
        if (!atual) return
        setDados(d)
        setErro('')
      },
      (e) => atual && tratar(e),
    )
    return () => {
      atual = false
    }
  }, [periodo, versao, tratar])

  async function salvar(acao, corpo) {
    try {
      await enviar('painel.php', { acao, ...corpo })
    } catch (e) {
      if (e.status === 401) aoSair()
      throw e
    }
    setErro('')
    setVersao((v) => v + 1)
  }

  const executar = (acao, corpo) => salvar(acao, corpo).catch(tratar)
  const fechar = () => setModal(null)
  const sair = () => enviar('auth.php', { acao: 'sair' }).then(aoSair, tratar)

  async function novoObjetivo(evento) {
    evento.preventDefault()
    const form = evento.currentTarget
    try {
      await salvar('novo_objetivo', dadosDoForm(form))
      form.reset()
    } catch (e) {
      tratar(e)
    }
  }

  // os textos acompanham o período dos dados exibidos, não o da aba clicada
  const info = dados && PERIODOS[dados.periodo]
  const progresso = dados?.meta ? Math.min((dados.totalHoras / dados.meta) * 100, 100) : 0

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <span className="mr-2 text-muted-foreground max-sm:hidden">
            Olá, <strong className="text-foreground">{usuario}</strong>
          </span>
          <BotaoTema />
          <Button variant="outline" onClick={sair}>
            <LogOutIcon data-icon="inline-start" /> Sair
          </Button>
        </div>
      </header>

      {erro && <p role="alert" className="mb-4 text-destructive">{erro}</p>}

      {dados && (
        <main className="grid gap-4">
          {dados.semPerguntas && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-primary px-4 py-2.5">
              <span>Cadastre suas perguntas de segurança para poder recuperar a senha.</span>
              <Button variant="outline" onClick={() => setModal('perguntas')}>Cadastrar</Button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Período" className="flex rounded-lg bg-card p-1 ring-1 ring-foreground/10">
              {Object.entries(PERIODOS).map(([chave, p]) => (
                <Button
                  key={chave}
                  variant={chave === periodo ? 'secondary' : 'ghost'}
                  aria-pressed={chave === periodo}
                  className="px-5"
                  onClick={() => setPeriodo(chave)}
                >
                  {p.nome}
                </Button>
              ))}
            </nav>
            <Button size="lg" onClick={() => setModal('horas')}>
              <PlusIcon data-icon="inline-start" /> Registrar estudo
            </Button>
          </div>

          <section className="grid gap-4 lg:grid-cols-3">
            <Indicador
              icone={ClockIcon}
              titulo={`Estudado ${info.intervalo}`}
              valor={horas(dados.totalHoras)}
              detalhe={
                dados.diasEstudo
                  ? `${dados.diasEstudo} ${dados.diasEstudo > 1 ? 'dias' : 'dia'} com estudo · média de ${horas(dados.totalHoras / dados.diasEstudo)}`
                  : 'Nenhum estudo registrado'
              }
            />
            <Indicador
              icone={TargetIcon}
              titulo={info.meta}
              valor={dados.meta ? `${Math.round(progresso)}%` : '—'}
              acao={
                <Button variant="link" size="xs" onClick={() => setModal('meta')}>
                  {dados.meta ? 'Alterar' : 'Definir'}
                </Button>
              }
              detalhe={
                !dados.meta
                  ? 'Defina uma meta para acompanhar o progresso'
                  : dados.totalHoras >= dados.meta
                    ? `Meta de ${dados.meta}h alcançada!`
                    : `Faltam ${horas(dados.meta - dados.totalHoras)} de ${dados.meta}h`
              }
            >
              <Trilho valor={progresso} />
            </Indicador>
            <Indicador
              icone={FlameIcon}
              titulo="Sequência"
              valor={`${dados.sequencia} ${dados.sequencia === 1 ? 'dia' : 'dias'}`}
              detalhe={
                !dados.sequencia
                  ? `Estude hoje para começar · recorde: ${dados.recorde}`
                  : dados.estudouHoje
                    ? `Hoje já conta · recorde: ${dados.recorde}`
                    : `Estude hoje para não perder · recorde: ${dados.recorde}`
              }
            />
          </section>

          <Cronometro
            usuario={usuario}
            sugestoes={dados.sugestoes}
            aoSalvar={(c) => salvar('registrar_estudo', c)}
          />

          <section className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Bloco titulo={`Horas por ${dados.periodo === 'ano' ? 'mês' : 'dia'}`}>
              <ChartContainer
                config={{ horas: { label: 'Horas', color: 'var(--primary)' } }}
                className="aspect-auto h-64 w-full"
              >
                <BarChart data={dados.grafico} margin={{ left: -24 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="rotulo" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} domain={[0, (max) => Math.max(4, Math.ceil(max))]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="horas" fill="var(--color-horas)" radius={4} maxBarSize={40} />
                </BarChart>
              </ChartContainer>
            </Bloco>

            <Bloco titulo="Por matéria">
              {!dados.materias.length && (
                <p className="text-muted-foreground">As matérias aparecem aqui depois do primeiro registro.</p>
              )}
              <ul className="grid gap-3">
                {dados.materias.map((m) => (
                  <li key={m.materia}>
                    <div className="flex justify-between gap-3">
                      <span className="min-w-0 break-words">{m.materia}</span>
                      <strong>{horas(m.total)}</strong>
                    </div>
                    <Trilho valor={(m.total / dados.materias[0].total) * 100} />
                  </li>
                ))}
              </ul>
            </Bloco>
          </section>

          <Bloco titulo="Atividade no último ano">
            <Calendario dias={dados.calendario} />
          </Bloco>

          <section className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Bloco titulo="Últimos registros">
              {!dados.registros.length && (
                <p className="text-muted-foreground">Nada registrado {info.intervalo}.</p>
              )}
              <ul className="divide-y">
                {dados.registros.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 py-2">
                    <time dateTime={r.data} className="text-muted-foreground">{diaMes(r.data)}</time>
                    <span className="min-w-0 flex-1 break-words">{r.materia}</span>
                    <strong>{horas(r.horas)}</strong>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      title="Excluir"
                      aria-label={`Excluir registro de ${r.materia}`}
                      onClick={() => window.confirm('Excluir este registro?') && executar('excluir_registro', { id: r.id })}
                    >
                      <XIcon />
                    </Button>
                  </li>
                ))}
              </ul>
            </Bloco>

            <Bloco titulo="Objetivos">
              <form onSubmit={novoObjetivo} className="mb-2 flex gap-2">
                <Input name="titulo" aria-label="Novo objetivo" placeholder="Novo objetivo" maxLength={200} required />
                <Button type="submit" variant="outline">Adicionar</Button>
              </form>
              {!dados.objetivos.length && <p className="text-muted-foreground">Nenhum objetivo cadastrado.</p>}
              <ul className="divide-y">
                {dados.objetivos.map((o) => {
                  const feito = o.status === 'concluido'
                  return (
                    <li key={o.id} className="flex items-center gap-1 py-2">
                      <span className={`min-w-0 flex-1 break-words ${feito ? 'text-muted-foreground line-through' : ''}`}>
                        {o.descricao}
                      </span>
                      {!feito && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title="Concluir"
                          aria-label={`Concluir ${o.descricao}`}
                          onClick={() => executar('concluir_objetivo', { id: o.id })}
                        >
                          <CheckIcon />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Excluir"
                        aria-label={`Excluir ${o.descricao}`}
                        onClick={() => executar('excluir_objetivo', { id: o.id })}
                      >
                        <XIcon />
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </Bloco>
          </section>

          <Modal
            titulo="Registrar estudo"
            aberto={modal === 'horas'}
            aoFechar={fechar}
            aoEnviar={(c) => salvar('registrar_estudo', c)}
          >
            <Campo rotulo="Matéria" name="materia" list="materias" maxLength={100} placeholder="Ex: PHP" autoComplete="off" required />
            <datalist id="materias">
              {dados.sugestoes.map((s) => <option key={s} value={s} />)}
            </datalist>
            <Campo rotulo="Horas" name="horas" type="number" min="0.25" max="24" step="0.25" placeholder="Ex: 1.5" required />
            <Campo rotulo="Data" name="data" type="date" defaultValue={dados.hoje} max={dados.hoje} required />
          </Modal>

          <Modal
            titulo={info.meta}
            aberto={modal === 'meta'}
            aoFechar={fechar}
            aoEnviar={(c) => salvar('salvar_meta', { ...c, periodo: dados.periodo })}
          >
            <Campo rotulo="Horas desejadas" name="horas" type="number" min="1" defaultValue={dados.meta || ''} required />
          </Modal>

          <Modal
            titulo="Perguntas de segurança"
            aberto={modal === 'perguntas'}
            aoFechar={fechar}
            aoEnviar={(c) => salvar('salvar_perguntas', c)}
          >
            <CamposPerguntas perguntas={perguntas} />
          </Modal>
        </main>
      )}
    </div>
  )
}
