import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { EventsPage } from './pages/EventsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PairingPage } from './pages/PairingPage';
import { ReservationPage } from './pages/ReservationPage';
import { WineDetailPage } from './pages/WineDetailPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="carta" element={<MenuPage />} />
        <Route path="vinhos/:id" element={<WineDetailPage />} />
        <Route path="harmonizacao" element={<PairingPage />} />
        <Route path="eventos" element={<EventsPage />} />
        <Route path="reservas" element={<ReservationPage />} />
        <Route path="favoritos" element={<FavoritesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
