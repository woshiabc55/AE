import { useEffect } from 'react';
import { useUIStore } from './store/uiStore';
import { usePlayerStore } from './store/playerStore';
import { Menu } from './ui/pages/Menu';
import { Hangar } from './ui/pages/Hangar';
import { TechTree } from './ui/pages/TechTree';
import { BattlePage } from './ui/pages/BattlePage';
import { Results } from './ui/pages/Results';
import { Settings } from './ui/pages/Settings';

export default function App() {
  const page = useUIStore(s => s.page);
  const loaded = usePlayerStore(s => s.loaded);
  const load = usePlayerStore(s => s.load);

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  if (!loaded) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-steel-900">
        <div className="text-stencil text-3xl text-brass-light tracking-widest blink">
          系统启动中...
        </div>
      </div>
    );
  }

  switch (page) {
    case 'menu':
      return <Menu />;
    case 'hangar':
      return <Hangar />;
    case 'techtree':
      return <TechTree />;
    case 'battle':
      return <BattlePage />;
    case 'results':
      return <Results />;
    case 'settings':
      return <Settings />;
    default:
      return <Menu />;
  }
}
