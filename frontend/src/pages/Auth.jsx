import { useEffect, useState } from 'react'
import { ArrowRightIcon, LoaderCircleIcon, LockIcon, MailIcon, UserIcon } from 'lucide-react'
import { Campo, CamposPerguntas } from '@/components/campo'
import { BotaoTema, Logo } from '@/components/marca'
import { Button } from '@/components/ui/button'
import Vitrine from '@/components/vitrine'
import { enviar } from '@/lib/api'
import { dadosDoForm } from '@/lib/form'

const TELAS = {
  login: { titulo: 'Bem-vindo de volta', texto: 'Acesse sua conta para continuar', acao: 'login', botao: 'Entrar' },
  cadastro: { titulo: 'Criar conta', texto: 'Crie sua conta gratuita', acao: 'registrar', botao: 'Cadastrar agora' },
  recuperar: { titulo: 'Recuperar senha', texto: 'Responda suas perguntas de segurança.', acao: 'recuperar', botao: 'Continuar' },
  'nova-senha': { titulo: 'Nova senha', texto: 'Escolha sua nova senha.', acao: 'redefinir', botao: 'Redefinir senha' },
}

const rotaAtual = () => {
  const rota = window.location.hash.slice(2)
  return rota in TELAS ? rota : 'login'
}

const irPara = (rota) => {
  window.location.hash = `/${rota}`
}

function Link({ para, children }) {
  return (
    <a href={`#/${para}`} className="font-semibold text-primary hover:underline">
      {children}
    </a>
  )
}

export default function Auth({ sessao, aoMudar }) {
  const [rota, setRota] = useState(rotaAtual)
  const [aviso, setAviso] = useState({ texto: '', erro: false, rota: '' })
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    const mudar = () => setRota(rotaAtual())
    window.addEventListener('hashchange', mudar)
    return () => window.removeEventListener('hashchange', mudar)
  }, [])

  const tela = TELAS[rota]
  const bloqueada = rota === 'nova-senha' && !sessao.podeRedefinir

  async function aoEnviar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setAviso({ texto: '', erro: false, rota })
    try {
      await enviar('auth.php', { acao: tela.acao, ...dadosDoForm(evento.currentTarget) })
      if (rota === 'cadastro') {
        irPara('login')
        setAviso({ texto: 'Conta criada com sucesso! Faça login.', erro: false, rota: 'login' })
      } else if (rota === 'recuperar') {
        await aoMudar()
        irPara('nova-senha')
      } else if (rota === 'nova-senha') {
        await aoMudar()
        irPara('login')
        setAviso({ texto: 'Senha redefinida com sucesso! Faça login.', erro: false, rota: 'login' })
      } else {
        irPara('')
        await aoMudar()
      }
    } catch (e) {
      setAviso({ texto: e.message, erro: true, rota })
    } finally {
      setEnviando(false)
    }
  }

  const campo = { className: 'h-11' }

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <Vitrine />

      <main className="relative flex flex-col items-center justify-center px-6 py-16">
        <BotaoTema className="absolute top-4 right-4" />

        {/* a key refaz a animação e limpa os campos ao trocar de tela */}
        <div key={rota} className="w-full max-w-sm animate-in duration-500 fade-in slide-in-from-bottom-3 motion-reduce:animate-none">
          <Logo className="mb-8 lg:hidden" />
          <h1 className="text-3xl font-bold">{tela.titulo}</h1>
          <p className="mt-1 mb-8 text-muted-foreground">{tela.texto}</p>

          {bloqueada ? (
            <p>
              Responda as perguntas de segurança primeiro. <Link para="recuperar">Recuperar senha</Link>
            </p>
          ) : (
            <form onSubmit={aoEnviar} className="grid gap-4">
              {rota === 'login' && (
                <>
                  <Campo {...campo} icone={UserIcon} rotulo="Usuário ou e-mail" name="usuario" maxLength={100} autoComplete="username" required />
                  <Campo {...campo} icone={LockIcon} rotulo="Senha" name="senha" type="password" minLength={6} autoComplete="current-password" required />
                  <p className="-mt-2 text-right">
                    <Link para="recuperar">Esqueceu a senha?</Link>
                  </p>
                </>
              )}
              {rota === 'cadastro' && (
                <>
                  <Campo {...campo} icone={UserIcon} rotulo="Nome de usuário" name="usuario" minLength={3} maxLength={20} pattern="[^@]+" title="Sem o caractere @" autoComplete="username" required />
                  <Campo {...campo} icone={MailIcon} rotulo="E-mail" name="email" type="email" autoComplete="email" required />
                </>
              )}
              {(rota === 'cadastro' || rota === 'nova-senha') && (
                <>
                  <Campo {...campo} icone={LockIcon} rotulo="Senha" name="senha" type="password" minLength={6} autoComplete="new-password" required />
                  <Campo {...campo} icone={LockIcon} rotulo="Confirmar senha" name="confirmar" type="password" minLength={6} autoComplete="new-password" required />
                </>
              )}
              {rota === 'recuperar' && <Campo {...campo} icone={MailIcon} rotulo="E-mail cadastrado" name="email" type="email" required />}
              {(rota === 'cadastro' || rota === 'recuperar') && <CamposPerguntas {...campo} perguntas={sessao.perguntas} />}

              <Button type="submit" size="lg" className="mt-2 h-11 text-base" disabled={enviando}>
                {tela.botao}
                {enviando ? <LoaderCircleIcon className="animate-spin" /> : <ArrowRightIcon />}
              </Button>
            </form>
          )}

          {aviso.texto && aviso.rota === rota && (
            <p
              role="alert"
              className={`mt-4 rounded-lg px-3 py-2 ${aviso.erro ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}
            >
              {aviso.texto}
            </p>
          )}

          <p className="mt-8 text-center text-muted-foreground">
            {rota === 'login' ? (
              <>Não tem uma conta? <Link para="cadastro">Criar conta</Link></>
            ) : (
              <Link para="login">Voltar para o login</Link>
            )}
          </p>
        </div>
      </main>
    </div>
  )
}
