import { describe, expect, it } from 'vitest'
import { moveItem, progress } from './list'

describe('moveItem', () => {
  const list = ['a', 'b', 'c', 'd']

  it('move para baixo e para cima sem mutar o original', () => {
    expect(moveItem(list, 0, 2)).toEqual(['b', 'c', 'a', 'd'])
    expect(moveItem(list, 3, 0)).toEqual(['d', 'a', 'b', 'c'])
    expect(list).toEqual(['a', 'b', 'c', 'd'])
  })

  it('limita o destino ao tamanho da lista e ignora origem inválida', () => {
    expect(moveItem(list, 1, 99)).toEqual(['a', 'c', 'd', 'b'])
    expect(moveItem(list, 2, -5)).toEqual(['c', 'a', 'b', 'd'])
    expect(moveItem(list, 9, 0)).toEqual(list)
    expect(moveItem(list, 1, 1)).toEqual(list)
  })
})

describe('progress', () => {
  it('calcula percentual arredondado', () => {
    expect(progress(1, 3)).toBe(33)
    expect(progress(3, 3)).toBe(100)
    expect(progress(0, 0)).toBe(0)
  })
})
