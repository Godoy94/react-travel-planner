/** Move um item de posição retornando um novo array (imutável). */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return [...list]
  const target = Math.max(0, Math.min(to, list.length - 1))
  const copy = [...list]
  const [item] = copy.splice(from, 1)
  copy.splice(target, 0, item)
  return copy
}

export function progress(done: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((done / total) * 100)
}
