import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// 游戏涉及 rAF 主循环与指针锁，关闭 StrictMode 以避免开发期双重挂载
createRoot(document.getElementById("root")!).render(<App />);
