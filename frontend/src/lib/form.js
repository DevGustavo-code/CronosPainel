// Converte o formulário em objeto, agrupando resposta1..3 em "respostas"
export function dadosDoForm(form) {
  const dados = {}
  for (const [nome, valor] of new FormData(form)) {
    const resposta = nome.match(/^resposta(\d+)$/)
    if (resposta) (dados.respostas ??= {})[resposta[1]] = valor
    else dados[nome] = valor
  }
  return dados
}
