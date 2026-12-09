import { useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  User,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../../../data/portfolioData';
import { soundEngine } from '../../../audio/soundEngine';
import { triggerResumeDownload } from '../../../utils/resumeDownload';

export function MyHomePanel() {
  const { profile } = PORTFOLIO_DATA;
  const [copied, setCopied] = useState(false);
  const [resumeStatus, setResumeStatus] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleDownloadResume = async () => {
    soundEngine.playClick();
    const res = await triggerResumeDownload();
    setResumeStatus(res.message);
    window.setTimeout(() => setResumeStatus(null), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Intro Bio */}
      <div className="rounded-2xl border border-teal-400/25 bg-slate-950/80 p-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-teal-400/25 bg-teal-500/15 text-teal-300">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              {profile.name}
            </h3>
            <p className="text-xs font-semibold text-teal-300">
              {profile.title}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {profile.bio}
            </p>
          </div>
        </div>
      </div>

      {/* Career Interests */}
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-300">
          <Compass className="h-3.5 w-3.5" />
          Career Interests
        </div>
        <div className="flex flex-wrap gap-2">
          {profile.careerInterests.map((interest) => (
            <span
              key={interest}
              className="rounded-xl border border-teal-400/25 bg-teal-500/10 px-3 py-1.5 text-xs font-medium text-teal-100"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      {/* Contact & Resume Actions */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5">
          <a
            href={`mailto:${profile.email}`}
            className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-200 hover:text-white"
          >
            <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
            <span className="truncate">{profile.email}</span>
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            title="Copy email"
            className="ml-2 shrink-0 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadResume}
          className="flex items-center justify-center gap-2 rounded-2xl border border-teal-300/40 bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-teal-400"
        >
          <Download className="h-4 w-4" />
          <span>{profile.resume.label}</span>
        </button>
      </div>

      {resumeStatus && (
        <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-2 text-xs text-cyan-100">
          {resumeStatus}
        </div>
      )}

      {/* Social Links */}
      <div className="flex flex-wrap gap-2.5">
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          onClick={() => soundEngine.playClick()}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
        >
          <Github className="h-4 w-4" />
          GitHub
        </a>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noreferrer"
          onClick={() => soundEngine.playClick()}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          <Linkedin className="h-4 w-4" />
          LinkedIn
        </a>
      </div>
    </div>
  );
}
