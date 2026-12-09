import { Award, Calendar, GraduationCap, MapPin, School } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../../data/portfolioData';

export function UniversityPanel() {
  const { undergraduate, higherSecondary, secondary } = PORTFOLIO_DATA.education;

  return (
    <div className="space-y-4">
      {/* Undergraduate Education Card */}
      <div className="rounded-2xl border border-cyan-400/25 bg-slate-950/75 p-5 shadow-lg backdrop-blur-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/15 text-cyan-300">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded-md bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                Undergraduate Education
              </span>
              <h3 className="mt-1.5 font-display text-lg font-bold text-white sm:text-xl">
                {undergraduate.degree}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
                <MapPin className="h-4 w-4 shrink-0 text-teal-400" />
                <span>{undergraduate.institution}</span>
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-cyan-300" />
                <span>Duration: {undergraduate.duration}</span>
              </div>
            </div>
          </div>

          {/* Highlighted Current CGPA */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-teal-400/40 bg-teal-500/15 px-4 py-3">
            <Award className="h-5 w-5 text-teal-300" />
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                Current CGPA
              </div>
              <div className="font-display text-2xl font-extrabold leading-tight text-white">
                {undergraduate.cgpa}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Higher Secondary (XII) & Secondary (X) Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-cyan-300">
              <School className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                {higherSecondary.title}
              </span>
              <h4 className="mt-1 font-display text-base font-bold text-white">
                {higherSecondary.institution}
              </h4>
              <p className="mt-1 text-xs text-slate-300">
                Stream: <span className="font-medium text-slate-100">{higherSecondary.stream}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-xs font-medium text-slate-400">Percentage</span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 font-display text-sm font-bold text-cyan-200">
              <Award className="h-3.5 w-3.5" />
              {higherSecondary.percentage}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-teal-300">
              <School className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-300">
                {secondary.title}
              </span>
              <h4 className="mt-1 font-display text-base font-bold text-white">
                {secondary.institution}
              </h4>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-xs font-medium text-slate-400">Percentage</span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/30 bg-teal-500/15 px-2.5 py-1 font-display text-sm font-bold text-teal-200">
              <Award className="h-3.5 w-3.5" />
              {secondary.percentage}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
