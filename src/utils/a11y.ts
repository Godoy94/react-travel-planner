/** Retorna o id que deve ir em aria-describedby: erro tem prioridade sobre dica. */
export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}
