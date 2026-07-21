import { useEffect, useState } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { useSaveStore } from "@/store/useSaveStore";
import { useUIStore } from "@/store/useUIStore";
import LoadingScreen from "@/components/common/LoadingScreen";
import HomePage from "@/pages/HomePage";
import NightPage from "@/pages/NightPage";
import CustomNightPage from "@/components/CustomNight/CustomNightPage";
import GalleryPage from "@/components/Gallery/GalleryPage";

export default function App() {
  const assetsPreloaded = useUIStore((s) => s.assetsPreloaded);
  const loadSave = useSaveStore((s) => s.load);
  const saveLoaded = useSaveStore((s) => s.loaded);
  const [booting, setBooting] = useState(true);

  // 启动时加载存档
  useEffect(() => {
    void loadSave().finally(() => setBooting(false));
  }, [loadSave]);

  if (booting || !saveLoaded) {
    return (
      <div className="fixed inset-0 bg-ink flex items-center justify-center font-term text-amber tracking-widest">
        加载中...
      </div>
    );
  }

  if (!assetsPreloaded) {
    return <LoadingScreen onDone={() => useUIStore.getState().setAssetsPreloaded(true)} />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/night/:id" element={<NightPage />} />
        <Route path="/custom" element={<CustomNightPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
