import { useEffect, useRef } from 'react';

const GOLD = ['#b8860b', '#9b7e2a', '#7a5a12', '#c5a572', '#d4b88a', '#e8dcc0'];
const MATRIX = 'アイウエオカキクケコサシスセソタチツテト01234567ABCDEF{}[]<>=/@#$%&*';

function hex(h: string) {
  return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
}

interface Particle { x: number; y: number; vx: number; vy: number; s: number; o: number; col: string; pulse: number; ps: number; }
interface MatrixDrop { x: number; y: number; sp: number; len: number; chars: string[]; ci: number; o: number; }
interface Meteor { x: number; y: number; sp: number; len: number; o: number; col: string; a: number; }
interface Bolt { pts: { x: number; y: number }[]; o: number; col: string; }
interface DnaNode { ph: number; y: number; }
interface Blob { x: number; y: number; r: number; col: string; ph: number; sp: number; amp: number; }
interface FloatCode { x: number; y: number; txt: string; sp: number; o: number; sz: number; wb: number; }
interface Ring { x: number; y: number; r: number; o: number; col: string; }
interface Ember { x: number; y: number; vx: number; vy: number; s: number; o: number; col: string; life: number; maxLife: number; flicker: number; }
interface Satellite { angle: number; radius: number; speed: number; s: number; o: number; }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; o: number; }
interface Wave { x: number; y: number; r: number; maxR: number; o: number; }
interface StarStreak { x: number; y: number; vx: number; vy: number; trail: { x: number; y: number }[]; o: number; }
interface Twinkle { x: number; y: number; s: number; ph: number; sp: number; }

export default function ParticleBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    let id: number; let t = 0;

    const resize = () => { c.width = innerWidth; c.height = innerHeight; };
    resize();
    addEventListener('resize', resize);
    addEventListener('mousemove', (e: MouseEvent) => { mouse.current = { x: e.clientX, y: e.clientY }; });

    // === 1. PARTICLES ===
    const particles: Particle[] = Array.from({ length: 140 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8,
      s: Math.random() * 3 + 2, o: Math.random() * 0.6 + 0.5,
      col: GOLD[Math.floor(Math.random() * GOLD.length)],
      pulse: Math.random() * 6.28, ps: Math.random() * 0.04 + 0.02,
    }));

    // === 2. MATRIX RAIN ===
    const drops: MatrixDrop[] = Array.from({ length: 40 }, () => ({
      x: Math.random() * c.width, y: Math.random() * -c.height,
      sp: Math.random() * 3 + 2, len: Math.floor(Math.random() * 18 + 8),
      chars: Array.from({ length: 25 }, () => MATRIX[Math.floor(Math.random() * MATRIX.length)]),
      ci: 0, o: Math.random() * 0.4 + 0.3,
    }));

    // === 3. DNA HELIX (both sides) ===
    const dna: DnaNode[] = Array.from({ length: 50 }, (_, i) => ({ ph: (i / 50) * Math.PI * 8, y: (i / 50) * c.height }));

    // === 4. METEORS ===
    const meteors: Meteor[] = [];

    // === 5. LIGHTNING ===
    const bolts: Bolt[] = [];

    // === 6. MORPHING BLOBS ===
    const blobs: Blob[] = Array.from({ length: 6 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 280 + 140, col: GOLD[Math.floor(Math.random() * 3)],
      ph: Math.random() * 6.28, sp: Math.random() * 0.01 + 0.004,
      amp: Math.random() * 100 + 50,
    }));

    // === 7. FLOATING CODE ===
    const CODE = ['{ }', '</>', '( )', '//', 'fn()', 'git', 'npm', '=>', '...', '&&', '===', 'async', 'await', '<div>', 'sudo', 'import', 'const', 'return', 'null', 'true', '0xFF', '[]', '!==', 'yarn', 'push', 'merge'];
    const code: FloatCode[] = Array.from({ length: 50 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      txt: CODE[Math.floor(Math.random() * CODE.length)],
      sp: Math.random() * 0.5 + 0.2, o: Math.random() * 0.2 + 0.18,
      sz: Math.random() * 12 + 10, wb: Math.random() * 6.28,
    }));

    // === 8. PULSE RINGS ===
    const rings: Ring[] = [];

    // === 9. RISING EMBERS ===
    const embers: Ember[] = Array.from({ length: 50 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.3, vy: -(Math.random() * 0.8 + 0.3),
      s: Math.random() * 2.5 + 0.8, o: Math.random() * 0.7 + 0.3,
      col: GOLD[Math.floor(Math.random() * GOLD.length)],
      life: Math.random() * 500, maxLife: Math.random() * 500 + 300,
      flicker: Math.random() * 6.28,
    }));

    // === 10. ORBITING SATELLITES (rotating around center) ===
    const satellites: Satellite[] = Array.from({ length: 12 }, (_, i) => ({
      angle: (i / 12) * Math.PI * 2,
      radius: 150 + Math.random() * 400,
      speed: (Math.random() * 0.005 + 0.003) * (i % 2 === 0 ? 1 : -1),
      s: Math.random() * 1.5 + 1,
      o: Math.random() * 0.4 + 0.3,
    }));

    // === 11. CURSOR SPARKS ===
    const sparks: Spark[] = [];
    let lastMouseX = mouse.current.x;
    let lastMouseY = mouse.current.y;

    // === 12. EXPANDING WAVES (concentric pulses from random points) ===
    const waves: Wave[] = [];

    // === 13. STAR STREAKS (with trails) ===
    const streaks: StarStreak[] = [];

    // === 14. SHOOTING STARS (corner to corner) ===
    // Using meteors array but will add diagonal ones

    // === 15. TWINKLES (static scattered stars with pulsing glow) ===
    const twinkles: Twinkle[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      s: Math.random() * 1.8 + 0.5,
      ph: Math.random() * 6.28,
      sp: Math.random() * 0.04 + 0.015,
    }));

    const animate = () => {
      t++;
      ctx.clearRect(0, 0, c.width, c.height);

      // ============ 0. TWINKLES (background stars, drawn first) ============
      for (const tw of twinkles) {
        tw.ph += tw.sp;
        const glow = (Math.sin(tw.ph) + 1) / 2; // 0..1
        const alpha = 0.2 + glow * 0.8;
        ctx.beginPath();
        ctx.arc(tw.x, tw.y, tw.s * (0.7 + glow * 0.6), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,220,192,${alpha})`;
        ctx.shadowColor = '#d4b88a';
        ctx.shadowBlur = 6 + glow * 12;
        ctx.fill();
        // Cross sparkle on brighter twinkles
        if (tw.s > 1.3 && glow > 0.7) {
          const spike = tw.s * (glow - 0.7) * 10;
          ctx.beginPath();
          ctx.moveTo(tw.x - spike, tw.y); ctx.lineTo(tw.x + spike, tw.y);
          ctx.moveTo(tw.x, tw.y - spike); ctx.lineTo(tw.x, tw.y + spike);
          ctx.strokeStyle = `rgba(232,220,192,${(glow - 0.7) * 0.8})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;

      // ============ 1. MORPHING BLOBS ============
      for (const b of blobs) {
        b.ph += b.sp;
        const bx = b.x + Math.sin(b.ph) * b.amp;
        const by = b.y + Math.cos(b.ph * 0.7) * b.amp * 0.6;
        const { r, g, b: bl } = hex(b.col);
        const gr = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
        gr.addColorStop(0, `rgba(${r},${g},${bl},0.22)`);
        gr.addColorStop(0.4, `rgba(${r},${g},${bl},0.09)`);
        gr.addColorStop(1, `rgba(${r},${g},${bl},0)`);
        ctx.fillStyle = gr;
        ctx.beginPath();
        for (let a = 0; a < 6.28; a += 0.08) {
          const morph = b.r + Math.sin(a * 4 + b.ph * 2) * 40 + Math.cos(a * 6 - b.ph) * 25;
          const px = bx + Math.cos(a) * morph;
          const py = by + Math.sin(a) * morph;
          if (a < 0.01) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      }

      // ============ 2. AURORA WAVES at bottom ============
      for (let w = 0; w < 5; w++) {
        ctx.beginPath(); ctx.moveTo(0, c.height);
        for (let x = 0; x <= c.width; x += 3) {
          const y = c.height - 40 - w * 35
            + Math.sin(x * 0.004 + t * 0.014 + w * 1.8) * 35
            + Math.sin(x * 0.008 + t * 0.022 + w) * 22;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(c.width, c.height); ctx.closePath();
        const cols = ['rgba(184,134,11,0.18)', 'rgba(155,126,42,0.15)', 'rgba(122,90,18,0.12)', 'rgba(197,165,114,0.1)', 'rgba(212,184,138,0.08)'];
        ctx.fillStyle = cols[w]; ctx.fill();
      }

      // ============ 3. ORBITING SATELLITES ============
      const cx = c.width / 2;
      const cy = c.height / 2;
      // Orbit rings
      for (let r = 150; r < 550; r += 100) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(184,134,11,${0.02 + Math.sin(t * 0.01 + r * 0.01) * 0.01})`;
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
      // Satellites
      for (const s of satellites) {
        s.angle += s.speed;
        const sx = cx + Math.cos(s.angle) * s.radius;
        const sy = cy + Math.sin(s.angle) * s.radius;
        ctx.beginPath();
        ctx.arc(sx, sy, s.s, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,184,138,${s.o})`;
        ctx.shadowColor = '#d4b88a';
        ctx.shadowBlur = 10;
        ctx.fill();
        // Trail
        const trailX = cx + Math.cos(s.angle - 0.1) * s.radius;
        const trailY = cy + Math.sin(s.angle - 0.1) * s.radius;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(212,184,138,${s.o * 0.3})`;
        ctx.lineWidth = s.s * 0.6;
        ctx.moveTo(trailX, trailY);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // ============ 4. EXPANDING WAVES ============
      if (Math.random() < 0.008) {
        waves.push({
          x: Math.random() * c.width,
          y: Math.random() * c.height,
          r: 0,
          maxR: 300 + Math.random() * 200,
          o: 0.3,
        });
      }
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.r += 3;
        w.o = 0.3 * (1 - w.r / w.maxR);
        if (w.r >= w.maxR) { waves.splice(i, 1); continue; }
        // Triple concentric circles
        for (let j = 0; j < 3; j++) {
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.r - j * 15, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(212,184,138,${w.o * (1 - j * 0.3)})`;
          ctx.lineWidth = 1.5 - j * 0.3;
          ctx.stroke();
        }
      }

      // ============ 5. PULSE RINGS ============
      if (Math.random() < 0.01) {
        rings.push({ x: Math.random() * c.width, y: Math.random() * c.height, r: 0, o: 0.4, col: GOLD[Math.floor(Math.random() * GOLD.length)] });
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const rr = rings[i]; rr.r += 2.5; rr.o *= 0.985;
        if (rr.o < 0.005) { rings.splice(i, 1); continue; }
        const { r, g, b } = hex(rr.col);
        ctx.beginPath(); ctx.arc(rr.x, rr.y, rr.r, 0, 6.28);
        ctx.strokeStyle = `rgba(${r},${g},${b},${rr.o})`; ctx.lineWidth = 2; ctx.stroke();
      }

      // ============ 6. MATRIX RAIN ============
      for (const d of drops) {
        d.y += d.sp; if (t % 2 === 0) d.ci++;
        for (let j = 0; j < d.len; j++) {
          const cyM = d.y - j * 18;
          if (cyM < -20 || cyM > c.height + 20) continue;
          const fade = 1 - j / d.len;
          const head = j === 0;
          ctx.font = `${head ? 15 : 12}px monospace`;
          ctx.shadowColor = head ? '#d4b88a' : '#b8860b';
          ctx.shadowBlur = head ? 25 : 8;
          ctx.fillStyle = head ? `rgba(232,220,192,${Math.max(d.o * 3, 0.7)})` : `rgba(184,134,11,${d.o * fade * 1.5})`;
          ctx.fillText(d.chars[(d.ci + j) % d.chars.length], d.x, cyM);
          ctx.shadowBlur = 0;
        }
        if (d.y - d.len * 18 > c.height) { d.y = -Math.random() * 300; d.x = Math.random() * c.width; }
      }

      // ============ 7. FLOATING CODE ============
      for (const f of code) {
        f.y -= f.sp; f.wb += 0.012;
        f.x += Math.sin(f.wb + f.y * 0.005) * 0.6;
        if (f.y < -30) { f.y = c.height + 30; f.x = Math.random() * c.width; }
        ctx.font = `${f.sz}px "Courier New",monospace`;
        ctx.fillStyle = `rgba(184,134,11,${f.o + Math.sin(t * 0.02 + f.x * 0.01) * 0.02})`;
        ctx.fillText(f.txt, f.x, f.y);
      }

      // ============ 8. DNA HELIXES (both sides, now bolder) ============
      const drawHelix = (hcx: number, amp: number, phOff: number) => {
        for (const n of dna) {
          const ph = n.ph + t * 0.015 + phOff;
          const x1 = hcx + Math.sin(ph) * amp, x2 = hcx - Math.sin(ph) * amp;
          const depth = (Math.sin(ph) + 1) / 2;
          const s1 = 3.5 + depth * 5, s2 = 3.5 + (1 - depth) * 5;

          ctx.beginPath(); ctx.moveTo(x1, n.y); ctx.lineTo(x2, n.y);
          ctx.strokeStyle = `rgba(184,134,11,${0.15 + depth * 0.2})`;
          ctx.lineWidth = 2; ctx.stroke();

          ctx.beginPath(); ctx.arc(x1, n.y, s1, 0, 6.28);
          ctx.fillStyle = `rgba(212,184,138,${0.45 + depth * 0.5})`;
          ctx.shadowColor = '#d4b88a'; ctx.shadowBlur = 25; ctx.fill();

          ctx.beginPath(); ctx.arc(x2, n.y, s2, 0, 6.28);
          ctx.fillStyle = `rgba(184,134,11,${0.45 + (1 - depth) * 0.5})`;
          ctx.shadowColor = '#b8860b'; ctx.shadowBlur = 25; ctx.fill();
          ctx.shadowBlur = 0;
        }
      };
      // Push helixes further out (further from card) and make them bigger
      drawHelix(Math.max(120, c.width * 0.08), 70, 0);
      drawHelix(Math.min(c.width - 120, c.width * 0.92), 70, Math.PI);

      // ============ 9. PARTICLES ============
      const m = mouse.current;
      for (const p of particles) {
        const dx = p.x - m.x, dy = p.y - m.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 300) {
          const f = (300 - dist) / 300 * 1.2;
          p.vx += (dx / dist) * f; p.vy += (dy / dist) * f;
        }
        p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx; p.y += p.vy;
        p.pulse += p.ps;
        if (p.x < -50) p.x = c.width + 50;
        if (p.x > c.width + 50) p.x = -50;
        if (p.y < -50) p.y = c.height + 50;
        if (p.y > c.height + 50) p.y = -50;

        const ps = 1 + Math.sin(p.pulse) * 0.4;
        const { r, g, b } = hex(p.col);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * ps, 0, 6.28);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.o})`;
        ctx.shadowColor = p.col; ctx.shadowBlur = p.s * 10;
        ctx.fill(); ctx.shadowBlur = 0;
      }

      // ============ 10. PARTICLE CONNECTIONS ============
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const ddx = particles[i].x - particles[j].x;
          const ddy = particles[i].y - particles[j].y;
          const d = ddx * ddx + ddy * ddy;
          if (d < 20000) {
            const a = (1 - Math.sqrt(d) / 141) * 0.14;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(184,134,11,${a})`; ctx.lineWidth = 0.7;
            ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // ============ 11. RISING EMBERS ============
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.x += e.vx; e.y += e.vy;
        e.vy *= 0.998; e.vx *= 0.995;
        e.flicker += 0.1; e.life++;
        e.x += Math.sin(e.flicker + e.y * 0.01) * 0.3;

        if (e.life >= e.maxLife || e.y < -50) {
          embers[i] = {
            x: Math.random() * c.width, y: c.height + Math.random() * 100,
            vx: (Math.random() - 0.5) * 0.3, vy: -(Math.random() * 0.8 + 0.3),
            s: Math.random() * 2.5 + 0.8, o: Math.random() * 0.7 + 0.3,
            col: GOLD[Math.floor(Math.random() * GOLD.length)],
            life: 0, maxLife: Math.random() * 500 + 300,
            flicker: Math.random() * 6.28,
          };
          continue;
        }
        const lr = e.life / e.maxLife;
        const fi = Math.min(lr * 8, 1);
        const fo = Math.min((1 - lr) * 3, 1);
        const fl = 0.7 + Math.sin(e.flicker) * 0.3;
        const alpha = e.o * fi * fo * fl;
        const { r, g, b } = hex(e.col);
        ctx.beginPath(); ctx.arc(e.x, e.y, e.s, 0, 6.28);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.shadowColor = e.col; ctx.shadowBlur = e.s * 10;
        ctx.fill();
        ctx.beginPath(); ctx.arc(e.x, e.y, e.s * 0.3, 0, 6.28);
        ctx.fillStyle = `rgba(232,220,192,${alpha * 1.5})`; ctx.fill();
      }
      ctx.shadowBlur = 0;

      // ============ 12. METEORS ============
      if (Math.random() < 0.065) {
        meteors.push({
          x: Math.random() * c.width * 1.5, y: -30, sp: Math.random() * 8 + 4,
          len: Math.random() * 150 + 60, o: Math.random() * 0.7 + 0.3,
          col: GOLD[Math.floor(Math.random() * GOLD.length)],
          a: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        });
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const mt = meteors[i];
        mt.x -= Math.cos(mt.a) * mt.sp; mt.y += Math.sin(mt.a) * mt.sp; mt.o *= 0.995;
        if (mt.y > c.height + 50 || mt.x < -200 || mt.o < 0.01) { meteors.splice(i, 1); continue; }
        const { r, g, b } = hex(mt.col);
        const gr = ctx.createLinearGradient(mt.x, mt.y, mt.x + Math.cos(mt.a) * mt.len, mt.y - Math.sin(mt.a) * mt.len);
        gr.addColorStop(0, `rgba(${r},${g},${b},${mt.o})`);
        gr.addColorStop(0.2, `rgba(${r},${g},${b},${mt.o * 0.5})`);
        gr.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.strokeStyle = gr; ctx.lineWidth = 3;
        ctx.moveTo(mt.x, mt.y); ctx.lineTo(mt.x + Math.cos(mt.a) * mt.len, mt.y - Math.sin(mt.a) * mt.len);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(mt.x, mt.y, 4, 0, 6.28);
        ctx.fillStyle = `rgba(232,220,192,${mt.o})`; ctx.shadowColor = mt.col; ctx.shadowBlur = 30;
        ctx.fill(); ctx.shadowBlur = 0;
      }

      // ============ 13. LIGHTNING ============
      if (Math.random() < 0.012) {
        let lx = Math.random() * c.width, ly = 0;
        const pts = [{ x: lx, y: ly }];
        for (let s = 0; s < Math.random() * 10 + 6; s++) {
          lx += (Math.random() - 0.5) * 100; ly += Math.random() * (c.height / 8) + 30;
          pts.push({ x: lx, y: ly });
        }
        bolts.push({ pts, o: 0.7, col: GOLD[Math.floor(Math.random() * GOLD.length)] });
      }
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]; b.o *= 0.88;
        if (b.o < 0.008) { bolts.splice(i, 1); continue; }
        const { r, g, b: bl } = hex(b.col);
        ctx.beginPath(); ctx.moveTo(b.pts[0].x, b.pts[0].y);
        for (let j = 1; j < b.pts.length; j++) ctx.lineTo(b.pts[j].x + (Math.random() - 0.5) * 4, b.pts[j].y);
        ctx.strokeStyle = `rgba(232,220,192,${b.o})`; ctx.lineWidth = 3;
        ctx.shadowColor = b.col; ctx.shadowBlur = 25; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.pts[0].x, b.pts[0].y);
        for (let j = 1; j < b.pts.length; j++) ctx.lineTo(b.pts[j].x + (Math.random() - 0.5) * 10, b.pts[j].y);
        ctx.strokeStyle = `rgba(${r},${g},${bl},${b.o * 0.4})`; ctx.lineWidth = 8; ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // ============ 14. CURSOR SPARKS (trail when moving) ============
      const movedX = m.x - lastMouseX;
      const movedY = m.y - lastMouseY;
      const movedDist = Math.sqrt(movedX * movedX + movedY * movedY);
      if (movedDist > 5 && m.x > 0) {
        for (let i = 0; i < 2; i++) {
          sparks.push({
            x: m.x + (Math.random() - 0.5) * 20,
            y: m.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2 - 0.5,
            life: 0, maxLife: 30 + Math.random() * 30,
            o: 0.8,
          });
        }
      }
      lastMouseX = m.x; lastMouseY = m.y;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx; sp.y += sp.vy;
        sp.vy += 0.05; sp.life++;
        const lr = sp.life / sp.maxLife;
        sp.o = 0.8 * (1 - lr);
        if (sp.life >= sp.maxLife) { sparks.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,184,138,${sp.o})`;
        ctx.shadowColor = '#d4b88a'; ctx.shadowBlur = 8;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // ============ 15. STAR STREAKS (horizontal shooting stars) ============
      if (Math.random() < 0.012) {
        streaks.push({
          x: -50, y: Math.random() * c.height * 0.6,
          vx: 8 + Math.random() * 4, vy: (Math.random() - 0.5) * 0.5,
          trail: [], o: 1,
        });
      }
      for (let i = streaks.length - 1; i >= 0; i--) {
        const st = streaks[i];
        st.x += st.vx; st.y += st.vy;
        st.trail.unshift({ x: st.x, y: st.y });
        if (st.trail.length > 30) st.trail.pop();
        if (st.x > c.width + 100) { streaks.splice(i, 1); continue; }
        // Draw trail
        for (let j = 0; j < st.trail.length - 1; j++) {
          const a = (1 - j / st.trail.length) * st.o * 0.6;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(232,220,192,${a})`;
          ctx.lineWidth = (1 - j / st.trail.length) * 2;
          ctx.moveTo(st.trail[j].x, st.trail[j].y);
          ctx.lineTo(st.trail[j + 1].x, st.trail[j + 1].y);
          ctx.stroke();
        }
        // Head
        ctx.beginPath(); ctx.arc(st.x, st.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${st.o})`;
        ctx.shadowColor = '#d4b88a'; ctx.shadowBlur = 20;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // ============ 16. LARGE ART DECO MANDALAS (left & right, dominant side drama) ============
      const drawMandala = (mx: number, my: number, baseR: number, spin: number, dir: number) => {
        // Outer concentric rings with tick marks
        for (let ring = 0; ring < 4; ring++) {
          const rr = baseR + ring * 55;
          ctx.beginPath();
          ctx.arc(mx, my, rr, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(184,134,11,${0.14 - ring * 0.025})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        // 24 radiating spokes (art deco sunburst)
        const spokeCount = 24;
        for (let i = 0; i < spokeCount; i++) {
          const ang = (i / spokeCount) * Math.PI * 2 + spin * dir;
          const r1 = baseR;
          const r2 = baseR + 55 + Math.sin(spin * 2 + i * 0.3) * 12;
          const x1 = mx + Math.cos(ang) * r1;
          const y1 = my + Math.sin(ang) * r1;
          const x2 = mx + Math.cos(ang) * r2;
          const y2 = my + Math.sin(ang) * r2;
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.strokeStyle = `rgba(197,165,114,${0.12 + (i % 3 === 0 ? 0.1 : 0)})`;
          ctx.lineWidth = i % 3 === 0 ? 1.2 : 0.5;
          ctx.stroke();
        }
        // Inner counter-rotating geometric star
        const innerR = baseR * 0.55;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2 - spin * dir * 1.8;
          const r = i % 2 === 0 ? innerR : innerR * 0.6;
          const px = mx + Math.cos(ang) * r;
          const py = my + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(212,184,138,0.22)';
        ctx.lineWidth = 1;
        ctx.shadowColor = '#d4b88a';
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.shadowBlur = 0;
        // Pulsing center
        const pulse = 4 + Math.sin(spin * 3) * 2;
        ctx.beginPath();
        ctx.arc(mx, my, pulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232,220,192,0.7)';
        ctx.shadowColor = '#d4b88a';
        ctx.shadowBlur = 30;
        ctx.fill();
        ctx.shadowBlur = 0;
        // Orbiting deco diamonds on the outermost ring
        const outerR = baseR + 165;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + spin * dir * 0.5;
          const ox = mx + Math.cos(ang) * outerR;
          const oy = my + Math.sin(ang) * outerR;
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(ang + spin * dir);
          ctx.beginPath();
          ctx.moveTo(0, -6); ctx.lineTo(6, 0); ctx.lineTo(0, 6); ctx.lineTo(-6, 0); ctx.closePath();
          ctx.fillStyle = 'rgba(212,184,138,0.5)';
          ctx.shadowColor = '#d4b88a';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.restore();
          ctx.shadowBlur = 0;
        }
      };
      // Position mandalas in the empty side-space flanking the card
      const mandalaR = Math.min(110, c.width * 0.08);
      const mandalaLX = c.width * 0.13;
      const mandalaRX = c.width * 0.87;
      const mandalaY = c.height * 0.5;
      drawMandala(mandalaLX, mandalaY, mandalaR, t * 0.004, 1);
      drawMandala(mandalaRX, mandalaY, mandalaR, t * 0.004, -1);

      // ============ MANDALA CONNECTOR BEAM — pulsing light bridge ============
      const beamPulse = (Math.sin(t * 0.02) + 1) / 2; // 0..1
      const beamGrad = ctx.createLinearGradient(mandalaLX, mandalaY, mandalaRX, mandalaY);
      beamGrad.addColorStop(0, 'rgba(212,184,138,0)');
      beamGrad.addColorStop(0.15, `rgba(212,184,138,${0.08 + beamPulse * 0.1})`);
      beamGrad.addColorStop(0.5, `rgba(232,220,192,${0.1 + beamPulse * 0.15})`);
      beamGrad.addColorStop(0.85, `rgba(212,184,138,${0.08 + beamPulse * 0.1})`);
      beamGrad.addColorStop(1, 'rgba(212,184,138,0)');
      ctx.beginPath();
      ctx.moveTo(mandalaLX + mandalaR, mandalaY);
      ctx.lineTo(mandalaRX - mandalaR, mandalaY);
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 1 + beamPulse * 1.2;
      ctx.shadowColor = '#d4b88a';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Energy pulse traveling along beam (left → right)
      const pulseT = (t * 4) % (mandalaRX - mandalaLX - mandalaR * 2);
      const pulseX = mandalaLX + mandalaR + pulseT;
      ctx.beginPath();
      ctx.arc(pulseX, mandalaY, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(232,220,192,0.9)';
      ctx.shadowColor = '#d4b88a';
      ctx.shadowBlur = 25;
      ctx.fill();
      // Second pulse traveling opposite
      const pulseT2 = (t * 3.2) % (mandalaRX - mandalaLX - mandalaR * 2);
      const pulseX2 = mandalaRX - mandalaR - pulseT2;
      ctx.beginPath();
      ctx.arc(pulseX2, mandalaY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212,184,138,0.85)';
      ctx.fill();
      ctx.shadowBlur = 0;

      // ============ 17. DRIFTING DECO DIAMONDS (float across screen) ============
      for (let i = 0; i < 8; i++) {
        const driftY = ((t * 0.3 + i * 120) % (c.height + 200)) - 100;
        const driftX = c.width * 0.5 + Math.sin(t * 0.005 + i) * (c.width * 0.4);
        const rot = t * 0.01 + i;
        const sz = 8 + Math.sin(t * 0.02 + i) * 3;
        ctx.save();
        ctx.translate(driftX, driftY);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.5, 0); ctx.lineTo(0, sz); ctx.lineTo(-sz * 0.5, 0); ctx.closePath();
        ctx.strokeStyle = `rgba(197,165,114,${0.25 + Math.sin(t * 0.03 + i) * 0.1})`;
        ctx.lineWidth = 1;
        ctx.shadowColor = '#c5a572';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();
        ctx.shadowBlur = 0;
      }

      // ============ 18. FRACTAL TREE BRANCHES (corner decorations) ============
      const drawBranch = (x: number, y: number, len: number, angle: number, depth: number) => {
        if (depth === 0 || len < 3) return;
        const x2 = x + Math.cos(angle) * len;
        const y2 = y + Math.sin(angle) * len;
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x2, y2);
        ctx.strokeStyle = `rgba(184,134,11,${0.05 + depth * 0.02})`;
        ctx.lineWidth = depth * 0.3;
        ctx.stroke();
        const sway = Math.sin(t * 0.02 + depth) * 0.15;
        drawBranch(x2, y2, len * 0.7, angle - 0.5 + sway, depth - 1);
        drawBranch(x2, y2, len * 0.7, angle + 0.5 + sway, depth - 1);
      };
      drawBranch(50, c.height - 50, 50, -Math.PI / 2, 5);
      drawBranch(c.width - 50, 50, 50, Math.PI / 2, 5);

      // ============ 19. INTERFERENCE PATTERN (middle) ============
      const wave1X = c.width * 0.3;
      const wave2X = c.width * 0.7;
      const waveY = c.height * 0.5;
      for (let i = 0; i < 5; i++) {
        const r = 80 + i * 40 + Math.sin(t * 0.03) * 10;
        ctx.beginPath();
        ctx.arc(wave1X, waveY, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(212,184,138,${0.04 - i * 0.006})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(wave2X, waveY, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(184,134,11,${0.04 - i * 0.006})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // ============ 20. HORIZON SWEEPER (vertical line that scans) ============
      const sweepX = ((t * 2) % (c.width + 200)) - 100;
      const sweepGrad = ctx.createLinearGradient(sweepX - 40, 0, sweepX + 40, 0);
      sweepGrad.addColorStop(0, 'transparent');
      sweepGrad.addColorStop(0.5, 'rgba(212,184,138,0.08)');
      sweepGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(sweepX - 40, 0, 80, c.height);

      id = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(id); removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={ref} className="fixed inset-0" style={{ zIndex: 0, pointerEvents: 'none' }} />;
}
