# ⏱️ Cronos Painel

Sistema web de produtividade e controle de estudos: registre horas, defina metas, acompanhe o progresso em gráficos e organize seus objetivos.

Front-end em **React**, API em **PHP** e banco **MariaDB**, tudo rodando em **Docker**.

![Tela de login](docs/img/login.png)

![Painel no tema escuro](docs/img/painel-escuro.png)

| Tema claro | Registro de estudo |
|---|---|
| ![Painel no tema claro](docs/img/painel-claro.png) | ![Modal de registro](docs/img/modal.png) |

## 🚀 Funcionalidades

- Cadastro, login (com usuário ou e-mail) e logout
- Recuperação de senha por perguntas de segurança
- Registro e exclusão de horas de estudo por matéria
- Cronômetro de estudo que salva o tempo como registro
- Sequência de dias estudados e recorde
- Calendário de atividade do último ano
- Gráfico de horas por semana, mês ou ano
- Meta de horas para cada período
- Lista de objetivos (criar, concluir, excluir)
- Temas escuro e claro, lembrados pelo navegador
- Layout adaptado a celular

## ⚙️ Como rodar

Só é preciso ter o Docker com o Compose.

```bash
git clone https://github.com/DevGustavo-code/CronosPainel.git
cd CronosPainel
docker compose up -d --build
```

Se você já usava a versão anterior, [atualize o banco](docs/BANCO.md#atualizar-um-banco-da-versão-anterior).

Acesse **http://localhost:8080** e crie sua conta. O banco é criado na primeira execução.

Para parar: `docker compose down` (os dados são mantidos).

## 🛠️ Tecnologias

| Camada | Ferramentas |
|---|---|
| Front-end | React 19, Vite, Tailwind CSS 4, shadcn/ui, Recharts |
| API | PHP 8.3 (PDO), respostas em JSON |
| Banco | MariaDB 11 |
| Execução | Docker Compose, Apache |

## 📚 Documentação

| Documento | Conteúdo |
|---|---|
| [Arquitetura](docs/ARQUITETURA.md) | Pastas, fluxo e decisões |
| [API](docs/API.md) | Rotas, parâmetros e erros |
| [Banco de dados](docs/BANCO.md) | Tabelas, backup e reinício |
| [Desenvolvimento](docs/DESENVOLVIMENTO.md) | Ambiente local e problemas comuns |
| [Segurança e publicação](docs/SEGURANCA.md) | Proteções e o que falta para produção |
| [Testes automatizados](tests/README.md) | Robot Framework: instalação, casos e manutenção |
| [Front-end](frontend/README.md) | Organização do código React |
| [Histórico de mudanças](CHANGELOG.md) | O que mudou na migração |

## 📈 Próximas melhorias

- Envio de e-mail para recuperar a senha
- Modo Pomodoro no cronômetro
- Categorias de matérias
- Perfil do usuário
- Testes automatizados do painel

<h2>👨‍💻 Autor</h2>

<p>
  <strong>Gustavo</strong><br>
  🎓 Estudante de Análise e Desenvolvimento de Sistemas<br>
  💻 Foco em Back-end, Sistemas Web e Projetos práticos<br>
  🔗 Projeto desenvolvido para estudo e portfólio
</p>

<hr>

<h2>📄 Licença</h2>

<p>
  Este projeto é de uso livre para fins educacionais.<br>
  Sinta-se à vontade para estudar, modificar e evoluir 🚀
</p>
