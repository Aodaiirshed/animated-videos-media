import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face, FaceParams} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderVoice_scenes.json';

/* WonderSynapse 28 Dec 2026 — "Why shouting makes you lose your voice".
   One primary mechanism (established): air from the lungs makes the two vocal folds vibrate (>100 times a second); each cycle
   their edges meet; a shout bashes them together harder → the folds get irritated and swell → swollen folds can't vibrate
   properly → rough / cracked / lost voice. Twist: even a whisper strains them. Payoff: with rest it usually settles in 1–2 weeks.
   HOOKTEST cutaway (even date): frame 0 = the folds slamming shut inside a big x-ray lens, tethered to the throat of a cheering fan.
   Key colour: crimson party light + gold confetti (new vs 20 lilac … 26 frost white, 27 saffron).
   One recurring object changing state: the vocal folds seen from above (open → vibrating → slamming → swollen → uneven → healed).
   Vibration is drawn in slow motion (labelled) because 100+ cycles a second can't be shown at 30 fps. All story scenes new;
   Focus/Tag/Stamp/Doctor follow the BrainFreeze/Sore kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', crimson: '#c2183f', gold: '#ffc93c', goldL: '#ffe39a',
  skin: '#b9785a', fold: '#f4e7dc', foldSw: '#f39a9a', mucosa: '#c24d66', mucosaD: '#5a1426', air: '#9feeff'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers (kit pattern) ---------- */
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
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number; x?: number}> = ({f, at, text, color, y, size = 130, until = 1e9, x = 0}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: x, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Hoarse for over 2 weeks, or trouble<br />breathing? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);
const LabBg: React.FC<{tint?: string}> = ({tint = '#2a6f8a'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 44%, ${tint} 0%, #143c5e 52%, #0a1c38 95%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={C.cyan} strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={C.cyan} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- SETS ---------- */
// crimson party / stadium night: beams, bokeh, gold confetti falling (fg/bg at different speeds)
const PartyBg: React.FC<{f: number; burst?: number}> = ({f, burst = 0}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ff4d6d 0%, #c2183f 34%, #5c0a24 72%, #2a0614 100%)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><filter id="pb"><feGaussianBlur stdDeviation="16" /></filter></defs>
      {[0, 1, 2, 3].map((i) => {
        const a = Math.sin(f / 40 + i * 1.7) * 14;
        return <path key={i} d={`M${160 + i * 260} -40 L${60 + i * 260 + a * 8} 1920 L${300 + i * 260 + a * 8} 1920 Z`} fill="#ffd7e0" opacity={0.07} />;
      })}
      {new Array(14).fill(0).map((_, i) => (
        <circle key={'b' + i} cx={random(`bx${i}`) * W} cy={200 + random(`by${i}`) * 1500} r={30 + random(`br${i}`) * 50} fill={i % 2 ? C.goldL : '#ff9db2'} opacity={0.12 + 0.06 * Math.sin(f / 9 + i)} filter="url(#pb)" />
      ))}
      {new Array(46).fill(0).map((_, i) => {
        const r = (q: string) => random(`cf${i}${q}`);
        const sp = 3 + r('s') * 5 + burst * 6;
        const y = ((r('y') * 2100 + f * sp) % 2100) - 120;
        const x = r('x') * W + Math.sin(f / 12 + i) * 30;
        return <rect key={i} x={x} y={y} width={14 + r('w') * 10} height={8} rx={2} fill={i % 3 ? C.gold : '#fff4c8'} opacity={0.85} transform={`rotate(${(f * (4 + r('r') * 8) + i * 40) % 360} ${x} ${y})`} />;
      })}
    </svg>
  </AbsoluteFill>
);
// next morning: pale bedroom, window light (lit, not navy)
const MorningBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #f6efe3 0%, #e6d8c4 60%, #c9b49a 100%)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect x={640} y={150} width={360} height={520} rx={24} fill="#fffaf0" />
      <rect x={656} y={166} width={328} height={488} rx={18} fill="#bfe6f2" />
      <circle cx={900} cy={280} r={60} fill="#fff3c4" />
      <rect x={812} y={166} width={14} height={488} fill="#fffaf0" />
      <rect x={656} y={400} width={328} height={14} fill="#fffaf0" />
      <path d="M640 670 L1000 670 L760 1500 L180 1500 Z" fill="#fff6d8" opacity={0.35 + 0.04 * Math.sin(f / 20)} />
      <rect x={0} y={1460} width={W} height={460} fill="#9fb8c4" />
      <rect x={0} y={1440} width={W} height={40} rx={20} fill="#e9f2f5" />
    </svg>
  </AbsoluteFill>
);

/* ---------- VOCAL FOLDS (top-down view, front of the neck at the top) ---------- */
type FoldState = {gL: number; gR: number; swell?: number; strain?: number; heal?: number; air?: number; impact?: number; wave?: number; contact?: number};
// slow-motion phonation cycle: open part then a closed part (edges meet)
const vib = (f: number, period: number, openFrac = 0.6, off = 0) => {
  const p = (((f + off) % period) + period) % period / period;
  return p < openFrac ? Math.sin((Math.PI * p) / openFrac) : 0;
};
// shout cycle: folds driven wide, then snap shut; returns g and impact (1 right at the slam)
const slam = (f: number, period: number, off = 0) => {
  const p = (((f + off) % period) + period) % period;
  const g = p < period - 3 ? interpolate(p, [0, period - 3], [0.08, 0.9], clamp) : interpolate(p, [period - 3, period], [0.9, 0], clamp);
  const impact = p < 6 ? 1 - p / 6 : 0;
  return {g, impact};
};
const Folds: React.FC<FoldState & {cx: number; cy: number; R: number; f: number; id: string}> = ({cx, cy, R, f, id, gL, gR, swell = 0, strain = 0, heal = 0, air = 0, impact = 0, wave = 0, contact = 0}) => {
  const Ay = cy - 0.56 * R, Py = cy + 0.46 * R;
  const foldCol = (s: number) => {
    const k = Math.min(1, swell);
    const mix = (a: string, b: string) => {
      const h = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
      const A = h(a), B = h(b);
      return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
    };
    return mix(C.fold, C.foldSw);
  };
  const fold = (s: number, g: number) => {
    const A = {x: cx + s * 3, y: Ay};
    const P = {x: cx + s * (5 + g * 0.3 * R), y: Py};
    const Q = {x: cx + s * 0.4 * R, y: cy + 0.5 * R};
    const O = {x: cx + s * 0.46 * R, y: cy - 0.08 * R};
    const A2 = {x: cx + s * 0.13 * R, y: Ay - 0.05 * R};
    const bul = swell * 0.07 * R + wave * 0.02 * R;
    const ci = {x: (A.x + P.x) / 2 - s * bul, y: (A.y + P.y) / 2};
    return {d: `M${A.x} ${A.y} Q${ci.x} ${ci.y} ${P.x} ${P.y} L${Q.x} ${Q.y} Q${O.x} ${O.y} ${A2.x} ${A2.y} Z`, A, P, ci};
  };
  const L = fold(-1, gL), Rr = fold(1, gR);
  const g = Math.max(gL, gR);
  return (
    <g>
      <defs>
        <radialGradient id={`muc${id}`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor={C.mucosa} />
          <stop offset="0.7" stopColor="#8c2a40" />
          <stop offset="1" stopColor={C.mucosaD} />
        </radialGradient>
        <filter id={`fb${id}`}><feGaussianBlur stdDeviation="10" /></filter>
        <filter id={`fs${id}`}><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <circle cx={cx} cy={cy} r={R * 1.2} fill={`url(#muc${id})`} />
      {/* epiglottis (front, top) and the side walls */}
      <path d={`M${cx - 0.34 * R} ${cy - 0.7 * R} Q${cx} ${cy - 1.02 * R} ${cx + 0.34 * R} ${cy - 0.7 * R} Q${cx} ${cy - 0.8 * R} ${cx - 0.34 * R} ${cy - 0.7 * R} Z`} fill="#e7a0ae" stroke="#ffd0d8" strokeWidth={4} />
      <path d={`M${cx - 0.62 * R} ${cy - 0.3 * R} Q${cx - 0.8 * R} ${cy + 0.3 * R} ${cx - 0.5 * R} ${cy + 0.75 * R}`} stroke="#e0889a" strokeWidth={0.12 * R} fill="none" opacity={0.6} />
      <path d={`M${cx + 0.62 * R} ${cy - 0.3 * R} Q${cx + 0.8 * R} ${cy + 0.3 * R} ${cx + 0.5 * R} ${cy + 0.75 * R}`} stroke="#e0889a" strokeWidth={0.12 * R} fill="none" opacity={0.6} />
      {/* airway gap (dark windpipe below) */}
      <path d={`M${cx} ${Ay} L${cx - 0.36 * R} ${Py + 4} L${cx + 0.36 * R} ${Py + 4} Z`} fill="#12030a" />
      {/* air rushing up through the gap, toward the viewer */}
      {air > 0 && g > 0.08 ? new Array(14).fill(0).map((_, i) => {
        const r = (q: string) => random(`air${id}${i}${q}`);
        const ph = ((f * 1.6 + r('p') * 30) % 30) / 30;
        const yy = Ay + (0.15 + 0.8 * r('y')) * (Py - Ay);
        const spread = (yy - Ay) / (Py - Ay) * g * 0.28 * R;
        const x = cx + (r('x') - 0.5) * 2 * spread * (1 + ph);
        return <circle key={i} cx={x} cy={yy - ph * 0.15 * R} r={(4 + 16 * ph) * (R / 400)} fill={C.air} opacity={air * (1 - ph) * 0.9 * Math.min(1, g * 3)} />;
      }) : null}
      {/* the two folds */}
      {[L, Rr].map((q, k) => (
        <g key={k}>
          <path d={q.d} fill={foldCol(k)} stroke={heal > 0 ? C.mint : '#ffffff'} strokeWidth={(4 + 4 * heal) * (R / 400)} />
          {/* mucosal wave: soft ripples travelling out from the free edge */}
          {[0, 1].map((j) => {
            const s = k ? 1 : -1;
            const ph = ((wave * 3 + j * 0.5) % 1);
            const o = (0.04 + 0.16 * ph) * R;
            return <path key={j} d={`M${q.A.x + s * o * 0.5} ${q.A.y + 0.06 * R} Q${q.ci.x + s * o} ${q.ci.y} ${q.P.x + s * o} ${q.P.y - 0.04 * R}`} stroke="#d9a79a" strokeWidth={3 * (R / 400)} fill="none" opacity={wave > 0 ? 0.6 * (1 - ph) : 0} />;
          })}
          {/* fluid under the swollen surface */}
          {swell > 0.15 ? new Array(5).fill(0).map((_, j) => {
            const s = k ? 1 : -1;
            const t = 0.2 + j * 0.15;
            const x = q.A.x + (q.P.x - q.A.x) * t + s * 0.09 * R;
            const y = q.A.y + (q.P.y - q.A.y) * t;
            return <ellipse key={'w' + j} cx={x} cy={y} rx={0.035 * R * swell} ry={0.05 * R * swell} fill="#bfe9ff" opacity={0.55 * swell} />;
          }) : null}
          {strain > 0 ? <path d={q.d} fill={C.coral} opacity={0.45 * strain} filter={`url(#fs${id})`} /> : null}
        </g>
      ))}
      {/* arytenoid mounds at the back */}
      <ellipse cx={cx - (0.1 * R + gL * 0.3 * R)} cy={cy + 0.57 * R} rx={0.1 * R} ry={0.075 * R} fill="#e7a0ae" />
      <ellipse cx={cx + (0.1 * R + gR * 0.3 * R)} cy={cy + 0.57 * R} rx={0.1 * R} ry={0.075 * R} fill="#e7a0ae" />
      {/* impact / contact glow along the midline */}
      {impact > 0 ? <line x1={cx} y1={Ay} x2={cx} y2={Py} stroke={C.coral} strokeWidth={0.06 * R * impact} opacity={impact} filter={`url(#fb${id})`} /> : null}
      {impact > 0 ? <line x1={cx} y1={Ay} x2={cx} y2={Py} stroke="#fff3f0" strokeWidth={0.012 * R} opacity={impact} /> : null}
      {contact > 0 ? <line x1={cx} y1={Ay + 4} x2={cx} y2={Py - 4} stroke={C.mint} strokeWidth={0.03 * R} opacity={contact} filter={`url(#fs${id})`} /> : null}
    </g>
  );
};
// circular x-ray lens holding the folds
const Lens: React.FC<{cx: number; cy: number; R: number; id: string; ring?: string; pulse?: number; f: number; children: React.ReactNode}> = ({cx, cy, R, id, ring = C.cyan, pulse = 0, f, children}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <defs>
      <clipPath id={`lc${id}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
    </defs>
    <circle cx={cx} cy={cy} r={R + 26} fill={ring} opacity={0.22 + 0.25 * pulse} style={{filter: 'blur(10px)'}} />
    <circle cx={cx} cy={cy} r={R} fill="#1a0610" />
    <g clipPath={`url(#lc${id})`}>{children}</g>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={ring} strokeWidth={Math.max(6, R * 0.025)} />
    {pulse > 0 ? <circle cx={cx} cy={cy} r={R + 14 + 40 * ((f % 14) / 14)} fill="none" stroke={C.coral} strokeWidth={6} opacity={pulse * (1 - (f % 14) / 14)} /> : null}
  </svg>
);
// sound "ribbon": clean wave when healthy, broken/jagged when swollen, fading when gone (no axes, no numbers: illustrative)
const Ribbon: React.FC<{x0: number; x1: number; y: number; f: number; amp: number; rough: number; color: string; o?: number; gone?: number}> = ({x0, x1, y, f, amp, rough, color, o = 1, gone = 0}) => {
  const n = 80;
  const pts = new Array(n + 1).fill(0).map((_, i) => {
    const t = i / n;
    const x = x0 + (x1 - x0) * t;
    const env = Math.sin(Math.PI * t);
    const clean = Math.sin(t * 22 - f * 0.5);
    const noise = (random(`rb${i}${Math.floor(f / 2)}`) - 0.5) * 2;
    const dropout = rough > 0 && random(`rd${Math.floor(i / 8)}${Math.floor(f / 4)}`) < 0.35 * rough ? 0.1 : 1;
    const v = (clean * (1 - rough) + noise * rough) * dropout * (1 - gone);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y + v * amp * env).toFixed(1)}`;
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
      <path d={pts.join(' ')} stroke={color} strokeWidth={9} fill="none" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 10px ${color})`}} />
    </svg>
  );
};
const shoutFace: Partial<FaceParams> = {mouthOpen: 1, mouthW: 1.18, smile: 0.35, lid: 0.86, browY: 0.7, browTilt: -0.2, teeth: 0.8, blush: 0.6};
const FAN = {skin: C.skin, hair: 'bun' as const, hairColor: '#2e1a10', rim: C.cyan};
const throatOf = (x: number, y: number, size: number) => ({x, y: y + size * 0.55});

/* ===== 1. HOOK — the folds slam shut inside the lens; a cheering fan below; crimson party light ===== */
const HK = {lx: 600, ly: 640, R: 330, fx: 290, fy: 1200, fs: 520};
const HookShot: React.FC<{f: number; title?: boolean; swell?: number; push?: number}> = ({f, title = true, swell = 0, push = 0}) => {
  const P = 13;
  const {g, impact} = slam(f, P, P); // impact = 1 on frame 0
  const th = throatOf(HK.fx, HK.fy, HK.fs);
  const cam = {fx: 540, fy: 900, s: 1 + 0.07 * push};
  return (
    <AbsoluteFill>
      <PartyBg f={f} burst={interpolate(f, [28, 34, 50], [0, 1, 0], clamp)} />
      <KeyLight cx={560} cy={760} strength={0.28} color="255,220,200" />
      <Hit f={f} at={f - ((f % P) + P) % P} amp={9} zoom={0.025}>
        <Focus {...cam} cy={900}>
          {/* tether from the throat to the lens */}
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
            <path d={`M${th.x + 30} ${th.y - 10} Q${th.x + 140} ${th.y - 220} ${HK.lx - 150} ${HK.ly + HK.R * 0.86}`} stroke={C.cyan} strokeWidth={8} fill="none" strokeDasharray="18 12" strokeDashoffset={-f * 3} opacity={0.95} />
            <circle cx={th.x + 22} cy={th.y - 6} r={34} fill="none" stroke={C.cyan} strokeWidth={7} />
            <circle cx={th.x + 22} cy={th.y - 6} r={34 + 26 * impact} fill="none" stroke={C.coral} strokeWidth={6} opacity={impact} />
          </svg>
          <Face x={HK.fx} y={HK.fy} size={HK.fs} {...FAN} shirt={C.gold} expression="joy" params={shoutFace} talk={0.35} yaw={0.35} gaze={[0.45, -0.35]} tilt={-6} />
          <Lens cx={HK.lx} cy={HK.ly} R={HK.R} id="hk" f={f} ring={impact > 0.5 ? C.coral : C.cyan} pulse={impact}>
            <Folds cx={HK.lx} cy={HK.ly + 10} R={HK.R * 0.95} f={f} id="hkf" gL={g} gR={g} impact={impact} air={0.8} swell={swell} strain={swell * 0.6} />
          </Lens>
        </Focus>
      </Hit>
      <Flash f={f} at={f - ((f % P) + P) % P} color="#ff9aa8" peak={0.16} dur={5} />
      {title ? <HookTitle words={['SHOUT', '=', 'SLAM']} f={f} at={0} y={96} size={124} accent={C.coral} accentWords={[2]} /> : null}
    </AbsoluteFill>
  );
};
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return <HookShot f={f} push={lerp(f, [30, d], [0, 1])} />;
};

/* ===== 2. MORNING — whip to the next morning: same person, hand-free close-up, croaky broken sound ===== */
const Person: React.FC<{f: number; x: number; y: number; size: number; expr: any; to?: any; t?: number; talk?: number; params?: Partial<FaceParams>; ring?: number; shirt?: string}> = ({f, x, y, size, expr, to, t = 0, talk = 0, params, ring = 0, shirt = '#7fb7c9'}) => {
  const th = throatOf(x, y, size);
  return (
    <>
      <Face x={x} y={y} size={size} {...FAN} shirt={shirt} expression={expr} to={to} t={t} talk={talk} params={params} yaw={0.15} gaze={[0.2, 0.2]} />
      {ring > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <circle cx={th.x + size * 0.03} cy={th.y} r={size * 0.075} fill={C.coral} opacity={0.25 * ring} style={{filter: 'blur(8px)'}} />
          <circle cx={th.x + size * 0.03} cy={th.y} r={size * 0.075 + 18 * ((f % 18) / 18)} fill="none" stroke={C.coral} strokeWidth={6} opacity={ring * (1 - (f % 18) / 18)} />
        </svg>
      ) : null}
    </>
  );
};
const MO = {x: 470, y: 980, size: 700};
const Morning: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('morning', 'croak.');
  const mn = wf('morning', 'morning,');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <MorningBg f={f} />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 520, fy: 1000, s: 1.06}]])} cy={960}>
          <Person f={f} {...MO} expr="calm" to="worry" t={lerp(f, [mn - 4, cr], [0, 1])} talk={f > cr - 6 && f < cr + 14 ? 0.25 : 0} params={{lid: 0.6}} ring={lerp(f, [cr - 6, cr + 2], [0, 1])} />
        </Focus>
        <Ribbon x0={790} x1={1060} y={1150} f={f} amp={40} rough={1} color={C.coral} o={lerp(f, [cr - 6, cr], [0, 1])} />
      </div>
      <Tag y={150} color="#e8fbff" text="NEXT MORNING" o={lerp(f, [mn - 6, mn + 2], [0, 1]) * lerp(f, [cr - 8, cr - 2], [1, 0])} size={66} />
      <Stamp f={f} at={cr - 2} text="CROAK" color={C.coral} y={150} size={120} />
    </AbsoluteFill>
  );
};

/* ===== 3. QUESTION — push into the throat: the x-ray lens grows out of the neck (person → organ) ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = throatOf(MO.x, MO.y, MO.size);
  const k = lerp(f, [0, d - 6], [0, 1], inOut);
  const cx = interpolate(k, [0, 1], [th.x + 20, 540]), cy = interpolate(k, [0, 1], [th.y, 880]), R = interpolate(k, [0, 1], [56, 420]);
  return (
    <AbsoluteFill>
      <MorningBg f={f} />
      <Focus {...camAt(f, [[0, {fx: 520, fy: 1000, s: 1.06}], [d, {fx: th.x, fy: th.y, s: 1.9}]])} cy={960}>
        <Person f={f} {...MO} expr="worry" ring={1 - k} />
      </Focus>
      <Lens cx={cx} cy={cy} R={R} id="q" f={f} ring={C.cyan}>
        <Folds cx={cx} cy={cy} R={R * 0.95} f={f} id="qf" gL={0.75} gR={0.75} swell={0.6} />
      </Lens>
      <Stamp f={f} at={2} text="WHAT HAPPENED?" color="#ffffff" y={170} size={74} />
    </AbsoluteFill>
  );
};

/* ===== 4. VIBRATE — air from the lungs makes the folds vibrate (slow motion), 100+ times a second ===== */
const Locator: React.FC<{o: number}> = ({o}) => (
  <svg width={260} height={260} style={{position: 'absolute', left: 50, top: 1250, opacity: o}}>
    <circle cx={130} cy={130} r={122} fill="rgba(10,21,48,0.92)" stroke={C.cyan} strokeWidth={6} />
    {/* side-view head and neck facing right; voice box at the front of the neck */}
    <path d="M92 220 L92 168 C60 160 52 120 58 92 C64 52 100 36 132 40 C170 44 190 74 186 104 L196 124 L184 128 C186 146 178 156 160 156 L150 168 L150 220 Z" fill="#2e5878" stroke="#9fd9ef" strokeWidth={4} />
    <circle cx={146} cy={184} r={13} fill={C.coral} />
    <circle cx={146} cy={184} r={22} fill="none" stroke={C.coral} strokeWidth={4} />
  </svg>
);
const Vibrate: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ai = wf('vibrate', 'Air');
  const fo = wf('vibrate', 'folds');
  const vb = wf('vibrate', 'vibrate,');
  const hu = wf('vibrate', 'hundred');
  const on = lerp(f, [vb - 10, vb], [0, 1]);
  const g = 0.75 * (1 - on) + vib(f, 16, 0.6) * 0.75 * on;
  const wave = on * (((f % 16) / 16));
  return (
    <AbsoluteFill>
      <LabBg tint="#2d6f86" />
      <KeyLight cx={540} cy={880} strength={0.22} color="200,240,255" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.0}], [d, {fx: 540, fy: 880, s: 1.08}]])} cy={880}>
        <Lens cx={540} cy={880} R={420} id="v" f={f} ring={C.cyan}>
          <Folds cx={540} cy={880} R={400} f={f} id="vf" gL={g} gR={g} air={lerp(f, [ai - 4, ai + 8], [0, 1])} wave={wave} />
        </Lens>
      </Focus>
      <Locator o={lerp(f, [0, 8], [0, 1])} />
      <div style={{position: 'absolute', right: 60, top: 1300, fontFamily: sora, fontWeight: 800, fontSize: 38, color: C.cyan, padding: '6px 16px', border: `4px solid ${C.cyan}`, borderRadius: 12, background: 'rgba(10,21,48,0.85)', opacity: on}}>SLOW MOTION</div>
      <Tag y={300} color="#e8fbff" text="VOCAL FOLDS" o={lerp(f, [fo - 4, fo + 4], [0, 1]) * lerp(f, [hu - 8, hu - 2], [1, 0])} size={68} />
      <Tag y={300} color={C.cyan} text="100+ TIMES A SECOND" o={lerp(f, [hu - 2, hu + 6], [0, 1])} size={62} />
    </AbsoluteFill>
  );
};

/* ===== 5. MEET — close on the midline: every cycle the soft edges touch ===== */
const Meet: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const me = wf('meet', 'meet.');
  const P = 18;
  const g = vib(f, P, 0.55) * 0.6;
  const contact = g < 0.02 ? 1 : 0;
  return (
    <AbsoluteFill>
      <LabBg tint="#2d6f86" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.08}], [d, {fx: 540, fy: 900, s: 1.75}]])} cy={880}>
        <Lens cx={540} cy={880} R={420} id="m" f={f} ring={C.mint}>
          <Folds cx={540} cy={880} R={400} f={f} id="mf" gL={g} gR={g} air={0.7} wave={(f % P) / P} contact={contact * lerp(f, [me - 12, me - 4], [0.4, 1])} />
        </Lens>
      </Focus>
      <Tag y={300} color={C.mint} text="EDGES MEET" o={lerp(f, [me - 6, me + 2], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 6. SHOUT — same folds, now driven by a shout: hard slams, shake, coral impacts; fan inset ===== */
const Shout: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sh = wf('shout', 'shout');
  const hd = wf('shout', 'hard.');
  const P = 11;
  const {g, impact} = slam(f, P, 0);
  const slamAt = f - (((f % P) + P) % P);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <PartyBg f={f} />
        <Hit f={f} at={slamAt} amp={14} zoom={0.035}>
          <Lens cx={540} cy={860} R={420} id="s" f={f} ring={impact > 0.4 ? C.coral : C.cyan} pulse={impact}>
            <Folds cx={540} cy={860} R={400} f={f} id="sf" gL={g} gR={g} impact={impact} air={1} strain={lerp(f, [hd - 10, hd], [0, 0.5])} />
          </Lens>
        </Hit>
        <Flash f={f} at={slamAt} color="#ff8c9c" peak={0.18} dur={5} />
        <div style={{position: 'absolute', left: 40, top: 220, width: 300, height: 300, borderRadius: 150, overflow: 'hidden', background: C.crimson, border: `8px solid ${C.gold}`, boxSizing: 'border-box', opacity: lerp(f, [sh - 8, sh], [0, 1])}}>
          <div style={{position: 'absolute', left: -398, top: -820}}>
            <Face x={540} y={980} size={300} {...FAN} shirt={C.gold} expression="joy" params={shoutFace} talk={0.4} yaw={0.35} gaze={[0.45, -0.3]} />
          </div>
        </div>
      </div>
      <Stamp f={f} at={hd - 3} text="EXTRA HARD" color={C.coral} y={1360} size={112} />
    </AbsoluteFill>
  );
};

/* ===== 7. REVEAL — the folds get irritated and swell (fluid under the surface, redder, puffy edges) ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ir = wf('reveal', 'irritated,');
  const sw = wf('reveal', 'swell.');
  const swell = interpolate(f, [sw - 10, sw + 12], [0, 1], {...clamp, easing: inOut});
  const strain = lerp(f, [ir - 6, ir + 4], [0, 0.7]) * (1 - 0.4 * swell);
  const g = vib(f, 20, 0.5) * 0.35;
  return (
    <AbsoluteFill>
      <LabBg tint="#6a3350" />
      <Hit f={f} at={sw} amp={8} zoom={0.03}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.0}], [sw, {fx: 540, fy: 880, s: 1.18}], [d, {fx: 540, fy: 880, s: 1.22}]])} cy={880}>
          <Lens cx={540} cy={880} R={420} id="r" f={f} ring={swell > 0.5 ? C.coral : C.cyan} pulse={0.5 * swell}>
            <Folds cx={540} cy={880} R={400} f={f} id="rf" gL={g} gR={g} swell={swell} strain={strain} air={0.5} />
          </Lens>
        </Focus>
      </Hit>
      <Tag y={300} color={C.coral} text="IRRITATED" o={lerp(f, [ir - 4, ir + 4], [0, 1]) * lerp(f, [sw - 8, sw - 3], [1, 0])} size={70} />
      <Stamp f={f} at={sw - 3} text="SWELLING" color={C.coral} y={1360} size={118} />
    </AbsoluteFill>
  );
};

/* ===== 8. UNEVEN — swollen folds flap out of step and never close cleanly; then back to the person: rough, cracks, gone ===== */
const Uneven: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vo = wf('uneven', 'voice');
  const ro = wf('uneven', 'rough,');
  const ck = wf('uneven', 'cracks,');
  const di = wf('uneven', 'disappears.');
  const cut = vo - 2;
  if (f < cut) {
    const gL = 0.1 + vib(f, 17, 0.6) * 0.38;
    const gR = 0.1 + vib(f + 7, 13, 0.6) * 0.3;
    return (
      <AbsoluteFill>
        <LabBg tint="#6a3350" />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.22}], [cut, {fx: 540, fy: 900, s: 1.05}]])} cy={880}>
          <Lens cx={540} cy={880} R={420} id="u" f={f} ring={C.coral}>
            <Folds cx={540} cy={880} R={400} f={f} id="uf" gL={gL} gR={gR} swell={1} strain={0.3} air={0.7} wave={(f % 13) / 13} />
          </Lens>
        </Focus>
        <Ribbon x0={120} x1={960} y={300} f={f} amp={60} rough={0.85} color={C.coral} o={lerp(f, [4, 12], [0, 1])} />
        <Tag y={1360} color={C.coral} text="OUT OF STEP" o={lerp(f, [6, 14], [0, 1])} size={66} />
      </AbsoluteFill>
    );
  }
  const gone = lerp(f, [di - 4, di + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, cut, 1)}}>
        <MorningBg f={f} />
        <Focus {...camAt(f, [[cut, {fx: 540, fy: 900, s: 1.12}], [d, {fx: 520, fy: 960, s: 1.2}]])} cy={960}>
          <Person f={f} x={430} y={1000} size={680} expr="worry" to="sad" t={gone} talk={gone > 0.5 ? 0 : 0.3} params={{lid: 0.6}} ring={1} />
        </Focus>
        <Ribbon x0={690} x1={1050} y={1080} f={f} amp={40} rough={f < ck ? 0.6 : 1} color={C.coral} gone={gone} o={1 - 0.7 * gone} />
      </div>
      <Stamp f={f} at={ro - 2} text="ROUGH" color={C.coral} y={170} size={118} until={ck - 2} />
      <Stamp f={f} at={ck - 2} text="CRACKS" color={C.coral} y={170} size={118} until={di - 2} />
      <Stamp f={f} at={di - 2} text="GONE" color="#ffffff" y={170} size={130} />
    </AbsoluteFill>
  );
};

/* ===== 9. TWIST — even a whisper strains them: folds held tight, small gap at the back ===== */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wh = wf('twist', 'whisper');
  const st = wf('twist', 'strains');
  const strain = lerp(f, [st - 6, st + 4], [0.2, 1]);
  return (
    <AbsoluteFill>
      <MorningBg f={f} />
      <Hit f={f} at={st} amp={7} zoom={0.025}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 1000, s: 1.0}], [d, {fx: 520, fy: 1020, s: 1.06}]])} cy={980}>
          <Person f={f} x={360} y={1160} size={600} expr="worry" talk={0.12} params={{mouthOpen: 0.18, lid: 0.55, browTilt: 0.6}} ring={strain} />
          <Ribbon x0={560} x1={700} y={1230} f={f} amp={10} rough={0.3} color="#ffffff" o={0.6} />
        </Focus>
      </Hit>
      <Lens cx={790} cy={600} R={220} id="t" f={f} ring={strain > 0.6 ? C.coral : C.cyan} pulse={0.5 * strain}>
        {/* whisper: folds held close, small triangle open at the back, no vibration */}
        <g>
          <Folds cx={790} cy={600} R={210} f={f} id="tf" gL={0.05} gR={0.05} swell={0.8} strain={strain} air={0.4} />
          <path d={`M790 ${600 + 0.2 * 210} L${790 - 0.07 * 210} ${600 + 0.46 * 210} L${790 + 0.07 * 210} ${600 + 0.46 * 210} Z`} fill="#12030a" />
        </g>
      </Lens>
      <Stamp f={f} at={wh - 4} text="EVEN A WHISPER" color="#ffffff" y={210} size={78} until={st - 2} />
      <Stamp f={f} at={st - 2} text="STRAINS THEM" color={C.coral} y={210} size={82} />
    </AbsoluteFill>
  );
};

/* ===== 10. PAYOFF — rest: the swelling goes down, the folds close cleanly again (mint), clean wave; doctor card ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const re = wf('payoff', 'rest,');
  const wk = wf('payoff', 'week');
  const sw = interpolate(f, [re, wk + 6], [1, 0], {...clamp, easing: inOut});
  const heal = lerp(f, [wk - 6, wk + 6], [0, 1]);
  const g = vib(f, 16, 0.6) * 0.65;
  return (
    <AbsoluteFill>
      <LabBg tint="#2d7a6a" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 900, s: 1.05}], [d, {fx: 540, fy: 900, s: 1.0}]])} cy={900}>
        <Lens cx={540} cy={920} R={400} id="p" f={f} ring={heal > 0.5 ? C.mint : C.cyan}>
          <Folds cx={540} cy={920} R={380} f={f} id="pf" gL={g} gR={g} swell={sw} heal={heal} air={0.8} wave={(f % 16) / 16} contact={g < 0.02 ? heal : 0} />
        </Lens>
      </Focus>
      <Ribbon x0={120} x1={960} y={330} f={f} amp={50} rough={sw * 0.8} color={heal > 0.5 ? C.mint : C.cyan} o={lerp(f, [2, 10], [0, 1])} />
      <Doctor o={lerp(f, [0, 10], [0, 1])} />
      <Tag y={1380} color="#e8fbff" text="REST" o={lerp(f, [re - 4, re + 4], [0, 1]) * lerp(f, [wk - 10, wk - 4], [1, 0])} size={70} />
      <Tag y={1380} color={C.mint} text="USUALLY 1–2 WEEKS" o={lerp(f, [wk - 4, wk + 4], [0, 1])} size={64} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — the party again (frame-0 framing), folds swollen; "not gone" → "swollen" ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const go = wf('loop', 'gone.');
  const sw = wf('loop', 'swollen.');
  return (
    <AbsoluteFill>
      <HookShot f={f} title={false} swell={lerp(f, [sw - 8, sw + 4], [0.3, 1])} />
      <Doctor o={1} />
      <Stamp f={f} at={go - 4} text="NOT GONE." color="#ffffff" y={1090} size={82} x={470} until={sw - 3} />
      <Stamp f={f} at={sw - 3} text="SWOLLEN." color={C.coral} y={1090} size={84} x={470} />
      <Footer o={lerp(f, [sw, sw + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const VoiceVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, morning: Morning, question: Question, vibrate: Vibrate, meet: Meet, shout: Shout, reveal: Reveal, uneven: Uneven, twist: Twist, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['shout', 'shut.', 'croak.', 'vibrate,', 'hundred', 'meet.', 'hard.', 'irritated,', 'swell.', 'rough,', 'cracks,', 'disappears.', 'whisper', 'strains', 'rest,', 'week', 'swollen.']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
    <Vignette strength={0.18} />
  </AbsoluteFill>
);
export const voiceFrames = Math.ceil((timing.duration + TAIL) * FPS);
