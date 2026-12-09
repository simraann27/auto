import { Briefcase, Building2, Calendar } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../../data/portfolioData';

export function ExperienceOfficePanel() {
  return (
    <div className="space-y-4">
      {PORTFOLIO_DATA.experience.map((exp, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-pink-400/25 bg-gradient-to-br from-pink-500/15 via-slate-950/85 to-slate-950/95 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-500/20 text-pink-300">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-md bg-pink-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-pink-300">
                  Internship Experience
                </span>
                <h3 className="mt-1.5 font-display text-lg font-bold text-white sm:text-xl">
                  {exp.role}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-pink-200">
                  <Building2 className="h-4 w-4 text-pink-400" />
                  <span>{exp.company}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-pink-300" />
              <span>{exp.duration}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
