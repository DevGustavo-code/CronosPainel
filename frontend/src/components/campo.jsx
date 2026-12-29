import { useId, useState } from 'react'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function Campo({ rotulo, icone: Icone, type, className = '', ...props }) {
  const id = useId()
  const [visivel, setVisivel] = useState(false)
  const senha = type === 'password'
  const Olho = visivel ? EyeOffIcon : EyeIcon

  return (
    <div className="grid gap-1.5 text-left">
      <Label htmlFor={id} className="leading-snug text-muted-foreground">
        {rotulo}
      </Label>
      <div className="relative">
        {Icone && (
          <Icone aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        )}
        <Input
          id={id}
          type={senha && visivel ? 'text' : type}
          className={`${Icone ? 'pl-9' : ''} ${senha ? 'pr-10' : ''} ${className}`}
          {...props}
        />
        {senha && (
          <button
            type="button"
            onClick={() => setVisivel(!visivel)}
            aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={visivel}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Olho className="size-4" />
          </button>
        )}
      </div>
    </div>
  )
}

// As respostas vão para o PHP numeradas a partir de 1, como respostas[n]
export function CamposPerguntas({ perguntas, ...props }) {
  return perguntas.map((pergunta, i) => (
    <Campo key={pergunta} rotulo={pergunta} name={`resposta${i + 1}`} autoComplete="off" required {...props} />
  ))
}
