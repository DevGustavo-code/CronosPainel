import { useId } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function Campo({ rotulo, ...props }) {
  const id = useId()
  return (
    <div className="grid gap-1.5 text-left">
      <Label htmlFor={id} className="leading-snug text-muted-foreground">
        {rotulo}
      </Label>
      <Input id={id} {...props} />
    </div>
  )
}

// As respostas vão para o PHP numeradas a partir de 1, como respostas[n]
export function CamposPerguntas({ perguntas }) {
  return perguntas.map((pergunta, i) => (
    <Campo key={pergunta} rotulo={pergunta} name={`resposta${i + 1}`} autoComplete="off" required />
  ))
}
