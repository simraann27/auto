import { useState } from 'react';
import { BookOpen, Layers } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../../data/portfolioData';
import { soundEngine } from '../../../audio/soundEngine';

export function SkillsLibraryPanel() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', ...PORTFOLIO_DATA.skillGroups.map((g) => g.category)];

  const visibleGroups =
    selectedCategory === 'All'
      ? PORTFOLIO_DATA.skillGroups
      : PORTFOLIO_DATA.skillGroups.filter((g) => g.category === selectedCategory);

  return (
    <div className="space-y-4">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedCategory(cat);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Grouped Skill Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {visibleGroups.map((group) => (
          <div
            key={group.category}
            className="rounded-2xl border border-cyan-400/20 bg-slate-950/65 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <BookOpen className="h-3.5 w-3.5" />
                {group.category}
              </div>
              <span className="flex items-center gap-1 font-mono text-[11px] text-slate-400">
                <Layers className="h-3 w-3" />
                {group.skills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-100"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
