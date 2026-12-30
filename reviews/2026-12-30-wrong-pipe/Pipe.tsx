import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face, FaceParams} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderPipe_scenes.json';

/* WonderSynapse 30 Dec 2026 — "Why water goes down the wrong pipe".
   One primary mechanism (established): the throat splits into the windpipe (front, air) and the food pipe (behind);
   on every swallow the voice box rises and the epiglottis folds back/down to cap the airway; laughing or talking mid-sip
   makes that seal close a split second late, so liquid slips into the windpipe; an automatic forceful cough blasts it out.
   Twist: the coughing fit is the rescue, not the problem. Card: can't cough/speak/breathe → emergency; still coughing hours later → doctor.
   HOOKTEST cutaway (even date): frame 0 = side-view x-ray lens of the throat, water slipping past the open flap into the windpipe,
   tethered to a laughing person mid-sip. Key colour: lemon-yellow kitchen + aqua water (new vs … 28 crimson, 29 rose alpenglow).
   One recurring object changing state: the side-view throat (flap up → folded → late → water in → cough → clear).
   Side view faces right (front of the neck = right): windpipe in front, food pipe behind. All story scenes new;
   Focus/Tag/Stamp/Lens follow the BrainFreeze/Voice kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', lemon: '#ffd84d', lemonD: '#e8a91a',
  skin: '#d39a6e', tissue: '#e89aa6', tissueD: '#b85a6e', wall: '#f6c3cb', water: '#5fd3ff', waterL: '#d8f6ff', cart: '#f3e6c8', air: '#c9f6ff'};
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
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number; x?: number}> = ({y, color, text, o, size = 64, x}) => (
  <div style={{position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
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
const Care: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: 66, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 42, lineHeight: 1.22, color: '#e8fbff', padding: '14px 14px', borderRadius: 18, background: 'rgba(10,21,48,0.95)', border: `4px solid ${C.coral}`, opacity: o}}>
    Can't cough, speak or breathe?<br /><span style={{color: C.coral}}>Call emergency services.</span><br />
    <span style={{fontSize: 38}}>Still coughing hours later? <span style={{color: C.mint}}>Talk to a doctor.</span></span>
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
// lemon-yellow kitchen at a New Year dinner: window glow, hanging bulbs, bokeh (fg/bg at different speeds)
const KitchenBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 55% 32%, #fff6c2 0%, #ffd84d 36%, #e8a91a 74%, #9a5f0c 100%)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><filter id="kb"><feGaussianBlur stdDeviation="14" /></filter></defs>
      {[180, 540, 900].map((x, i) => (
        <g key={i}>
          <line x1={x} y1={0} x2={x} y2={120 + i * 30} stroke="#5a3a0a" strokeWidth={4} opacity={0.5} />
          <circle cx={x} cy={140 + i * 30 + Math.sin(f / 30 + i) * 4} r={26} fill="#fffbe6" />
          <circle cx={x} cy={140 + i * 30 + Math.sin(f / 30 + i) * 4} r={80} fill="#fff3b0" opacity={0.35} filter="url(#kb)" />
        </g>
      ))}
      {new Array(12).fill(0).map((_, i) => (
        <circle key={'b' + i} cx={((random(`kx${i}`) * W + f * (0.4 + random(`ks${i}`))) % (W + 200)) - 100} cy={300 + random(`ky${i}`) * 1400} r={30 + random(`kr${i}`) * 50} fill={i % 2 ? '#ffffff' : '#7fe3ff'} opacity={0.16} filter="url(#kb)" />
      ))}
      <rect x={0} y={1500} width={W} height={420} fill="#2c6f86" />
      <rect x={0} y={1490} width={W} height={26} fill="#4fb3c9" />
    </svg>
  </AbsoluteFill>
);

/* ---------- SIDE-VIEW THROAT (local units, facing right: +x = front of the neck) ---------- */
type Drop = {t: number; route: 'food' | 'air'; k?: number};
type ThroatState = {rise?: number; flap?: number; drops?: Drop[]; inhale?: number; cough?: number; alarm?: number; seal?: number; hiAir?: number; hiFood?: number; outline?: number; spray?: number};
const P = (pts: [number, number][], t: number): [number, number] => {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); tot += d; }
  let s = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (s <= seg[i] || i === seg.length - 1) { const u = seg[i] ? Math.min(1, s / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; }
    s -= seg[i];
  }
  return pts[pts.length - 1];
};
const ROUTE_FOOD: [number, number][] = [[540, 56], [410, 54], [320, 92], [252, 180], [234, 300], [228, 420], [228, 900]];
const ROUTE_AIR: [number, number][] = [[540, 56], [410, 54], [320, 92], [252, 180], [262, 286], [322, 340], [332, 470], [332, 900]];
const Throat: React.FC<ThroatState & {x: number; y: number; s: number; f: number; id: string}> = ({x, y, s, f, id, rise = 0, flap = 0, drops = [], inhale = 0, cough = 0, alarm = 0, seal = 0, hiAir = 0, hiFood = 0, outline = 1, spray = 0}) => {
  const r = -42 * rise; // larynx + windpipe top moves up on a swallow
  const hx = 374, hy = 330 + r; // epiglottis hinge (front of the laryngeal inlet)
  const ang = interpolate(flap, [0, 1], [-8, -80]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <filter id={`tg${id}`}><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`ts${id}`}><feGaussianBlur stdDeviation="3" /></filter>
        <linearGradient id={`fp${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c77a3a" /><stop offset="1" stopColor="#e2a060" /></linearGradient>
      </defs>
      {/* transparent head + neck silhouette (cutaway) */}
      <path d="M70 900 C60 700 40 520 46 380 C30 250 20 110 60 -20 C110 -180 260 -260 400 -230 C520 -205 590 -120 600 -40 L640 30 L604 52 C612 70 600 84 588 90 C600 112 590 130 572 136 C578 170 560 196 520 204 C480 212 452 240 440 290 L446 900 Z" fill="#ffffff" opacity={0.09 * outline} stroke="#e8fbff" strokeOpacity={0.55 * outline} strokeWidth={5} />
      {/* soft tissue mass around the pipes */}
      <path d="M150 20 L150 900 L420 900 L420 300 C430 240 470 210 560 190 L560 20 Z" fill={C.tissueD} opacity={0.38} />
      {/* palate (roof of the mouth) */}
      <path d="M580 18 C480 -4 340 -6 268 30 L256 64 C300 40 420 30 580 46 Z" fill="#f2b6a8" stroke="#ffd9cf" strokeWidth={3} />
      {/* food pipe (behind) */}
      <path d={`M190 380 L190 900 L268 900 L268 410 C262 392 250 384 232 382 Z`} fill={`url(#fp${id})`} opacity={0.95} />
      <path d="M200 420 L200 900 M258 430 L258 900" stroke="#9c5426" strokeWidth={3} opacity={0.5} />
      {hiFood > 0 ? <path d="M190 380 L190 900 L268 900 L268 410 Z" fill={C.mint} opacity={0.35 * hiFood} filter={`url(#ts${id})`} /> : null}
      {/* pharynx back wall + lumen */}
      <path d="M150 20 C176 120 190 260 190 380 L286 344 L380 338 L412 300 C394 230 386 170 388 110 L300 40 Z" fill="#3a0d1c" opacity={0.9} />
      <path d="M150 20 C176 120 190 260 190 380" stroke={C.wall} strokeWidth={10} fill="none" />
      {/* windpipe (front) with cartilage rings, moves up with the larynx */}
      <g transform={`translate(0 ${r})`}>
        <path d="M286 340 L290 900 L376 900 L380 340 Z" fill="#2a0a14" />
        {new Array(11).fill(0).map((_, i) => <rect key={i} x={284} y={480 + i * 40} width={96} height={18} rx={8} fill="#f1dfe4" opacity={0.85} />)}
        <path d="M286 340 L290 900 M380 340 L376 900" stroke={C.wall} strokeWidth={8} />
        {hiAir > 0 ? <path d="M286 340 L290 900 L376 900 L380 340 Z" fill={C.cyan} opacity={0.3 * hiAir} filter={`url(#ts${id})`} /> : null}
        {/* voice box (larynx) cartilage shield at the front */}
        <path d="M378 342 C412 344 428 372 424 410 C420 446 404 470 380 478 Z" fill={C.cart} stroke="#fff6e0" strokeWidth={4} opacity={0.95} />
        <path d="M286 344 C268 360 266 410 286 440 Z" fill={C.cart} opacity={0.8} />
        {/* alarm on the windpipe wall */}
        {alarm > 0 ? <rect x={276} y={360} width={114} height={240} rx={40} fill={C.coral} opacity={0.35 * alarm} filter={`url(#tg${id})`} /> : null}
      </g>
      {/* tongue */}
      <path d="M590 92 C560 40 480 34 440 50 C400 64 390 110 394 170 C398 230 406 270 414 298 L446 298 C446 240 476 210 560 190 Z" fill={C.tissue} stroke="#ffc2cc" strokeWidth={4} />
      {/* epiglottis flap */}
      <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>
        <path d="M0 0 C-22 -30 -26 -80 -12 -120 C-4 -134 10 -134 14 -118 C22 -80 16 -30 10 0 Z" fill="#ffd0d8" stroke="#fff" strokeWidth={4} />
        {seal > 0 ? <path d="M0 0 C-22 -30 -26 -80 -12 -120 C-4 -134 10 -134 14 -118 C22 -80 16 -30 10 0 Z" fill="none" stroke={C.mint} strokeWidth={10} opacity={seal} filter={`url(#ts${id})`} /> : null}
      </g>
      {/* inhaled air (down the windpipe) or cough blast (up and out) */}
      {inhale > 0 ? new Array(10).fill(0).map((_, i) => {
        const ph = ((f * 0.05 + i / 10) % 1);
        const [px, py] = P(ROUTE_AIR, ph);
        return <circle key={'a' + i} cx={px + (random(`ia${i}`) - 0.5) * 30} cy={py + (ph > 0.45 ? r * (1 - ph) : 0)} r={9} fill={C.air} opacity={inhale * 0.85 * Math.sin(Math.PI * ph)} />;
      }) : null}
      {cough > 0 ? new Array(16).fill(0).map((_, i) => {
        const ph = ((f * 0.11 + i / 16) % 1);
        const [px, py] = P(ROUTE_AIR, 1 - ph * 0.92);
        return <line key={'c' + i} x1={px + (random(`ca${i}`) - 0.5) * 40} y1={py} x2={px + (random(`ca${i}`) - 0.5) * 40} y2={py + 60} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={cough * 0.9 * Math.sin(Math.PI * ph)} />;
      }) : null}
      {/* water drops */}
      {drops.map((d, i) => {
        if (d.t <= 0 || d.t >= 1) return null;
        const [px, py0] = P(d.route === 'food' ? ROUTE_FOOD : ROUTE_AIR, d.t);
        const py = py0 + (d.route === 'air' && py0 > 330 ? r : 0);
        const rr = 16 * (d.k ?? 1);
        return (
          <g key={'d' + i}>
            <circle cx={px} cy={py} r={rr * 1.8} fill={C.water} opacity={0.25} filter={`url(#ts${id})`} />
            <path d={`M${px} ${py - rr * 1.6} C${px + rr} ${py - rr * 0.4} ${px + rr} ${py + rr} ${px} ${py + rr} C${px - rr} ${py + rr} ${px - rr} ${py - rr * 0.4} ${px} ${py - rr * 1.6} Z`} fill={C.water} stroke={C.waterL} strokeWidth={3} />
            <circle cx={px - rr * 0.3} cy={py} r={rr * 0.28} fill="#ffffff" opacity={0.9} />
          </g>
        );
      })}
      {/* spray leaving the mouth on a cough */}
      {spray > 0 ? new Array(12).fill(0).map((_, i) => {
        const ph = ((f * 0.08 + i / 12) % 1);
        return <circle key={'s' + i} cx={600 + ph * 200 + random(`sx${i}`) * 30} cy={60 + (random(`sy${i}`) - 0.5) * 120 * ph} r={7 + 5 * random(`sr${i}`)} fill={C.water} opacity={spray * (1 - ph)} />;
      }) : null}
    </g>
  );
};
// circular x-ray lens
const Lens: React.FC<{cx: number; cy: number; R: number; id: string; ring?: string; pulse?: number; f: number; children: React.ReactNode}> = ({cx, cy, R, id, ring = C.cyan, pulse = 0, f, children}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <defs><clipPath id={`lc${id}`}><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
    <circle cx={cx} cy={cy} r={R + 26} fill={ring} opacity={0.22 + 0.25 * pulse} style={{filter: 'blur(10px)'}} />
    <circle cx={cx} cy={cy} r={R} fill="#123a52" />
    <g clipPath={`url(#lc${id})`}>{children}</g>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={ring} strokeWidth={Math.max(6, R * 0.025)} />
    {pulse > 0 ? <circle cx={cx} cy={cy} r={R + 14 + 40 * ((f % 14) / 14)} fill="none" stroke={C.coral} strokeWidth={6} opacity={pulse * (1 - (f % 14) / 14)} /> : null}
  </svg>
);
// a glass of water held at the lips (tilt in degrees)
const Glass: React.FC<{x: number; y: number; s: number; tilt: number; level?: number}> = ({x, y, s, tilt, level = 0.6}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <path d="M-60 -120 L60 -120 L48 120 L-48 120 Z" fill="#e8fbff" opacity={0.3} stroke="#ffffff" strokeWidth={6} />
      <path d={`M${-60 + 12 * (1 - level)} ${120 - 240 * level} L${60 - 12 * (1 - level)} ${120 - 240 * level} L48 120 L-48 120 Z`} fill={C.water} opacity={0.75} />
      <path d="M-40 -100 L-32 100" stroke="#ffffff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
    </g>
  </svg>
);
const laughFace: Partial<FaceParams> = {mouthOpen: 0.75, mouthW: 1.15, smile: 0.9, lid: 0.3, lower: 0.8, browY: 0.4, teeth: 0.9, blush: 0.7};
const coughFace: Partial<FaceParams> = {mouthOpen: 0.85, mouthW: 0.9, smile: -0.4, lid: 0.12, lower: 0.8, browY: -0.3, browTilt: 0.8, teeth: 0.3, blush: 0.8, tear: 0.5, sweat: 0.4};
const GUY = {skin: C.skin, hair: 'curly' as const, hairColor: '#2a1a12', rim: C.cyan};
const throatOf = (x: number, y: number, size: number) => ({x, y: y + size * 0.55});
// a cough pulse every `period` frames: 1 right at each cough
const coughPulse = (f: number, start: number, period = 9) => (f < start ? 0 : Math.max(0, 1 - (((f - start) % period) / 5)));

/* ===== 1. HOOK — cutaway first: water slips past the open flap into the windpipe; laughing person below ===== */
const HK = {lx: 650, ly: 650, R: 370, fx: 330, fy: 1180, fs: 540};
const HookShot: React.FC<{f: number; title?: boolean; push?: number; care?: boolean}> = ({f, title = true, push = 0}) => {
  const th = throatOf(HK.fx, HK.fy, HK.fs);
  const cp = coughPulse(f, 30, 10);
  const alarm = interpolate(f, [8, 20], [0, 1], clamp);
  const drops: Drop[] = [0, 1, 2].map((i) => ({t: 0.5 + ((f * 0.01 + i * 0.09) % 0.3), route: 'air' as const, k: 1.3 - i * 0.2}));
  const cam = {fx: 540, fy: 900, s: 1 + 0.06 * push};
  return (
    <AbsoluteFill>
      <KitchenBg f={f} />
      <KeyLight cx={560} cy={760} strength={0.25} color="255,250,220" />
      <Hit f={f} at={f < 30 ? 0 : f - ((f - 30) % 10)} amp={f < 30 ? 10 : 7} zoom={0.025}>
        <Focus {...cam} cy={900}>
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
            <path d={`M${th.x + 30} ${th.y - 6} Q${th.x + 170} ${th.y - 200} ${HK.lx - 190} ${HK.ly + HK.R * 0.84}`} stroke={C.coral} strokeWidth={8} fill="none" strokeDasharray="18 12" strokeDashoffset={-f * 3} opacity={0.95} />
            <circle cx={th.x + 22} cy={th.y - 6} r={36} fill="none" stroke={C.coral} strokeWidth={7} />
            <circle cx={th.x + 22} cy={th.y - 6} r={36 + 30 * ((f % 16) / 16)} fill="none" stroke={C.coral} strokeWidth={5} opacity={1 - (f % 16) / 16} />
          </svg>
          <Face x={HK.fx} y={HK.fy} size={HK.fs} {...GUY} shirt="#1f5f7a" expression="joy" params={f < 30 ? laughFace : coughFace} talk={f < 30 ? 0.25 : 0.15} yaw={0.3} tilt={f < 30 ? -4 : 6} />
          <Glass x={HK.fx + 230} y={HK.fy + 60} s={0.9} tilt={f < 30 ? -38 : -20} level={0.45} />
          <Lens cx={HK.lx} cy={HK.ly} R={HK.R} id="hk" f={f} ring={C.coral} pulse={alarm * 0.8}>
            <Throat x={HK.lx - 300 * 1.25} y={HK.ly - 380 * 1.25} s={1.25} f={f} id="hkt" flap={0.1} drops={drops} alarm={alarm} inhale={f < 30 ? 0.6 : 0} cough={cp} outline={0.4} />
          </Lens>
        </Focus>
      </Hit>
      <Flash f={f} at={0} color="#ffffff" peak={0.35} dur={6} />
      {title ? <HookTitle words={['WRONG', 'PIPE']} f={f} at={0} y={110} size={128} accent={C.coral} accentWords={[1]} /> : null}
    </AbsoluteFill>
  );
};
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return <HookShot f={f} push={lerp(f, [36, d], [0, 1])} />;
};

/* ===== 2. LAUGH — whip to a close-up: laugh mid-sip, then a coughing fit (water spray, shake) ===== */
const LF = {x: 470, y: 900, size: 760};
const Laugh: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lg = wf('laugh', 'laughed');
  const ms = wf('laugh', 'mid-sip.');
  const cg = wf('laugh', 'coughing.');
  const now = wf('laugh', 'Now');
  const coughing = f >= now - 4;
  const cp = coughPulse(f, now - 4, 9);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <KitchenBg f={f} />
        <Hit f={f} at={coughing ? f - ((f - (now - 4)) % 9) : 0} amp={coughing ? 12 : 0} zoom={coughing ? 0.03 : 0}>
          <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 520, fy: 960, s: 1.1}]])} cy={960}>
            <Face x={LF.x} y={LF.y} size={LF.size} {...GUY} shirt="#1f5f7a" expression="joy" params={coughing ? coughFace : laughFace} talk={coughing ? 0.1 : 0.3} yaw={0.25} tilt={coughing ? 8 * cp : -5} />
            <Glass x={LF.x + 330} y={LF.y + 120} s={1.2} tilt={coughing ? -10 : -40} level={0.5} />
            {coughing ? (
              <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
                {new Array(14).fill(0).map((_, i) => {
                  const ph = ((f - now + 4) * 0.07 + i / 14) % 1;
                  const mx = LF.x + 40, my = LF.y + LF.size * 0.27;
                  return <circle key={i} cx={mx + ph * (120 + random(`lx${i}`) * 260)} cy={my + (random(`ly${i}`) - 0.5) * 220 * ph} r={8 + 8 * random(`lr${i}`)} fill={C.water} opacity={0.9 * (1 - ph) * cp + 0.2 * (1 - ph)} />;
                })}
              </svg>
            ) : null}
          </Focus>
        </Hit>
      </div>
      <Stamp f={f} at={ms - 3} text="MID-SIP" color="#ffffff" y={200} size={112} until={cg - 6} />
      <Stamp f={f} at={cg - 6} text="COUGH! COUGH!" color={C.coral} y={200} size={104} />
    </AbsoluteFill>
  );
};

/* ===== 3. QUESTION — the x-ray lens grows out of his throat (person → organ) ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = throatOf(LF.x, LF.y, LF.size);
  const k = lerp(f, [0, d - 4], [0, 1], inOut);
  const cx = interpolate(k, [0, 1], [th.x + 20, 540]), cy = interpolate(k, [0, 1], [th.y, 860]), R = interpolate(k, [0, 1], [70, 470]);
  const sc = R / 460;
  return (
    <AbsoluteFill>
      <KitchenBg f={f} />
      <Focus {...camAt(f, [[0, {fx: 520, fy: 960, s: 1.1}], [d, {fx: th.x, fy: th.y, s: 1.9}]])} cy={960}>
        <Face x={LF.x} y={LF.y} size={LF.size} {...GUY} shirt="#1f5f7a" expression="pain" to="worry" t={k} params={{lid: 0.5}} yaw={0.25} />
      </Focus>
      <Lens cx={cx} cy={cy} R={R} id="q" f={f} ring={C.cyan}>
        <Throat x={cx - 330 * sc} y={cy - 420 * sc} s={sc} f={f} id="qt" flap={0.1} alarm={0.6} drops={[{t: 0.78 + ((f * 0.01) % 0.2), route: 'air'}]} />
      </Lens>
      <Stamp f={f} at={2} text="HOW DID IT GET IN?" color="#ffffff" y={150} size={72} />
    </AbsoluteFill>
  );
};

/* ===== 4. PIPES — full cutaway: air goes down the front pipe, a sip goes down the back pipe; then the names ===== */
const Locator: React.FC<{o: number}> = ({o}) => (
  <svg width={240} height={240} style={{position: 'absolute', left: 40, top: 1300, opacity: o}}>
    <circle cx={120} cy={120} r={112} fill="rgba(10,21,48,0.92)" stroke={C.cyan} strokeWidth={6} />
    <path d="M84 206 L84 156 C54 148 46 110 52 84 C58 46 92 32 122 36 C158 40 176 68 172 96 L182 114 L170 118 C172 134 164 144 148 144 L140 156 L140 206 Z" fill="#2e5878" stroke="#9fd9ef" strokeWidth={4} />
    <rect x={112} y={150} width={22} height={56} rx={6} fill={C.coral} />
  </svg>
);
const TS = 1.55; // throat scale for full-frame scenes
const TX = 540 - 300 * TS, TY = 300; // throat origin
const fullThroat = (p: ThroatState & {f: number; id: string}) => <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}><Throat x={TX} y={TY} s={TS} {...p} /></svg>;
const Pipes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sp = wf('pipes', 'splits');
  const wp = wf('pipes', 'windpipe');
  const fd = wf('pipes', 'food');
  const drop = lerp(f, [4, fd + 12], [0.05, 0.95], inOut);
  return (
    <AbsoluteFill>
      <LabBg tint="#2d7a86" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 700, s: 1.25}], [sp + 6, {fx: 540, fy: 820, s: 1.05}], [d, {fx: 540, fy: 860, s: 1.0}]])} cy={880}>
        {fullThroat({f, id: 'pt', flap: 0.05, inhale: lerp(f, [0, 10], [0, 1]), drops: [{t: drop, route: 'food'}], hiAir: lerp(f, [wp - 4, wp + 6], [0, 1]) * lerp(f, [fd - 6, fd], [1, 0.3]), hiFood: lerp(f, [fd - 4, fd + 6], [0, 1])})}
      </Focus>
      <Locator o={lerp(f, [0, 8], [0, 1])} />
      <Tag y={1240} x={560} color={C.cyan} text="WINDPIPE · AIR" o={lerp(f, [wp - 4, wp + 4], [0, 1])} size={46} />
      <Tag y={1340} x={300} color={C.mint} text="FOOD PIPE" o={lerp(f, [fd - 4, fd + 4], [0, 1])} size={46} />
      <Stamp f={f} at={sp - 2} text="TWO PIPES" color="#ffffff" y={110} size={96} />
    </AbsoluteFill>
  );
};

/* ===== 5. SEAL — a swallow: the voice box rises and the flap folds down; water slides over it into the food pipe ===== */
const Seal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sw = wf('seal', 'swallow,');
  const vb = wf('seal', 'voice');
  const ri = wf('seal', 'rises,');
  const fl = wf('seal', 'flap');
  const fo = wf('seal', 'folds');
  const cp = wf('seal', 'cap');
  const rise = lerp(f, [ri - 8, ri + 4], [0, 1]);
  const flap = lerp(f, [fo - 8, fo + 6], [0, 1], inOut);
  const sealed = lerp(f, [cp - 6, cp + 2], [0, 1]);
  const drops: Drop[] = [0, 1, 2].map((i) => ({t: f < cp ? lerp(f, [sw, cp], [0.02, 0.36 - i * 0.05]) - i * 0.04 : lerp(f, [cp, d], [0.36 - i * 0.05, 0.95]) - i * 0.04, route: 'food' as const}));
  return (
    <AbsoluteFill>
      <LabBg tint="#2d7a86" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 860, s: 1.0}], [vb, {fx: 560, fy: 860, s: 1.1}], [fl, {fx: 520, fy: 800, s: 1.55}], [d, {fx: 520, fy: 820, s: 1.5}]])} cy={880}>
        {fullThroat({f, id: 'st', rise, flap, seal: sealed, drops, hiAir: 0, hiFood: sealed * 0.6})}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          {/* upward arrow beside the voice box while it rises */}
          <path d={`M${TX + 470 * TS} ${TY + 470 * TS - 60 * rise} l0 -90 l-22 30 m22 -30 l22 30`} stroke={C.cyan} strokeWidth={9} fill="none" strokeLinecap="round" opacity={lerp(f, [vb - 4, vb + 2], [0, 1]) * lerp(f, [fl - 4, fl + 2], [1, 0])} />
        </svg>
      </Focus>
      <Tag y={130} color={C.cyan} text="VOICE BOX RISES" o={lerp(f, [vb - 4, vb + 4], [0, 1]) * lerp(f, [fl - 6, fl], [1, 0])} size={60} />
      <Tag y={130} color={C.mint} text="FLAP SEALS THE AIRWAY" o={lerp(f, [fl - 2, fl + 6], [0, 1])} size={54} />
      <Stamp f={f} at={cp - 3} text="SEALED" color={C.mint} y={1350} size={110} />
    </AbsoluteFill>
  );
};

/* ===== 6. REVEAL — laugh mid-sip: air is pulled in, the flap stays up, and closes a split second too late ===== */
const Inset: React.FC<{f: number; o: number; params: Partial<FaceParams>; x?: number; y?: number; ring?: string}> = ({f, o, params, x = 40, y = 210, ring = C.lemon}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 300, height: 300, borderRadius: 150, overflow: 'hidden', background: C.lemon, border: `8px solid ${ring}`, boxSizing: 'border-box', opacity: o}}>
    <div style={{position: 'absolute', left: -398, top: -800}}>
      <Face x={540} y={960} size={320} {...GUY} shirt="#1f5f7a" expression="joy" params={params} talk={0.3} yaw={0.25} />
    </div>
  </div>
);
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = wf('reveal', 'laugh');
  const se = wf('reveal', 'seal');
  const sp = wf('reveal', 'split');
  const lt = wf('reveal', 'late.');
  const flap = lerp(f, [lt - 2, d + 40], [0.05, 0.55], inOut);
  const water = lerp(f, [la, lt + 4], [0.05, 0.5], inOut);
  const slow = f >= sp - 4;
  return (
    <AbsoluteFill>
      <LabBg tint="#7a5a2a" />
      <Hit f={f} at={lt} amp={8} zoom={0.03}>
        <Focus {...camAt(f, [[0, {fx: 520, fy: 820, s: 1.5}], [se, {fx: 500, fy: 800, s: 1.45}], [d, {fx: 480, fy: 790, s: 1.7}]])} cy={900}>
          {fullThroat({f, id: 'rt', flap, rise: lerp(f, [lt - 2, d], [0, 0.4]), inhale: lerp(f, [la - 4, la + 6], [0, 1]), drops: [{t: water, route: 'air'}, {t: water - 0.06, route: 'air', k: 0.8}], alarm: lerp(f, [lt, lt + 6], [0, 0.6])})}
        </Focus>
      </Hit>
      <Inset f={f} o={lerp(f, [la - 6, la + 2], [0, 1])} params={laughFace} />
      {slow ? <div style={{position: 'absolute', right: 50, top: 260, fontFamily: sora, fontWeight: 800, fontSize: 40, color: C.cyan, padding: '6px 16px', border: `4px solid ${C.cyan}`, borderRadius: 12, background: 'rgba(10,21,48,0.85)'}}>SLOW MOTION</div> : null}
      <Tag y={1340} color={C.cyan} text="FLAP STILL OPEN" o={lerp(f, [se - 4, se + 4], [0, 1]) * lerp(f, [lt - 6, lt - 2], [1, 0])} size={58} />
      <Stamp f={f} at={lt - 3} text="TOO LATE" color={C.coral} y={1320} size={124} />
    </AbsoluteFill>
  );
};

/* ===== 7. SLIP — slow motion: water slips past the half-closed flap, down into the windpipe (signature moment) ===== */
const Slip: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pa = wf('slip', 'past');
  const wp = wf('slip', 'windpipe.');
  const t = lerp(f, [0, d], [0.48, 0.8], inOut);
  return (
    <AbsoluteFill>
      <LabBg tint="#7a3a4a" />
      <Hit f={f} at={wp} amp={10} zoom={0.035}>
        <Focus {...camAt(f, [[0, {fx: 480, fy: 790, s: 1.7}], [pa, {fx: 500, fy: 860, s: 1.85}], [d, {fx: 520, fy: 1020, s: 1.6}]])} cy={900}>
          {fullThroat({f, id: 'slt', flap: lerp(f, [0, d], [0.55, 0.9]), rise: 0.4, drops: [{t, route: 'air', k: 1.2}, {t: t - 0.05, route: 'air'}, {t: t - 0.1, route: 'air', k: 0.7}], alarm: lerp(f, [wp - 6, wp + 2], [0.4, 1]), hiAir: lerp(f, [wp - 6, wp], [0, 0.6])})}
        </Focus>
      </Hit>
      <Flash f={f} at={wp} color="#ff8c9c" peak={0.22} dur={6} />
      <div style={{position: 'absolute', right: 50, top: 340, fontFamily: sora, fontWeight: 800, fontSize: 40, color: C.cyan, padding: '6px 16px', border: `4px solid ${C.cyan}`, borderRadius: 12, background: 'rgba(10,21,48,0.85)'}}>SLOW MOTION</div>
      <Stamp f={f} at={wp - 3} text="WRONG PIPE" color={C.coral} y={140} size={122} />
    </AbsoluteFill>
  );
};

/* ===== 8. COUGH — an automatic, forceful cough: blasts of air shoot up the windpipe and carry the water back out ===== */
const Cough: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('cough', 'fires');
  const co = wf('cough', 'cough');
  const bl = wf('cough', 'blast');
  const ou = wf('cough', 'out.');
  const cp = coughPulse(f, fi - 2, 11);
  const back = lerp(f, [fi, ou + 6], [0.78, 0.0], inOut);
  return (
    <AbsoluteFill>
      <LabBg tint="#2d6f86" />
      <Hit f={f} at={f < fi - 2 ? -99 : f - ((f - (fi - 2)) % 11)} amp={14} zoom={0.04}>
        <Focus {...camAt(f, [[0, {fx: 520, fy: 1000, s: 1.5}], [co, {fx: 540, fy: 820, s: 1.1}], [d, {fx: 540, fy: 760, s: 1.0}]])} cy={900}>
          {fullThroat({f, id: 'ct', flap: lerp(f, [fi - 4, fi + 2], [0.9, 0.05]), rise: 0.2, cough: lerp(f, [fi - 4, fi + 2], [0, 1]) * (0.5 + 0.5 * cp), drops: [{t: back, route: 'air'}, {t: back + 0.05, route: 'air', k: 0.8}, {t: back - 0.04, route: 'air', k: 0.7}], alarm: lerp(f, [fi, ou], [1, 0]), spray: lerp(f, [bl - 6, bl], [0, 1]) * cp + lerp(f, [bl, ou], [0, 0.4])})}
        </Focus>
      </Hit>
      <Flash f={f} at={fi - 2} color="#ffffff" peak={0.25} dur={5} />
      <Inset f={f} o={lerp(f, [fi - 8, fi], [0, 1])} params={coughFace} ring={C.coral} />
      <Tag y={1350} color="#ffffff" text="FORCEFUL COUGH" o={lerp(f, [co - 6, co + 2], [0, 1]) * lerp(f, [bl - 6, bl - 2], [1, 0])} size={62} />
      <Stamp f={f} at={bl - 3} text="BLASTED OUT" color={C.mint} y={1330} size={112} />
    </AbsoluteFill>
  );
};

/* ===== 9. TWIST — back to his face: the fit calms; the cough was the rescue (care card on screen) ===== */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pr = wf('twist', 'problem.');
  const re = wf('twist', 'rescue.');
  const calm = lerp(f, [pr - 4, re + 4], [0, 1]);
  const cp = coughPulse(f, 0, 10) * (1 - calm);
  const th = throatOf(500, 1020, 640);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <KitchenBg f={f} />
        <Hit f={f} at={calm < 0.5 ? f - (f % 10) : -99} amp={8} zoom={0.02}>
          <Focus {...camAt(f, [[0, {fx: 540, fy: 1000, s: 1.0}], [d, {fx: 520, fy: 1020, s: 1.08}]])} cy={1000}>
            <Face x={500} y={1020} size={640} {...GUY} shirt="#1f5f7a" expression="pain" to="relief" t={calm} params={calm < 0.5 ? coughFace : undefined} talk={0} yaw={0.2} tilt={6 * cp} />
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
              <circle cx={th.x + 20} cy={th.y} r={44} fill="none" stroke={calm > 0.5 ? C.mint : C.coral} strokeWidth={8} />
              <circle cx={th.x + 20} cy={th.y} r={44 + 30 * ((f % 18) / 18)} fill="none" stroke={calm > 0.5 ? C.mint : C.coral} strokeWidth={5} opacity={1 - (f % 18) / 18} />
            </svg>
          </Focus>
        </Hit>
      </div>
      <Care o={lerp(f, [0, 10], [0, 1])} />
      <Stamp f={f} at={6} text="NOT THE PROBLEM" color="#ffffff" y={1340} size={84} until={re - 4} />
      <Stamp f={f} at={re - 4} text="THE RESCUE" color={C.mint} y={1330} size={118} />
    </AbsoluteFill>
  );
};

/* ===== 10. LOOP — frame-0 framing again; "one late flap" ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lt = wf('loop', 'late');
  const wp = wf('loop', 'windpipe.');
  return (
    <AbsoluteFill>
      <HookShot f={f} title={false} />
      <Care o={1} />
      <Stamp f={f} at={lt - 4} text="ONE LATE FLAP" color={C.coral} y={1340} size={96} />
      <Footer o={lerp(f, [wp, wp + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const PipeVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, laugh: Laugh, question: Question, pipes: Pipes, seal: Seal, reveal: Reveal, slip: Slip, cough: Cough, twist: Twist, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['windpipe.', 'mid-sip.', 'coughing.', 'two:', 'windpipe', 'food', 'rises,', 'flap', 'airway.', 'mid-sip,', 'late.', 'slips', 'cough', 'blast', 'problem.', 'rescue.', 'late']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
    <Vignette strength={0.16} />
  </AbsoluteFill>
);
export const pipeFrames = Math.ceil((timing.duration + TAIL) * FPS);
