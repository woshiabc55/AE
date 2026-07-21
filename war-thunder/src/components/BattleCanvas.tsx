/**
 * 战场 Canvas 渲染器 — 俯视 2D 渲染
 *
 * 渲染层级：
 * 1. 地形网格
 * 2. 占领点
 * 3. 弹丸轨迹
 * 4. 载具（车体 + 炮塔 + 血条）
 * 5. 爆炸
 * 6. 视野雾（敌方未发现时半透明）
 */

import { useEffect, useRef } from 'react'
import type { BattleSnapshot } from '../hooks/useBattle'

interface Props {
  snapshot: BattleSnapshot
  cameraPos: { x: number; y: number }
  onMouseMove: (x: number, y: number) => void
  onMouseDown: () => void
  onMouseUp: () => void
}

const VIEW_W = 800
const VIEW_H = 600
const SCALE = 0.6 // 世界单位 → 像素

export default function BattleCanvas({ snapshot, cameraPos, onMouseMove, onMouseDown, onMouseUp }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const camX = cameraPos.x - VIEW_W / SCALE / 2
    const camY = cameraPos.y - VIEW_H / SCALE / 2

    // 清屏
    ctx.fillStyle = '#1a1d12'
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)

    // 地形网格
    ctx.strokeStyle = 'rgba(74, 82, 64, 0.15)'
    ctx.lineWidth = 1
    const gridSize = 50 * SCALE
    const offsetX = -((camX * SCALE) % gridSize)
    const offsetY = -((camY * SCALE) % gridSize)
    for (let x = offsetX; x < VIEW_W; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, VIEW_H)
      ctx.stroke()
    }
    for (let y = offsetY; y < VIEW_H; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(VIEW_W, y)
      ctx.stroke()
    }

    // 占领点
    for (const zone of snapshot.captureZones) {
      const sx = (zone.pos.x - camX) * SCALE
      const sy = (zone.pos.y - camY) * SCALE
      const r = 80 * SCALE
      // 圆圈
      ctx.strokeStyle = zone.owner === 'A' ? '#2e86de' : zone.owner === 'B' ? '#c0392b' : '#8e44ad'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(sx, sy, r, 0, Math.PI * 2)
      ctx.stroke()
      // 进度环
      if (Math.abs(zone.progress) > 1) {
        const color = zone.progress > 0 ? '#2e86de' : '#c0392b'
        ctx.strokeStyle = color
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(sx, sy, r - 4, -Math.PI / 2, -Math.PI / 2 + (Math.abs(zone.progress) / 100) * Math.PI * 2)
        ctx.stroke()
      }
      // 名称
      ctx.fillStyle = '#e6e8ea'
      ctx.font = 'bold 14px Rajdhani'
      ctx.textAlign = 'center'
      ctx.fillText(zone.name, sx, sy - r - 6)
    }

    // 弹丸
    for (const shell of snapshot.shells) {
      const sx = (shell.pos.x - camX) * SCALE
      const sy = (shell.pos.y - camY) * SCALE
      if (sx < -10 || sx > VIEW_W + 10 || sy < -10 || sy > VIEW_H + 10) continue
      ctx.fillStyle = '#f1c40f'
      ctx.beginPath()
      ctx.arc(sx, sy, 2, 0, Math.PI * 2)
      ctx.fill()
      // 拖尾
      ctx.strokeStyle = 'rgba(241, 196, 15, 0.4)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(sx - Math.cos((shell.heading * Math.PI) / 180) * 8, sy - Math.sin((shell.heading * Math.PI) / 180) * 8)
      ctx.stroke()
    }

    // 载具
    const drawVehicle = (v: typeof snapshot.player, isPlayer: boolean) => {
      if (!v) return
      const sx = (v.position.x - camX) * SCALE
      const sy = (v.position.y - camY) * SCALE
      if (sx < -40 || sx > VIEW_W + 40 || sy < -40 || sy > VIEW_H + 40) return

      ctx.save()
      ctx.translate(sx, sy)
      ctx.rotate((v.heading * Math.PI) / 180)

      // 车体
      const w = 28
      const h = 18
      const bodyColor = isPlayer ? '#2e86de' : v.alive ? '#c0392b' : '#555'
      ctx.fillStyle = bodyColor
      ctx.fillRect(-w / 2, -h / 2, w, h)
      ctx.strokeStyle = '#1a1d12'
      ctx.lineWidth = 1
      ctx.strokeRect(-w / 2, -h / 2, w, h)

      // 履带
      ctx.fillStyle = '#0f1113'
      ctx.fillRect(-w / 2, -h / 2 - 2, w, 3)
      ctx.fillRect(-w / 2, h / 2 - 1, w, 3)

      ctx.restore()

      // 炮塔（独立旋转）
      ctx.save()
      ctx.translate(sx, sy)
      ctx.rotate((v.turretHeading * Math.PI) / 180)
      // 炮管
      ctx.fillStyle = '#4a5240'
      ctx.fillRect(0, -1.5, 18, 3)
      // 炮塔本体
      ctx.fillStyle = bodyColor
      ctx.beginPath()
      ctx.arc(0, 0, 7, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#1a1d12'
      ctx.stroke()
      ctx.restore()

      // 血条
      if (v.alive) {
        const hpRatio = v.modules.reduce((s, m) => s + m.hp / m.maxHp, 0) / v.modules.length
        const barW = 26
        ctx.fillStyle = '#1d2024'
        ctx.fillRect(sx - barW / 2, sy - 20, barW, 3)
        ctx.fillStyle = hpRatio > 0.5 ? '#27ae60' : hpRatio > 0.25 ? '#f1c40f' : '#c0392b'
        ctx.fillRect(sx - barW / 2, sy - 20, barW * hpRatio, 3)
      }

      // 标记
      if (!isPlayer && v.alive) {
        ctx.fillStyle = '#c0392b'
        ctx.font = '10px JetBrains Mono'
        ctx.textAlign = 'center'
        ctx.fillText(v.def.name.slice(0, 8), sx, sy + 22)
      }
    }

    // 敌方先画
    for (const e of snapshot.enemies) drawVehicle(e, false)
    // 玩家最后画
    if (snapshot.player) drawVehicle(snapshot.player, true)

    // 爆炸
    for (const ex of snapshot.explosions) {
      const sx = (ex.pos.x - camX) * SCALE
      const sy = (ex.pos.y - camY) * SCALE
      const t = ex.age / 0.5
      const r = ex.size * (1 + t * 2) * SCALE
      ctx.fillStyle = `rgba(231, 119, 34, ${1 - t})`
      ctx.beginPath()
      ctx.arc(sx, sy, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `rgba(241, 196, 15, ${(1 - t) * 0.7})`
      ctx.beginPath()
      ctx.arc(sx, sy, r * 0.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }, [snapshot, cameraPos])

  return (
    <canvas
      ref={canvasRef}
      width={VIEW_W}
      height={VIEW_H}
      className="block cursor-crosshair"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        onMouseMove(e.clientX - rect.left, e.clientY - rect.top)
      }}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    />
  )
}
