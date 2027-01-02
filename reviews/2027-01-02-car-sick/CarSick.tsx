import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face, Expression} from './v5/Face';
import {Hit, Flash, KeyLight, shake} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderCarSick_scenes.json';

/* WonderSynapse 2 Jan 2027 — "Why reading in a car makes you sick" (motion sickness, sensory conflict).
   One primary mechanism, hedged ("scientists think"): the inner ear senses the car's turns (fluid in the canals lags and
   bends a flap) and its braking/bumps (crystals on a gel pad shift), while eyes locked on a still screen report no motion;
   the brain gets two reports that disagree, and that clash is thought to cause the sickness (cold sweat, pale skin,
   nausea). Drivers control and anticipate the motion and are rarely sick. Payoff: look out at the horizon so the eyes see
   the motion the ears feel. Card: sick even when not moving / nausea that won't stop → talk to a doctor.
   HOOKTEST cutaway (even date): frame 0 = x-ray lens over a back-seat passenger's ear, fluid sloshing, eyes on a still
   phone, road streaking past. Key colour: lime/chartreuse on a pale lilac afternoon (new vs 26 frost, 27 saffron,
   28 crimson, 29 rose, 30 lemon, 31 grape, 1 tangerine). Car travels to the viewer's right throughout (screen direction).
   One recurring object changing state: the inner-ear labyrinth (slosh/shift) and its signal line. All story scenes new. */
const timing = T as unknown as Timing;
const C = {bg: '#0a1a2a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', lime: '#c6f53a', limeD: '#86b81a', lilac: '#d9d2ff', lilacD: '#9c8fe0',
  sky1: '#efe9ff', sky2: '#c9e9f2', road: '#4a4f63', seat: '#2d3350', seatD: '#1d2238', door: '#3a4266', skin: '#c98f65', shirt: '#ff7b54', drvShirt: '#3b6cff',
  bone: '#f4ecff', fluid: '#38e1ff', gel: '#5cf2b5', navy: '#071826'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
const S = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

/* ---------- camera (kit Focus pattern) ---------- */
type Cam = {fx: number; fy: number; s: number};
const Focus: React.FC<Cam & {cx?: number; cy?: number; rot?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 960, rot = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) rotate(${rot}deg) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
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

/* ---------- text ---------- */
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number; x?: number}> = ({y, color, text, o, size = 62, x}) => (
  <div style={{position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(4,22,36,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 120, until = 1e9}) => {
  if (f < at || f > until) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Care: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 42, lineHeight: 1.22, color: '#eafcff', padding: '14px 14px', borderRadius: 18, background: 'rgba(4,22,36,0.94)', border: `4px solid ${C.mint}`, opacity: o}}>
    Sick even when you're not moving,<br />or it won't stop? <span style={{color: C.mint}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);

/* ---------- world: the road outside (car travels to the viewer's right, so scenery streams left) ---------- */
const Road: React.FC<{f: number; speed?: number; w?: number; h?: number; horizonY?: number; sway?: number}> = ({f, speed = 1, w = W, h = 900, horizonY = 0.55, sway = 0}) => {
  const hy = h * horizonY;
  const far = (f * 2.2 * speed) % 600, mid = (f * 9 * speed) % 420, near = (f * 34 * speed) % 300;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.sky1} /><stop offset="1" stopColor={C.sky2} /></linearGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.lime} /><stop offset="1" stopColor={C.limeD} /></linearGradient>
      </defs>
      <g transform={`rotate(${sway} ${w / 2} ${hy})`}>
        <rect x={-200} y={-200} width={w + 400} height={h + 400} fill="url(#sky)" />
        <circle cx={w * 0.78} cy={hy - 230} r={70} fill="#fff7d6" opacity={0.95} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${i * 600 - far - 300} ${hy} Q${i * 600 - far} ${hy - 120} ${i * 600 - far + 300} ${hy} Z`} fill={C.lilacD} opacity={0.55} />
        ))}
        <rect x={-200} y={hy} width={w + 400} height={h} fill="url(#hill)" />
        {Array.from({length: 7}).map((_, i) => {
          const x = i * 420 - mid - 200;
          return (
            <g key={i} transform={`translate(${x} ${hy + 30})`}>
              <rect x={-8} y={-10} width={16} height={60} fill="#5a4a3a" />
              <circle cx={0} cy={-50} r={58} fill="#4f9d2a" />
              <circle cx={-26} cy={-30} r={38} fill="#5fb534" />
            </g>
          );
        })}
        <rect x={-200} y={hy + 120} width={w + 400} height={h} fill={C.road} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={i * 300 - near - 150} y={hy + 170} width={150} height={14} fill="#f3f0ff" opacity={0.85} />
        ))}
        {Array.from({length: 6}).map((_, i) => (
          <rect key={'m' + i} x={i * 300 - ((f * 60 * speed) % 300) - 100} y={hy + 112} width={10} height={70} fill="#eae6ff" opacity={0.9} />
        ))}
        {speed > 0.2 ? Array.from({length: 10}).map((_, i) => (
          <rect key={'s' + i} x={(i * 211 - ((f * 70 * speed) % 1400)) + 1200} y={60 + i * (h * 0.08)} width={220} height={4} fill="#ffffff" opacity={0.35} />
        )) : null}
      </g>
    </svg>
  );
};

/* ---------- the inner ear (one recurring object): 3 canals with fluid + a gel pad with crystals ----------
   local box 0..400. slosh: -1..1 fluid lag (flap bend); shift: -1..1 crystal slide; glow 0..1; state: 'move' (coral) | 'calm' (mint) */
const Labyrinth: React.FC<{f: number; slosh: number; shift: number; glow?: number; color?: string; showPad?: boolean}> = ({f, slosh, shift, glow = 1, color = C.coral, showPad = true}) => {
  const dash = 40 + slosh * 60 + f * 0.6;
  const tube = (d: string, k: string) => (
    <g key={k}>
      <path d={d} stroke={C.bone} strokeOpacity={0.9} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={d} stroke={C.fluid} strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={d} stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="18 46" strokeDashoffset={-dash} opacity={0.9} />
    </g>
  );
  return (
    <g>
      <circle cx={200} cy={210} r={200} fill={color} opacity={0.12 * glow} />
      {/* cochlea (faint, lower left) */}
      <path d="M130 270 C70 270 60 340 110 352 C150 362 168 322 140 306 C120 296 106 318 122 326" stroke={C.bone} strokeOpacity={0.55} strokeWidth={22} fill="none" strokeLinecap="round" />
      {tube('M205 190 C150 150 120 60 190 40 C260 22 270 120 225 170', 'a')}
      {tube('M230 200 C290 180 360 110 330 60 C300 12 250 70 240 140', 'p')}
      {tube('M240 235 C300 250 380 250 372 200 C364 150 300 170 262 212', 'l')}
      {/* ampulla flaps: bend with the fluid lag */}
      {[[196, 172, -30], [238, 150, 20], [262, 222, 80]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse cx={0} cy={0} rx={24} ry={18} fill={C.bone} />
          <path d={`M0 12 Q${slosh * 14} -2 ${slosh * 22} -16`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
      ))}
      {/* vestibule with the gel pad + crystals */}
      <ellipse cx={200} cy={250} rx={72} ry={52} fill={C.bone} opacity={0.95} />
      {showPad ? (
        <g>
          <rect x={150} y={238} width={100} height={28} rx={10} fill={C.gel} opacity={0.75} transform={`translate(${shift * 10} 0)`} />
          {Array.from({length: 9}).map((_, i) => (
            <rect key={i} x={156 + (i % 5) * 18 + shift * 16} y={226 + Math.floor(i / 5) * 10} width={11} height={11} fill="#ffffff" stroke="#8fd9ff" strokeWidth={2} transform={`rotate(45 ${161 + (i % 5) * 18 + shift * 16} ${231 + Math.floor(i / 5) * 10})`} />
          ))}
          {Array.from({length: 6}).map((_, i) => (
            <path key={'h' + i} d={`M${158 + i * 16} 282 L${158 + i * 16 + shift * 9} 266`} stroke={color} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/* ---------- transparent profile head (helper path from BrainFreeze.tsx; faces the viewer's right) ---------- */
const HEAD = 'M300 1000 Q260 820 240 650 Q200 420 330 260 Q460 120 620 150 Q740 180 760 300 Q770 360 765 400 Q800 450 845 525 Q850 545 800 560 Q805 580 795 600 Q815 615 800 640 Q790 660 790 680 Q800 720 770 750 Q720 790 640 790 Q620 860 640 1000 Z';
const BRAIN = 'M300 520 Q285 330 440 250 Q580 190 690 280 Q745 340 732 420 Q722 470 660 482 L560 492 Q520 540 440 560 Q350 572 300 520 Z';
const CEREB = 'M340 555 Q390 540 440 560 Q460 600 420 625 Q370 635 345 605 Z';
const STEM = 'M480 495 Q520 500 528 540 L520 720 L480 720 L478 560 Q470 520 480 495 Z';
const EYE = {x: 728, y: 420};
const EAR = {x: 470, y: 592};
const HUB = {x: 500, y: 510};
const P_EYE = `M${EYE.x - 20} ${EYE.y} Q600 430 520 450 Q470 470 ${HUB.x} ${HUB.y}`;
const P_EAR = `M${EAR.x} ${EAR.y} Q478 560 ${HUB.x} ${HUB.y}`;
const Flow: React.FC<{d: string; color: string; p: number; f: number; w?: number}> = ({d, color, p, f, w = 14}) => (
  <g>
    <path d={d} stroke={color} strokeOpacity={0.25} strokeWidth={w} fill="none" strokeLinecap="round" />
    <path d={d} pathLength={1} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={`${p} 1`} style={{filter: `drop-shadow(0 0 10px ${color})`}} />
    {p > 0.98 ? <path d={d} pathLength={1} stroke="#fff" strokeWidth={w * 0.45} fill="none" strokeDasharray="0.06 0.14" strokeDashoffset={-f * 0.02} /> : null}
  </g>
);
const XHead: React.FC<{f: number; slosh: number; shift: number; eyeP: number; earP: number; eyeCol: string; earCol: string; clash?: number; merge?: number; tint?: number}> = ({f, slosh, shift, eyeP, earP, eyeCol, earCol, clash = 0, merge = 0, tint = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <path d={HEAD} fill={`rgba(${Math.round(200 - tint * 60)},${Math.round(230)},${Math.round(255 - tint * 120)},0.16)`} stroke={C.cyan} strokeWidth={6} />
    <path d={BRAIN} fill="rgba(255,180,220,0.22)" stroke="#ffb3d9" strokeWidth={4} />
    <path d={CEREB} fill="rgba(255,180,220,0.3)" stroke="#ffb3d9" strokeWidth={3} />
    <path d={STEM} fill="rgba(255,180,220,0.3)" stroke="#ffb3d9" strokeWidth={3} />
    {/* eye */}
    <ellipse cx={EYE.x} cy={EYE.y} rx={34} ry={26} fill="#fff" stroke={C.cyan} strokeWidth={4} />
    <circle cx={EYE.x + 14} cy={EYE.y + 8} r={12} fill="#1b2a44" />
    <g transform={`translate(${EAR.x - 70} ${EAR.y - 74}) scale(0.35)`}><Labyrinth f={f} slosh={slosh} shift={shift} color={earCol} /></g>
    <Flow d={P_EYE} color={eyeCol} p={eyeP} f={f} />
    <Flow d={P_EAR} color={earCol} p={earP} f={f} />
    {clash > 0 ? (
      <g transform={`translate(${HUB.x} ${HUB.y}) scale(${0.6 + clash * 0.7}) rotate(${f * 6})`} opacity={clash}>
        {Array.from({length: 10}).map((_, i) => (
          <path key={i} d={`M0 0 L${Math.cos((i / 10) * 6.283) * 70} ${Math.sin((i / 10) * 6.283) * 70}`} stroke={i % 2 ? C.coral : C.cyan} strokeWidth={8} strokeLinecap="round" />
        ))}
        <circle r={22} fill="#fff" />
      </g>
    ) : null}
    {merge > 0 ? <circle cx={HUB.x} cy={HUB.y} r={30 + merge * 18} fill={C.mint} opacity={0.35 + 0.5 * merge} style={{filter: `drop-shadow(0 0 20px ${C.mint})`}} /> : null}
  </svg>
);

/* ---------- car interior + passenger ---------- */
const Phone: React.FC<{x: number; y: number; rot?: number; o?: number; big?: number}> = ({x, y, rot = -12, o = 1, big = 1}) => (
  <div style={{position: 'absolute', left: x - 95 * big, top: y - 160 * big, width: 190 * big, height: 320 * big, borderRadius: 30 * big, background: '#111827', border: `${6 * big}px solid #2b3550`, rotate: `${rot}deg`, opacity: o, boxShadow: `0 0 ${40 * big}px rgba(56,225,255,0.55)`}}>
    <div style={{position: 'absolute', left: 14 * big, right: 14 * big, top: 22 * big, bottom: 22 * big, borderRadius: 14 * big, background: '#e9fbff', padding: 10 * big}}>
      {[0.9, 0.7, 0.95, 0.6, 0.85, 0.75, 0.9, 0.5].map((w, i) => (
        <div key={i} style={{height: 11 * big, width: `${w * 100}%`, background: i === 0 ? C.cyan : '#9aa9c4', borderRadius: 6, marginBottom: 12 * big}} />
      ))}
    </div>
  </div>
);
const Hands: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = -12}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={-96} cy={70} rx={40} ry={52} fill={C.skin} />
      <ellipse cx={96} cy={70} rx={40} ry={52} fill={C.skin} />
    </g>
  </svg>
);
/* The back-seat passenger in 3/4, facing the viewer's right (direction of travel). */
const Passenger: React.FC<{f: number; x?: number; y?: number; size?: number; expr: Expression; to?: Expression; t?: number; gaze: [number, number]; tilt?: number; pale?: number; sweat?: number; phoneUp?: number}> = ({f, x = 520, y = 960, size = 560, expr, to, t = 0, gaze, tilt = 0, pale = 0, sweat, phoneUp = 0}) => {
  const skin = pale > 0 ? mixHex(C.skin, '#b9c9a0', pale) : C.skin;
  const py = y + size * 0.82 + phoneUp * 200;
  return (
    <>
      <Face x={x} y={y} size={size} skin={skin} hair="short" hairColor="#2a1c14" rim={C.cyan} rimSide={1} shade={0.35} shirt={C.shirt}
        expression={expr} to={to} t={t} gaze={gaze} yaw={0.42} tilt={tilt} params={sweat !== undefined ? {sweat} : undefined} seed={3} />
      {phoneUp < 1 ? (
        <>
          <Phone x={x + size * 0.36} y={py} o={1 - phoneUp} />
          <Hands x={x + size * 0.36} y={py} />
        </>
      ) : null}
    </>
  );
};
const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
/* Back-seat interior: window (with the road) behind the head, seat, door; sway = body roll in degrees. */
const Interior: React.FC<{f: number; speed?: number; sway: number; children?: React.ReactNode}> = ({f, speed = 1, sway, children}) => (
  <AbsoluteFill style={{background: '#2b3150'}}>
    <div style={{position: 'absolute', left: -120, top: -60, width: W + 240, height: H + 120, rotate: `${sway}deg`, transformOrigin: '50% 80%'}}>
      <div style={{position: 'absolute', left: 60, top: 180, width: W + 120, height: 860, borderRadius: '90px 160px 40px 40px', overflow: 'hidden', border: '22px solid #1b2036', boxShadow: 'inset 0 0 60px rgba(0,0,0,0.35)'}}>
        <Road f={f} speed={speed} w={W + 120} h={860} sway={-sway * 0.6} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 35%)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1020, width: W + 240, height: 1100, background: `linear-gradient(180deg, ${C.door} 0%, ${C.seatD} 100%)`}} />
      <div style={{position: 'absolute', left: 80, top: 760, width: 640, height: 1300, borderRadius: 120, background: `linear-gradient(90deg, ${C.seatD}, ${C.seat})`, boxShadow: '0 0 60px rgba(0,0,0,0.5)'}} />
    </div>
    {children}
  </AbsoluteFill>
);
/* x-ray lens at the passenger's ear */
const Lens: React.FC<{f: number; x: number; y: number; r: number; slosh: number; shift: number; color?: string; o?: number}> = ({f, x, y, r, slosh, shift, color = C.coral, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', overflow: 'hidden', opacity: o, border: `8px solid ${color}`, boxShadow: `0 0 40px ${color}, inset 0 0 40px rgba(0,0,0,0.6)`, background: 'radial-gradient(circle, #123a52 0%, #071826 100%)'}}>
    <svg width={r * 2} height={r * 2} viewBox="-20 -20 440 440"><Labyrinth f={f} slosh={slosh} shift={shift} color={color} /></svg>
  </div>
);
/* the car's motion through the video: sway (deg) and the ear's response */
const carMotion = (f: number) => {
  const sway = 2.6 * Math.sin(f / 11) + 1.2 * Math.sin(f / 4.3);
  return {sway, slosh: Math.max(-1, Math.min(1, Math.sin((f - 5) / 11) * 0.9)), shift: Math.sin((f - 3) / 6.5) * 0.8};
};

/* ---------- scenes ---------- */
const HEADX = 470, HEADY = 930, HEADS = 600;
const EARX = HEADX - HEADS * 0.38, EARY = HEADY + HEADS * 0.02;
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = carMotion(f + 6);
  const ears = wf('hook', 'ears');
  const pulse = 1 + 0.08 * Math.max(0, Math.sin((f - ears) / 3)) * S(f, ears, ears + 4) * (1 - S(f, ears + 20, ears + 30));
  return (
    <Hit f={f} at={0} amp={10} zoom={0.05}>
      <Interior f={f + 20} speed={1.3} sway={m.sway}>
        <Passenger f={f} x={HEADX} y={HEADY} size={HEADS} expr="worry" to="dizzy" t={S(f, ears, ears + 30) * 0.5} gaze={[0.55, 0.85]} tilt={-m.sway * 1.6} />
        <div style={{scale: String(pulse), position: 'absolute', inset: 0, transformOrigin: `${EARX}px ${EARY}px`}}>
          <Lens f={f} x={EARX} y={EARY} r={170} slosh={m.slosh * (1 + S(f, ears, ears + 8) * 0.3)} shift={m.shift} />
        </div>
        <Tag y={EARY + 190} color={C.coral} text="MOVING" o={S(f, ears + 2, ears + 8)} size={60} x={EARX - 130} />
        <Tag y={1080} color={C.cyan} text="STILL" o={S(f, wf('hook', 'still.') - 2, wf('hook', 'still.') + 4)} size={60} x={HEADX + 130} />
      </Interior>
      <HookTitle words={['EYES', 'STILL', 'EARS', 'MOVING']} f={f} at={0} y={120} size={120} accent={C.lime} accentWords={[3]} />
    </Hit>
  );
};
const Sense: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const turn = wf('sense', 'turn,'), brake = wf('sense', 'brake'), bump = wf('sense', 'bump'), crys = wf('sense', 'crystals'), ears = wf('sense', 'ears.');
  /* camera: lens at the ear grows to fill the frame (person → organ) */
  const grow = S(f, 0, 16);
  const r = lerp(f, [0, 16], [170, 470]);
  const lx = lerp(f, [0, 16], [EARX, 540]), ly = lerp(f, [0, 16], [EARY, 900]);
  /* motion events: turn → fluid lags (slosh), brake → crystals slide forward, bump → pad jolts */
  const slosh = f < brake - 2 ? Math.sin(S(f, turn - 4, turn + 10) * Math.PI) * 1.0 * (f > turn - 4 ? 1 : 0.2) : 0.15 * Math.sin(f / 5);
  const shift = f < brake - 2 ? 0 : Math.sin(S(f, brake - 2, brake + 14) * Math.PI) * 1.0 + (f > bump ? -0.5 * Math.sin(S(f, bump, bump + 10) * Math.PI) : 0);
  const jolt = f > bump ? -Math.sin(S(f, bump, bump + 8) * Math.PI) * 30 : 0;
  const m = carMotion(f + 150);
  const ev = f < brake - 2 ? 'TURN' : f < bump ? 'BRAKE' : 'BUMP';
  const evAt = ev === 'TURN' ? turn : ev === 'BRAKE' ? brake : bump;
  return (
    <AbsoluteFill>
      <Interior f={f + 140} speed={1.3} sway={m.sway * (1 - grow)}>
        <Passenger f={f} x={HEADX} y={HEADY} size={HEADS} expr="worry" gaze={[0.55, 0.85]} tilt={-m.sway * 1.6} />
      </Interior>
      <div style={{position: 'absolute', inset: 0, background: C.navy, opacity: grow * 0.85}} />
      <div style={{position: 'absolute', inset: 0, translate: `0 ${jolt}px`}}>
        <Lens f={f} x={lx} y={ly} r={r} slosh={slosh} shift={shift} />
      </div>
      {/* the car event driving the ear, as a small top-down icon (car heads right) */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: grow}}>
        <g transform={`translate(540 ${1470}) rotate(${ev === 'TURN' ? -25 * Math.sin(S(f, turn - 4, turn + 12) * Math.PI) : 0})`}>
          <rect x={-90} y={-44} width={180} height={88} rx={30} fill={C.lime} stroke="#000" strokeWidth={5} transform={ev === 'BRAKE' ? `translate(${-Math.sin(S(f, brake, brake + 10) * Math.PI) * 12} 0)` : undefined} />
          <rect x={20} y={-34} width={46} height={68} rx={10} fill="#1b2036" />
          <path d="M100 0 L140 0" stroke="#fff" strokeWidth={8} strokeLinecap="round" markerEnd="" />
        </g>
      </svg>
      <Stamp f={f} at={evAt} text={ev} color={C.lime} y={190} size={110} />
      <Tag y={1585} color={C.mint} text="MOTION SENSORS" o={S(f, ears - 2, ears + 4)} size={58} />
      <Flash f={f} at={brake} color={C.lime} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};
/* eyes: hard cut to the eye + phone: the screen is still while the world streams past */
const Eyes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const locked = wf('eyes', 'locked'), screen = wf('eyes', 'screen'), still = wf('eyes', 'moving');
  const cam = camAt(f, [[0, {fx: 620, fy: 1120, s: 1.9}], [screen, {fx: 650, fy: 1250, s: 1.6}], [still + 6, {fx: 540, fy: 1050, s: 1.15}]]);
  const m = carMotion(f + 300);
  return (
    <AbsoluteFill>
      <Focus {...cam}>
        <Interior f={f + 300} speed={1.6} sway={m.sway}>
          <Passenger f={f} x={HEADX} y={HEADY} size={HEADS} expr="worry" to="sad" t={S(f, still, still + 20) * 0.4} gaze={[0.55, 0.9]} tilt={-m.sway * 1.6} />
          {/* sight line from the eye to the screen */}
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M${HEADX + HEADS * 0.2} ${HEADY - HEADS * 0.02} L${HEADX + HEADS * 0.36} ${HEADY + HEADS * 0.76}`} stroke={C.cyan} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" opacity={S(f, locked - 2, locked + 6)} />
          </svg>
        </Interior>
      </Focus>
      <Tag y={230} color={C.cyan} text="SCREEN: STILL" o={S(f, screen, screen + 6)} size={66} />
      <Stamp f={f} at={still} text="NOT MOVING" color={C.cyan} y={1420} size={96} />
    </AbsoluteFill>
  );
};
/* clash (signature): transparent profile head, two reports race to the brain and collide */
const Clash: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const two = wf('clash', 'two'), cant = wf('clash', "can't"), tru = wf('clash', 'true.');
  const m = carMotion(f + 420);
  const cam = camAt(f, [[0, {fx: 540, fy: 600, s: 1.2}], [two, {fx: 520, fy: 560, s: 1.35}], [cant + 10, {fx: 500, fy: 520, s: 1.6}]]);
  const eyeP = S(f, 4, two + 6), earP = S(f, 8, two + 10);
  const clash = S(f, cant - 2, cant + 6);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, #1d3550 0%, ${C.navy} 75%)`}}>
      <Hit f={f} at={Math.round(cant)} amp={14} zoom={0.04}>
        <Focus {...cam} cy={880}>
          <XHead f={f} slosh={m.slosh} shift={m.shift} eyeP={eyeP} earP={earP} eyeCol={C.cyan} earCol={C.coral} clash={clash} />
          <div style={{position: 'absolute', left: 520, top: 420}}><Phone x={300} y={170} rot={-20} big={0.55} /></div>
        </Focus>
      </Hit>
      <Tag y={1290} color={C.cyan} text="EYES: STILL" o={S(f, 4, 10)} size={58} />
      <Tag y={1420} color={C.coral} text="EARS: MOVING" o={S(f, 10, 16)} size={58} />
      <Stamp f={f} at={tru} text="≠" color={C.lime} y={140} size={200} />
      <Flash f={f} at={cant} color="#ffffff" peak={0.35} dur={6} />
    </AbsoluteFill>
  );
};
/* reveal: the brain's alarm → CARSICK; hedge tag */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sci = wf('reveal', 'scientists'), clash = wf('reveal', 'clash'), sick = wf('reveal', 'carsick.');
  const m = carMotion(f + 520);
  const cam = camAt(f, [[0, {fx: 500, fy: 520, s: 1.6}], [sick - 6, {fx: 540, fy: 640, s: 1.05}]]);
  const alarm = 0.5 + 0.5 * Math.sin(f / 2.5);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, #2a3a1d 0%, ${C.navy} 75%)`}}>
      <Focus {...cam} cy={880}>
        <XHead f={f} slosh={m.slosh} shift={m.shift} eyeP={1} earP={1} eyeCol={C.cyan} earCol={C.coral} clash={1 - S(f, sick - 4, sick + 10) * 0.6} tint={S(f, clash, sick)} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={HUB.x} cy={HUB.y} r={60 + ((f * 6 + i * 60) % 180)} stroke={C.lime} strokeWidth={6} fill="none" opacity={S(f, clash, clash + 6) * (1 - ((f * 6 + i * 60) % 180) / 180)} />
          ))}
        </svg>
      </Focus>
      <Tag y={230} color={C.mint} text="SCIENTISTS THINK" o={S(f, sci, sci + 6) * (1 - S(f, sick - 4, sick))} size={56} />
      <Stamp f={f} at={sick} text="CARSICK" color={C.lime} y={200} size={140} />
      <div style={{position: 'absolute', inset: 0, background: C.lime, opacity: S(f, sick, sick + 3) * (1 - S(f, sick + 3, sick + 12)) * 0.25 * alarm}} />
    </AbsoluteFill>
  );
};
/* sick: close on the passenger's face: cold sweat, pale skin, a rising wave of nausea */
const Sick: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sweat = wf('sick', 'sweat,'), pale = wf('sick', 'pale'), wave = wf('sick', 'wave'), naus = wf('sick', 'nausea.');
  const m = carMotion(f + 640);
  const cam = camAt(f, [[0, {fx: HEADX + 40, fy: HEADY + 40, s: 1.55}], [wave - 6, {fx: HEADX + 40, fy: HEADY + 200, s: 1.25}], [d, {fx: HEADX + 40, fy: HEADY + 120, s: 1.35}]]);
  const rise = S(f, wave - 6, naus + 14);
  const lab = f < pale ? ['COLD SWEAT', sweat] : f < wave ? ['PALE SKIN', pale] : ['NAUSEA', wave];
  return (
    <AbsoluteFill>
      <Focus {...cam}>
        <Interior f={f + 640} speed={1.3} sway={m.sway}>
          <Passenger f={f} x={HEADX} y={HEADY} size={HEADS} expr="worry" to="pain" t={S(f, wave, naus + 10) * 0.7} gaze={[0.2, 0.4]} tilt={-m.sway * 1.6} pale={S(f, pale - 2, pale + 14) * 0.75} sweat={S(f, sweat - 4, sweat + 8)} />
          {/* the nausea wave: a glowing lime tide rising from the stomach up to the throat */}
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <linearGradient id="nz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.lime} stopOpacity={0.9} /><stop offset="0.35" stopColor={C.lime} stopOpacity={0.35} /><stop offset="1" stopColor={C.lime} stopOpacity={0} /></linearGradient>
              <filter id="nzb"><feGaussianBlur stdDeviation="10" /></filter>
            </defs>
            {rise > 0 ? (() => {
              const top = 1880 - rise * 640;
              const x0 = HEADX + 60;
              return (
                <g filter="url(#nzb)">
                  <path d={`M${x0 - 170} ${top + 40} Q${x0 - 60} ${top - 10 + 16 * Math.sin(f / 3)} ${x0} ${top + 20} Q${x0 + 60} ${top + 50 - 16 * Math.sin(f / 3)} ${x0 + 170} ${top + 30} L${x0 + 140} 1900 L${x0 - 140} 1900 Z`} fill="url(#nz)" />
                </g>
              );
            })() : null}
            {rise > 0 ? [0, 1, 2].map((i) => {
              const yy = 1880 - ((f * 14 + i * 160) % 700) * rise;
              return <circle key={i} cx={HEADX + 60 + 40 * Math.sin(f / 5 + i)} cy={yy} r={14} fill={C.lime} opacity={0.6 * rise} />;
            }) : null}
          </svg>
        </Interior>
      </Focus>
      <Tag y={230} color={lab[0] === 'NAUSEA' ? C.lime : lab[0] === 'PALE SKIN' ? C.lilac : C.cyan} text={lab[0] as string} o={S(f, (lab[1] as number) - 2, (lab[1] as number) + 4)} size={70} />
    </AbsoluteFill>
  );
};
/* driver: whip to the front seat; calm face, eyes on the road, hands on the wheel */
const Driver: React.FC<{d: number; answer?: boolean}> = ({d, answer = false}) => {
  const f = useCurrentFrame();
  const steer = answer ? wf('answer', 'steer') : 1e9, coming = answer ? wf('answer', 'coming.') : 1e9, sees = answer ? wf('answer', 'sees') : 1e9;
  const gf = f + (answer ? 80 : 0);
  const wheel = answer ? -40 * Math.sin(S(f, steer - 4, steer + 24) * Math.PI) : 6 * Math.sin(gf / 12);
  const curve = answer ? S(f, steer - 10, steer + 20) : 0;
  const pred = answer ? S(f, sees - 4, coming + 4) : 0;
  const q = answer ? 0 : S(f, wf('driver', 'driver') - 4, wf('driver', 'driver') + 4);
  return (
    <AbsoluteFill style={{background: '#2b3150'}}>
      {/* windshield view ahead: road curving (car heads into the frame's right) */}
      <div style={{position: 'absolute', left: 0, top: 120, width: W, height: 1000, overflow: 'hidden', borderRadius: '0 0 60px 60px'}}>
        <svg width={W} height={1000}>
          <defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.sky1} /><stop offset="1" stopColor={C.sky2} /></linearGradient></defs>
          <rect width={W} height={1000} fill="url(#sky2)" />
          <rect y={520} width={W} height={480} fill={C.lime} />
          <path d={`M${420} 1000 Q${540 + curve * 60} 700 ${560 + curve * 300} 520 L${600 + curve * 300} 520 Q${620 + curve * 80} 700 ${1000} 1000 Z`} fill={C.road} />
          {[0, 1, 2, 3].map((i) => {
            const t = ((gf * 0.05 + i * 0.25) % 1);
            const y = 540 + t * t * 460;
            return <rect key={i} x={560 + curve * 250 * (1 - t) + 20 * t - 6 - t * 10} y={y} width={12 + t * 20} height={14 + t * 50} fill="#fff" />;
          })}
          {pred > 0 ? <path d={`M700 980 Q${600 + curve * 80} 760 ${580 + curve * 300} 540`} stroke={C.mint} strokeWidth={14} strokeDasharray="30 24" fill="none" pathLength={1} strokeDashoffset={0} opacity={pred} style={{filter: `drop-shadow(0 0 12px ${C.mint})`}} /> : null}
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1080, width: W, height: 900, background: 'linear-gradient(180deg, #1d2238, #121526)'}} />
      <Face x={330} y={860} size={520} skin="#a8714b" hair="curly" hairColor="#1a120c" rim={C.mint} rimSide={1} shade={0.3} shirt={C.drvShirt}
        expression="calm" to={answer ? 'determined' : 'calm'} t={answer ? 0.4 : 0} gaze={[0.8, -0.2]} yaw={0.55} tilt={answer ? wheel * -0.08 : 0} seed={7} />
      {/* steering wheel (turns on "steer") */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(560 1380) rotate(${wheel})`}>
          <circle r={230} stroke="#0e1120" strokeWidth={46} fill="none" />
          <circle r={230} stroke="#3a4266" strokeWidth={10} fill="none" />
          <path d="M-220 0 L220 0 M0 0 L0 220" stroke="#0e1120" strokeWidth={40} />
          <circle r={60} fill="#1b2036" stroke={C.mint} strokeWidth={6} />
          <ellipse cx={-220} cy={-30} rx={46} ry={58} fill="#a8714b" />
          <ellipse cx={220} cy={-30} rx={46} ry={58} fill="#a8714b" />
        </g>
      </svg>
      {answer ? (
        <>
          <Tag y={230} color={C.mint} text="SEES IT COMING" o={S(f, sees - 2, sees + 6)} size={66} />
          <Tag y={1100} color={C.mint} text="EYES + EARS AGREE" o={S(f, coming, coming + 8)} size={54} />
        </>
      ) : (
        <Stamp f={f} at={wf('driver', 'driver') - 2} text="THE DRIVER?" color={C.lime} y={230} size={110} />
      )}
      <div style={{position: 'absolute', inset: 0, opacity: q * 0}} />
    </AbsoluteFill>
  );
};
const DriverQ: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  /* whip in from the back seat */
  const off = (1 - S(f, 0, 8)) * 900;
  return <div style={{position: 'absolute', inset: 0, translate: `${off}px 0`, filter: f < 8 ? `blur(${(8 - f) * 2}px)` : undefined}}><Driver d={d} /></div>;
};
const Answer: React.FC<{d: number}> = ({d}) => <Driver d={d} answer />;
/* payoff: back to the passenger, the phone goes down, eyes out at the horizon; the two reports merge (mint) */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const up = wf('payoff', 'up,'), hor = wf('payoff', 'horizon.'), eyes = wf('payoff', 'eyes'), feel = wf('payoff', 'feel.');
  const m = carMotion(f + 900);
  const look = S(f, up - 4, up + 10);
  const agree = S(f, eyes, feel);
  const cam = camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [hor, {fx: 640, fy: 760, s: 1.18}], [feel, {fx: 560, fy: 900, s: 1.02}]]);
  return (
    <AbsoluteFill>
      <Focus {...cam}>
        <Interior f={f + 900} speed={1.3} sway={m.sway}>
          <Passenger f={f} x={HEADX} y={HEADY} size={HEADS} expr="worry" to="relief" t={agree} gaze={[lerp(f, [up - 4, up + 10], [0.55, 0.95]), lerp(f, [up - 4, up + 10], [0.85, -0.45])]} tilt={-m.sway * 1.6 * (1 - agree * 0.6)} pale={0.5 * (1 - agree)} phoneUp={look} />
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            {/* horizon glow in the window + sight line to it */}
            <path d={`M-100 ${180 + 860 * 0.55 - 60} L1300 ${180 + 860 * 0.55 - 60}`} stroke={C.mint} strokeWidth={10} opacity={S(f, hor - 6, hor + 4)} style={{filter: `drop-shadow(0 0 14px ${C.mint})`}} />
            <path d={`M${HEADX + HEADS * 0.2} ${HEADY - HEADS * 0.04} L1000 ${180 + 860 * 0.55 - 60}`} stroke={C.mint} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" opacity={S(f, hor - 2, hor + 6)} />
          </svg>
          <Lens f={f} x={EARX} y={EARY} r={150} slosh={m.slosh} shift={m.shift} color={agree > 0.5 ? C.mint : C.coral} o={S(f, eyes - 6, eyes + 2)} />
        </Interior>
      </Focus>
      <Tag y={1290} color={C.mint} text="HORIZON" o={S(f, hor - 2, hor + 6) * (1 - S(f, eyes - 4, eyes))} size={70} />
      <Tag y={1290} color={C.mint} text="EYES = EARS" o={S(f, feel - 6, feel + 4)} size={70} />
      <Care o={S(f, up + 6, up + 18)} />
    </AbsoluteFill>
  );
};
/* loop: frame-0 framing again */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = carMotion(f + 6 - 60);
  const still = wf('loop', 'still.'), knew = wf('loop', 'knew');
  return (
    <AbsoluteFill>
      <Interior f={f + 20 - 60} speed={1.3} sway={m.sway}>
        <Passenger f={f} x={HEADX} y={HEADY} size={HEADS} expr="worry" gaze={[0.55, 0.85]} tilt={-m.sway * 1.6} />
        <Lens f={f} x={EARX} y={EARY} r={170} slosh={m.slosh} shift={m.shift} o={S(f, 0, 4)} />
        <Tag y={1080} color={C.cyan} text="STILL" o={S(f, still - 2, still + 4)} size={60} x={HEADX + 130} />
      </Interior>
      <Footer o={S(f, knew, knew + 10)} />
    </AbsoluteFill>
  );
};

const XF: Record<string, number> = {sense: 0, eyes: 0, clash: 4, reveal: 0, sick: 0, driver: 0, answer: 0, payoff: 0, loop: 0};
const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, sense: Sense, eyes: Eyes, clash: Clash, reveal: Reveal, sick: Sick, driver: DriverQ, answer: Answer, payoff: Payoff, loop: Loop};
const Seq: React.FC<{timing: Timing}> = ({timing: tm}) => {
  const sc = tm.scenes;
  return (
    <>
      {sc.map((s, i) => {
        const from = i === 0 ? 0 : Math.round(Math.max(0, s.start - 0.12) * FPS);
        const nxt = i === sc.length - 1 ? null : sc[i + 1];
        const to = nxt ? Math.round(Math.max(0, nxt.start - 0.12) * FPS) + (XF[nxt.id] ?? 0) : Math.ceil(tm.duration * FPS) + 1;
        const Cmp = MAP[s.id];
        const d = to - from;
        return (
          <Sequence key={s.id} from={from} durationInFrames={d} name={s.id}>
            <Fade xf={i === 0 ? 0 : XF[s.id] ?? 0}>{Cmp ? <Cmp d={d} /> : null}</Fade>
          </Sequence>
        );
      })}
    </>
  );
};
const Fade: React.FC<{xf: number; children: React.ReactNode}> = ({xf, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: xf ? interpolate(f, [0, xf], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const TAIL = 0.9;
export const CarSickVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Seq timing={{...timing, duration: timing.duration + TAIL}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#e2f8ff" maxWords={3}
      emph={['still.', 'moving.', 'turn,', 'brake', 'bump', 'fluid', 'crystals', 'screen', "isn't", 'two', "can't", 'clash', 'carsick.', 'sweat,', 'pale', 'nausea.', 'driver', 'steer', 'coming.', 'horizon.', 'motion', 'better.']} emphColor={C.lime}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #041b2b'}} />
    <Grain opacity={0.03} />
    <Vignette strength={0.12} />
  </AbsoluteFill>
);
export const carSickFrames = Math.ceil((timing.duration + TAIL) * FPS);
