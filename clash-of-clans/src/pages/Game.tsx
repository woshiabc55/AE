import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/store/useGameStore'
import VillageScene from '@/components/three/VillageScene'
import ResourceBar from '@/components/hud/ResourceBar'
import TopNav from '@/components/hud/TopNav'
import Toasts from '@/components/hud/Toasts'
import BuildMenu from '@/components/hud/BuildMenu'
import BuildingPanel from '@/components/hud/BuildingPanel'
import TrainMenu from '@/components/hud/TrainMenu'
import { Hammer, Swords, X, RefreshCw } from 'lucide-react'

export default function Game() {
  const nav = useNavigate()
  const token = useGameStore((s) => s.token)
  const authLoading = useGameStore((s) => s.authLoading)
  const village = useGameStore((s) => s.village)
  const loading = useGameStore((s) => s.loading)
  const loadVillage = useGameStore((s) => s.loadVillage)
  const refreshUser = useGameStore((s) => s.refreshUser)
  const showBuildMenu = useGameStore((s) => s.showBuildMenu)
  const showTrainMenu = useGameStore((s) => s.showTrainMenu)
  const buildMode = useGameStore((s) => s.buildMode)
  const cancelBuildMode = useGameStore((s) => s.cancelBuildMode)

  // 鉴权重定向
  useEffect(() => {
    if (!authLoading && !token) nav('/login', { replace: true })
  }, [authLoading, token, nav])

  // 周期性刷新：资源产出与建造完成自动结算
  useEffect(() => {
    if (!token) return
    const t = setInterval(() => {
      loadVillage()
      refreshUser()
    }, 8000)
    return () => clearInterval(t)
  }, [token, loadVillage, refreshUser])

  if (authLoading || !token) {
    return <div className="flex h-full items-center justify-center text-parchment/60">加载中…</div>
  }
  if (loading && !village) {
    return <div className="flex h-full items-center justify-center text-parchment/60">读取村庄…</div>
  }
  if (!village) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-parchment/60">
        <p>村庄数据加载失败</p>
        <button onClick={() => loadVillage()} className="btn-gold"><RefreshCw size={16} /> 重试</button>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 3D 场景 */}
      <VillageScene />

      {/* 顶部 HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <ResourceBar />
          <TopNav />
        </div>
      </div>

      {/* 左下：建造/训练入口 */}
      {!buildMode && (
        <div className="pointer-events-auto absolute bottom-4 left-4 z-20 flex flex-col gap-2">
          <button onClick={() => useGameStore.setState({ showBuildMenu: true })}
            className="btn-wood !px-4 !py-3 shadow-wood">
            <Hammer size={18} /> 建造
          </button>
          <button onClick={() => useGameStore.setState({ showTrainMenu: true })}
            className="btn-wood !px-4 !py-3 shadow-wood">
            <Swords size={18} /> 训练
          </button>
        </div>
      )}

      {/* 建造/移动模式提示条 */}
      {buildMode && (
        <div className="pointer-events-auto absolute top-20 left-1/2 z-30 -translate-x-1/2 animate-pop">
          <div className="panel flex items-center gap-3 px-4 py-2.5">
            <span className="font-display text-sm font-bold text-gold">
              {'buildingId' in buildMode ? '选择新位置移动建筑' : '点击空地放置建筑'}
            </span>
            <button onClick={cancelBuildMode} className="btn-danger !px-3 !py-1 text-xs">
              <X size={14} /> 取消
            </button>
          </div>
        </div>
      )}

      {/* 选中建筑面板 */}
      <BuildingPanel />

      {/* 弹窗 */}
      {showBuildMenu && <BuildMenu />}
      {showTrainMenu && <TrainMenu />}

      {/* Toast */}
      <Toasts />
    </div>
  )
}
