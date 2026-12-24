import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderEarRinging_scenes.json';

/* WonderSynapse 24 Dec 2026 — "Why your ears ring after a loud concert".
   One primary mechanism: very loud sound over-drives and damages the inner-ear hair cells (bundles that sway with sound and send
   electrical signals to the brain) → less signal reaches the brain → scientists think the brain turns up its own sensitivity
   ("central gain") and its boosted background activity is heard as ringing. Hearing often recovers in hours/days; human hair cells
   don't regrow, so repeated damage becomes permanent.
   HOOKTEST cutaway (even date): frame 0 = an x-ray lens on a wincing concert-goer's ear, hair-cell bundles already being shoved flat
   by the sound rings. Key colour: hot magenta + gold stage light (new vs 18–23 Dec). All story scenes new; Focus/Tag/Stamp/Doctor
   follow the BrainFreeze/ColdFingers kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', gold: '#ffd166', magenta: '#ff3fa4',
  violet: '#5b2a86', skin: '#d9a07a', tissue: '#f3a6b8', tissueD: '#c76d88', cell: '#7ff0d0', cellD: '#2fae95', nerve: '#ffd166'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- backgrounds ---------- */
const StageBg: React.FC<{f: number; dim?: number}> = ({f, dim = 0}) => {
  const beams = [-34, -12, 10, 32];
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #ffb3dc 0%, #ff5fb4 30%, #b4329a 62%, #4a1a6e 100%)`, filter: dim ? `brightness(${1 - dim * 0.45})` : undefined}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3c4" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
          </linearGradient>
        </defs>
        {beams.map((a, i) => {
          const ang = a + Math.sin(f / 22 + i * 1.7) * 9;
          return <path key={i} d="M-40 0 L40 0 L260 1500 L-260 1500 Z" fill="url(#beam)" opacity={0.55} transform={`translate(${180 + i * 240} -40) rotate(${ang})`} />;
        })}
        {new Array(26).fill(0).map((_, i) => {
          const r = (k: string) => random(`conf${i}${k}`);
          const y = ((r('y') * H + f * (2 + r('s') * 3)) % (H + 40)) - 20;
          return <rect key={'c' + i} x={r('x') * W + Math.sin(f / 18 + i) * 20} y={y} width={10} height={18} rx={3} fill={i % 3 ? C.gold : '#ffffff'} opacity={0.7} transform={`rotate(${f * 4 + i * 40} ${r('x') * W} ${y})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
const Crowd: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
    {new Array(9).fill(0).map((_, i) => {
      const x = i * 135 - 20, bob = Math.sin(f / 6 + i * 1.3) * 14, up = i % 2 === 0;
      return (
        <g key={i} transform={`translate(${x} ${1500 + bob})`}>
          <circle cx={60} cy={60} r={52} fill="#2a0e3f" />
          <path d="M0 420 C0 170 120 120 120 120 C120 120 240 170 240 420 Z" fill="#2a0e3f" transform="translate(-60 0)" />
          {up ? <path d={`M95 120 L${150 + bob} -60`} stroke="#2a0e3f" strokeWidth={34} strokeLinecap="round" /> : null}
        </g>
      );
    })}
  </svg>
);
const LabBg: React.FC<{f: number; tint?: string; top?: string}> = ({f, tint = C.cyan, top = '#2a5f96'}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${top} 0%, #173464 48%, #0b1838 92%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number};
const Focus: React.FC<Cam & {cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 900, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const camAt = (f: number, keys: [number, Cam][]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, A] = keys[i], [b, B] = keys[i + 1];
    if (f <= b) {
      const t = inOut(Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a))));
      return {fx: A.fx + (B.fx - A.fx) * t, fy: A.fy + (B.fy - A.fy) * t, s: A.s + (B.s - A.s) * t};
    }
  }
  return keys[keys.length - 1][1];
};
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number}> = ({y, color, text, o, size = 64}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(10,21,48,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 130, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Ringing that won't fade, or sudden<br />hearing loss? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);

/* ---------- sound rings from a speaker off-screen left ---------- */
const SoundRings: React.FC<{f: number; ox?: number; oy?: number; n?: number; speed?: number; color?: string; width?: number; o?: number}> = ({f, ox = -160, oy = 880, n = 5, speed = 13, color = '#ffffff', width = 16, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
    {new Array(n).fill(0).map((_, i) => {
      const r = ((f * speed + i * 170) % 850) + 80;
      const a = interpolate(r, [80, 300, 930], [0, 1, 0], clamp) * o;
      return <path key={i} d={`M${ox + r * Math.cos(-0.7)} ${oy + r * Math.sin(-0.7)} A${r} ${r} 0 0 1 ${ox + r * Math.cos(0.7)} ${oy + r * Math.sin(0.7)}`} stroke={color} strokeWidth={width} fill="none" opacity={a} strokeLinecap="round" />;
    })}
  </svg>
);
/* ringing arcs around the head (what the person hears) */
const RingArcs: React.FC<{f: number; cx: number; cy: number; o: number; color?: string}> = ({f, cx, cy, o, color = C.coral}) => (
  <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
    {[0, 1, 2].map((i) => {
      const r = 300 + i * 70 + Math.sin(f / 2 + i) * 6;
      return [-1, 1].map((side) => (
        <path key={i + '' + side} d={`M${cx + side * r * Math.cos(0.45)} ${cy - r * Math.sin(0.45)} A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${cx + side * r * Math.cos(0.45)} ${cy + r * Math.sin(0.45)}`}
          stroke={color} strokeWidth={12 - i * 3} fill="none" opacity={o * (0.95 - i * 0.25) * (0.75 + 0.25 * Math.sin(f / 1.5 + i))} strokeLinecap="round" />
      ));
    })}
  </svg>
);

/* ---------- PERSON: face with ears + optional earplugs ---------- */
const Person: React.FC<{f: number; x: number; y: number; size: number; expr: any; to?: any; t?: number; tilt?: number; gaze?: [number, number]; plugs?: number; shirt?: string}> = ({f, x, y, size, expr, to, t = 0, tilt = 0, gaze, plugs = 0, shirt = '#1f2f5c'}) => {
  const k = size / 200;
  const ear = (side: number) => (
    <g transform={`translate(${side * 88} 8)`}>
      <ellipse cx={0} cy={0} rx={22} ry={36} fill={C.skin} />
      <ellipse cx={side * -2} cy={2} rx={11} ry={22} fill="#b97a58" />
    </g>
  );
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        <g transform={`translate(${x} ${y}) scale(${k}) rotate(${tilt} 0 120)`}>{ear(-1)}{ear(1)}</g>
      </svg>
      <Face x={x} y={y} size={size} expression={expr} to={to} t={t} tilt={tilt} gaze={gaze} skin={C.skin} hair="curly" hairColor="#2b1a12" rim={C.cyan} shirt={shirt} />
      {plugs > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <g transform={`translate(${x} ${y}) scale(${k}) rotate(${tilt} 0 120)`}>
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * (88 + 40 * (1 - plugs))} ${10 - 60 * (1 - plugs)})`} opacity={Math.min(1, plugs * 3)}>
                <rect x={-14} y={-20} width={28} height={40} rx={12} fill="#ffcf3a" stroke="#c98a00" strokeWidth={3} />
              </g>
            ))}
          </g>
        </svg>
      ) : null}
    </>
  );
};

/* ---------- HAIR ROW: a strip of tissue with hair cells (in a 1000 x 700 local space) ----------
   bundles = 3 stereocilia in a staircase on each cell, pivoting at the cell top. */
const N = 6;
type RowState = {sway: number[]; damage: number[]; alive: number[]; spark: number[]; glow?: number};
const HairRow: React.FC<{f: number; st: RowState; nerveO?: number}> = ({f, st, nerveO = 1}) => (
  <svg width={1000} height={760} viewBox="0 0 1000 760" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <defs>
      <linearGradient id="tis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.tissue} /><stop offset="1" stopColor={C.tissueD} /></linearGradient>
      <radialGradient id="cellg" cx="0.4" cy="0.3"><stop offset="0" stopColor="#d8fff3" /><stop offset="1" stopColor={C.cellD} /></radialGradient>
    </defs>
    {/* fluid wash */}
    <rect x={-400} y={-300} width={1800} height={560} fill="#6fd3ff" opacity={0.08} />
    {/* tissue strip */}
    <path d="M-400 420 C100 400 900 400 1400 420 L1400 900 L-400 900 Z" fill="url(#tis)" />
    {/* nerve fibres from each cell base, converging to the right/down = toward the brain */}
    {new Array(N).fill(0).map((_, i) => {
      const x = 90 + i * 165;
      const d = `M${x} 470 C${x} 600 ${700 + i * 20} 640 1300 ${700 + i * 6}`;
      return (
        <g key={'n' + i} opacity={nerveO * (0.25 + 0.75 * (st.alive[i] ?? 1))}>
          <path d={d} stroke="#7a3550" strokeWidth={16} fill="none" />
          <path d={d} stroke={C.nerve} strokeWidth={7} fill="none" opacity={0.5} />
        </g>
      );
    })}
    {/* sparks drawn as positions along a sampled path (no SMIL in render) */}
    {new Array(N).fill(0).map((_, i) => {
      const sp = st.spark[i] ?? 0;
      if (sp <= 0 || sp >= 1) return null;
      const x0 = 90 + i * 165;
      const P = (t: number) => {
        const p0 = [x0, 470], p1 = [x0, 600], p2 = [700 + i * 20, 640], p3 = [1300, 700 + i * 6];
        const u = 1 - t;
        return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
      };
      const [px, py] = P(sp);
      return <circle key={'s' + i} cx={px} cy={py} r={22} fill="#fff6c8" opacity={(st.alive[i] ?? 1) * interpolate(sp, [0, 0.1, 0.85, 1], [0, 1, 1, 0])} style={{filter: 'drop-shadow(0 0 16px #ffd166)'}} />;
    })}
    {/* cells */}
    {new Array(N).fill(0).map((_, i) => {
      const x = 90 + i * 165;
      const a = st.alive[i] ?? 1, dm = st.damage[i] ?? 0;
      const sw = (st.sway[i] ?? 0) + dm * 62 * (i % 2 ? 1 : 0.8);
      if (a <= 0.01) return <g key={i}><path d={`M${x - 55} 440 Q${x} 470 ${x + 55} 440`} stroke="#7a3550" strokeWidth={6} fill="none" strokeDasharray="10 10" /></g>;
      return (
        <g key={i} opacity={a} transform={`translate(${x} 0)`}>
          <rect x={-58} y={180} width={116} height={280} rx={52} fill="url(#cellg)" stroke={C.cellD} strokeWidth={5} />
          <circle cx={0} cy={330} r={28} fill="#1d7f6c" opacity={0.6} />
          <g transform={`translate(0 188) rotate(${sw})`}>
            {[[-34, 92], [0, 132], [34, 172]].map(([dx, h], j) => {
              const fray = dm * (j - 1) * 14;
              return <path key={j} d={`M${dx} 0 Q${dx + fray} ${-h * 0.55} ${dx + fray * 1.8} ${-h}`} stroke={dm > 0.5 ? '#ff9d9d' : '#ffffff'} strokeWidth={17} strokeLinecap="round" fill="none" style={{filter: `drop-shadow(0 0 ${8 + (st.glow ?? 0) * 12}px ${dm > 0.5 ? C.coral : C.cyan})`}} />;
            })}
          </g>
        </g>
      );
    })}
  </svg>
);
const row = (over: Partial<RowState> = {}): RowState => ({sway: new Array(N).fill(0), damage: new Array(N).fill(0), alive: new Array(N).fill(1), spark: new Array(N).fill(0), ...over});
const swayWave = (f: number, amp: number, speed = 0.32) => new Array(N).fill(0).map((_, i) => amp * Math.sin(f * speed - i * 0.7));

/* ---------- COCHLEA: snail spiral (local 1000 x 1000) ---------- */
const spiralPath = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 260; i++) {
    const t = i / 260, ang = t * Math.PI * 2 * 2.6, r = 400 * Math.pow(1 - t * 0.86, 1.1);
    pts.push(`${(500 + r * Math.cos(ang)).toFixed(1)} ${(500 + r * Math.sin(ang)).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
})();
const Cochlea: React.FC<{f: number; glow?: number}> = ({f, glow = 0.5}) => (
  <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <path d={spiralPath} stroke="#7a3550" strokeWidth={118} fill="none" strokeLinecap="round" />
    <path d={spiralPath} stroke={C.tissue} strokeWidth={96} fill="none" strokeLinecap="round" />
    <path d={spiralPath} stroke={C.cell} strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray="6 14" strokeDashoffset={-f * 3} opacity={0.6 + glow * 0.4} style={{filter: `drop-shadow(0 0 12px ${C.cyan})`}} />
    {/* auditory nerve leaving the centre */}
    <path d="M520 520 C640 600 760 640 1100 700" stroke={C.nerve} strokeWidth={34} fill="none" opacity={0.85} />
  </svg>
);

/* ---------- FRONT X-RAY HEAD: brain with hearing areas on both sides (local 1000 x 1100) ---------- */
const XHead: React.FC<{f: number; gain: number; input: number; noise: number; ring: number}> = ({f, gain, input, noise, ring}) => {
  const hear = [[250, 590], [750, 590]];
  return (
    <svg width={1000} height={1100} viewBox="0 0 1000 1100" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <ellipse cx={500} cy={520} rx={360} ry={430} fill="#123a66" opacity={0.6} stroke={C.cyan} strokeWidth={6} />
      {[-1, 1].map((s) => <ellipse key={s} cx={500 + s * 372} cy={600} rx={42} ry={80} fill="#123a66" stroke={C.cyan} strokeWidth={5} />)}
      {/* brain hemispheres */}
      {[-1, 1].map((s) => (
        <path key={'b' + s} d={`M500 190 C${500 + s * 160} 160 ${500 + s * 320} 250 ${500 + s * 320} 480 C${500 + s * 320} 650 ${500 + s * 220} 720 500 700 Z`} fill="#f4b6c9" opacity={0.9} stroke="#c76d88" strokeWidth={6} />
      ))}
      {[0, 1, 2, 3].map((i) => [-1, 1].map((s) => <path key={i + '' + s} d={`M${500 + s * 40} ${260 + i * 100} q${s * 90} -30 ${s * 200} 20`} stroke="#c76d88" strokeWidth={6} fill="none" />))}
      <path d="M470 700 L470 900 L530 900 L530 700 Z" fill="#e08aa5" />
      {/* hearing pathway: ear → brainstem → hearing area */}
      {[-1, 1].map((s) => (
        <path key={'p' + s} d={`M${500 + s * 360} 610 C${500 + s * 220} 700 ${500 + s * 60} 760 ${500 + s * 20} 760 C${500 + s * 60} 720 ${500 + s * 220} 650 ${hear[s > 0 ? 1 : 0][0]} ${hear[s > 0 ? 1 : 0][1]}`} stroke={C.nerve} strokeWidth={10} fill="none" opacity={0.35 + 0.5 * input} />
      ))}
      {/* input pulses travelling from the ears (fewer when input is low) */}
      {[-1, 1].map((s) => [0, 1, 2].map((j) => {
        if (j / 3 >= input) return null;
        const t = ((f / 24 + j / 3) % 1);
        const x = 500 + s * (360 - t * 300), y = 610 + Math.sin(t * Math.PI) * 120;
        return <circle key={s + 'i' + j} cx={x} cy={y} r={14} fill="#fff6c8" style={{filter: 'drop-shadow(0 0 10px #ffd166)'}} />;
      }))}
      {/* hearing areas: glow grows with gain */}
      {hear.map(([x, y], k) => (
        <g key={'h' + k}>
          <circle cx={x} cy={y} r={70 + gain * 60} fill={C.coral} opacity={0.18 + gain * 0.35} style={{filter: 'blur(10px)'}} />
          <circle cx={x} cy={y} r={58} fill="#ff8f8f" stroke="#fff" strokeWidth={4} opacity={0.85} />
          {/* background noise sparks, amplified */}
          {new Array(10).fill(0).map((_, i) => {
            const r = (q: string) => random(`nz${k}${i}${q}${Math.floor(f / 3)}`);
            const on = r('o') < 0.55 ? 1 : 0;
            return <circle key={i} cx={x + (r('x') - 0.5) * (90 + gain * 120)} cy={y + (r('y') - 0.5) * (90 + gain * 120)} r={5 + noise * 9 * r('r')} fill="#ffffff" opacity={on * noise} />;
          })}
          {/* the ring: concentric waves from the hearing areas */}
          {[0, 1, 2].map((i) => {
            const rr = 70 + ((f * 6 + i * 50) % 150);
            return <circle key={'r' + i} cx={x} cy={y} r={rr} stroke={C.coral} strokeWidth={8} fill="none" opacity={ring * interpolate(rr, [70, 220], [1, 0])} />;
          })}
        </g>
      ))}
    </svg>
  );
};

/* ===== 1. HOOK — concert, wincing face, x-ray lens on the ear: bundles shoved flat by the sound ===== */
const LENS = {x: 292, y: 860, r: 235};
const POSE_B = false, NO_TITLE = false;
const Lens: React.FC<{f: number; st: RowState; o?: number}> = ({f, st, o = 1}) => (
  <div style={{position: 'absolute', left: LENS.x - LENS.r, top: LENS.y - LENS.r, width: LENS.r * 2, height: LENS.r * 2, borderRadius: LENS.r, overflow: 'hidden', border: `8px solid ${C.cyan}`, boxShadow: `0 0 40px ${C.cyan}, inset 0 0 30px rgba(0,0,0,0.5)`, background: 'radial-gradient(circle, #24548c 0%, #0f2350 100%)', opacity: o}}>
    <div style={{position: 'absolute', left: -40, top: 40, width: 1000, height: 760, transform: 'scale(0.5)', transformOrigin: '0 0'}}>
      <HairRow f={f} st={st} nerveO={0.6} />
    </div>
  </div>
);
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const boom = 26; // the big hit at ~0.9 s: bundles shoved flat
  const sway = swayWave(f, interpolate(f, [0, boom], [26, 40], clamp), 0.9);
  const dmg = interpolate(f, [boom, boom + 6], [0, 1], clamp);
  const st = row({sway: sway.map((s) => s * (1 - dmg * 0.8)), damage: new Array(N).fill(dmg)});
  return (
    <AbsoluteFill>
      <StageBg f={f} />
      <KeyLight cx={640} cy={760} strength={0.35} color="255,236,220" />
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Hit f={f} at={boom} amp={14} zoom={0.06}>
          <Focus {...camAt(f, POSE_B ? [[0, {fx: 330, fy: 870, s: 1.75}], [d, {fx: 360, fy: 870, s: 1.85}]] : [[0, {fx: 560, fy: 960, s: 1.06}], [d, {fx: 530, fy: 940, s: 1.14}]])}>
            <Person f={f} x={660} y={860} size={620} expr="worry" to="pain" t={lerp(f, [0, 10], [0.4, 1])} tilt={6} gaze={[0.3, -0.1]} />
            <Lens f={f} st={st} />
          </Focus>
        </Hit>
      </Hit>
      <SoundRings f={f} color="#ffffff" />
      <RingArcs f={f} cx={650} cy={860} o={lerp(f, [boom + 10, boom + 24], [0, 1])} />
      <Crowd f={f} />
      <Flash f={f} at={boom} color="#ffffff" peak={0.32} dur={6} />
      {NO_TITLE ? null : <HookTitle words={['NOT', 'A', 'SOUND']} f={f} at={0} y={250} size={128} accent={C.coral} accentWords={[2]} />}
    </AbsoluteFill>
  );
};

/* ===== 2. SWAY — dive through the lens: cochlea spiral → a row of hair cells swaying with a soft wave ===== */
const Sway: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hair = wf('sway', 'hair');
  const spiralS = interpolate(f, [0, 40], [0.9, 5.2], {...clamp, easing: inOut});
  const spiralO = interpolate(f, [26, 42], [1, 0], clamp);
  const rowO = interpolate(f, [26, 40], [0, 1], clamp);
  const rowS = interpolate(f, [26, 60], [0.55, 1.0], {...clamp, easing: inOut});
  const st = row({sway: swayWave(f, 14, 0.28)});
  return (
    <AbsoluteFill>
      <LabBg f={f} />
      <div style={{position: 'absolute', left: 540, top: 900, width: 0, height: 0, opacity: spiralO, transform: `scale(${spiralS})`}}>
        <div style={{position: 'absolute', left: -500 - 290, top: -500 + 120, width: 1000, height: 1000}}><Cochlea f={f} /></div>
      </div>
      <div style={{position: 'absolute', left: 540, top: 880, opacity: rowO, transform: `scale(${rowS * 1.05})`}}>
        <div style={{position: 'absolute', left: -500, top: -420}}><HairRow f={f} st={st} /></div>
      </div>
      <Tag y={300} color={C.cyan} text="INNER EAR" o={lerp(f, [4, 10], [0, 1]) * lerp(f, [24, 30], [1, 0])} />
      <Tag y={300} color={C.mint} text="HAIR CELLS" o={lerp(f, [hair - 2, hair + 4], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 3. SIGNAL — each sway fires a spark down the nerve toward the brain ===== */
const Signal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sig = wf('signal', 'signal');
  const st = row({sway: swayWave(f, 16, 0.28), spark: new Array(N).fill(0).map((_, i) => ((f - 4 - i * 3) % 34) / 34).map((v) => (v < 0 ? 0 : v)), glow: 0.6});
  return (
    <AbsoluteFill>
      <LabBg f={f} />
      <Focus {...camAt(f, [[0, {fx: 500, fy: 440, s: 1.05}], [d, {fx: 720, fy: 560, s: 0.92}]])}>
        <div style={{position: 'absolute', left: 0, top: 0}}><HairRow f={f} st={st} /></div>
      </Focus>
      <Tag y={1380} color={C.gold} text="→ BRAIN" o={lerp(f, [sig - 6, sig], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 4. BLAST — a huge coral wave shoves the bundles flat: damaged ===== */
const Blast: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const blast = wf('blast', 'blast');
  const dmgAt = wf('blast', 'damaged');
  const hitT = interpolate(f, [blast - 2, blast + 8], [0, 1], clamp);
  const sway = swayWave(f, 16, 0.28).map((s, i) => s * (1 - hitT) + hitT * (70 + 10 * Math.sin(f * 1.4 + i)) * interpolate(f, [blast + 8, dmgAt], [1, 0.25], clamp));
  const damage = new Array(N).fill(0).map((_, i) => interpolate(f, [blast + 8 + i * 2, dmgAt], [0, i === 2 ? 0.6 : 1], clamp));
  const st = row({sway, damage});
  const waveX = interpolate(f, [blast - 8, blast + 14], [-700, 1300], clamp);
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} top="#3a3f8a" />
      <Hit f={f} at={blast} amp={22} zoom={0.08}>
        <Focus {...camAt(f, [[0, {fx: 500, fy: 420, s: 0.98}], [d, {fx: 500, fy: 360, s: 1.12}]])}>
          <div style={{position: 'absolute', left: 0, top: 0}}><HairRow f={f} st={st} /></div>
        </Focus>
      </Hit>
      <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
        <path d={`M${waveX} 300 C${waveX + 140} 600 ${waveX + 140} 1100 ${waveX} 1400`} stroke={C.coral} strokeWidth={60} fill="none" opacity={interpolate(f, [blast - 8, blast - 2, blast + 12, blast + 16], [0, 0.9, 0.9, 0], clamp)} style={{filter: 'blur(3px)'}} />
      </svg>
      <Flash f={f} at={blast} color="#ffd0d0" peak={0.55} dur={7} />
      <Tag y={300} color={C.coral} text="TOO LOUD" o={lerp(f, [blast - 2, blast + 4], [0, 1]) * lerp(f, [dmgAt - 6, dmgAt - 2], [1, 0])} />
      <Stamp f={f} at={dmgAt - 2} text="DAMAGED" color={C.coral} y={280} size={120} />
    </AbsoluteFill>
  );
};

/* ===== 5. LESS — damaged row: only a few weak sparks reach the nerve ===== */
const Less: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const less = wf('less', 'less');
  const damage = [1, 1, 0.6, 1, 1, 1];
  const spark = new Array(N).fill(0).map((_, i) => (i === 2 ? (((f - 6) % 40) / 40) : 0)).map((v) => (v < 0 ? 0 : v));
  const st = row({sway: swayWave(f, 4, 0.28), damage, spark, alive: [1, 1, 1, 1, 1, 1]});
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} top="#2f3a78" />
      <Focus {...camAt(f, [[0, {fx: 620, fy: 520, s: 0.95}], [d, {fx: 760, fy: 600, s: 0.9}]])}>
        <div style={{position: 'absolute', left: 0, top: 0}}><HairRow f={f} st={st} nerveO={0.55} /></div>
      </Focus>
      <Tag y={300} color={C.gold} text="LESS SIGNAL" o={lerp(f, [less - 2, less + 4], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 6. QUESTION — later, in a quiet room: no sound, but the ringing is there ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sil = wf('question', 'silence');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #e7d8ff 0%, #b9a3ee 50%, #6c58b8 100%)'}} />
        <KeyLight cx={760} cy={600} strength={0.4} color="255,226,180" />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 560, fy: 900, s: 1.14}]])}>
          <Person f={f} x={540} y={860} size={640} expr="worry" to="shock" t={lerp(f, [sil - 14, sil], [0, 0.6])} gaze={[-0.6, -0.2]} tilt={-4} shirt="#3a3f8a" />
        </Focus>
        <RingArcs f={f} cx={540} cy={860} o={0.9} />
      </div>
      <Tag y={300} color="#ffffff" text="SILENCE" o={lerp(f, [sil - 4, sil + 2], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 7. REVEAL — x-ray of the head from the front: input low, the brain's hearing areas turn up their own gain ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vol = wf('reveal', 'volume');
  const gain = lerp(f, [vol - 10, vol + 20], [0, 1]);
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} />
      <Focus {...camAt(f, [[0, {fx: 500, fy: 640, s: 0.92}], [vol, {fx: 500, fy: 600, s: 0.98}], [d, {fx: 280, fy: 590, s: 1.35}]])} cy={880}>
        <div style={{position: 'absolute', left: 0, top: 0}}><XHead f={f} gain={gain} input={0.34} noise={0.2 + gain * 0.4} ring={0} /></div>
      </Focus>
      <Tag y={280} color={C.cyan} text="BRAIN" o={lerp(f, [2, 8], [0, 1]) * lerp(f, [vol - 8, vol - 3], [1, 0])} />
      <Stamp f={f} at={vol - 2} text="VOLUME UP" color={C.coral} y={270} size={110} />
    </AbsoluteFill>
  );
};

/* ===== 8. STATIC — the boosted background noise becomes the ring ===== */
const Static: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ringW = wf('static', 'ring');
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} />
      <Focus {...camAt(f, [[0, {fx: 280, fy: 590, s: 1.35}], [ringW, {fx: 280, fy: 590, s: 1.6}], [d, {fx: 500, fy: 620, s: 0.95}]])} cy={880}>
        <div style={{position: 'absolute', left: 0, top: 0}}><XHead f={f} gain={1} input={0.34} noise={1} ring={lerp(f, [ringW - 10, ringW], [0, 1])} /></div>
      </Focus>
      <Tag y={280} color="#ffffff" text="BRAIN'S OWN NOISE" o={lerp(f, [2, 8], [0, 1]) * lerp(f, [ringW - 8, ringW - 3], [1, 0])} size={58} />
      <Stamp f={f} at={ringW - 2} text="THE RING" color={C.coral} y={270} size={120} />
    </AbsoluteFill>
  );
};

/* ===== 9. RECOVER — back in the ear: most bundles slowly stand up again ===== */
const Recover: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rec = wf('recover', 'recovers');
  const t = lerp(f, [rec - 6, d - 4], [0, 1]);
  const damage = [1, 1, 0.6, 1, 1, 1].map((v, i) => v * (1 - t * (i === 4 ? 0.55 : 0.92)));
  const st = row({sway: swayWave(f, 8 * t, 0.28), damage, spark: new Array(N).fill(0).map((_, i) => (t > 0.6 ? ((f - i * 4) % 36) / 36 : 0)).map((v) => (v < 0 ? 0 : v))});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <LabBg f={f} tint={C.mint} top="#2b7a8a" />
        <Focus {...camAt(f, [[0, {fx: 500, fy: 420, s: 1.0}], [d, {fx: 500, fy: 440, s: 1.06}]])}>
          <div style={{position: 'absolute', left: 0, top: 0}}><HairRow f={f} st={st} /></div>
        </Focus>
      </div>
      <Tag y={300} color={C.mint} text="HOURS OR DAYS" o={lerp(f, [rec, rec + 6], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 10. STAKES — hair cells don't grow back: repeated blasts leave permanent gaps ===== */
const Stakes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const grow = wf('stakes', 'grow');
  const l1 = wf('stakes', 'loud');
  const l2 = wf('stakes', 'often');
  const perm = wf('stakes', 'permanent');
  const alive = [1, 1, 1, 1, 1, 1].map((_, i) => {
    if (i === 4) return interpolate(f, [grow - 4, grow + 8], [1, 0], clamp);
    if (i === 1) return interpolate(f, [l1 + 2, l1 + 12], [1, 0], clamp);
    if (i === 5) return interpolate(f, [l2 + 2, l2 + 12], [1, 0], clamp);
    return 1;
  });
  const hitAmt = Math.max(interpolate(f, [l1 - 2, l1 + 3, l1 + 14], [0, 1, 0], clamp), interpolate(f, [l2 - 2, l2 + 3, l2 + 14], [0, 1, 0], clamp));
  const damage = [0.08, 0.08 + hitAmt, 0.6 * 0.08 + hitAmt * 0.5, 0.08, 0.45, hitAmt].map((v) => Math.min(1, v));
  const st = row({sway: swayWave(f, 6, 0.28).map((s) => s + hitAmt * 50), damage, alive});
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} top="#3a3f8a" />
      <Hit f={f} at={l1} amp={14} zoom={0.04}>
        <Hit f={f} at={l2} amp={14} zoom={0.04}>
          <Focus {...camAt(f, [[0, {fx: 500, fy: 420, s: 1.04}], [d, {fx: 500, fy: 400, s: 0.94}]])} cy={980}>
            <div style={{position: 'absolute', left: 0, top: 0}}><HairRow f={f} st={st} /></div>
          </Focus>
        </Hit>
      </Hit>
      <Flash f={f} at={l1} color="#ffd0d0" peak={0.35} dur={6} />
      <Flash f={f} at={l2} color="#ffd0d0" peak={0.35} dur={6} />
      <Tag y={360} color={C.coral} text="NO REGROWTH" o={lerp(f, [grow - 2, grow + 4], [0, 1]) * lerp(f, [perm - 8, perm - 3], [1, 0])} />
      <Stamp f={f} at={perm - 2} text="PERMANENT" color={C.coral} y={350} size={118} />
      <Doctor o={lerp(f, [grow, grow + 10], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — the frame-0 concert again: the ringing is the warning; earplugs go in ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const warn = wf('loop', 'warning');
  const plugs = lerp(f, [warn - 4, warn + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <StageBg f={f} />
      <KeyLight cx={640} cy={760} strength={0.35} color="255,236,220" />
      <Focus {...camAt(f, [[0, {fx: 600, fy: 980, s: 1.18}], [18, {fx: 560, fy: 960, s: 1.06}]])}>
        <Person f={f} x={660} y={860} size={620} expr="pain" to="relief" t={lerp(f, [warn, warn + 14], [0, 1])} tilt={6} gaze={[0.3, -0.1]} plugs={plugs} />
      </Focus>
      <SoundRings f={f} color="#ffffff" o={1 - plugs * 0.5} />
      <RingArcs f={f} cx={660} cy={860} o={1 - plugs} />
      <Crowd f={f} />
      <Doctor o={1} />
      <Tag y={1380} color={C.coral} text="IT'S A WARNING" o={lerp(f, [warn - 4, warn + 2], [0, 1])} size={62} />
      <Footer o={lerp(f, [warn, warn + 10], [0, 0.9])} />
      <Vignette strength={0.12} color="40,10,60" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const EarRingingVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, sway: Sway, signal: Signal, blast: Blast, less: Less, question: Question, reveal: Reveal, static: Static, recover: Recover, stakes: Stakes, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['ringing', 'sound', 'hair', 'cells', 'sway', 'signal', 'blast', 'damaged', 'less', 'silence', 'brain', 'volume', 'noise', 'ring', 'recovers', 'grow', 'permanent', 'warning']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
  </AbsoluteFill>
);
export const earRingingFrames = Math.ceil((timing.duration + TAIL) * FPS);
