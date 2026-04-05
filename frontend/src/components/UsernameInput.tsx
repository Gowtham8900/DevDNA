import { useState, useEffect, useRef, useCallback } from 'react';
import MagneticButton from './MagneticButton';

const LOADING_MESSAGES = [
  'Exhuming your commit graveyard...',
  'Holy shit... look at all these abandoned repos...',
  'The senior devs are sobbing right now...',
  'Your README is literally just "TODO". CLASSIC.',
  'Our AI is having a full mental breakdown...',
  'Preparing your developer restraining order...',
  'Found evidence of mass repo abandonment...',
  "This one's going to leave a mark...",
];

interface Props { onAnalyze: (username: string) => void; isLoading: boolean; error: string | null; }
interface Ripple { id: number; x: number; y: number; }

export default function UsernameInput({ onAnalyze, isLoading, error }: Props) {
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarLoaded, setAvatarLoaded] = useState(false);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [fakeProgress, setFakeProgress] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [cursor, setCursor] = useState({ x: -1000, y: -1000 });
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [tickerCount, setTickerCount] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let i = 0;
    const target = 10247;
    const iv = setInterval(() => {
      i += Math.floor(Math.random() * 200) + 50;
      if (i >= target) { setTickerCount(target); clearInterval(iv); }
      else setTickerCount(i);
    }, 40);
    return () => clearInterval(iv);
  }, []);

  const extractUsername = useCallback((input: string): string => {
    let v = input.trim().replace(/\/+$/, '');
    if (!v) return '';
    const m1 = v.match(/^https?:\/\/(?:www\.)?github\.com\/([a-zA-Z0-9-]+)/i);
    if (m1) return m1[1];
    const m2 = v.match(/^(?:www\.)?github\.com\/([a-zA-Z0-9-]+)/i);
    if (m2) return m2[1];
    if (v.startsWith('@')) v = v.slice(1);
    if (v.includes('/')) { const s = v.split('/').filter(Boolean)[0]; if (s) return s; }
    return v;
  }, []);

  const debouncedAvatarFetch = useCallback((value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setAvatarLoaded(false);
    const clean = extractUsername(value);
    if (!clean) { setAvatarUrl(null); return; }
    debounceRef.current = setTimeout(() => setAvatarUrl(`https://github.com/${clean}.png`), 500);
  }, [extractUsername]);

  const handleSubmit = useCallback(() => {
    const clean = extractUsername(username);
    if (clean && !isLoading) onAnalyze(clean);
  }, [username, isLoading, onAnalyze, extractUsername]);

  useEffect(() => {
    if (!isLoading) { setLoadingMsgIndex(0); setDisplayedText(''); setFakeProgress(0); return; }
    let ci = 0;
    const msg = LOADING_MESSAGES[loadingMsgIndex];
    setDisplayedText('');
    const iv = setInterval(() => {
      if (ci < msg.length) { setDisplayedText(msg.slice(0, ci + 1)); ci++; }
      else { clearInterval(iv); setTimeout(() => setLoadingMsgIndex(p => (p + 1) % LOADING_MESSAGES.length), 800); }
    }, 25);
    return () => clearInterval(iv);
  }, [isLoading, loadingMsgIndex]);

  useEffect(() => {
    if (!isLoading) { setFakeProgress(0); return; }
    const iv = setInterval(() => setFakeProgress(p => (p >= 95 ? p : p + Math.random() * 4)), 400);
    return () => clearInterval(iv);
  }, [isLoading]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    setCursor({ x: e.clientX, y: e.clientY });
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -10, y: x * 15 });
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    const id = Date.now() + Math.random();
    setRipples(p => [...p, { id, x: e.clientX, y: e.clientY }]);
    setTimeout(() => setRipples(p => p.filter(r => r.id !== id)), 1500);
  }, []);

  return (
    <div
      ref={rootRef}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      className="h-screen w-full relative overflow-hidden bg-black"
    >
      {/* ===================================================
          LAYER 1: CURSOR-FOLLOWING GIANT GRADIENT BLOB
          =================================================== */}
      <div
        className="fixed pointer-events-none z-[1] transition-all duration-500 ease-out"
        style={{
          left: cursor.x,
          top: cursor.y,
          transform: 'translate(-50%, -50%)',
          width: '800px',
          height: '800px',
          background: 'radial-gradient(circle, rgba(184,134,11,0.18) 0%, rgba(212,184,138,0.08) 30%, transparent 70%)',
          filter: 'blur(40px)',
          mixBlendMode: 'screen',
        }}
      />

      {/* ===================================================
          LAYER 2: MASSIVE ROTATING CONIC GRADIENT
          =================================================== */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[1] opacity-50">
        <div
          className="w-[250vmax] h-[250vmax] spin-conic"
          style={{
            background: `conic-gradient(from 0deg,
              transparent 0%, rgba(184,134,11,0.12) 8%, transparent 16%,
              rgba(212,184,138,0.08) 25%, transparent 33%, rgba(184,134,11,0.15) 50%,
              transparent 58%, rgba(232,220,192,0.1) 66%, transparent 75%,
              rgba(184,134,11,0.12) 83%, transparent 91%, rgba(212,184,138,0.08) 100%)`,
          }}
        />
      </div>

      {/* ===================================================
          LAYER 3: MULTIPLE DIAGONAL RIBBONS
          =================================================== */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        <div className="absolute top-[20%] left-0 w-[300vw] h-[80px] animate-ribbon"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(184,134,11,0.1) 40%, rgba(232,220,192,0.2) 50%, rgba(184,134,11,0.1) 60%, transparent)', animationDelay: '0s' }}
        />
        <div className="absolute top-[60%] left-0 w-[300vw] h-[120px] animate-ribbon"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(212,184,138,0.08) 40%, rgba(184,134,11,0.15) 50%, rgba(212,184,138,0.08) 60%, transparent)', animationDelay: '4s' }}
        />
        <div className="absolute top-[80%] left-0 w-[300vw] h-[60px] animate-ribbon"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(184,134,11,0.12) 50%, transparent)', animationDelay: '8s' }}
        />
      </div>

      {/* ===================================================
          LAYER 4: CLICK RIPPLES
          =================================================== */}
      {ripples.map(r => (
        <div
          key={r.id}
          className="fixed pointer-events-none rounded-full border-2 border-[#d4b88a] animate-viewport-ripple z-[50]"
          style={{ left: r.x, top: r.y, transform: 'translate(-50%, -50%)' }}
        />
      ))}

      {/* ===================================================
          LAYER 5: TOP MARQUEE
          =================================================== */}
      <div className="absolute top-0 left-0 right-0 py-1.5 border-b border-[#b8860b]/30 bg-black/90 backdrop-blur-md z-30 overflow-hidden">
        <div className="flex whitespace-nowrap marquee-left text-luxury-gold text-[9px] tracking-[0.5em] uppercase font-light">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="flex items-center gap-8 pr-8">
              <span className="text-[#6b5d40]">◆</span>
              <span>Developer Character Analysis</span>
              <span className="text-[#6b5d40]">·</span>
              <span className="text-luxury-gold-bright italic font-serif normal-case tracking-normal">We're concerned</span>
              <span className="text-[#6b5d40]">·</span>
              <span>Volume I · No Mercy</span>
              <span className="text-[#6b5d40]">·</span>
              <span className="text-luxury-gold-bright italic font-serif normal-case tracking-normal">Brutally honest since forever</span>
              <span className="text-[#6b5d40]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ===================================================
          LAYER 6: BOTTOM MARQUEE (reverse)
          =================================================== */}
      <div className="absolute bottom-0 left-0 right-0 py-1.5 border-t border-[#b8860b]/30 bg-black/90 backdrop-blur-md z-30 overflow-hidden">
        <div className="flex whitespace-nowrap marquee-right text-luxury-gold text-[9px] tracking-[0.5em] uppercase font-light">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="flex items-center gap-8 pr-8">
              <span className="text-[#6b5d40]">✦</span>
              <span>Local AI · No Data Stored</span>
              <span className="text-[#6b5d40]">·</span>
              <span className="text-luxury-gold-bright italic font-serif normal-case tracking-normal">Est. 2026</span>
              <span className="text-[#6b5d40]">·</span>
              <span>Powered by Gemma</span>
              <span className="text-[#6b5d40]">·</span>
              <span className="text-luxury-gold-bright italic font-serif normal-case tracking-normal">Purely Entertainment. Mostly.</span>
              <span className="text-[#6b5d40]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ===================================================
          LAYER 7: VERTICAL MARQUEES ON EDGES
          =================================================== */}
      <div className="absolute left-0 top-8 bottom-8 w-6 pointer-events-none z-20 overflow-hidden">
        <div className="marquee-up flex flex-col text-[7px] text-[#6b5d40] tracking-[0.3em] uppercase font-light leading-loose" style={{ writingMode: 'vertical-rl' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="py-4">DevDNA · Character · Analysis · Machine · Volume I · </span>
          ))}
        </div>
      </div>
      <div className="absolute right-0 top-8 bottom-8 w-6 pointer-events-none z-20 overflow-hidden">
        <div className="marquee-up flex flex-col text-[7px] text-[#6b5d40] tracking-[0.3em] uppercase font-light leading-loose" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="py-4">Brutally · Honest · Since · Forever · Est 2026 · </span>
          ))}
        </div>
      </div>

      {/* ===================================================
          MAIN CONTENT — SINGLE VIEWPORT
          =================================================== */}
      <div className="h-full w-full flex flex-col relative z-10 px-12 md:px-16 pt-10 pb-10">
        {/* TOP ROW: Chapter marker + Counter */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 animate-skew-slide" style={{ animationDelay: '0.1s', opacity: 0 }}>
            <div className="text-[5rem] md:text-[7rem] font-serif outline-title-thick leading-[0.75] animate-number-morph">01</div>
            <div className="pt-2">
              <div className="text-[8px] text-[#6b5d40] tracking-[0.5em] uppercase">Chapter</div>
              <div className="text-luxury-gold font-serif italic text-sm">Enter the Accused</div>
            </div>
          </div>

          <div className="text-right animate-dramatic" style={{ animationDelay: '0.3s', opacity: 0 }}>
            <div className="text-[8px] text-[#6b5d40] tracking-[0.5em] uppercase mb-1">Souls Analyzed</div>
            <div className="text-3xl md:text-5xl font-serif gold-foil-intense tabular-nums leading-none animate-number-morph">
              {tickerCount.toLocaleString()}
            </div>
            <div className="flex items-center justify-end gap-2 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-[#c5a572] animate-heartbeat" style={{ boxShadow: '0 0 8px #c5a572' }} />
              <span className="text-[8px] text-luxury-gold tracking-[0.3em] uppercase font-light">Live</span>
            </div>
          </div>
        </div>

        {/* TAGLINE */}
        <div className="flex items-center gap-3 mb-2 animate-fade-in" style={{ animationDelay: '0.8s', opacity: 0 }}>
          <div className="h-px w-12 bg-[#b8860b]" />
          <span className="text-[9px] text-luxury-gold tracking-[0.5em] uppercase font-light">We Checked Your GitHub</span>
        </div>

        {/* ===== GIANT TITLE — ONE LINE, 3D TILT, PROPERLY SIZED ===== */}
        <div
          className="tilt-title relative mb-2 md:mb-4"
          style={{ '--tilt-x': `${tilt.x}deg`, '--tilt-y': `${tilt.y}deg` } as React.CSSProperties}
        >
          <h1 className="text-[clamp(4rem,14vw,14rem)] font-serif leading-[0.85] tracking-[-0.05em] select-none whitespace-nowrap animate-liquid">
            <span className="letter-wave inline-block">
              {['D','E','V','D','N','A'].map((char, i) => (
                <span
                  key={i}
                  className="gold-foil-intense inline-block"
                  style={{
                    animation: `letterBurst 1s cubic-bezier(0.34, 1.56, 0.64, 1) ${0.3 + i * 0.08}s forwards, letterWave 3s ease-in-out ${1.5 + i * 0.1}s infinite`,
                    opacity: 0,
                    '--burst-x': `${(Math.random() - 0.5) * 150}px`,
                    '--burst-r': `${(Math.random() - 0.5) * 60}deg`,
                  } as React.CSSProperties}
                >
                  {char}
                </span>
              ))}
            </span>
          </h1>
        </div>

        {/* Subtag + section marker */}
        <div className="flex items-center gap-3 mb-6 animate-fade-in" style={{ animationDelay: '1.4s', opacity: 0 }}>
          <p className="text-[#a89878] text-lg md:text-xl font-serif italic">
            <span className="animate-candle">We're concerned.</span>
          </p>
          <div className="h-px flex-1 max-w-48 bg-[#b8860b]/40" />
          <span className="text-[8px] text-[#6b5d40] tracking-[0.4em] uppercase font-light">§ 01.00</span>
        </div>

        {/* ===== FORM ROW — INPUT + AVATAR SIDE BY SIDE ===== */}
        <div className="flex-1 flex flex-col justify-center min-h-0">
          {!isLoading ? (
            <div className="grid grid-cols-12 gap-8 items-center animate-fade-in" style={{ animationDelay: '1.6s', opacity: 0 }}>
              {/* Avatar + subject */}
              <div className="col-span-4 md:col-span-3 flex items-center gap-4">
                {avatarUrl ? (
                  <div className={`transition-all duration-1000 shrink-0 ${avatarLoaded ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 -rotate-12'}`}>
                    <div className="relative">
                      <svg className="absolute -inset-3 animate-backlight" width="96" height="96" viewBox="0 0 96 96" fill="none">
                        <circle cx="48" cy="48" r="44" stroke="#b8860b" strokeWidth="0.6" opacity="0.5" />
                        {[0, 60, 120, 180, 240, 300].map(d => (
                          <g key={d} transform={`rotate(${d} 48 48)`}>
                            <line x1="48" y1="2" x2="48" y2="7" stroke="#c5a572" strokeWidth="0.8" />
                          </g>
                        ))}
                      </svg>
                      <div className="absolute -inset-2 rounded-full bg-[#b8860b]/25 blur-lg animate-pulse-gold" />
                      <img
                        src={avatarUrl} alt=""
                        className="relative w-20 h-20 rounded-full border border-[#b8860b]/50"
                        style={{ boxShadow: '0 0 30px rgba(184,134,11,0.3)' }}
                        onLoad={() => setAvatarLoaded(true)}
                        onError={() => { setAvatarUrl(null); setAvatarLoaded(false); }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full border border-dashed border-[#b8860b]/25 flex items-center justify-center shrink-0">
                    <span className="text-xl opacity-30 text-luxury-gold animate-candle">◇</span>
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[8px] text-[#6b5d40] tracking-[0.3em] uppercase mb-1">Subject</div>
                  <div className="text-base md:text-lg text-luxury-gold-bright font-serif italic truncate">
                    {username ? `@${extractUsername(username) || '___'}` : 'Unnamed'}
                  </div>
                </div>
              </div>

              {/* Input + button */}
              <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="col-span-8 md:col-span-9">
                <label className="flex items-center gap-3 text-[9px] text-luxury-gold tracking-[0.4em] uppercase font-light mb-3">
                  <span>N°001</span>
                  <div className="h-px flex-1 bg-[#b8860b]/30" />
                  <span>Identify the Subject</span>
                </label>
                <div className="flex gap-3">
                  <div className={`relative flex-1 transition-all duration-500 ${inputFocused ? 'scale-[1.01]' : ''}`}>
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#b8860b]" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#b8860b]" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#b8860b]" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#b8860b]" />
                    <input
                      type="text" value={username}
                      onChange={(e) => { setUsername(e.target.value); debouncedAvatarFetch(e.target.value); }}
                      onFocus={() => setInputFocused(true)} onBlur={() => setInputFocused(false)}
                      placeholder="octocat"
                      className="relative w-full px-6 py-5 bg-black text-luxury-gold-bright text-2xl md:text-3xl placeholder:text-[#6b5d40]/40 focus:outline-none transition-all font-serif italic"
                      autoFocus
                    />
                    <div className={`absolute bottom-[-2px] left-1/2 -translate-x-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#d4b88a] to-transparent transition-all duration-500 ${inputFocused ? 'w-full' : 'w-0'}`} />
                  </div>
                  <MagneticButton
                    type="submit"
                    disabled={!username.trim() || isLoading}
                    strength={0.35}
                    className="btn-liquid shrink-0 px-8 md:px-10 py-5 bg-black border-2 border-[#b8860b]/50 text-luxury-gold-bright rounded-none transition-all disabled:opacity-20 hover:border-[#c5a572] hover:bg-[#b8860b]/10 text-sm tracking-[0.4em] uppercase font-light flex items-center gap-3 group stretch-hover whitespace-nowrap"
                  >
                    <span>Commence</span>
                    <span className="text-xl group-hover:translate-x-2 transition-transform">→</span>
                  </MagneticButton>
                </div>
              </form>
            </div>
          ) : (
            /* INLINE LOADING TERMINAL */
            <div className="max-w-2xl mx-auto w-full animate-scale-in">
              <div className="gold-border gold-border-thick animate-corona">
                <div className="bg-black/95">
                  <div className="flex items-center gap-3 px-5 py-3 border-b border-[#b8860b]/20">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-[#7a5a12] animate-pulse" />
                      <div className="w-2 h-2 rounded-full bg-[#b8860b] animate-pulse" style={{ animationDelay: '0.3s' }} />
                      <div className="w-2 h-2 rounded-full bg-[#c5a572] animate-pulse" style={{ animationDelay: '0.6s' }} />
                    </div>
                    <span className="text-[10px] font-mono text-luxury-gold tracking-widest">DevDNA // Engine</span>
                    <span className="ml-auto text-[9px] font-mono text-luxury-gold-bright animate-heartbeat">{Math.round(fakeProgress)}%</span>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="w-full h-[2px] bg-[#b8860b]/10 overflow-hidden">
                      <div className="h-full transition-all duration-500 relative"
                        style={{
                          width: `${fakeProgress}%`,
                          background: 'linear-gradient(90deg, #7a5a12, #b8860b, #c5a572, #d4b88a)',
                          boxShadow: '0 0 12px rgba(184, 134, 11, 0.6)',
                        }}
                      >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#d4b88a] rounded-full blur-md" />
                      </div>
                    </div>
                    <div className="font-mono text-sm">
                      <span className="text-luxury-gold mr-2">❯</span>
                      <span className="text-[#e8dcc0]">{displayedText}</span>
                      <span className="typewriter-cursor" />
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 border-t border-[#b8860b]/10 pt-3">
                      <p className="text-[10px] font-mono flex items-center gap-2"><span className="text-luxury-gold">✓</span><span className="text-[#a89878]">Connected</span></p>
                      {fakeProgress > 18 && <p className="text-[10px] font-mono flex items-center gap-2 animate-fade-in"><span className="text-luxury-gold">✓</span><span className="text-[#a89878]">Profile loaded</span></p>}
                      {fakeProgress > 35 && <p className="text-[10px] font-mono flex items-center gap-2 animate-fade-in"><span className="text-luxury-gold">✓</span><span className="text-[#a89878]">Repos fetched</span></p>}
                      {fakeProgress > 55 && <p className="text-[10px] font-mono flex items-center gap-2 animate-fade-in"><span className="text-luxury-gold-bright">◆</span><span className="text-luxury-gold-bright">Patterns detected</span></p>}
                      {fakeProgress > 72 && <p className="text-[10px] font-mono flex items-center gap-2 animate-fade-in"><span className="text-[#c5a572]">●</span><span className="text-[#c5a572]">Compiling...</span></p>}
                      {fakeProgress > 88 && <p className="text-[10px] font-mono flex items-center gap-2 animate-fade-in"><span className="text-[#d4b88a] animate-candle">◉</span><span className="text-[#d4b88a] animate-candle">Verdict incoming...</span></p>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && !isLoading && (
            <div className="mt-4 max-w-xl mx-auto w-full animate-shake">
              <div className="gold-border">
                <div className="bg-black/95 p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-xl text-luxury-gold">◈</span>
                    <div>
                      <p className="text-luxury-gold-bright text-[10px] tracking-[0.3em] uppercase mb-1">Analysis Failed</p>
                      <p className="text-[#a89878] text-sm leading-relaxed">{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
