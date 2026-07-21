/**
 * 本地开发服务器入口
 */
import app from './app.js'
import { initDb, dbMode } from './db.js'
import { seedBots } from './seed.js'

const PORT = process.env.PORT || 3001

async function main() {
  await initDb()
  console.log(`[db] 数据库就绪 (${dbMode()})`)
  await seedBots()

  const server = app.listen(PORT, () => {
    console.log(`Server ready on port ${PORT}`)
  })

  process.on('SIGTERM', () => {
    server.close(() => process.exit(0))
  })
  process.on('SIGINT', () => {
    server.close(() => process.exit(0))
  })
}

main().catch((e) => {
  console.error('启动失败:', e)
  process.exit(1)
})
