import type { Trip } from '../types'
import { toISODate } from '../utils/dates'

function addDays(base: Date, days: number): string {
  const date = new Date(Date.UTC(base.getFullYear(), base.getMonth(), base.getDate() + days))
  return toISODate(date)
}

/** Viagem de exemplo exibida no primeiro acesso, para o app não abrir vazio. */
export function createDemoTrip(today: Date = new Date()): Trip {
  const start = addDays(today, 20)
  const day2 = addDays(today, 21)
  const day3 = addDays(today, 22)
  const end = addDays(today, 25)
  return {
    id: 'demo-lisboa',
    name: 'Férias em Portugal',
    destination: 'Lisboa e Porto, Portugal',
    startDate: start,
    endDate: end,
    budget: 12000,
    currency: 'BRL',
    notes: 'Comprar chip de dados no aeroporto.',
    createdAt: new Date(today).toISOString(),
    itinerary: {
      [start]: [
        { id: 'a1', title: 'Check-in no hotel em Alfama', time: '14:00', place: 'Alfama', done: false },
        { id: 'a2', title: 'Pôr do sol no Miradouro da Graça', time: '18:30', place: 'Graça', done: false },
        { id: 'a3', title: 'Jantar com fado', time: '20:30', place: 'Bairro Alto', done: false },
      ],
      [day2]: [
        { id: 'a4', title: 'Mosteiro dos Jerónimos', time: '09:30', place: 'Belém', done: false },
        { id: 'a5', title: 'Pastéis de Belém', time: '11:30', place: 'Belém', done: false },
        { id: 'a6', title: 'Bonde 28', time: '15:00', place: 'Martim Moniz', done: false },
      ],
      [day3]: [
        { id: 'a7', title: 'Bate-volta para Sintra', time: '08:30', place: 'Sintra', done: false },
      ],
    },
    expenses: [
      { id: 'e1', description: 'Passagens aéreas', amount: 4200, category: 'transporte', date: start },
      { id: 'e2', description: 'Hotel (6 noites)', amount: 3100, category: 'hospedagem', date: start },
      { id: 'e3', description: 'Restaurantes', amount: 850, category: 'alimentacao', date: day2 },
      { id: 'e4', description: 'Ingressos Jerónimos e Sintra', amount: 420, category: 'passeios', date: day3 },
      { id: 'e5', description: 'Lembrancinhas', amount: 260, category: 'compras', date: day3 },
    ],
    packing: [
      { id: 'p1', label: 'Passaporte', packed: true },
      { id: 'p2', label: 'Adaptador de tomada (tipo F)', packed: true },
      { id: 'p3', label: 'Casaco leve', packed: false },
      { id: 'p4', label: 'Tênis confortável', packed: false },
      { id: 'p5', label: 'Seguro-viagem impresso', packed: false },
    ],
  }
}
