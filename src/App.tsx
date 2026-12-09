import { WorldCanvas } from './components/world/WorldCanvas';
import { GameControlsHUD } from './components/ui/GameControlsHUD';
import { MobileControls } from './components/mobile/MobileControls';
import { StartScreen } from './components/ui/StartScreen';

export default function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <WorldCanvas />
      <MobileControls />
      <GameControlsHUD />
      <StartScreen />
    </main>
  );
}
