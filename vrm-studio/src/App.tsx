import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Studio } from "@/pages/Studio";
import { Projects } from "@/pages/Projects";
import { Toast } from "@/components/common/Toast";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Studio />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </Router>
  );
}
