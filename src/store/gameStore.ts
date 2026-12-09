import { create } from 'zustand';
import type { CameraMode, DestinationId, QualitySetting } from '../types/portfolio';

export type AvatarOutfitId = 'lavender' | 'sky' | 'periwinkle' | 'mint';

export interface AvatarOutfit {
  id: AvatarOutfitId;
  label: string;
  shirt: string;
  accent: string;
  pants: string;
  hair: string;
  shoes: string;
}

export const AVATAR_OUTFITS: AvatarOutfit[] = [
  {
    id: 'lavender',
    label: 'Lavender Pastel',
    shirt: '#a78bfa',
    accent: '#ddd6fe',
    pants: '#1e293b',
    hair: '#141418',
    shoes: '#f8fafc',
  },
  {
    id: 'sky',
    label: 'Sky Casual',
    shirt: '#60a5fa',
    accent: '#bae6fd',
    pants: '#334155',
    hair: '#141418',
    shoes: '#f8fafc',
  },
  {
    id: 'periwinkle',
    label: 'Periwinkle Blue',
    shirt: '#818cf8',
    accent: '#e0e7ff',
    pants: '#1e1b4b',
    hair: '#141418',
    shoes: '#f1f5f9',
  },
  {
    id: 'mint',
    label: 'Pastel Mint',
    shirt: '#5eead4',
    accent: '#ccfbf1',
    pants: '#334155',
    hair: '#141418',
    shoes: '#f8fafc',
  },
];

export type TouchControlsMode = 'auto' | 'always' | 'off';

interface GameState {
  gameStarted: boolean;
  quality: QualitySetting;
  soundEnabled: boolean;
  cameraMode: CameraMode;
  activeDestination: DestinationId | null;
  nearbyDestination: DestinationId | null;
  pointerLocked: boolean;
  menuOpen: boolean;
  worldMapOpen: boolean;
  touchMode: TouchControlsMode;
  avatarOutfit: AvatarOutfitId;
  respawnNonce: number;

  setQuality: (quality: QualitySetting) => void;
  toggleQuality: () => void;
  toggleSound: () => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  setActiveDestination: (id: DestinationId | null) => void;
  setNearbyDestination: (id: DestinationId | null) => void;
  setPointerLocked: (locked: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  toggleMenuOpen: () => void;
  setWorldMapOpen: (open: boolean) => void;
  toggleWorldMapOpen: () => void;
  cycleTouchMode: () => void;
  setAvatarOutfit: (outfit: AvatarOutfitId) => void;
  triggerRespawn: () => void;
  startGame: () => void;
}

const isLikelyMobile =
  typeof window !== 'undefined' &&
  (window.innerWidth < 768 ||
    (window.innerWidth < 1024 && navigator.maxTouchPoints > 0) ||
    /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

export const useGameStore = create<GameState>((set) => ({
  gameStarted: false,
  quality: isLikelyMobile ? 'low' : 'high',
  soundEnabled: true,
  cameraMode: 'third-person',
  activeDestination: null,
  nearbyDestination: null,
  pointerLocked: false,
  menuOpen: false,
  worldMapOpen: false,
  touchMode: 'auto',
  avatarOutfit: 'lavender',
  respawnNonce: 0,

  setQuality: (quality) => set({ quality }),
  toggleQuality: () =>
    set((state) => ({ quality: state.quality === 'high' ? 'low' : 'high' })),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleCameraMode: () =>
    set((state) => ({
      cameraMode:
        state.cameraMode === 'third-person' ? 'first-person' : 'third-person',
    })),
  setActiveDestination: (activeDestination) => set({ activeDestination }),
  setNearbyDestination: (nearbyDestination) => set({ nearbyDestination }),
  setPointerLocked: (pointerLocked) => set({ pointerLocked }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  toggleMenuOpen: () => set((state) => ({ menuOpen: !state.menuOpen })),
  setWorldMapOpen: (worldMapOpen) => set({ worldMapOpen }),
  toggleWorldMapOpen: () =>
    set((state) => ({ worldMapOpen: !state.worldMapOpen })),
  cycleTouchMode: () =>
    set((state) => ({
      touchMode:
        state.touchMode === 'auto'
          ? 'always'
          : state.touchMode === 'always'
            ? 'off'
            : 'auto',
    })),
  setAvatarOutfit: (avatarOutfit) => set({ avatarOutfit }),
  triggerRespawn: () =>
    set((state) => ({ respawnNonce: state.respawnNonce + 1 })),
  startGame: () => set({ gameStarted: true }),
}));
