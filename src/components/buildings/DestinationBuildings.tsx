import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { BUILDING_PLACEMENTS, findNearbyBuilding } from '../../world/buildingsConfig';
import { playerRuntime } from '../../world/playerRuntime';
import { soundEngine } from '../../audio/soundEngine';
import { BuildingSignboard, EntranceBeaconRing } from './BuildingShared';
import {
  AchievementHallModel,
  ExperienceOfficeModel,
  MyHomeModel,
  SkillsLibraryModel,
  TechnologyLabModel,
  UniversityModel,
} from './BuildingModels';
import type { DestinationId } from '../../types/portfolio';

function renderModelById(id: DestinationId) {
  switch (id) {
    case 'university':
      return <UniversityModel />;
    case 'skills':
      return <SkillsLibraryModel />;
    case 'projects':
      return <TechnologyLabModel />;
    case 'experience':
      return <ExperienceOfficeModel />;
    case 'achievements':
      return <AchievementHallModel />;
    case 'home':
      return <MyHomeModel />;
  }
}

export function DestinationBuildings() {
  const nearbyDestination = useGameStore((s) => s.nearbyDestination);

  // Proximity detection + [E] interaction key listener
  useEffect(() => {
    const interval = window.setInterval(() => {
      const p = playerRuntime.position;
      const nearby = findNearbyBuilding(p.x, p.z);
      if (useGameStore.getState().nearbyDestination !== nearby) {
        useGameStore.getState().setNearbyDestination(nearby);
      }
    }, 100);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && !e.repeat) {
        const state = useGameStore.getState();
        if (!state.gameStarted || state.menuOpen) return;

        if (state.activeDestination) {
          state.setActiveDestination(null);
          soundEngine.playClosePanel();
          return;
        }

        if (state.nearbyDestination) {
          if (document.pointerLockElement) {
            document.exitPointerLock?.();
          }
          state.setActiveDestination(state.nearbyDestination);
          soundEngine.playOpenPanel();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <group>
      {BUILDING_PLACEMENTS.map((b) => {
        const isNearby = nearbyDestination === b.id;
        return (
          <group
            key={b.id}
            position={[b.x, b.y, b.z]}
            rotation={[0, b.rotationY, 0]}
          >
            {renderModelById(b.id)}
            <BuildingSignboard
              title={b.name}
              subtitle={b.subtitle}
              accent={b.accentColor}
            />
            <EntranceBeaconRing accent={b.accentColor} active={isNearby} />
          </group>
        );
      })}
    </group>
  );
}
