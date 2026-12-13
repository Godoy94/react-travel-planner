let counter = 0

/** Gera um identificador curto e único o suficiente para dados locais. */
export function createId(prefix = 'id'): string {
  counter += 1
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}-${Date.now().toString(36)}-${counter}-${random}`
}
