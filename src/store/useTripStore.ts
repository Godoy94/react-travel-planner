import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { createDemoTrip } from '../data/demo'
import type { Activity, Expense, PackingItem, Trip, TripInput } from '../types'
import { createId } from '../utils/id'
import { tripDays } from '../utils/dates'
import { moveItem } from '../utils/list'

export const STORAGE_KEY = 'rota-viva:trips'

export interface TripState {
  trips: Trip[]
  addTrip: (input: TripInput) => string
  updateTrip: (id: string, input: TripInput) => void
  removeTrip: (id: string) => void
  addActivity: (tripId: string, day: string, data: Omit<Activity, 'id' | 'done'>) => void
  updateActivity: (tripId: string, day: string, activityId: string, patch: Partial<Activity>) => void
  removeActivity: (tripId: string, day: string, activityId: string) => void
  moveActivity: (tripId: string, day: string, from: number, to: number) => void
  addExpense: (tripId: string, data: Omit<Expense, 'id'>) => void
  removeExpense: (tripId: string, expenseId: string) => void
  addPackingItem: (tripId: string, label: string) => void
  togglePackingItem: (tripId: string, itemId: string) => void
  removePackingItem: (tripId: string, itemId: string) => void
  addPackingItems: (tripId: string, labels: string[]) => void
  reset: () => void
}

type Updater = (trip: Trip) => Trip

function updateTripIn(trips: Trip[], id: string, updater: Updater): Trip[] {
  return trips.map((trip) => (trip.id === id ? updater(trip) : trip))
}

function updateDay(trip: Trip, day: string, fn: (list: Activity[]) => Activity[]): Trip {
  return { ...trip, itinerary: { ...trip.itinerary, [day]: fn(trip.itinerary[day] ?? []) } }
}

/** Remove do roteiro dias que ficaram fora do novo intervalo de datas. */
function pruneItinerary(itinerary: Trip['itinerary'], start: string, end: string) {
  const days = new Set(tripDays(start, end))
  return Object.fromEntries(Object.entries(itinerary).filter(([day]) => days.has(day)))
}

export const useTripStore = create<TripState>()(
  persist(
    (set) => ({
      trips: [createDemoTrip()],

      addTrip: (input) => {
        const id = createId('trip')
        const trip: Trip = {
          ...input,
          id,
          createdAt: new Date().toISOString(),
          itinerary: {},
          expenses: [],
          packing: [],
        }
        set((s) => ({ trips: [trip, ...s.trips] }))
        return id
      },

      updateTrip: (id, input) =>
        set((s) => ({
          trips: updateTripIn(s.trips, id, (trip) => ({
            ...trip,
            ...input,
            itinerary: pruneItinerary(trip.itinerary, input.startDate, input.endDate),
          })),
        })),

      removeTrip: (id) => set((s) => ({ trips: s.trips.filter((t) => t.id !== id) })),

      addActivity: (tripId, day, data) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) =>
            updateDay(trip, day, (list) => [...list, { ...data, id: createId('act'), done: false }]),
          ),
        })),

      updateActivity: (tripId, day, activityId, patch) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) =>
            updateDay(trip, day, (list) =>
              list.map((a) => (a.id === activityId ? { ...a, ...patch } : a)),
            ),
          ),
        })),

      removeActivity: (tripId, day, activityId) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) =>
            updateDay(trip, day, (list) => list.filter((a) => a.id !== activityId)),
          ),
        })),

      moveActivity: (tripId, day, from, to) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) =>
            updateDay(trip, day, (list) => moveItem(list, from, to)),
          ),
        })),

      addExpense: (tripId, data) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) => ({
            ...trip,
            expenses: [...trip.expenses, { ...data, id: createId('exp') }],
          })),
        })),

      removeExpense: (tripId, expenseId) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) => ({
            ...trip,
            expenses: trip.expenses.filter((e) => e.id !== expenseId),
          })),
        })),

      addPackingItem: (tripId, label) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) => ({
            ...trip,
            packing: [...trip.packing, { id: createId('pack'), label: label.trim(), packed: false }],
          })),
        })),

      addPackingItems: (tripId, labels) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) => {
            const existing = new Set(trip.packing.map((p) => p.label.toLowerCase()))
            const fresh: PackingItem[] = labels
              .filter((label) => !existing.has(label.toLowerCase()))
              .map((label) => ({ id: createId('pack'), label, packed: false }))
            return { ...trip, packing: [...trip.packing, ...fresh] }
          }),
        })),

      togglePackingItem: (tripId, itemId) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) => ({
            ...trip,
            packing: trip.packing.map((p) => (p.id === itemId ? { ...p, packed: !p.packed } : p)),
          })),
        })),

      removePackingItem: (tripId, itemId) =>
        set((s) => ({
          trips: updateTripIn(s.trips, tripId, (trip) => ({
            ...trip,
            packing: trip.packing.filter((p) => p.id !== itemId),
          })),
        })),

      reset: () => set({ trips: [createDemoTrip()] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ trips: s.trips }),
    },
  ),
)

export function useTrip(id: string | undefined): Trip | undefined {
  return useTripStore((s) => s.trips.find((t) => t.id === id))
}
