import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Projects from "@/pages/Projects";
import Workspace from "@/pages/Workspace";
import Toaster from "@/components/common/Toaster";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/workspace/:id" element={<Workspace />} />
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>
      <Toaster />
    </Router>
  );
}
