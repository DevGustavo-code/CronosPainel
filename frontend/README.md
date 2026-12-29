# Front-end

React 19, Vite, Tailwind CSS 4, shadcn/ui (em JavaScript) e Recharts.

| Comando | Função |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (porta 5173) |
| `npm run build` | Gera `dist/` |
| `npm run preview` | Mostra o `dist/` localmente |

Para ter a API disponível, veja [DESENVOLVIMENTO.md](../docs/DESENVOLVIMENTO.md).

## Organização de `src/`

| Caminho | Conteúdo |
|---|---|
| `App.jsx` | Decide entre autenticação e painel |
| `pages/Auth.jsx` | Login, cadastro, recuperação e nova senha |
| `pages/Painel.jsx` | Painel, gráfico e modais |
| `components/campo.jsx` | Campo com rótulo, ícone e mostrar senha |
| `components/cronometro.jsx` | Cronômetro de estudo |
| `components/calendario.jsx` | Calendário de atividade |
| `components/vitrine.jsx` | Painel da marca na tela de login, com o relógio |
| `components/marca.jsx` | Logo e botão de tema |
| `components/ui/` | Componentes do shadcn |
| `lib/api.js` | `buscar` e `enviar` |
| `lib/form.js` | Formulário para objeto |
| `lib/format.js` | Formatação de horas e datas |
| `index.css` | Cores dos temas claro e escuro |

O alias `@` aponta para `src/`. O tema fica no cookie `theme` e é aplicado em `index.html` antes da primeira pintura.
