import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { useGameStore } from '@/store/useGameStore'
import './index.css'

function Root() {
  const init = useGameStore((s) => s.init)
  useEffect(() => { init() }, [init])
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
