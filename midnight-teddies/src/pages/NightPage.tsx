import { Navigate, useParams } from "react-router-dom";
import GameScreen from "@/components/Game/GameScreen";

export default function NightPage() {
  const { id } = useParams<{ id: string }>();
  const night = Number(id);
  if (!Number.isFinite(night) || night < 1 || night > 7) {
    return <Navigate to="/" replace />;
  }
  return <GameScreen night={night} />;
}
