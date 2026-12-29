async function pedir(caminho, opcoes) {
  const resposta = await fetch(`/api/${caminho}`, opcoes).catch(() => null)
  const dados = await resposta?.json().catch(() => null)
  if (resposta?.ok && dados) return dados

  const erro = new Error(dados?.erro ?? 'Não foi possível falar com o servidor.')
  erro.status = resposta?.status
  throw erro
}

export const buscar = (caminho) => pedir(caminho)

export const enviar = (caminho, corpo) =>
  pedir(caminho, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  })
