import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEY, useTripStore } from './useTripStore'

const input = {
  name: 'Fim de semana no Rio',
  destination: 'Rio de Janeiro',
  startDate: '2027-03-05',
  endDate: '2027-03-07',
  budget: 2000,
  currency: 'BRL' as const,
}

const store = () => useTripStore.getState()
const trip = (id: string) => store().trips.find((t) => t.id === id)!

describe('useTripStore', () => {
  beforeEach(() => useTripStore.setState({ trips: [] }))

  it('cria viagem vazia e persiste no localStorage', () => {
    const id = store().addTrip(input)
    expect(trip(id)).toMatchObject({ ...input, itinerary: {}, expenses: [], packing: [] })
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Fim de semana no Rio')
  })

  it('adiciona, reordena, conclui e remove atividades de um dia', () => {
    const id = store().addTrip(input)
    const day = '2027-03-05'
    store().addActivity(id, day, { title: 'Cristo' })
    store().addActivity(id, day, { title: 'Pão de Açúcar', time: '16:00' })
    store().addActivity(id, day, { title: 'Lapa' })
    store().moveActivity(id, day, 2, 0)
    expect(trip(id).itinerary[day].map((a) => a.title)).toEqual(['Lapa', 'Cristo', 'Pão de Açúcar'])

    const cristo = trip(id).itinerary[day][1]
    store().updateActivity(id, day, cristo.id, { done: true })
    expect(trip(id).itinerary[day][1].done).toBe(true)

    store().removeActivity(id, day, cristo.id)
    expect(trip(id).itinerary[day]).toHaveLength(2)
  })

  it('ao encurtar as datas remove dias que ficaram fora do roteiro', () => {
    const id = store().addTrip(input)
    store().addActivity(id, '2027-03-05', { title: 'A' })
    store().addActivity(id, '2027-03-07', { title: 'B' })
    store().updateTrip(id, { ...input, endDate: '2027-03-06' })
    expect(Object.keys(trip(id).itinerary)).toEqual(['2027-03-05'])
    expect(trip(id).endDate).toBe('2027-03-06')
  })

  it('gerencia gastos', () => {
    const id = store().addTrip(input)
    store().addExpense(id, { description: 'Hotel', amount: 900, category: 'hospedagem', date: '2027-03-05' })
    expect(trip(id).expenses).toHaveLength(1)
    store().removeExpense(id, trip(id).expenses[0].id)
    expect(trip(id).expenses).toHaveLength(0)
  })

  it('gerencia a bagagem sem duplicar sugestões', () => {
    const id = store().addTrip(input)
    store().addPackingItem(id, '  Protetor solar ')
    store().addPackingItems(id, ['protetor solar', 'Chinelo'])
    expect(trip(id).packing.map((p) => p.label)).toEqual(['Protetor solar', 'Chinelo'])
    const item = trip(id).packing[0]
    store().togglePackingItem(id, item.id)
    expect(trip(id).packing[0].packed).toBe(true)
    store().removePackingItem(id, item.id)
    expect(trip(id).packing).toHaveLength(1)
  })

  it('exclui viagem e restaura a demonstração', () => {
    const id = store().addTrip(input)
    store().removeTrip(id)
    expect(store().trips).toHaveLength(0)
    store().reset()
    expect(store().trips[0].id).toBe('demo-lisboa')
  })
})
