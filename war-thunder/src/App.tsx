import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Hangar from './pages/Hangar'
import TechTree from './pages/TechTree'
import VehicleDetail from './pages/VehicleDetail'
import Battle from './pages/Battle'
import Results from './pages/Results'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/hangar" replace />} />
        <Route path="/hangar" element={<Hangar />} />
        <Route path="/techtree/:nation" element={<TechTree />} />
        <Route path="/vehicle/:id" element={<VehicleDetail />} />
        <Route path="/battle" element={<Battle />} />
        <Route path="/results" element={<Results />} />
      </Routes>
    </BrowserRouter>
  )
}
