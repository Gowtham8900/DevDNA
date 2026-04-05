import { useState, useEffect } from 'react';
import type { DevStats } from '../types';

interface Props { stats: DevStats; }

// Gold-only language palette
const GOLD_SHADES = ['#b8860b', '#c5a572', '#d4b88a', '#9b7e2a', '#7a5a12', '#e8dcc0'];

function getLangColor(i: number): string {
  return GOLD_SHADES[i % GOLD_SHADES.length];
}

function AnimatedNumber({ value, duration = 1500 }: { value: number; duration?: number }) {
  const [d, setD] = useState(0);
  useEffect(() => {
    let s = 0;
    const step = () => {
      s++;
      const p = Math.min(s / (duration / 16), 1);
      setD(Math.round((1 - Math.pow(1 - p, 3)) * value));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration]);
  return <>{d.toLocaleString()}</>;
}

function LanguageBar({ language, count, maxCount, index }: { language: string; count: number; maxCount: number; index: number }) {
  const pct = Math.round((count / maxCount) * 100);
  const color = getLangColor(index);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 100);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div className={`flex items-center gap-4 group transition-all duration-700 ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
      <div className="flex items-center gap-3 w-32 justify-end shrink-0">
        <div className="w-1.5 h-1.5 rounded-none shrink-0 transition-transform group-hover:scale-150"
          style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}66` }} />
        <span className="text-xs text-[#a89878] text-right truncate font-mono font-light tracking-wider group-hover:text-luxury-gold-bright transition-colors">{language}</span>
      </div>
      <div className="flex-1 h-[2px] bg-[#b8860b]/10 relative overflow-hidden">
        <div
          className="h-full relative transition-all duration-[1500ms] ease-out"
          style={{
            width: visible ? `${pct}%` : '0%',
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}88`,
            transitionDelay: `${index * 100}ms`,
          }}
        />
      </div>
      <span className="text-xs text-[#6b5d40] w-8 font-mono text-right tabular-nums">
        {visible ? <AnimatedNumber value={count} duration={800 + index * 100} /> : 0}
      </span>
    </div>
  );
}

function RepoHealthChart({ total, finished, abandoned }: { total: number; finished: number; abandoned: number }) {
  const active = Math.max(total - finished - abandoned, 0);
  const safe = Math.max(total, 1);
  const [animate, setAnimate] = useState(false);
  useEffect(() => { setTimeout(() => setAnimate(true), 300); }, []);

  const segs = [
    { label: 'Finished', value: finished, color: '#d4b88a', sym: '◆' },
    { label: 'Active', value: active, color: '#b8860b', sym: '◈' },
    { label: 'Abandoned', value: abandoned, color: '#7a5a12', sym: '◇' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex h-[3px] overflow-hidden bg-[#b8860b]/10">
        {segs.map((s) =>
          s.value > 0 ? (
            <div key={s.label}
              className="h-full transition-all duration-[1500ms] ease-out"
              style={{
                width: animate ? `${(s.value / safe) * 100}%` : '0%',
                backgroundColor: s.color,
                boxShadow: `0 0 10px ${s.color}66`,
              }}
            />
          ) : null
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {segs.map((s, i) => {
          const p = Math.round((s.value / safe) * 100);
          return (
            <div key={s.label}
              className="text-center relative group animate-fade-in"
              style={{ animationDelay: `${0.3 + i * 0.15}s`, opacity: 0 }}
            >
              <div className="text-2xl mb-2" style={{ color: s.color }}>{s.sym}</div>
              <div className="text-3xl font-serif gold-foil">
                <AnimatedNumber value={p} />%
              </div>
              <div className="text-[8px] text-luxury-gold uppercase tracking-[0.3em] mt-2">{s.label}</div>
              <div className="text-[9px] text-[#6b5d40] mt-1 font-mono">
                <AnimatedNumber value={s.value} /> repos
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TimelineBar({ years }: { years: number }) {
  const max = 16;
  const pct = Math.min((years / max) * 100, 100);
  const [animate, setAnimate] = useState(false);
  useEffect(() => { setTimeout(() => setAnimate(true), 500); }, []);

  const label = years < 1 ? 'Fresh Arrival'
    : years < 3 ? 'Newcomer'
    : years < 5 ? 'Established'
    : years < 8 ? 'Veteran'
    : years < 12 ? 'Distinguished'
    : 'Eminent';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-2xl font-serif gold-foil"><AnimatedNumber value={Math.round(years * 10) / 10} /> years</span>
        <span className="text-[10px] text-luxury-gold-bright tracking-[0.3em] uppercase font-light italic">{label}</span>
      </div>
      <div className="relative">
        <div className="h-[2px] bg-[#b8860b]/10 overflow-hidden">
          <div
            className="h-full transition-all duration-[2000ms] ease-out"
            style={{
              width: animate ? `${pct}%` : '0%',
              background: 'linear-gradient(90deg, #7a5a12, #b8860b, #c5a572, #d4b88a)',
              boxShadow: '0 0 10px rgba(184, 134, 11, 0.5)',
            }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {[0, 4, 8, 12, 16].map(y => (
            <div key={y} className="flex flex-col items-center gap-1">
              <div className="w-px h-2 bg-[#b8860b]/20" />
              <span className="text-[8px] text-[#6b5d40] font-mono">{y}y</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function StatsPanel({ stats }: Props) {
  const sorted = Object.entries(stats.language_counts).sort(([, a], [, b]) => b - a).slice(0, 10);
  const maxCount = sorted.length > 0 ? sorted[0][1] : 1;

  const Section = ({ title, count, children, delay }: { title: string; count?: string; children: React.ReactNode; delay: number }) => (
    <div className="relative animate-fade-in" style={{ animationDelay: `${delay}s`, opacity: 0 }}>
      <div className="p-8" style={{ background: 'linear-gradient(145deg, rgba(8,6,3,0.6), rgba(15,11,6,0.4))', border: '1px solid rgba(184, 134, 11, 0.15)' }}>
        {/* Deco corners */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#b8860b]/40" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#b8860b]/40" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#b8860b]/40" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#b8860b]/40" />

        <div className="flex items-center gap-4 mb-7">
          <span className="text-[9px] text-luxury-gold tracking-[0.4em] uppercase font-light">{title}</span>
          <div className="h-px flex-1 bg-[#b8860b]/20" />
          {count && <span className="text-[9px] font-mono text-[#6b5d40]">{count}</span>}
        </div>
        {children}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-2xl mx-auto mt-16 space-y-6">
      {/* Section divider */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <div className="h-px w-20 bg-[#b8860b]/30" />
        <svg width="40" height="12" viewBox="0 0 40 12" fill="none">
          <path d="M 0 6 L 12 6 M 28 6 L 40 6" stroke="#b8860b" strokeWidth="0.5" opacity="0.6" />
          <circle cx="20" cy="6" r="2.5" stroke="#c5a572" strokeWidth="0.6" fill="none" />
          <circle cx="20" cy="6" r="0.8" fill="#d4b88a" />
        </svg>
        <h2 className="text-lg font-serif gold-foil tracking-wide">Further Evidence</h2>
        <svg width="40" height="12" viewBox="0 0 40 12" fill="none">
          <path d="M 0 6 L 12 6 M 28 6 L 40 6" stroke="#b8860b" strokeWidth="0.5" opacity="0.6" />
          <circle cx="20" cy="6" r="2.5" stroke="#c5a572" strokeWidth="0.6" fill="none" />
          <circle cx="20" cy="6" r="0.8" fill="#d4b88a" />
        </svg>
        <div className="h-px w-20 bg-[#b8860b]/30" />
      </div>

      <Section title="Language Ledger" count={`${sorted.length} detected`} delay={0.1}>
        <div className="space-y-3">
          {sorted.map(([lang, count], i) => (
            <LanguageBar key={lang} language={lang} count={count} maxCount={maxCount} index={i} />
          ))}
          {sorted.length === 0 && (
            <p className="text-[#6b5d40] text-sm italic text-center py-4">No languages detected.</p>
          )}
        </div>
      </Section>

      <Section title="Repository Health" count={`${stats.total_repos} total`} delay={0.2}>
        <RepoHealthChart total={stats.total_repos} finished={stats.finished_repos} abandoned={stats.abandoned_repos} />
      </Section>

      <Section title="Tenure" delay={0.3}>
        <TimelineBar years={stats.account_age_years} />
      </Section>

      {/* Quick stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        {[
          { label: 'Followers', value: stats.followers, sym: '◇' },
          { label: 'Following', value: stats.following, sym: '◈' },
          { label: 'Total Stars', value: stats.total_stars, sym: '✦' },
          { label: 'Forks', value: stats.forked_repos, sym: '◆' },
          { label: 'Tutorials', value: stats.tutorial_repos, sym: '◇' },
          { label: 'Avg KB', value: Math.round(stats.avg_repo_size_kb), sym: '◈' },
        ].map((s, i) => (
          <div key={s.label}
            className="relative text-center p-5 group hover-lift animate-fade-in"
            style={{ animationDelay: `${0.6 + i * 0.08}s`, opacity: 0, background: 'linear-gradient(145deg, rgba(8,6,3,0.6), rgba(15,11,6,0.4))', border: '1px solid rgba(184, 134, 11, 0.12)' }}
          >
            <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#b8860b]/40" />
            <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#b8860b]/40" />
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#b8860b]/40" />
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#b8860b]/40" />
            <div className="text-xl text-luxury-gold mb-2 group-hover:scale-125 transition-transform duration-500">{s.sym}</div>
            <div className="text-2xl font-serif gold-foil">
              <AnimatedNumber value={s.value} duration={1200 + i * 200} />
            </div>
            <div className="text-[8px] text-luxury-gold uppercase tracking-[0.3em] mt-2 font-light">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
