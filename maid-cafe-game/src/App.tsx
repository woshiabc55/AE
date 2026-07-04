import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/common/Layout';
import { ToastContainer } from '@/components/common/Toast';
import HomePage from '@/pages/Home';
import ServicePage from '@/pages/Service';
import DressingPage from '@/pages/Dressing';
import LoungePage from '@/pages/Lounge';
import GamesHubPage from '@/pages/GamesHub';
import BrewGame from '@/pages/games/BrewGame';
import DessertGame from '@/pages/games/DessertGame';
import MemoryGame from '@/pages/games/MemoryGame';
import LatteGame from '@/pages/games/LatteGame';
import ShopPage from '@/pages/Shop';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/service" element={<ServicePage />} />
          <Route path="/dressing" element={<DressingPage />} />
          <Route path="/lounge" element={<LoungePage />} />
          <Route path="/games" element={<GamesHubPage />} />
          <Route path="/games/brew" element={<BrewGame />} />
          <Route path="/games/dessert" element={<DessertGame />} />
          <Route path="/games/memory" element={<MemoryGame />} />
          <Route path="/games/latte" element={<LatteGame />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </Layout>
      <ToastContainer />
    </Router>
  );
}
