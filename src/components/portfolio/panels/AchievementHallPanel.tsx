import { Award, BadgeCheck, Trophy } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../../data/portfolioData';

export function AchievementHallPanel() {
  return (
    <div className="space-y-5">
      {/* Hackathons & Achievements */}
      <div>
        <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-yellow-300">
          <Trophy className="h-4 w-4" />
          Hackathons &amp; Achievements
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {PORTFOLIO_DATA.achievements.map((item) => (
            <div
              key={item}
              className="flex items-start gap-2.5 rounded-2xl border border-yellow-400/25 bg-yellow-500/10 p-3.5"
            >
              <Award className="mt-0.5 h-4 w-4 shrink-0 text-yellow-300" />
              <span className="text-xs font-semibold leading-snug text-white sm:text-sm">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div>
        <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
          <BadgeCheck className="h-4 w-4" />
          Certifications
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {PORTFOLIO_DATA.certifications.map((cert) => (
            <div
              key={cert}
              className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-slate-950/65 p-3.5"
            >
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span className="text-xs font-medium leading-relaxed text-slate-200">
                {cert}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
