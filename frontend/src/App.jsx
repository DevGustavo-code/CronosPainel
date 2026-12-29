import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { buscar } from '@/lib/api'
import Auth from '@/pages/Auth'

const Painel = lazy(() => import('@/pages/Painel'))

export default function App() {
  const [sessao, setSessao] = useState(null)
  const [falha, setFalha] = useState('')

  const atualizar = useCallback(
    () => buscar('auth.php').then(setSessao, (e) => setFalha(e.message)),
    [],
  )

  useEffect(() => {
    atualizar()
  }, [atualizar])

  if (falha) return <p className="p-10 text-center text-destructive">{falha}</p>
  if (!sessao) return null

  return sessao.usuario ? (
    <Suspense>
      <Painel usuario={sessao.usuario} perguntas={sessao.perguntas} aoSair={atualizar} />
    </Suspense>
  ) : (
    <Auth sessao={sessao} aoMudar={atualizar} />
  )
}
