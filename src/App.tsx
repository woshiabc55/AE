import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import GamePage from "@/pages/Game";
import Home from "@/pages/Home";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<GamePage />} />
        <Route path="/studio" element={<Home />} />
      </Routes>
    </Router>
  );
}
