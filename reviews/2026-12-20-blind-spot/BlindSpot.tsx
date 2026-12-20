import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderBlindSpot_scenes.json';

/* WonderSynapse 20 Dec 2026 — "Your eye's blind spot" (optic disc: ganglion-cell axons exit the eye, no photoreceptors there;
   other eye covers it and the brain fills it in). All story scenes new; Focus camera / Tag / Stamp / Doctor follow the BrainFreeze kit pattern.
   HOOKTEST cutaway (even date): frame 0 = top-down cutaway of the RIGHT eye, light rays landing on the retina, the ray on the optic disc lights nothing.
   Key colour: clinical lilac-white with coral + cyan (new vs 18 Dec pale teal, 19 Dec warm cream). Disc drawn on the nasal side (screen left for a right eye seen from above). */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', navy: '#16243f', cyan: '#1fb8e0', cyanHi: '#38e1ff', coral: '#ff5d5d', mint: '#22c98e', lilac: '#efeaff', nerve: '#f2c66b', retina: '#ff9e8f', skin: '#d9a47c'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- backgrounds + HUD ---------- */
const LightBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #ffffff 0%, #f1edff 45%, #cfc6f2 100%)'}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.16}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.4) % 72)} x2={W} y2={i * 72 + ((f * 0.4) % 72)} stroke="#6a5acd" strokeWidth={1.5} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#6a5acd" strokeWidth={1.5} />)}
    </svg>
  </AbsoluteFill>
);
type CamT = {fx: number; fy: number; s: number};
const Focus: React.FC<CamT & {children: React.ReactNode; cx?: number; cy?: number}> = ({fx, fy, s, cx = 540, cy = 900, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const camAt = (f: number, keys: [number, CamT][]): CamT => {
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
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(11,20,40,0.9)', boxShadow: `0 0 22px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 120, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 5, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 26px ${color}, 0 6px 0 #0b1428`, WebkitTextStroke: '3px #0b1428'}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 96, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 50, lineHeight: 1.2, color: '#e8fbff', padding: '16px 16px', borderRadius: 18, background: 'rgba(11,20,40,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Changes in your vision?<br /><span style={{color: '#ff8a8a'}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1836, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#3b2f86', letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- EYE: top-down section of the RIGHT eye, cornea up; nose side = screen left ---------- */
const EX = 540, EY = 1000, R = 410;
const DISC = 112; // degrees (90 = straight back = fovea); >90 = screen left = nasal for a right eye
const P = (deg: number, r: number): [number, number] => [EX + r * Math.cos((deg * Math.PI) / 180), EY + r * Math.sin((deg * Math.PI) / 180)];
const PUPIL: [number, number] = [EX, EY - R + 70];
const RECEPT = (() => {
  const a: number[] = [];
  for (let d = 24; d <= 156; d += 3.2) if (Math.abs(d - DISC) > 4.2) a.push(d);
  return a;
})();
const NERVE_PATH = (() => {
  const [x0, y0] = P(DISC, R - 6), [x1, y1] = P(DISC, R + 110);
  return `M${x0} ${y0} L${x1} ${y1} C${x1 - 40} ${y1 + 120} ${170} ${1690} ${40} ${2000}`;
})();
/* one wire: receptor -> inner surface -> along the arc -> dives out through the disc */
const wirePath = (a: number, i: number) => {
  const ro = R - 52 - (i % 5) * 5; // inner (vitreous-side) layer
  const [ax, ay] = P(a, R - 26), [bx, by] = P(a, ro), [cx, cy] = P(DISC + (a < DISC ? -1.2 : 1.2), ro), [dx, dy] = P(DISC + (a < DISC ? -0.6 : 0.6), R + 60);
  const sweep = a < DISC ? 1 : 0;
  return `M${ax} ${ay} L${bx} ${by} A${ro} ${ro} 0 0 ${sweep} ${cx} ${cy} L${dx} ${dy}`;
};
const wireLen = (a: number) => Math.abs(a - DISC) * (Math.PI / 180) * (R - 60) + 140;

type EyeProps = {f: number; rays?: number; lit?: number; wires?: number; pulse?: number; nerve?: number; discGlow?: number; discRay?: number; dim?: number};
/* rays 0..1 = fan of rays drawn; lit 0..1 = receptors lit; wires 0..1 = wire growth; pulse = signal pulses on; nerve 0..1 = cable drawn; discRay 0..1 = the ray aimed at the disc */
const Eye: React.FC<EyeProps> = ({f, rays = 1, lit = 1, wires = 0, pulse = 0, nerve = 1, discGlow = 0, discRay = 1, dim = 0}) => {
  const fan = RECEPT.filter((_, i) => i % 3 === 1);
  const [dx, dy] = P(DISC, R - 18);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id="eyeFill" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#ffffff" /><stop offset="80%" stopColor="#eef7ff" /><stop offset="100%" stopColor="#f9dfe6" /></radialGradient>
        <filter id="gl"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      {/* optic nerve sheath (behind the globe) */}
      <path d={NERVE_PATH} fill="none" stroke="#0b1428" strokeWidth={118} strokeLinecap="round" strokeDasharray="1800" strokeDashoffset={1800 * (1 - nerve)} />
      <path d={NERVE_PATH} fill="none" stroke={C.nerve} strokeWidth={104} strokeLinecap="round" strokeDasharray="1800" strokeDashoffset={1800 * (1 - nerve)} />
      {[-30, -15, 0, 15, 30].map((o) => <path key={o} d={NERVE_PATH} transform={`translate(${o * 0.9} ${o * 0.35})`} fill="none" stroke={C.cyan} strokeWidth={5} opacity={0.75 * nerve} strokeDasharray="1800" strokeDashoffset={1800 * (1 - nerve)} />)}
      {/* globe */}
      <circle cx={EX} cy={EY} r={R} fill="url(#eyeFill)" stroke="#0b1428" strokeWidth={12} />
      {/* choroid + retina band on the back half */}
      <path d={`M${P(18, R - 8).join(' ')} A${R - 8} ${R - 8} 0 0 1 ${P(162, R - 8).join(' ')}`} fill="none" stroke="#e0a1b8" strokeWidth={10} />
      <path d={`M${P(20, R - 24).join(' ')} A${R - 24} ${R - 24} 0 0 1 ${P(160, R - 24).join(' ')}`} fill="none" stroke={C.retina} strokeWidth={22} opacity={0.55} />
      {/* receptors */}
      {RECEPT.map((a, i) => {
        const [x0, y0] = P(a, R - 12), [x1, y1] = P(a, R - 36);
        const on = lit * (0.55 + 0.45 * Math.sin(f / 5 + i));
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={on > 0.05 ? C.cyanHi : '#b06a7a'} strokeOpacity={0.45 + 0.55 * Math.min(1, on)} strokeWidth={7} strokeLinecap="round" />;
      })}
      {/* disc: the gap in the receptor row */}
      <circle cx={dx} cy={dy} r={30 + 8 * discGlow} fill="none" stroke={C.coral} strokeWidth={6} opacity={0.25 + 0.75 * discGlow} strokeDasharray="10 8" />
      {/* wires (ganglion-cell axons) */}
      {wires > 0 ? RECEPT.map((a, i) => {
        const L = wireLen(a);
        const grow = Math.max(0, Math.min(1, wires * 1.6 - Math.abs(a - DISC) / 60));
        return (
          <g key={'w' + i}>
            <path d={wirePath(a, i)} fill="none" stroke={C.cyan} strokeWidth={4} opacity={0.85} strokeDasharray={`${L * grow} ${L + 20}`} />
            {pulse > 0 ? <path d={wirePath(a, i)} fill="none" stroke="#ffffff" strokeWidth={6} opacity={pulse} strokeDasharray={`14 ${L}`} strokeDashoffset={-((f * 9 + i * 37) % L)} /> : null}
          </g>
        );
      }) : null}
      {/* cornea, iris, lens */}
      <path d={`M${EX - 150} ${EY - R + 60} Q${EX} ${EY - R - 90} ${EX + 150} ${EY - R + 60}`} fill="rgba(56,225,255,0.18)" stroke={C.cyan} strokeWidth={8} />
      <line x1={EX - 175} y1={PUPIL[1]} x2={EX - 52} y2={PUPIL[1]} stroke="#3b6fb6" strokeWidth={16} strokeLinecap="round" />
      <line x1={EX + 52} y1={PUPIL[1]} x2={EX + 175} y2={PUPIL[1]} stroke="#3b6fb6" strokeWidth={16} strokeLinecap="round" />
      <ellipse cx={EX} cy={PUPIL[1] + 48} rx={92} ry={44} fill="rgba(160,230,255,0.75)" stroke="#2a8cc0" strokeWidth={5} />
      {/* rays: enter from above, cross at the pupil, land on the retina */}
      {fan.map((a, i) => {
        const [tx, ty] = P(a, R - 30);
        const sx = PUPIL[0] - (tx - PUPIL[0]) * 0.55, sy = 300;
        const L1 = Math.hypot(PUPIL[0] - sx, PUPIL[1] - sy), L2 = Math.hypot(tx - PUPIL[0], ty - PUPIL[1]);
        const k = Math.max(0, Math.min(1, rays * 1.5 - i * 0.03));
        return <path key={'r' + i} d={`M${sx} ${sy} L${PUPIL[0]} ${PUPIL[1]} L${tx} ${ty}`} fill="none" stroke="#ffd84a" strokeWidth={5} opacity={0.75} strokeDasharray={`${(L1 + L2) * k} 3000`} />;
      })}
      {/* the ray that lands on the disc: coral, ends in nothing */}
      {(() => {
        const [tx, ty] = P(DISC, R - 30);
        const sx = PUPIL[0] - (tx - PUPIL[0]) * 0.55, sy = 300;
        const L = Math.hypot(PUPIL[0] - sx, PUPIL[1] - sy) + Math.hypot(tx - PUPIL[0], ty - PUPIL[1]);
        return <path d={`M${sx} ${sy} L${PUPIL[0]} ${PUPIL[1]} L${tx} ${ty}`} fill="none" stroke={C.coral} strokeWidth={9} strokeDasharray={`${L * discRay} 3000`} />;
      })()}
      {discGlow > 0 ? <circle cx={dx} cy={dy} r={60} fill={C.coral} opacity={0.35 * discGlow} filter="url(#gl)" /> : null}
      {dim > 0 ? <rect x={0} y={0} width={W} height={H} fill="#ffffff" opacity={dim} /> : null}
    </svg>
  );
};

/* ===== 1. HOOK — cutaway first: rays land everywhere except the disc ===== */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const land = 26; // disc ray lands ~0.9 s
  const cam = camAt(f, [[0, {fx: 540, fy: 1000, s: 1}], [44, {fx: 540, fy: 1000, s: 1}], [d, {fx: 470, fy: 1220, s: 1.32}]]);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <Hit f={f} at={land} amp={10} zoom={0.04}>
        <Focus {...cam} cx={540} cy={cam.s > 1 ? 1000 : 1000}>
          <Eye f={f} rays={lerp(f, [0, 20], [0.55, 1])} lit={1} discRay={lerp(f, [0, land], [0.55, 1])} discGlow={lerp(f, [land, land + 6], [0, 1]) * (0.75 + 0.25 * Math.sin(f / 3))} nerve={1} />
        </Focus>
      </Hit>
      <Flash f={f} at={land} color={C.coral} peak={0.25} dur={6} />
      <HookTitle words={['BLIND', 'IN', 'ONE', 'SPOT']} f={f} at={0} y={110} size={150} color="#ffffff" accent={C.coral} accentWords={[0]} />
      <Vignette strength={0.18} color="40,30,90" />
    </AbsoluteFill>
  );
};

/* ===== 2–4. THE TEST — targets never move; only the instructions change ===== */
const CROSS: [number, number] = [150, 980], DOT: [number, number] = [930, 980];
const Targets: React.FC<{hole?: number; fill?: number; ring?: number; f: number}> = ({hole = 0, fill = 0, ring = 0, f}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <rect x={CROSS[0] - 62} y={CROSS[1] - 11} width={124} height={22} rx={4} fill="#0b1428" />
    <rect x={CROSS[0] - 11} y={CROSS[1] - 62} width={22} height={124} rx={4} fill="#0b1428" />
    <circle cx={DOT[0]} cy={DOT[1]} r={36} fill={C.coral} opacity={1 - Math.max(hole, fill)} />
    {hole > 0 ? <circle cx={DOT[0]} cy={DOT[1]} r={88} fill="#05070f" opacity={hole * (1 - fill)} /> : null}
    {fill > 0 ? (
      <g opacity={fill}>
        {/* the patch painted with the surrounding background: grid lines continue through it */}
        <circle cx={DOT[0]} cy={DOT[1]} r={88} fill="#f0ecff" />
        {[-72, 0, 72].map((o) => <line key={o} x1={DOT[0] - 88} y1={DOT[1] + o * 0.9 - ((f * 0.4) % 72) + 36} x2={DOT[0] + 88} y2={DOT[1] + o * 0.9 - ((f * 0.4) % 72) + 36} stroke="#6a5acd" strokeOpacity={0.16} strokeWidth={1.5} />)}
      </g>
    ) : null}
    {ring > 0 ? <circle cx={DOT[0]} cy={DOT[1]} r={96} fill="none" stroke={C.coral} strokeWidth={6} strokeDasharray="14 10" opacity={ring} /> : null}
  </svg>
);
const Hand: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <ellipse cx={0} cy={10} rx={78} ry={92} fill={C.skin} stroke="#8a5a3a" strokeWidth={5} />
      {[-48, -16, 16, 46].map((fx2, i) => <rect key={i} x={fx2 - 15} y={-120 + Math.abs(i - 1.5) * 10} width={30} height={90} rx={15} fill={C.skin} stroke="#8a5a3a" strokeWidth={5} />)}
    </g>
  </svg>
);
const Test: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cover = wf('test', 'Cover'), stare = wf('test', 'Stare');
  const k = 300 / 200;
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <Hit f={f} at={0} amp={0} zoom={0.03}><Targets f={f} /></Hit>
      <Face x={540} y={560} size={300} neck={false} hair="short" hairColor="#2b1d12" skin={C.skin} rim={C.cyanHi} expression="calm" to="determined" t={lerp(f, [stare, stare + 8], [0, 1])} gaze={[-0.9, 0.15]} seed={3} />
      <Hand x={540 + 36 * k + 6} y={560 - 6 * k + 10} o={lerp(f, [cover + 2, cover + 8], [0, 1])} />
      <Tag y={290} color={C.coral} text="COVER LEFT EYE" o={lerp(f, [cover, cover + 6], [0, 1])} size={66} />
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [stare, stare + 6], [0, 1])}}>
        <circle cx={CROSS[0]} cy={CROSS[1]} r={96 + 6 * Math.sin(f / 4)} fill="none" stroke={C.cyan} strokeWidth={6} />
      </svg>
      <Tag y={1150} color={C.cyan} text="STARE AT  +" o={lerp(f, [stare, stare + 6], [0, 1])} size={66} />
      <Vignette strength={0.15} color="40,30,90" />
    </AbsoluteFill>
  );
};
const Closer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bring = wf('closer', 'bring');
  // phone icon slides toward the viewer (scales up) beside the instruction; the targets stay fixed
  const s = 0.8 + 0.35 * ((f / 40) % 1);
  return (
    <AbsoluteFill>
      <LightBg f={0} />
      <Targets f={0} />
      <Tag y={290} color={C.coral} text="LEFT EYE COVERED" o={1} size={58} />
      <Tag y={1150} color={C.cyan} text="STARE AT  +" o={1} size={66} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', opacity: lerp(f, [bring, bring + 6], [0, 1])}}>
        <div style={{fontFamily: sora, fontWeight: 800, fontSize: 62, color: '#0b1428', display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{width: 70 * s, height: 120 * s, border: '8px solid #0b1428', borderRadius: 16 * s, background: '#ffffff'}} />
          MOVE CLOSER
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Vanish: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dot = wf('vanish', 'dot');
  return (
    <AbsoluteFill>
      <LightBg f={0} />
      <Targets f={0} />
      <Tag y={290} color={C.coral} text="LEFT EYE COVERED" o={1} size={58} />
      <Tag y={1150} color={C.cyan} text="STARE AT  +" o={1} size={66} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 62, color: '#0b1428'}}>MOVE CLOSER</div>
      <Tag y={700} color={C.coral} text="WHERE'S THE DOT?" o={lerp(f, [dot, dot + 6], [0, 1])} size={62} />
    </AbsoluteFill>
  );
};

/* ===== 5. WIRES — receptors fire, wires grow along the inner surface toward one point ===== */
const Wires: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cells = wf('wires', 'cells'), wired = wf('wires', 'wired');
  const cam = camAt(f, [[0, {fx: 540, fy: 1060, s: 1.05}], [cells, {fx: 560, fy: 1240, s: 1.55}], [d, {fx: 470, fy: 1270, s: 1.7}]]);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <Focus {...cam}>
        <Eye f={f} rays={1} lit={lerp(f, [0, cells], [0.4, 1])} wires={lerp(f, [wired - 18, d], [0, 1])} pulse={lerp(f, [wired, wired + 10], [0, 0.9])} nerve={0.35} discRay={0} />
      </Focus>
      <Tag y={300} color={C.cyan} text="LIGHT-SENSING CELLS" o={lerp(f, [cells, cells + 6], [0, 1]) * lerp(f, [wired - 6, wired], [1, 0])} size={60} />
      <Tag y={300} color={C.cyan} text="EACH SENDS A SIGNAL" o={lerp(f, [wired, wired + 6], [0, 1])} size={60} />
      <Vignette strength={0.15} color="40,30,90" />
    </AbsoluteFill>
  );
};
/* ===== 6. EXIT — all wires bundle and dive out through the disc as the optic nerve ===== */
const Exit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const leave = wf('exit', 'leave'), optic = wf('exit', 'optic');
  const cam = camAt(f, [[0, {fx: 470, fy: 1270, s: 1.7}], [leave, {fx: 420, fy: 1360, s: 1.9}], [d, {fx: 360, fy: 1480, s: 1.45}]]);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <Focus {...cam}>
        <Eye f={f} rays={1} lit={1} wires={1} pulse={0.9} nerve={lerp(f, [leave - 4, optic + 6], [0.35, 1])} discRay={0} discGlow={lerp(f, [leave, leave + 8], [0, 0.6])} />
      </Focus>
      <Tag y={300} color={C.coral} text="ONE EXIT" o={lerp(f, [leave, leave + 6], [0, 1]) * lerp(f, [optic - 6, optic], [1, 0])} size={66} />
      <Tag y={300} color="#c8901a" text="OPTIC NERVE" o={lerp(f, [optic, optic + 6], [0, 1])} size={70} />
      <Vignette strength={0.15} color="40,30,90" />
    </AbsoluteFill>
  );
};
/* ===== 7. REVEAL — no sensors at the exit: the ray lands, nothing lights ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = wf('reveal', 'no'), lands = wf('reveal', 'lands'), never = wf('reveal', 'never');
  const cam = camAt(f, [[0, {fx: 400, fy: 1360, s: 1.6}], [no, {fx: 390, fy: 1370, s: 2.4}], [lands - 4, {fx: 440, fy: 1150, s: 1.25}], [d, {fx: 430, fy: 1180, s: 1.3}]]);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <Hit f={f} at={never} amp={10} zoom={0.05}>
        <Focus {...cam}>
          <Eye f={f} rays={1} lit={1} wires={1} pulse={0.5} nerve={1} discRay={lerp(f, [lands - 6, lands + 12], [0, 1])} discGlow={lerp(f, [no, no + 6], [0, 1])} />
        </Focus>
      </Hit>
      <Tag y={300} color={C.coral} text="NO LIGHT SENSORS" o={lerp(f, [no, no + 6], [0, 1]) * lerp(f, [never - 6, never], [1, 0])} size={62} />
      <Stamp f={f} at={never} text="BLIND SPOT" color={C.coral} y={280} size={130} />
      <Vignette strength={0.15} color="40,30,90" />
    </AbsoluteFill>
  );
};
/* ===== 8. QUESTION — what you'd see if nothing covered it: a black hole on the card ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hole = wf('question', 'hole');
  return (
    <AbsoluteFill>
      <LightBg f={0} />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.06], inOut)), transformOrigin: `${DOT[0]}px ${DOT[1]}px`}}>
        <Targets f={0} hole={lerp(f, [hole - 8, hole], [0, 1])} />
      </div>
      <Stamp f={f} at={hole} text="A HOLE?" color="#0b1428" y={620} size={120} />
      <Tag y={1150} color={C.coral} text="IF NOTHING HID IT" o={lerp(f, [4, 10], [0, 1])} size={56} />
    </AbsoluteFill>
  );
};
/* ===== 9. FILL — the other eye's view covers it, then the brain paints the gap with what's around it ===== */
const Fill: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const other = wf('fill', 'other'), fills = wf('fill', 'fills'), around = wf('fill', 'around');
  // left half: two eyes' fields overlapping (the right eye's gap sits inside the left eye's view)
  const fillT = lerp(f, [fills, around + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <LightBg f={0} />
      <Targets f={0} hole={1} fill={fillT} ring={lerp(f, [around, around + 6], [0, 1])} />
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [other, other + 6], [0, 1]) * lerp(f, [fills - 4, fills + 4], [1, 0.25])}}>
        {/* the left eye's field (mint) covering the right eye's gap */}
        <ellipse cx={600} cy={980} rx={470} ry={330} fill="rgba(34,201,142,0.16)" stroke={C.mint} strokeWidth={6} strokeDasharray="18 10" />
      </svg>
      <Tag y={300} color={C.mint} text="OTHER EYE COVERS IT" o={lerp(f, [other, other + 6], [0, 1]) * lerp(f, [fills - 6, fills], [1, 0])} size={58} />
      <Tag y={300} color="#6a5acd" text="BRAIN FILLS IT IN" o={lerp(f, [fills, fills + 6], [0, 1])} size={62} />
      <Vignette strength={0.12} color="40,30,90" />
    </AbsoluteFill>
  );
};
/* ===== 10. PAYOFF — same card: the dot is replaced by background, not black ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const black = wf('payoff', 'black'), bg = wf('payoff', 'background');
  return (
    <AbsoluteFill>
      <LightBg f={0} />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.08], inOut)), transformOrigin: `${DOT[0] - 140}px ${DOT[1]}px`}}>
        <Targets f={0} hole={1} fill={1} ring={1} />
        {/* ghost of the black hole crossed out */}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [black - 4, black + 2], [0, 1]) * lerp(f, [bg - 6, bg], [1, 0])}}>
          <circle cx={DOT[0] - 260} cy={DOT[1] - 260} r={60} fill="#05070f" />
          <line x1={DOT[0] - 330} y1={DOT[1] - 330} x2={DOT[0] - 190} y2={DOT[1] - 190} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
          <line x1={DOT[0] - 190} y1={DOT[1] - 330} x2={DOT[0] - 330} y2={DOT[1] - 190} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
        </svg>
      </div>
      <Stamp f={f} at={bg} text="BACKGROUND" color="#6a5acd" y={1130} size={110} />
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Tag y={1340} color="#0b1428" text="SIMULATED VIEW" o={0.85} size={40} />
    </AbsoluteFill>
  );
};
/* ===== 11. LOOP — back to the eye: the disc ray, the brain's guess ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const guess = wf('loop', 'guess'), shut = wf('loop', 'Shut');
  const cam = camAt(f, [[0, {fx: 470, fy: 1220, s: 1.32}], [d, {fx: 540, fy: 1000, s: 1.0}]]);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <Focus {...cam}>
        <Eye f={f} rays={1} lit={1} discRay={1} discGlow={0.8 + 0.2 * Math.sin(f / 3)} nerve={1} wires={0} />
      </Focus>
      <Doctor o={lerp(f, [0, 4], [1, 1])} />
      <Stamp f={f} at={guess} text="BRAIN'S GUESS" color={C.coral} y={300} size={96} />
      <Footer o={lerp(f, [shut, shut + 10], [0, 0.9])} />
      <Vignette strength={0.15} color="40,30,90" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const BlindSpotVideo: React.FC = () => (
  <AbsoluteFill style={{background: '#f1edff'}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, test: Test, closer: Closer, vanish: Vanish, wires: Wires, exit: Exit, reveal: Reveal, question: Question, fill: Fill, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1560} active="#ffffff" inactive="#d9d4f5" maxWords={3}
      emph={['blind', 'spot', 'cover', 'left', 'cross', 'closer', 'dot', 'disappears', 'cells', 'brain', 'wires', 'exit', 'optic', 'nerve', 'sensors', 'never', 'hole', 'other', 'fills', 'gap', 'black', 'background', 'guess']} emphColor="#7fe8ff"
      style={{fontFamily: sora, fontWeight: 800, fontSize: 74, lineHeight: 1.1, textShadow: '0 4px 0 #0b1428, 0 0 18px rgba(11,20,40,0.95), 0 0 4px #0b1428', WebkitTextStroke: '2px #0b1428', textTransform: 'uppercase'}} />
    <Grain opacity={0.035} />
  </AbsoluteFill>
);
export const blindSpotFrames = Math.ceil((timing.duration + TAIL) * FPS);
