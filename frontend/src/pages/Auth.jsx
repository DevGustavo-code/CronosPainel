import { useEffect, useState } from 'react'
import { Campo, CamposPerguntas } from '@/components/campo'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { enviar } from '@/lib/api'
import { dadosDoForm } from '@/lib/form'

const TELAS = {
  login: { titulo: 'PAINEL', texto: 'Acesse sua conta para continuar', acao: 'login', botao: 'Entrar' },
  cadastro: { titulo: 'PAINEL', texto: 'Crie sua conta gratuita', acao: 'registrar', botao: 'Cadastrar agora' },
  recuperar: { titulo: 'RECOVER', texto: 'Responda suas perguntas de segurança.', acao: 'recuperar', botao: 'Continuar' },
  'nova-senha': { titulo: 'NOVA SENHA', texto: 'Escolha sua nova senha.', acao: 'redefinir', botao: 'Redefinir senha' },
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
  const [aviso, setAviso] = useState({ texto: '', erro: false })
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
    setAviso({ texto: '', erro: false })
    try {
      await enviar('auth.php', { acao: tela.acao, ...dadosDoForm(evento.currentTarget) })
      if (rota === 'cadastro') {
        irPara('login')
        setAviso({ texto: 'Conta criada com sucesso! Faça login.', erro: false })
      } else if (rota === 'recuperar') {
        await aoMudar()
        irPara('nova-senha')
      } else if (rota === 'nova-senha') {
        await aoMudar()
        irPara('login')
        setAviso({ texto: 'Senha redefinida com sucesso! Faça login.', erro: false })
      } else {
        irPara('')
        await aoMudar()
      }
    } catch (e) {
      setAviso({ texto: e.message, erro: true })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-8">
      <Card className="w-full max-w-sm [--card-spacing:--spacing(8)]">
        <CardContent className="text-center">
          <h1 className="text-xl font-bold tracking-widest">
            CRONOS <span className="text-primary">{tela.titulo}</span>
          </h1>
          <p className="mt-1 mb-6 text-muted-foreground">{tela.texto}</p>

          {bloqueada ? (
            <p>
              Responda as perguntas de segurança primeiro. <Link para="recuperar">Recuperar senha</Link>
            </p>
          ) : (
            // a key limpa os campos ao trocar de tela
            <form key={rota} onSubmit={aoEnviar} className="grid gap-4">
              {rota === 'login' && (
                <>
                  <Campo rotulo="Usuário" name="usuario" maxLength={20} autoComplete="username" required />
                  <Campo rotulo="Senha" name="senha" type="password" minLength={6} autoComplete="current-password" required />
                </>
              )}
              {rota === 'cadastro' && (
                <>
                  <Campo rotulo="Nome de usuário" name="usuario" minLength={3} maxLength={20} autoComplete="username" required />
                  <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" required />
                </>
              )}
              {(rota === 'cadastro' || rota === 'nova-senha') && (
                <>
                  <Campo rotulo="Senha" name="senha" type="password" minLength={6} autoComplete="new-password" required />
                  <Campo rotulo="Confirmar senha" name="confirmar" type="password" minLength={6} autoComplete="new-password" required />
                </>
              )}
              {rota === 'recuperar' && <Campo rotulo="E-mail cadastrado" name="email" type="email" required />}
              {(rota === 'cadastro' || rota === 'recuperar') && <CamposPerguntas perguntas={sessao.perguntas} />}

              <Button type="submit" size="lg" disabled={enviando}>
                {tela.botao}
              </Button>
            </form>
          )}

          {aviso.texto && (
            <p role="alert" className={`mt-4 ${aviso.erro ? 'text-destructive' : 'text-primary'}`}>
              {aviso.texto}
            </p>
          )}

          <div className="mt-6 grid gap-2 text-muted-foreground">
            {rota === 'login' ? (
              <>
                <p>Esqueceu sua senha? <Link para="recuperar">Recuperar</Link></p>
                <p>Não tem uma conta? <Link para="cadastro">Criar conta</Link></p>
              </>
            ) : (
              <p><Link para="login">Voltar para o login</Link></p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
