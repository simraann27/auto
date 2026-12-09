import { CheckCircle2, Code2, Monitor } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../../data/portfolioData';
import type { ProjectItem } from '../../../types/portfolio';

function ProjectScreenshotPlaceholder({ project }: { project: ProjectItem }) {
  return (
    <div
      className="relative flex h-32 w-full flex-col justify-between overflow-hidden rounded-xl border border-white/15 p-3"
      style={{
        background: `linear-gradient(135deg, ${project.accentColor}22 0%, #090d16 72%, ${project.accentColor}12 100%)`,
      }}
    >
      {/* Top mock window bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-400/80" />
          <span className="h-2 w-2 rounded-full bg-amber-400/80" />
          <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
        </div>
        <span className="rounded bg-black/40 px-2 py-0.5 font-mono text-[10px] text-slate-300">
          PROJECT PREVIEW
        </span>
      </div>

      {/* Project visual thumbnail */}
      <div className="my-auto flex items-center gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 shadow-inner"
          style={{ backgroundColor: `${project.accentColor}30` }}
        >
          <Monitor className="h-5 w-5 text-white" />
        </div>
        <div className="space-y-1.5">
          <div className="font-display text-sm font-bold text-white">
            {project.title}
          </div>
          <div className="flex gap-1.5">
            <span
              className="h-1.5 w-14 rounded-full"
              style={{ backgroundColor: project.accentColor }}
            />
            <span className="h-1.5 w-8 rounded-full bg-white/20" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TechnologyLabPanel() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {PORTFOLIO_DATA.projects.map((project) => (
        <article
          key={project.id}
          className="flex flex-col justify-between rounded-2xl border border-white/15 bg-slate-950/75 p-4 transition hover:border-white/30"
        >
          <div className="space-y-3">
            <ProjectScreenshotPlaceholder project={project} />

            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Code2
                  className="h-4 w-4 shrink-0"
                  style={{ color: project.accentColor }}
                />
                {project.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {project.description}
              </p>
            </div>

            {/* Technology Stack */}
            <div>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Technology Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Key Features */}
            <div className="border-t border-white/10 pt-2.5">
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Key Features
              </div>
              <ul className="space-y-1">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-1.5 text-xs text-slate-300"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: project.accentColor }}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
