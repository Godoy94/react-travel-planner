import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { TripsPage } from './pages/TripsPage'
import { NewTripPage, EditTripPage } from './pages/TripFormPage'
import { TripDetailPage } from './pages/TripDetailPage'
import { ConverterPage } from './pages/ConverterPage'
import { NotFoundPage } from './pages/NotFoundPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TripsPage />} />
        <Route path="viagens/nova" element={<NewTripPage />} />
        <Route path="viagens/:id" element={<TripDetailPage />} />
        <Route path="viagens/:id/editar" element={<EditTripPage />} />
        <Route path="cambio" element={<ConverterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
