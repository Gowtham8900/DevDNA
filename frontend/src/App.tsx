import { useState, useCallback } from 'react';
import ParticleBackground from './components/ParticleBackground';
import UsernameInput from './components/UsernameInput';
import DevDNACard from './components/DevDNACard';
import StatsPanel from './components/StatsPanel';
import type { DevDNAResponse } from './types';

export default function App() {
  const [result, setResult] = useState<DevDNAResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screenFlash, setScreenFlash] = useState(false);
  const [shakeScreen, setShakeScreen] = useState(false);

  const triggerFlash = useCallback(() => {
    setScreenFlash(true);
    setShakeScreen(true);
    setTimeout(() => setScreenFlash(false), 600);
    setTimeout(() => setShakeScreen(false), 700);
  }, []);

  const handleAnalyze = useCallback(async (username: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        let msg = `Something broke (${response.status}). Probably your fault.`;
        if (data?.detail) {
          msg = typeof data.detail === 'string' ? data.detail
            : Array.isArray(data.detail) ? data.detail.map((e: { msg?: string }) => e.msg || String(e)).join('. ')
            : String(data.detail);
        }
        throw new Error(msg);
      }

      const data: DevDNAResponse = await response.json();
      triggerFlash();
      setTimeout(() => {
        setResult(data);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 300);
    } catch (err) {
      let message: string;
      if (err instanceof TypeError && (err.message.includes('fetch') || err.message.includes('network') || err.message.includes('Failed'))) {
        message = 'Backend unreachable. Is the server running? Even your server abandoned you.';
      } else if (err instanceof Error) {
        message = err.message;
      } else {
        message = 'Unknown error. Much like your coding career.';
      }
      setShakeScreen(true);
      setTimeout(() => setShakeScreen(false), 600);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [triggerFlash]);

  const handleDownload = useCallback(async () => {
    const cardEl = document.getElementById('devdna-card');
    if (!cardEl) return;
    try {
      const { default: html2canvas } = await import('html2canvas-pro');
      const canvas = await html2canvas(cardEl, {
        backgroundColor: '#000000', scale: 2, useCORS: true, logging: false,
      });
      const link = document.createElement('a');
      link.download = `devdna-${result?.username || 'card'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      alert('Screenshot failed.');
    }
  }, [result]);

  const handleReset = useCallback(() => {
    setResult(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className={`min-h-screen bg-black relative noise vignette ${shakeScreen ? 'animate-shake' : ''}`}>
      {/* Screen flash — gold */}
      {screenFlash && (
        <div className="fixed inset-0 z-[9998] pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(212, 184, 138, 0.4), rgba(184, 134, 11, 0.2), transparent)',
            animation: 'screenFlash 0.6s ease-out forwards',
          }}
        />
      )}

      <style>{`
        @keyframes screenFlash {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes sideSpin { to { transform: rotate(360deg); } }
        @keyframes sideSpinReverse { to { transform: rotate(-360deg); } }
        @keyframes sideBreath {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
          50% { transform: translateY(-12px) scale(1.04); opacity: 0.9; }
        }
        @keyframes sideDriftDown {
          0% { transform: translateY(-100vh); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        @keyframes sideGlow {
          0%, 100% { filter: drop-shadow(0 0 8px rgba(184,134,11,0.4)); }
          50% { filter: drop-shadow(0 0 22px rgba(212,184,138,0.9)); }
        }
        @keyframes haloPulse {
          0%, 100% { transform: scale(1); opacity: 0.15; }
          50% { transform: scale(1.15); opacity: 0.45; }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.3); }
        }
        @keyframes horizontalBeamSlide {
          0% { transform: translateX(-120%) skewX(-12deg); opacity: 0; }
          10% { opacity: 0.9; }
          90% { opacity: 0.9; }
          100% { transform: translateX(120%) skewX(-12deg); opacity: 0; }
        }
        @keyframes columnDiamondSpin {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.25); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes archSway {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          50% { transform: translateX(-4px) rotate(1deg); }
        }
        @keyframes ringExpand {
          0% { transform: scale(0.5); opacity: 0.8; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes miniSpin { to { transform: rotate(360deg); } }
        @keyframes satOrbit { to { transform: rotate(360deg); } }
        @keyframes satOrbitReverse { to { transform: rotate(-360deg); } }
      `}</style>

      {/* Particle canvas */}
      <ParticleBackground />

      {/* Moving dot grid */}
      <div className="fixed inset-0 bg-grid pointer-events-none" style={{ zIndex: 1 }} />

      {/* Ambient gold orbs (boosted) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 1 }}>
        <div className="absolute -top-[300px] -left-[300px] w-[1000px] h-[1000px] rounded-full blur-[250px] animate-breathe"
          style={{ background: 'radial-gradient(circle, rgba(184, 134, 11, 0.18) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-[300px] -right-[300px] w-[900px] h-[900px] rounded-full blur-[200px] animate-breathe"
          style={{ background: 'radial-gradient(circle, rgba(155, 126, 42, 0.16) 0%, transparent 70%)', animationDelay: '3s' }} />
        <div className="absolute top-[30%] right-[20%] w-[600px] h-[600px] rounded-full blur-[180px] animate-breathe"
          style={{ background: 'radial-gradient(circle, rgba(122, 90, 18, 0.14) 0%, transparent 70%)', animationDelay: '1.5s' }} />
      </div>

      {/* DRAMATIC SIDE ORNAMENTS — art deco flank (only on wide screens) */}
      <div className="hidden lg:block fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 1 }}>
        {/* LEFT compass halo glow */}
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(212,184,138,0.18), transparent 65%)', animation: 'haloPulse 6s ease-in-out infinite' }} />

        {/* LEFT — expanding ring pulses */}
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px] rounded-full border border-[#b8860b]/50"
          style={{ animation: 'ringExpand 4s ease-out infinite' }} />
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px] rounded-full border border-[#c5a572]/40"
          style={{ animation: 'ringExpand 4s ease-out infinite', animationDelay: '2s' }} />

        {/* LEFT side — large rotating compass */}
        <div className="absolute top-[20%] left-[4%]" style={{ animation: 'sideSpin 90s linear infinite' }}>
          <svg width="220" height="220" viewBox="0 0 220 220" fill="none" style={{ animation: 'sideGlow 5s ease-in-out infinite' }}>
            <circle cx="110" cy="110" r="100" stroke="#b8860b" strokeWidth="0.6" opacity="0.3" />
            <circle cx="110" cy="110" r="80" stroke="#c5a572" strokeWidth="0.4" opacity="0.25" strokeDasharray="2 4" />
            <circle cx="110" cy="110" r="60" stroke="#b8860b" strokeWidth="0.5" opacity="0.35" />
            {Array.from({ length: 24 }).map((_, i) => {
              const ang = (i / 24) * 360;
              const big = i % 6 === 0;
              return (
                <line key={i} x1="110" y1="10" x2="110" y2={big ? 28 : 18}
                  stroke={big ? '#d4b88a' : '#b8860b'} strokeWidth={big ? 1 : 0.4} opacity={big ? 0.7 : 0.3}
                  transform={`rotate(${ang} 110 110)`} />
              );
            })}
            {Array.from({ length: 4 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 90} 110 110)`}>
                <path d="M 110 40 L 118 110 L 110 180 L 102 110 Z" fill="#c5a572" opacity="0.35" />
              </g>
            ))}
            <circle cx="110" cy="110" r="4" fill="#d4b88a" />
          </svg>
        </div>

        {/* LEFT — radar sweep arc (faster, wedge of light) */}
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px]" style={{ animation: 'sideSpin 8s linear infinite' }}>
          <svg width="220" height="220" viewBox="0 0 220 220" fill="none">
            <defs>
              <linearGradient id="radarL" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#d4b88a" stopOpacity="0" />
                <stop offset="1" stopColor="#d4b88a" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <path d="M 110 110 L 110 10 A 100 100 0 0 1 200 85 Z" fill="url(#radarL)" opacity="0.3" />
            <line x1="110" y1="110" x2="110" y2="10" stroke="#d4b88a" strokeWidth="1.2" opacity="0.9" />
          </svg>
        </div>

        {/* LEFT — orbiting satellites (3 speeds) */}
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px]" style={{ animation: 'satOrbit 14s linear infinite' }}>
          <div className="absolute top-[0] left-[50%] -translate-x-1/2 w-2 h-2 rounded-full bg-[#d4b88a]" style={{ boxShadow: '0 0 12px #d4b88a' }} />
        </div>
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px]" style={{ animation: 'satOrbitReverse 22s linear infinite' }}>
          <div className="absolute top-[50%] left-[0] -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#c5a572]" style={{ boxShadow: '0 0 10px #c5a572' }} />
        </div>
        <div className="absolute top-[20%] left-[4%] w-[220px] h-[220px]" style={{ animation: 'satOrbit 18s linear infinite' }}>
          <div className="absolute top-[100%] left-[50%] -translate-x-1/2 w-1 h-1 rounded-full bg-[#e8dcc0]" style={{ boxShadow: '0 0 8px #e8dcc0' }} />
        </div>

        {/* LEFT — counter-rotating inner ring */}
        <div className="absolute top-[calc(20%+30px)] left-[calc(4%+30px)]" style={{ animation: 'sideSpinReverse 45s linear infinite' }}>
          <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
            {Array.from({ length: 8 }).map((_, i) => {
              const ang = (i / 8) * Math.PI * 2;
              const x = 80 + Math.cos(ang) * 60;
              const y = 80 + Math.sin(ang) * 60;
              return <circle key={i} cx={x} cy={y} r="2.5" fill="#d4b88a" opacity="0.55" />;
            })}
            <polygon points="80,30 95,80 80,130 65,80" stroke="#b8860b" strokeWidth="0.5" fill="none" opacity="0.45" />
            <polygon points="30,80 80,65 130,80 80,95" stroke="#b8860b" strokeWidth="0.5" fill="none" opacity="0.45" />
          </svg>
        </div>

        {/* LEFT — vertical deco column with animated diamonds */}
        <div className="absolute top-0 bottom-0 left-[2%] w-[2px]" style={{ background: 'linear-gradient(to bottom, transparent, rgba(184,134,11,0.45), transparent)' }} />
        {[0, 1, 2, 3, 4, 5, 6].map(i => {
          const big = i % 2 === 0;
          const sz = big ? 22 : 14;
          return (
            <div key={i} className="absolute" style={{
              left: `calc(2% - ${sz / 2}px)`,
              top: `${10 + i * 12}%`,
              animation: `columnDiamondSpin ${big ? 10 : 7}s linear infinite`,
              animationDelay: `${i * 0.4}s`,
            }}>
              <svg width={sz} height={sz} viewBox="0 0 16 16" fill="none" style={{ filter: big ? 'drop-shadow(0 0 8px rgba(212,184,138,0.7))' : 'drop-shadow(0 0 4px rgba(184,134,11,0.5))' }}>
                <polygon points="8,0 14,8 8,16 2,8" stroke="#c5a572" strokeWidth="0.8" fill="#b8860b" fillOpacity={big ? "0.5" : "0.3"} />
                <polygon points="8,4 11,8 8,12 5,8" fill="#d4b88a" />
                {big && <circle cx="8" cy="8" r="1.5" fill="#e8dcc0" />}
              </svg>
            </div>
          );
        })}

        {/* RIGHT compass halo glow */}
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(212,184,138,0.2), transparent 65%)', animation: 'haloPulse 7s ease-in-out infinite 1s' }} />

        {/* RIGHT — expanding ring pulses */}
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px] rounded-full border border-[#b8860b]/50"
          style={{ animation: 'ringExpand 5s ease-out infinite', animationDelay: '0.5s' }} />
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px] rounded-full border border-[#c5a572]/40"
          style={{ animation: 'ringExpand 5s ease-out infinite', animationDelay: '3s' }} />

        {/* RIGHT side — large rotating compass */}
        <div className="absolute top-[55%] right-[4%]" style={{ animation: 'sideSpinReverse 120s linear infinite' }}>
          <svg width="260" height="260" viewBox="0 0 260 260" fill="none" style={{ animation: 'sideGlow 7s ease-in-out infinite 1s' }}>
            <circle cx="130" cy="130" r="120" stroke="#b8860b" strokeWidth="0.6" opacity="0.3" />
            <circle cx="130" cy="130" r="95" stroke="#c5a572" strokeWidth="0.4" opacity="0.22" strokeDasharray="3 6" />
            <circle cx="130" cy="130" r="70" stroke="#b8860b" strokeWidth="0.5" opacity="0.35" />
            <circle cx="130" cy="130" r="45" stroke="#c5a572" strokeWidth="0.5" opacity="0.4" />
            {Array.from({ length: 36 }).map((_, i) => {
              const ang = (i / 36) * 360;
              const big = i % 9 === 0;
              return (
                <line key={i} x1="130" y1="10" x2="130" y2={big ? 32 : 20}
                  stroke={big ? '#d4b88a' : '#b8860b'} strokeWidth={big ? 1.2 : 0.4} opacity={big ? 0.75 : 0.3}
                  transform={`rotate(${ang} 130 130)`} />
              );
            })}
            {Array.from({ length: 8 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 45} 130 130)`}>
                <path d="M 130 50 L 135 130 L 130 210 L 125 130 Z" fill="#c5a572" opacity="0.3" />
              </g>
            ))}
            <circle cx="130" cy="130" r="6" fill="#d4b88a" />
            <circle cx="130" cy="130" r="12" stroke="#d4b88a" strokeWidth="0.8" fill="none" opacity="0.6" />
          </svg>
        </div>

        {/* RIGHT — radar sweep arc */}
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px]" style={{ animation: 'sideSpinReverse 10s linear infinite' }}>
          <svg width="260" height="260" viewBox="0 0 260 260" fill="none">
            <defs>
              <linearGradient id="radarR" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#d4b88a" stopOpacity="0" />
                <stop offset="1" stopColor="#d4b88a" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path d="M 130 130 L 130 10 A 120 120 0 0 1 238 100 Z" fill="url(#radarR)" opacity="0.28" />
            <line x1="130" y1="130" x2="130" y2="10" stroke="#d4b88a" strokeWidth="1.2" opacity="0.85" />
          </svg>
        </div>

        {/* RIGHT — orbiting satellites */}
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px]" style={{ animation: 'satOrbitReverse 16s linear infinite' }}>
          <div className="absolute top-[0] left-[50%] -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#d4b88a]" style={{ boxShadow: '0 0 14px #d4b88a' }} />
        </div>
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px]" style={{ animation: 'satOrbit 26s linear infinite' }}>
          <div className="absolute top-[50%] right-[0] -translate-y-1/2 w-2 h-2 rounded-full bg-[#c5a572]" style={{ boxShadow: '0 0 12px #c5a572' }} />
        </div>
        <div className="absolute top-[55%] right-[4%] w-[260px] h-[260px]" style={{ animation: 'satOrbitReverse 20s linear infinite' }}>
          <div className="absolute top-[100%] left-[50%] -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#e8dcc0]" style={{ boxShadow: '0 0 10px #e8dcc0' }} />
        </div>

        {/* RIGHT — counter rotating star */}
        <div className="absolute top-[calc(55%+50px)] right-[calc(4%+50px)]" style={{ animation: 'sideSpin 30s linear infinite' }}>
          <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2;
              const r = i % 2 === 0 ? 55 : 35;
              const x = 80 + Math.cos(ang) * r;
              const y = 80 + Math.sin(ang) * r;
              return <line key={i} x1="80" y1="80" x2={x} y2={y} stroke="#b8860b" strokeWidth="0.6" opacity="0.4" />;
            })}
          </svg>
        </div>

        {/* RIGHT — vertical deco column */}
        <div className="absolute top-0 bottom-0 right-[2%] w-[2px]" style={{ background: 'linear-gradient(to bottom, transparent, rgba(184,134,11,0.45), transparent)' }} />
        {[0, 1, 2, 3, 4, 5, 6].map(i => {
          const big = i % 2 === 1;
          const sz = big ? 22 : 14;
          return (
            <div key={i} className="absolute" style={{
              right: `calc(2% - ${sz / 2}px)`,
              top: `${10 + i * 12}%`,
              animation: `columnDiamondSpin ${big ? 10 : 7}s linear infinite reverse`,
              animationDelay: `${i * 0.4 + 0.3}s`,
            }}>
              <svg width={sz} height={sz} viewBox="0 0 16 16" fill="none" style={{ filter: big ? 'drop-shadow(0 0 8px rgba(212,184,138,0.7))' : 'drop-shadow(0 0 4px rgba(184,134,11,0.5))' }}>
                <polygon points="8,0 14,8 8,16 2,8" stroke="#c5a572" strokeWidth="0.8" fill="#b8860b" fillOpacity={big ? "0.5" : "0.3"} />
                <polygon points="8,4 11,8 8,12 5,8" fill="#d4b88a" />
                {big && <circle cx="8" cy="8" r="1.5" fill="#e8dcc0" />}
              </svg>
            </div>
          );
        })}

        {/* Drifting deco diamonds — slow vertical travel on both flanks */}
        {[...Array(6)].map((_, i) => (
          <div key={`ld-${i}`} className="absolute" style={{
            left: `${7 + (i % 2) * 4}%`, top: '0',
            animation: `sideDriftDown ${16 + i * 3}s linear infinite`,
            animationDelay: `${i * 2.2}s`,
          }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <polygon points="5,0 10,5 5,10 0,5" fill="#d4b88a" opacity="0.5" />
            </svg>
          </div>
        ))}
        {[...Array(6)].map((_, i) => (
          <div key={`rd-${i}`} className="absolute" style={{
            right: `${7 + (i % 2) * 4}%`, top: '0',
            animation: `sideDriftDown ${18 + i * 3}s linear infinite`,
            animationDelay: `${i * 2.5 + 1}s`,
          }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <polygon points="5,0 10,5 5,10 0,5" fill="#d4b88a" opacity="0.5" />
            </svg>
          </div>
        ))}

        {/* SECONDARY mini-compass — TOP RIGHT */}
        <div className="absolute top-[8%] right-[8%]" style={{ animation: 'miniSpin 45s linear infinite' }}>
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style={{ filter: 'drop-shadow(0 0 12px rgba(184,134,11,0.5))' }}>
            <circle cx="60" cy="60" r="54" stroke="#b8860b" strokeWidth="0.5" opacity="0.4" />
            <circle cx="60" cy="60" r="40" stroke="#c5a572" strokeWidth="0.4" opacity="0.3" strokeDasharray="2 3" />
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * 360;
              return <line key={i} x1="60" y1="6" x2="60" y2="14" stroke="#d4b88a" strokeWidth="0.6" opacity="0.5" transform={`rotate(${ang} 60 60)`} />;
            })}
            <polygon points="60,20 68,60 60,100 52,60" fill="#c5a572" opacity="0.4" />
            <polygon points="20,60 60,52 100,60 60,68" fill="#b8860b" opacity="0.4" />
            <circle cx="60" cy="60" r="3" fill="#d4b88a" />
          </svg>
        </div>

        {/* SECONDARY mini-compass — BOTTOM LEFT */}
        <div className="absolute bottom-[8%] left-[8%]" style={{ animation: 'miniSpin 55s linear infinite reverse' }}>
          <svg width="140" height="140" viewBox="0 0 140 140" fill="none" style={{ filter: 'drop-shadow(0 0 14px rgba(184,134,11,0.5))' }}>
            <circle cx="70" cy="70" r="64" stroke="#b8860b" strokeWidth="0.5" opacity="0.4" />
            <circle cx="70" cy="70" r="50" stroke="#c5a572" strokeWidth="0.4" opacity="0.3" />
            <circle cx="70" cy="70" r="36" stroke="#b8860b" strokeWidth="0.4" opacity="0.35" strokeDasharray="3 4" />
            {Array.from({ length: 16 }).map((_, i) => {
              const ang = (i / 16) * 360;
              const big = i % 4 === 0;
              return <line key={i} x1="70" y1="8" x2="70" y2={big ? 18 : 14} stroke={big ? '#d4b88a' : '#b8860b'} strokeWidth={big ? 0.8 : 0.4} opacity={big ? 0.7 : 0.4} transform={`rotate(${ang} 70 70)`} />;
            })}
            {Array.from({ length: 8 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 45} 70 70)`}>
                <path d="M 70 24 L 74 70 L 70 116 L 66 70 Z" fill="#c5a572" opacity="0.3" />
              </g>
            ))}
            <circle cx="70" cy="70" r="4" fill="#d4b88a" />
          </svg>
        </div>

        {/* TOP ARCH — art deco keystone arch */}
        <div className="absolute top-[3%] left-1/2 -translate-x-1/2" style={{ animation: 'archSway 7s ease-in-out infinite' }}>
          <svg width="380" height="60" viewBox="0 0 380 60" fill="none" style={{ filter: 'drop-shadow(0 0 10px rgba(184,134,11,0.4))' }}>
            <path d="M 10 50 L 60 50 L 90 20 L 190 10 L 290 20 L 320 50 L 370 50" stroke="#b8860b" strokeWidth="0.8" opacity="0.5" fill="none" />
            <path d="M 30 50 L 70 50 L 95 28 L 190 20 L 285 28 L 310 50 L 350 50" stroke="#c5a572" strokeWidth="0.4" opacity="0.35" fill="none" />
            <circle cx="190" cy="10" r="3" fill="#d4b88a" />
            <circle cx="190" cy="10" r="6" stroke="#d4b88a" strokeWidth="0.5" opacity="0.5" fill="none" />
            {[60, 190, 320].map((x, i) => (
              <polygon key={i} points={`${x},42 ${x+5},50 ${x},58 ${x-5},50`} fill="#c5a572" opacity="0.5" />
            ))}
          </svg>
        </div>

        {/* BOTTOM ARCH — inverted */}
        <div className="absolute bottom-[3%] left-1/2 -translate-x-1/2" style={{ animation: 'archSway 9s ease-in-out infinite reverse' }}>
          <svg width="380" height="60" viewBox="0 0 380 60" fill="none" style={{ filter: 'drop-shadow(0 0 10px rgba(184,134,11,0.4))' }}>
            <path d="M 10 10 L 60 10 L 90 40 L 190 50 L 290 40 L 320 10 L 370 10" stroke="#b8860b" strokeWidth="0.8" opacity="0.5" fill="none" />
            <path d="M 30 10 L 70 10 L 95 32 L 190 40 L 285 32 L 310 10 L 350 10" stroke="#c5a572" strokeWidth="0.4" opacity="0.35" fill="none" />
            <circle cx="190" cy="50" r="3" fill="#d4b88a" />
            <circle cx="190" cy="50" r="6" stroke="#d4b88a" strokeWidth="0.5" opacity="0.5" fill="none" />
            {[60, 190, 320].map((x, i) => (
              <polygon key={i} points={`${x},2 ${x+5},10 ${x},18 ${x-5},10`} fill="#c5a572" opacity="0.5" />
            ))}
          </svg>
        </div>

        {/* TWINKLING STARS — scattered across viewport */}
        {[
          { top: '12%', left: '18%', size: 3, delay: 0 },
          { top: '22%', left: '72%', size: 2, delay: 0.8 },
          { top: '38%', left: '14%', size: 2.5, delay: 1.6 },
          { top: '45%', left: '85%', size: 3, delay: 0.4 },
          { top: '62%', left: '12%', size: 2, delay: 2.2 },
          { top: '70%', left: '78%', size: 2.5, delay: 1.2 },
          { top: '82%', left: '22%', size: 3, delay: 0.6 },
          { top: '88%', left: '68%', size: 2, delay: 1.8 },
          { top: '28%', left: '48%', size: 1.5, delay: 2.5 },
          { top: '55%', left: '52%', size: 1.5, delay: 1.0 },
          { top: '15%', left: '88%', size: 2, delay: 0.3 },
          { top: '92%', left: '48%', size: 2, delay: 1.4 },
          { top: '8%', left: '38%', size: 2, delay: 2.0 },
          { top: '76%', left: '40%', size: 1.5, delay: 0.9 },
        ].map((s, i) => (
          <div key={i} className="absolute rounded-full bg-[#e8dcc0]" style={{
            top: s.top, left: s.left, width: s.size, height: s.size,
            boxShadow: `0 0 ${s.size * 4}px #d4b88a, 0 0 ${s.size * 8}px rgba(184,134,11,0.6)`,
            animation: `twinkle ${2.5 + (i % 3)}s ease-in-out infinite`,
            animationDelay: `${s.delay}s`,
          }} />
        ))}

        {/* HORIZONTAL LIGHT BEAM — sweeps across periodically */}
        <div className="absolute top-[40%] left-0 right-0 h-[1px]"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(212,184,138,0.9), transparent)',
            animation: 'horizontalBeamSlide 9s ease-in-out infinite',
            filter: 'blur(0.5px) drop-shadow(0 0 12px rgba(212,184,138,0.8))',
          }} />
        <div className="absolute top-[68%] left-0 right-0 h-[1px]"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(197,165,114,0.7), transparent)',
            animation: 'horizontalBeamSlide 11s ease-in-out infinite',
            animationDelay: '4s',
            filter: 'blur(0.5px) drop-shadow(0 0 10px rgba(197,165,114,0.7))',
          }} />
      </div>

      {/* Content */}
      <div className="relative" style={{ zIndex: 2 }}>
        {!result ? (
          <UsernameInput onAnalyze={handleAnalyze} isLoading={isLoading} error={error} />
        ) : (
          <div className="py-12 px-4">
            {/* Back */}
            <div className="max-w-2xl mx-auto mb-10 animate-slide-down" style={{ animationDelay: '0.1s', opacity: 0 }}>
              <button
                onClick={handleReset}
                className="group px-5 py-2.5 text-[#a89878] hover:text-luxury-gold-bright transition-all text-xs font-light tracking-[0.25em] uppercase cursor-pointer flex items-center gap-3 border border-[#b8860b]/20 hover:border-[#b8860b]/50 hover:bg-[#b8860b]/5"
              >
                <span className="group-hover:-translate-x-2 transition-transform duration-300">←</span>
                <span>Analyze Another</span>
              </button>
            </div>

            <DevDNACard data={result} onDownload={handleDownload} />

            <div className="animate-fade-in" style={{ animationDelay: '1s', opacity: 0 }}>
              <StatsPanel stats={result.stats} />
            </div>

            {/* Footer */}
            <div className="text-center mt-24 pb-16 animate-fade-in" style={{ animationDelay: '2s', opacity: 0 }}>
              <div className="flex items-center justify-center gap-3 mb-5">
                <div className="h-px w-16 bg-[#b8860b]/30" />
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="7" stroke="#b8860b" strokeWidth="0.5" opacity="0.6" />
                  <circle cx="10" cy="10" r="3" stroke="#c5a572" strokeWidth="0.5" opacity="0.7" fill="none" />
                  <circle cx="10" cy="10" r="1" fill="#d4b88a" />
                </svg>
                <div className="h-px w-16 bg-[#b8860b]/30" />
              </div>
              <p className="text-[#6b5d40] text-[10px] tracking-[0.4em] uppercase font-light italic mb-2">
                For entertainment purposes. Mostly.
              </p>
              <p className="text-[#6b5d40] text-[9px] tracking-[0.3em] uppercase font-light">
                Local AI · No Data Stored · No Mercy
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
