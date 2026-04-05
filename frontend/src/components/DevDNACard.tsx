import { useRef, useState, useEffect, useCallback } from 'react';
import type { DevDNAResponse, ThreatLevel } from '../types';
import MagneticButton from './MagneticButton';

const THREAT_CONFIG: Record<ThreatLevel, { label: string; emoji: string; color: string }> = {
  HARMLESS: { label: 'Harmless', emoji: '◇', color: '#d4b88a' },
  CHAOTIC: { label: 'Chaotic', emoji: '◈', color: '#c5a572' },
  CONCERNING: { label: 'Concerning', emoji: '◆', color: '#b8860b' },
  UNHINGED: { label: 'Unhinged', emoji: '✦', color: '#9b7e2a' },
  ACTUAL_THREAT: { label: 'Actual Threat', emoji: '✧', color: '#7a5a12' },
};

interface Props { data: DevDNAResponse; onDownload: () => void; }

// Art deco corner ornament
function DecoCorner({ position, size = 32 }: { position: 'tl' | 'tr' | 'bl' | 'br'; size?: number }) {
  const rotations = { tl: 0, tr: 90, br: 180, bl: 270 };
  const positions = {
    tl: { top: 12, left: 12 },
    tr: { top: 12, right: 12 },
    bl: { bottom: 12, left: 12 },
    br: { bottom: 12, right: 12 },
  };
  return (
    <div className="absolute pointer-events-none z-10" style={{ ...positions[position], width: size, height: size, transform: `rotate(${rotations[position]}deg)` }}>
      <svg viewBox="0 0 32 32" fill="none" width="100%" height="100%">
        <path d="M 2 2 L 28 2 M 2 2 L 2 28" stroke="#b8860b" strokeWidth="1" />
        <path d="M 4 4 L 16 4 M 4 4 L 4 16" stroke="#c5a572" strokeWidth="0.5" opacity="0.7" />
        <circle cx="8" cy="8" r="1" fill="#d4b88a" />
      </svg>
    </div>
  );
}

// Score with slot machine
function ScoreRing({ score, label }: { score: number; label: string }) {
  const [display, setDisplay] = useState(0);
  const [phase, setPhase] = useState<'spin' | 'land' | 'done'>('spin');
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (display / 100) * circ;

  useEffect(() => {
    let f = 0;
    const spin = 40, land = 60;
    const iv = setInterval(() => {
      f++;
      if (f <= spin) {
        setDisplay(Math.floor(Math.random() * 100));
      } else if (f <= spin + land) {
        setPhase('land');
        const p = (f - spin) / land;
        const eased = 1 - Math.pow(1 - p, 4);
        setDisplay(Math.round(eased * score));
      } else {
        setPhase('done'); setDisplay(score); clearInterval(iv);
      }
    }, 22);
    return () => clearInterval(iv);
  }, [score]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        {/* Outer decorative ring */}
        <svg className="absolute inset-0 w-48 h-48" viewBox="0 0 192 192" fill="none">
          <circle cx="96" cy="96" r="88" stroke="#b8860b" strokeWidth="0.5" opacity="0.3" />
          <circle cx="96" cy="96" r="92" stroke="#7a5a12" strokeWidth="0.3" opacity="0.5" />
          {/* Tick marks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const angle = (i / 60) * 360;
            const isLarge = i % 5 === 0;
            return (
              <line
                key={i}
                x1="96" y1="8"
                x2="96" y2={isLarge ? 14 : 11}
                stroke={isLarge ? "#c5a572" : "#7a5a12"}
                strokeWidth={isLarge ? "0.8" : "0.4"}
                opacity={isLarge ? 0.6 : 0.3}
                transform={`rotate(${angle} 96 96)`}
              />
            );
          })}
        </svg>

        {/* Progress circle */}
        <svg className="circular-progress w-48 h-48 relative" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(184, 134, 11, 0.08)" strokeWidth="1.5" />
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#b8860b" strokeWidth="2"
            strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
            className="transition-all duration-500"
            style={{ filter: 'drop-shadow(0 0 8px rgba(184, 134, 11, 0.6))' }}
          />
        </svg>

        {/* Center number */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-6xl font-serif tracking-tighter transition-all duration-300 gold-foil ${phase === 'spin' ? 'blur-[2px]' : ''}`}>
            {display}
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <div className="h-px w-3 bg-[#b8860b]/40" />
            <span className="text-[8px] text-luxury-gold font-mono tracking-[0.3em]">/100</span>
            <div className="h-px w-3 bg-[#b8860b]/40" />
          </div>
        </div>
      </div>
      <p className="mt-4 text-luxury-gold-bright font-serif italic text-center max-w-[220px]">
        "{label}"
      </p>
    </div>
  );
}

// Stat box with count-up
function StatBox({ value, label, sublabel, delay }: { value: number; label: string; sublabel: string; delay: number }) {
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setShow(true), delay);
    const t2 = setTimeout(() => {
      let f = 0;
      const iv = setInterval(() => {
        f++;
        const p = Math.min(f / 40, 1);
        setCount(Math.round((1 - Math.pow(1 - p, 3)) * value));
        if (p >= 1) clearInterval(iv);
      }, 16);
    }, delay + 300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [delay, value]);

  return (
    <div className={`relative text-center transition-all duration-700 group cursor-default ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
      <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#b8860b]/40 group-hover:border-[#c5a572]/70 transition-colors" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#b8860b]/40 group-hover:border-[#c5a572]/70 transition-colors" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#b8860b]/40 group-hover:border-[#c5a572]/70 transition-colors" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#b8860b]/40 group-hover:border-[#c5a572]/70 transition-colors" />
      <div className="px-2 py-4">
        <div className="text-3xl font-serif gold-foil group-hover:scale-110 transition-transform duration-500">{count}</div>
        <div className="text-[8px] text-luxury-gold uppercase tracking-[0.25em] mt-2 font-light">{label}</div>
        <div className="text-[8px] text-[#6b5d40] italic mt-0.5">{sublabel}</div>
      </div>
    </div>
  );
}

// Crime item with slide
function CrimeItem({ crime, i }: { crime: string; i: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), 900 + i * 250); return () => clearTimeout(t); }, [i]);

  return (
    <div className={`relative p-4 transition-all duration-700 group ${show ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-16'}`}>
      {/* Left accent line */}
      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#b8860b] to-transparent opacity-60 group-hover:opacity-100 group-hover:w-[3px] transition-all" />
      <div className="flex items-start gap-4 pl-4">
        <div className="shrink-0 text-[9px] font-mono text-luxury-gold tracking-widest mt-1">
          N°{String(i + 1).padStart(2, '0')}
        </div>
        <p className="text-[#a89878] text-[13px] leading-[1.7] group-hover:text-[#e8dcc0] transition-colors">
          {crime}
        </p>
      </div>
    </div>
  );
}

export default function DevDNACard({ data, onDownload }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [foilPos, setFoilPos] = useState({ x: 50, y: 50 });
  const { roast, stats } = data;
  const threat = THREAT_CONFIG[roast.threat_level] || THREAT_CONFIG.CONCERNING;

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (y - 0.5) * -8, y: (x - 0.5) * 8 });
    setFoilPos({ x: x * 100, y: y * 100 });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setFoilPos({ x: 50, y: 50 });
  }, []);

  const shareOnX = () => {
    const text = encodeURIComponent(
      `Just got my DevDNA analysis \u{1F480} I'm "${roast.personality_label}" with a score of ${roast.dev_score}/100 (${roast.dev_score_label})\n\n"${roast.one_liner}"\n\n#DevDNA #GitHub`
    );
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  };

  return (
    <div className="w-full max-w-2xl mx-auto" style={{ perspective: '1500px' }}>
      <div
        ref={cardRef}
        id="devdna-card"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative animate-card-reveal"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.2s ease-out',
          transformStyle: 'preserve-3d',
          background: 'linear-gradient(145deg, #050404, #0c0806 50%, #050404)',
          border: '1px solid rgba(184, 134, 11, 0.2)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.95), 0 0 0 1px rgba(184,134,11,0.08), inset 0 1px 0 rgba(212,184,138,0.06)',
        }}
      >
        {/* Gold foil shimmer following mouse */}
        <div
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            background: `radial-gradient(circle 400px at ${foilPos.x}% ${foilPos.y}%, rgba(212, 184, 138, 0.08), rgba(184, 134, 11, 0.04), transparent 50%)`,
            mixBlendMode: 'plus-lighter',
            transition: 'background 0.2s ease-out',
          }}
        />

        {/* Art deco corners */}
        <DecoCorner position="tl" size={40} />
        <DecoCorner position="tr" size={40} />
        <DecoCorner position="bl" size={40} />
        <DecoCorner position="br" size={40} />

        {/* Scanline */}
        <div className="scanline absolute inset-0 pointer-events-none z-10 overflow-hidden" />

        {/* Top gold bar */}
        <div className="h-[2px] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#b8860b] to-transparent" />
        </div>

        {/* === HEADER === */}
        <div className="p-10 pb-6 relative">
          <div className="flex items-center gap-6">
            <div className="relative">
              <svg className="absolute -inset-3 w-28 h-28" viewBox="0 0 112 112" fill="none">
                <circle cx="56" cy="56" r="52" stroke="#b8860b" strokeWidth="0.5" opacity="0.4" />
                {[0, 90, 180, 270].map(d => (
                  <g key={d} transform={`rotate(${d} 56 56)`}>
                    <line x1="56" y1="2" x2="56" y2="8" stroke="#c5a572" strokeWidth="0.8" opacity="0.7" />
                  </g>
                ))}
              </svg>
              <img src={data.avatar_url} alt="" className="relative w-22 h-22 rounded-full border border-[#b8860b]/40" style={{ width: 88, height: 88, boxShadow: '0 0 30px rgba(184,134,11,0.2)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[9px] text-luxury-gold tracking-[0.4em] uppercase mb-1">Subject</div>
              <h2 className="text-3xl font-serif text-luxury-gold-bright truncate">@{data.username}</h2>
              {data.name !== data.username && <p className="text-[#a89878] text-sm mt-1 italic">{data.name}</p>}
            </div>
          </div>

          {/* Decorative divider */}
          <div className="flex items-center gap-4 mt-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#b8860b]/40 to-transparent" />
            <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
              <path d="M 0 6 L 8 6 M 16 6 L 24 6" stroke="#b8860b" strokeWidth="0.5" opacity="0.6" />
              <circle cx="12" cy="6" r="2" stroke="#c5a572" strokeWidth="0.6" fill="none" />
              <circle cx="12" cy="6" r="0.6" fill="#d4b88a" />
            </svg>
            <div className="h-px flex-1 bg-gradient-to-r from-[#b8860b]/40 via-transparent to-transparent" />
          </div>
        </div>

        {/* === PERSONALITY HERO === */}
        <div className="px-10 py-8 text-center relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-[200px] opacity-[0.03] select-none">{roast.personality_emoji}</div>
          </div>
          <div className="relative">
            <div className="text-[100px] leading-none mb-6 animate-spin-bounce" style={{ filter: 'drop-shadow(0 0 25px rgba(184, 134, 11, 0.3))' }}>
              {roast.personality_emoji}
            </div>
            <h3 className="text-5xl md:text-6xl font-serif gold-foil mb-4 leading-[1.05] tracking-tight">
              {roast.personality_label}
            </h3>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-16 bg-[#b8860b]/40" />
              <span className="text-[8px] text-luxury-gold tracking-[0.4em] uppercase">Verdict</span>
              <div className="h-px w-16 bg-[#b8860b]/40" />
            </div>
            <p className="text-luxury-gold-bright text-xl md:text-2xl italic font-serif leading-relaxed max-w-lg mx-auto mb-8 animate-fade-in" style={{ animationDelay: '0.6s', opacity: 0 }}>
              "{roast.one_liner}"
            </p>

            {/* Threat badge */}
            <div className="inline-flex items-center gap-3 px-6 py-2 border border-[#b8860b]/30 relative">
              <DecoCorner position="tl" size={12} />
              <DecoCorner position="tr" size={12} />
              <DecoCorner position="bl" size={12} />
              <DecoCorner position="br" size={12} />
              <span className="text-xl" style={{ color: threat.color }}>{threat.emoji}</span>
              <span className="text-[10px] tracking-[0.3em] uppercase font-light" style={{ color: threat.color }}>
                {threat.label}
              </span>
              <span className="text-xl" style={{ color: threat.color }}>{threat.emoji}</span>
            </div>
          </div>
        </div>

        {/* === STATS GRID === */}
        <div className="px-10 py-6 grid grid-cols-4 gap-4 border-y border-[#b8860b]/15">
          <StatBox value={stats.total_repos} label="Repos" sublabel='attempts' delay={400} />
          <StatBox value={stats.finished_repos} label="Finished" sublabel='miracles' delay={550} />
          <StatBox value={stats.abandoned_repos} label="Abandoned" sublabel='crime scenes' delay={700} />
          <StatBox value={stats.days_since_last_commit} label="Days MIA" sublabel={stats.days_since_last_commit > 90 ? 'ghost mode' : 'ticking'} delay={850} />
        </div>

        {/* === SCORE === */}
        <div className="px-10 py-12 flex justify-center">
          <ScoreRing score={roast.dev_score} label={roast.dev_score_label} />
        </div>

        {/* === VERDICT === */}
        <div className="px-10 py-8 border-t border-[#b8860b]/15 relative">
          <div className="flex items-center gap-4 mb-5">
            <span className="text-[8px] text-luxury-gold tracking-[0.4em] uppercase">Evaluation</span>
            <div className="h-px flex-1 bg-[#b8860b]/20" />
          </div>
          <p className="text-[#c5b898] text-[15px] leading-[1.9] font-light italic">{roast.verdict}</p>
        </div>

        {/* === CRIMES === */}
        <div className="px-10 py-8 border-t border-[#b8860b]/15">
          <div className="flex items-center gap-4 mb-6">
            <span className="text-[8px] text-luxury-gold tracking-[0.4em] uppercase">Transgressions</span>
            <div className="h-px flex-1 bg-[#b8860b]/20" />
            <span className="text-[9px] font-mono text-[#6b5d40]">{String(roast.crimes.length).padStart(2, '0')} counts</span>
          </div>
          <div className="space-y-1 divide-y divide-[#b8860b]/10">
            {roast.crimes.map((crime, i) => (
              <CrimeItem key={i} crime={crime} i={i} />
            ))}
          </div>
        </div>

        {/* === REDEEMING === */}
        <div className="px-10 py-8 border-t border-[#b8860b]/15">
          <div className="flex items-center gap-4 mb-5">
            <span className="text-[8px] text-luxury-gold-bright tracking-[0.4em] uppercase">Saving Grace</span>
            <div className="h-px flex-1 bg-[#b8860b]/20" />
          </div>
          <p className="text-luxury-gold-bright text-sm leading-relaxed font-serif italic">
            {roast.one_redeeming_quality}
          </p>
        </div>

        {/* === FOOTER === */}
        <div className="px-10 py-5 border-t border-[#b8860b]/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5" stroke="#b8860b" strokeWidth="0.5" />
              <circle cx="7" cy="7" r="1.5" fill="#c5a572" />
            </svg>
            <span className="text-luxury-gold font-serif text-sm tracking-tight">DevDNA</span>
          </div>
          <div className="text-[9px] font-mono text-[#6b5d40] tracking-wider">
            {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* === BUTTONS === */}
      <div className="flex items-center justify-center gap-5 mt-10">
        <MagneticButton
          onClick={shareOnX}
          strength={0.3}
          className="px-8 py-4 bg-transparent border border-[#b8860b]/40 text-luxury-gold-bright font-light rounded-none transition-all hover:border-[#c5a572]/70 hover:bg-[#b8860b]/5 tracking-[0.2em] uppercase text-sm flex items-center gap-3"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          Share
        </MagneticButton>
        <MagneticButton
          onClick={onDownload}
          strength={0.3}
          className="px-8 py-4 bg-[#b8860b]/10 border border-[#b8860b]/60 text-luxury-gold-bright font-light rounded-none transition-all hover:border-[#d4b88a]/90 hover:bg-[#b8860b]/20 tracking-[0.2em] uppercase text-sm flex items-center gap-3"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M12 16l-5-5 1.41-1.41L11 12.17V4h2v8.17l2.59-2.58L17 11l-5 5zm-7 2v2h14v-2H5z"/></svg>
          Download
        </MagneticButton>
      </div>
    </div>
  );
}
