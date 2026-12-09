import { Building2, X } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { BUILDING_PLACEMENTS, getBuildingById } from '../../world/buildingsConfig';
import type { DestinationId } from '../../types/portfolio';
import { soundEngine } from '../../audio/soundEngine';
import { UniversityPanel } from './panels/UniversityPanel';
import { SkillsLibraryPanel } from './panels/SkillsLibraryPanel';
import { TechnologyLabPanel } from './panels/TechnologyLabPanel';
import { ExperienceOfficePanel } from './panels/ExperienceOfficePanel';
import { AchievementHallPanel } from './panels/AchievementHallPanel';
import { MyHomePanel } from './panels/MyHomePanel';

function renderPanel(id: DestinationId) {
  switch (id) {
    case 'university':
      return <UniversityPanel />;
    case 'skills':
      return <SkillsLibraryPanel />;
    case 'projects':
      return <TechnologyLabPanel />;
    case 'experience':
      return <ExperienceOfficePanel />;
    case 'achievements':
      return <AchievementHallPanel />;
    case 'home':
      return <MyHomePanel />;
  }
}

export function DestinationModal() {
  const activeDestination = useGameStore((s) => s.activeDestination);
  const setActiveDestination = useGameStore((s) => s.setActiveDestination);

  if (!activeDestination) return null;

  const building = getBuildingById(activeDestination);
  if (!building) return null;

  const handleClose = () => {
    soundEngine.playClosePanel();
    setActiveDestination(null);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-5"
      onClick={handleClose}
    >
      <div
        className="animate-[fadeIn_180ms_ease-out] flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-900/95 shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 p-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 sm:h-12 sm:w-12"
              style={{ backgroundColor: `${building.accentColor}28` }}
            >
              <Building2
                className="h-5 w-5 sm:h-6 sm:w-6"
                style={{ color: building.accentColor }}
              />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-bold text-white sm:text-2xl">
                {building.name}
              </h2>
              <p className="truncate text-xs text-slate-400 sm:text-sm">
                {building.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white"
            aria-label="Close panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Section Tabs inside modal */}
        <div className="flex touch-pan-x gap-1.5 overflow-x-auto border-b border-white/10 bg-slate-950/55 px-4 py-2.5 sm:px-6">
          {BUILDING_PLACEMENTS.map((dest) => {
            const isCurrent = dest.id === activeDestination;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveDestination(dest.id);
                }}
                className={`min-h-[38px] shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  isCurrent
                    ? 'border-white/30 bg-white/15 text-white'
                    : 'border-transparent bg-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
                style={
                  isCurrent
                    ? { borderColor: dest.accentColor, color: dest.accentColor }
                    : undefined
                }
              >
                {dest.name}
              </button>
            );
          })}
        </div>

        {/* Scrollable Portfolio Content */}
        <div className="flex-1 touch-pan-y overflow-y-auto overscroll-contain p-4 sm:p-6">
          {renderPanel(activeDestination)}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-slate-950/45 px-4 py-3 sm:px-6 sm:py-3.5">
          <span className="hidden text-xs text-slate-400 lg:inline">
            Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">E</kbd> or{' '}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">ESC</kbd> to return to world
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] w-full rounded-xl bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25 sm:ml-auto sm:w-auto"
          >
            Close &amp; Continue Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
