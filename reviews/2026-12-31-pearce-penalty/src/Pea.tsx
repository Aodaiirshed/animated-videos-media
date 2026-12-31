import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, SpeedLines} from './v5/fx';
import T from '../public/audio/Pea_scenes.json';

/* ---------- Stuart Pearce: World Cup semi-final, Turin, 4 Jul 1990 — his penalty (England's 4th) hits Illgner's legs, Waddle over the bar,
 West Germany win 4–3 → Euro 96 QF v Spain, Wembley, 22 Jun 1996 (0–0, England win 4–2): he tells Venables he'll take the third;
 Venables: "Are you f***ing sure?" (Pearce's own account) → bottom corner, the roar → semi v Germany 26 Jun 1996: scores again (England lose 6–5).
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs, no shirt numbers.
 England = plain white top + navy shorts; keepers generic. Key colour: sunburst orange (Pogba lime, Solskjær rose, Greaves copper, Fowler violet,
 Boxing Day blue, Shearer red, Rattín yellow/red, Bartram silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec) object → decision before chronology: frame 0 = the ball in his hands at Wembley + "HE MISSED LAST TIME"; the cost
 (Turin miss) by 4.5 s; the first date only after the cost is shown. Screen direction: every penalty runs left → right, goal on the right;
 close-ups of Pearce look screen-right (toward the goal / Venables). */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', or: '#ff8a1e', or2: '#ffc27a', cream: '#f4ecd8', ice: '#9fc4e8', night: '#07090c', grey: '#9aa0a8', navy: '#1c2a4a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const ENG = {kind: 'kit' as const, top: '#f2f2ee', trim: '#1c2a4a', bottom: '#1c2a4a', socks: '#f2f2ee', shoes: '#111'};
const GK1 = {kind: 'kit' as const, top: '#5a6a5a', trim: '#222', bottom: '#222', socks: '#5a6a5a', shoes: '#111'};
const GK2 = {kind: 'kit' as const, top: '#2c6a4a', trim: '#111', bottom: '#111', socks: '#2c6a4a', shoes: '#111'};
const GK3 = {kind: 'kit' as const, top: '#3a3a44', trim: '#111', bottom: '#111', socks: '#3a3a44', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#22283a', trim: '#e8e2d6', bottom: '#1c1c22', shoes: '#111'};
const PE = {skin: '#eab896', hair: 'short' as const, hairColor: '#5a3e24', rim: '#ffc27a'};
const PEN = {...PE, rim: '#9fc4e8'};
const TV = {skin: '#e8b898', hair: 'swept' as const, hairColor: '#4a4644', rim: '#ffd27a'};
const WAD = {skin: '#efc4a0', hair: 'curly' as const, hairColor: '#3a2a1a', rim: '#9fc4e8'};
const KP = {skin: '#eec8a8', hair: 'short' as const, hairColor: '#c8a870', rim: '#c8d0ff'};
const GLOW = 'rgba(255,170,80,0.40)';
const GLOWN = 'rgba(160,196,232,0.38)';

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean; out?: number}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.66)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/** Shootout board: team name + one dot per kick (o scored, x missed, ' ' not taken yet). hi = index of the kick to ring. */
type Row = {name: string; marks: string; hi?: number};
const Board: React.FC<{rows: Row[]; x: number; y: number; title?: string; o?: number; accent?: string; s?: number}> = ({rows, x, y, title, o = 1, accent = C.or, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, scale: String(s), transformOrigin: '0 0', background: 'rgba(6,8,10,0.86)', border: `4px solid ${C.gold}`, padding: '14px 24px 16px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)'}}>
    {title && <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 34, letterSpacing: 5, color: C.gold2, marginBottom: 8}}>{title}</div>}
    {rows.map((r) => (
      <div key={r.name} style={{display: 'flex', alignItems: 'center', gap: 16, height: 78}}>
        <div style={{fontFamily: 'Bebas', fontSize: 64, color: '#fff', width: 330, letterSpacing: 3, whiteSpace: 'nowrap'}}>{r.name}</div>
        {r.marks.split('').map((m, i) => (
          <div key={i} style={{width: 52, height: 52, borderRadius: 26, border: `4px solid ${m === ' ' ? '#555' : m === 'o' ? '#7ee08a' : '#ff4a3a'}`, background: m === 'o' ? '#2e9a4a' : m === 'x' ? 'rgba(255,74,58,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas', fontSize: 46, color: '#ff5a48', boxShadow: r.hi === i ? `0 0 0 6px ${accent}` : 'none'}}>{m === 'x' ? '✕' : ''}</div>
        ))}
      </div>
    ))}
  </div>
);

/* ---------- sets ---------- */
/** Wembley, summer afternoon: pale sky, sun haze (orange), packed stands, bright pitch. blur for close-ups. */
const Wembley: React.FC<{f: number; blur?: number; horizon?: number; dusk?: number}> = ({f, blur = 0, horizon = 1000, dusk = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: blur ? `blur(${blur}px)` : undefined}}>
    <defs>
      <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={dusk ? '#3a2a5a' : '#bcd6ec'} /><stop offset="100%" stopColor={dusk ? '#e88a4a' : '#fff2da'} /></linearGradient>
      <linearGradient id="wpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5aa24a" /><stop offset="100%" stopColor="#2e6a2a" /></linearGradient>
      <radialGradient id="wsun" cx="0.82" cy="0.12" r="0.6"><stop offset="0%" stopColor="rgba(255,190,110,0.85)" /><stop offset="100%" stopColor="rgba(255,138,30,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#wsky)" />
    <path d={`M0 ${horizon - 520} L1080 ${horizon - 470} L1080 ${horizon - 430} L0 ${horizon - 470} Z`} fill="#3a3a40" />
    <path d={`M0 ${horizon - 470} L1080 ${horizon - 430} L1080 ${horizon} L0 ${horizon} Z`} fill="#4a4448" />
    {new Array(330).fill(0).map((_, i) => <circle key={i} cx={(i * 31) % 1080 + random('wx' + i) * 18} cy={horizon - 440 + Math.floor(i / 35) * 46 + random('wy' + i) * 10 + Math.sin(f / 5 + i) * 2} r={8} fill={['#f2f2ee', '#c8202a', '#1c2a4a', '#e8d8c0', '#6a6a70'][i % 5]} opacity={0.8} />)}
    {dusk > 0 && [90, 990].map((x, i) => <g key={i}><rect x={x - 50} y={horizon - 590} width={100} height={60} fill="#fffbee" /></g>)}
    <path d={`M-400 ${horizon} L1480 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#wpitch)" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${-400 + i * 270} ${horizon} L${-900 + i * 420} 1920`} stroke="#c8f0a0" strokeWidth={80} opacity={0.08} />)}
    <rect width={W} height={H} fill="url(#wsun)" />
  </svg>
);
/** Turin, night, cold floodlights (flashback: blue, desaturated). */
const Turin: React.FC<{f: number; blur?: number; horizon?: number}> = ({f, blur = 0, horizon = 1000}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: blur ? `blur(${blur}px)` : undefined}}>
    <defs>
      <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#05070c" /><stop offset="100%" stopColor="#1a2638" /></linearGradient>
      <linearGradient id="tpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2e4a46" /><stop offset="100%" stopColor="#10201e" /></linearGradient>
      <radialGradient id="tlamp"><stop offset="0%" stopColor="rgba(240,248,255,1)" /><stop offset="35%" stopColor="rgba(160,196,232,0.5)" /><stop offset="100%" stopColor="rgba(160,196,232,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#tsky)" />
    {[90, 990].map((x, i) => <g key={i}><circle cx={x} cy={horizon - 560} r={260} fill="url(#tlamp)" opacity={0.85} /><rect x={x - 60} y={horizon - 600} width={120} height={70} fill="#f4faff" opacity={0.95} /></g>)}
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#10141c" />
    {new Array(280).fill(0).map((_, i) => <circle key={i} cx={(i * 29) % 1080 + random('tx' + i) * 20} cy={horizon - 282 + Math.floor(i / 37) * 38 + random('ty' + i) * 8 + Math.sin(f / 5 + i) * 1.8} r={7} fill={['#2a3040', '#e8eef4', '#111', '#4a5060', '#7a8494'][i % 5]} opacity={0.7} />)}
    <path d={`M-400 ${horizon} L1480 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#tpitch)" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${-400 + i * 270} ${horizon} L${-900 + i * 420} 1920`} stroke="#a0c4e8" strokeWidth={80} opacity={0.05} />)}
  </svg>
);
const Ball: React.FC<{x: number; y: number; r?: number; o?: number; spin?: number}> = ({x, y, r = 30, o = 1, spin = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, overflow: 'visible'}}>
    <g transform={`rotate(${spin} ${x} ${y})`}>
      <circle cx={x} cy={y} r={r} fill="#f4f2ec" stroke="#2a2a2a" strokeWidth={Math.max(2, r * 0.06)} />
      <path d={`M${x} ${y - r * 0.45} l${r * 0.42} ${r * 0.3} l${-r * 0.16} ${r * 0.5} l${-r * 0.52} 0 l${-r * 0.16} ${-r * 0.5} Z`} fill="#2a2a2a" />
      {[0, 72, 144, 216, 288].map((a) => <path key={a} d={`M${x + Math.sin(a * Math.PI / 180) * r * 0.5} ${y - Math.cos(a * Math.PI / 180) * r * 0.5} L${x + Math.sin(a * Math.PI / 180) * r * 0.95} ${y - Math.cos(a * Math.PI / 180) * r * 0.95}`} stroke="#2a2a2a" strokeWidth={Math.max(2, r * 0.05)} />)}
    </g>
  </svg>
);
/** Goal (3/4 view from the side, mouth facing left): posts x 700..1040, crossbar y 1010, goal line y 1400. bulge 0..1 near the bottom right corner. */
const GX0 = 700, GX1 = 1040, GY0 = 1010, GY1 = 1400;
const Goal: React.FC<{bulge?: number; bx?: number; night?: boolean}> = ({bulge = 0, bx = 1000, night}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <path d={`M${GX0} ${GY0} L${GX0 + 120} ${GY0 - 70} L${GX1 + 40} ${GY0 - 70} L${GX1} ${GY0}`} fill="none" stroke="#ddd" strokeWidth={6} opacity={0.6} />
    {new Array(12).fill(0).map((_, i) => <path key={'v' + i} d={`M${GX0 + 20 + i * 28} ${GY0 - 60 + i * 0} Q${bx} ${GY1 - 60 + bulge * 30} ${GX0 + 20 + i * 28 + bulge * (i * 28 + GX0 + 20 > bx - 120 ? 26 : 0)} ${GY1 - 4}`} stroke={night ? '#8a9ab0' : '#ffffff'} strokeWidth={2.5} fill="none" opacity={0.45} />)}
    {new Array(10).fill(0).map((_, i) => <path key={'h' + i} d={`M${GX0 + 10} ${GY0 + i * 39} L${GX1 + bulge * (i > 6 ? 40 : 10)} ${GY0 + i * 39}`} stroke={night ? '#8a9ab0' : '#ffffff'} strokeWidth={2.5} opacity={0.4} />)}
    <rect x={GX0 - 9} y={GY0 - 9} width={GX1 - GX0 + 18} height={18} fill="#fafafa" />
    <rect x={GX0 - 9} y={GY0} width={18} height={GY1 - GY0} fill="#fafafa" />
    <rect x={GX1 - 9} y={GY0} width={18} height={GY1 - GY0} fill="#fafafa" />
    <path d={`M${GX0 - 200} ${GY1} L${GX1 + 40} ${GY1}`} stroke="#fff" strokeWidth={6} opacity={0.7} />
    <ellipse cx={420} cy={1700} rx={14} ry={6} fill="#fff" opacity={0.85} />
  </svg>
);
/** Keeper on the line (faces left). dive = −1..1 (−1 low to his right = our right / bottom corner, 1 the other way), t = 0..1 of the dive. */
const Keeper: React.FC<{f: number; t: number; block?: number; dir?: number; outfit: typeof GK1; look?: typeof KP; ambient?: number; face?: object}> = ({f, t, block = 0, dir = -1, outfit, look = KP, ambient = 0.9, face}) => {
  const rot = lerp(t, [0, 1], [0, dir < 0 ? 58 : -58]);
  const dx = lerp(t, [0, 1], [0, dir < 0 ? 70 : -90]);
  const p: Pose = block > 0 ? mixPose(poses.stand(f), {lean: 4, hips: [55, -8], knees: [70, 12], sh: [70, -60], el: [30, -30], head: 4}, block) : t > 0.05 ? {lean: 0, hips: [20, -20], knees: [10, 10], sh: [150, -150], el: [10, -10], head: 0} : mixPose(poses.stand(f), {lean: 10, hips: [14, -14], knees: [30, 30], sh: [40, -40], el: [40, -40], head: 0}, 0.5 + 0.5 * Math.sin(f / 4));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${dx}px, ${lerp(t, [0, 1], [0, 60])}px) rotate(${rot}deg)`, transformOrigin: `870px 1220px`}}>
      <Figure x={870} y={1400} s={0.9} dir={-1} pose={p} outfit={outfit} look={look} face={face ?? {expression: 'determined', gaze: [-0.8, 0.2]}} ambient={ambient} />
    </div>
  );
};
/** One penalty, side-on, left → right. c = contact frame. aim: 'saved' (down the middle, off the keeper's knee, back out),
 'corner' (low into the bottom corner on our right), 'far' (low to the near post, keeper the other way), 'over' (over the bar). */
const Kick: React.FC<{f: number; c: number; aim: 'saved' | 'corner' | 'far' | 'over'; night?: boolean; outfit?: typeof ENG; look?: {skin: string; hair: any; hairColor: string; rim: string}; gk: typeof GK1; react?: 'pain' | 'joy'}> = ({f, c, aim, night = false, outfit = ENG, look = PE, gk, react}) => {
  const run0 = c - 26;
  const kx = lerp(f, [run0, c - 4], [130, 330]);
  const pose: Pose = f < run0 ? poses.stand(f) : f < c - 4 ? poses.run((f - run0) / 2.6, 0.9) : f < c + 10 ? poses.kick(lerp(f, [c - 4, c + 4], [0, 1])) : react === 'pain' ? poses.holdHead(lerp(f, [c + 12, c + 20], [0, 1])) : react === 'joy' ? poses.armsUp(f, 0) : poses.stand(f);
  // ball path: approach (rests on the spot) → contact → flight → impact → recoil
  const T = (a: number, b: number) => lerp(f, [a, b], [0, 1]);
  let bx = 420, by = 1690, br = 26, spin = 0;
  const imp = c + 6;
  if (f >= c) {
    if (aim === 'saved') {
      if (f < imp) { const t = T(c, imp); bx = lerp(t, [0, 1], [420, 860]); by = lerp(t, [0, 1], [1690, 1340]); br = lerp(t, [0, 1], [26, 20]); }
      else { const t = T(imp, imp + 16); bx = lerp(t, [0, 1], [860, 380]); by = lerp(t, [0, 1], [1340, 1560]) - Math.sin(t * Math.PI) * 220; br = lerp(t, [0, 1], [20, 30]); }
    } else if (aim === 'corner') { const t = T(c, imp); bx = lerp(t, [0, 1], [420, 1010]); by = lerp(t, [0, 1], [1690, 1376]); br = lerp(t, [0, 1], [26, 19]); }
    else if (aim === 'far') { const t = T(c, imp); bx = lerp(t, [0, 1], [420, 742]); by = lerp(t, [0, 1], [1690, 1372]); br = lerp(t, [0, 1], [26, 19]); }
    else { const t = T(c, imp + 6); bx = lerp(t, [0, 1], [420, 980]); by = lerp(t, [0, 1], [1690, 820]); br = lerp(t, [0, 1], [26, 16]); }
    spin = (f - c) * 40;
  }
  const kb = aim === 'saved' ? lerp(f, [c, imp - 1], [0, 1]) : 0;
  const kt = aim === 'saved' ? 0 : aim === 'corner' ? lerp(f, [c, imp + 2], [0, 0.85]) : aim === 'far' ? lerp(f, [c, imp + 2], [0, 1]) : lerp(f, [c, imp], [0, 0.12]);
  const kdir = aim === 'far' ? 1 : -1;
  return (
    <>
      <Goal bulge={aim === 'corner' || aim === 'far' ? lerp(f, [imp, imp + 4, imp + 16], [0, 1, 0.6]) : 0} bx={aim === 'far' ? 760 : 1000} night={night} />
      <Keeper f={f} t={kt} block={kb} dir={kdir} outfit={gk} ambient={night ? 0.6 : 0.95} face={{expression: f > imp + 4 && aim !== 'saved' && aim !== 'over' ? 'sad' : 'determined', gaze: [-0.8, 0.2]}} />
      <Figure x={kx} y={1720} s={1.55} dir={1} pose={pose} outfit={outfit} look={look} face={{expression: f > c + 10 && react === 'pain' ? 'pain' : f > c + 10 && react === 'joy' ? 'joy' : 'determined', gaze: [0.8, 0.2]}} ambient={night ? 0.6 : 0.95} glow={night ? GLOWN : GLOW} />
      <Ball x={f < c ? (f < c - 30 ? 420 : 420) : bx} y={by} r={br} spin={spin} />
      <SpeedLines f={f} cx={bx} cy={by} n={18} color={night ? '#cfe4ff' : '#ffd8a8'} inner={40} opacity={lerp(f, [c, c + 2, imp + 2], [0, 0.4, 0])} />
    </>
  );
};
/** The ball held in two hands in front of the chest (close-ups). */
const HeldBall: React.FC<{x: number; y: number; r: number; skin: string; shake?: number}> = ({x, y, r, skin, shake = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `${shake}px 0px`}}>
    <Ball x={x} y={y} r={r} />
    {[-1, 1].map((sd) => <div key={sd} style={{position: 'absolute', left: x + sd * r * 0.92 - 70, top: y - 40, width: 140, height: 190, borderRadius: 70, background: skin, boxShadow: 'inset -14px -10px 0 rgba(0,0,0,0.22), 0 10px 30px rgba(0,0,0,0.45)', rotate: `${sd * 14}deg`}} />)}
  </div>
);

/* ---------- 1. hook: the ball in his hands at Wembley, HE MISSED LAST TIME → 1.0 s wide: he walks to the spot, the keeper waits ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cut = 30;
  return (
    <AbsoluteFill style={{background: '#bcd6ec'}}>
      {f < cut && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={cut} from={1.0} to={1.05} origin="50% 45%">
            <Wembley f={f} blur={7} horizon={1100} />
            <KeyLight cx={540} cy={800} r={760} color="255,214,170" strength={0.45} />
            <Face x={500} y={780} size={660} expression="determined" gaze={[0.75, 0.15]} yaw={lerp(f, [0, cut], [0.18, 0.1])} hair={PE.hair} skin={PE.skin} hairColor={PE.hairColor} rim={PE.rim} shirt={ENG.top} />
            <HeldBall x={560} y={lerp(f, [0, cut], [1330, 1300])} r={170} skin={PE.skin} />
          </Cam>
        </Hit>
      )}
      {f >= cut && (
        <Hit f={f} at={cut} amp={6} zoom={0.04}>
          <Cam d={d - cut} from={1.1} to={1.0} origin="45% 75%">
            <Wembley f={f} />
            <Goal />
            <Keeper f={f} t={0} outfit={GK2} />
            <Figure x={lerp(f, [cut, d], [90, 320])} y={1760} s={1.7} dir={1} pose={poses.walk(f / 1.1)} outfit={ENG} look={PE} face={{expression: 'determined', gaze: [0.8, 0.1]}} ambient={0.95} glow={GLOW} />
            <Ball x={lerp(f, [cut, d], [150, 380])} y={1530} r={30} />
          </Cam>
          <Flash f={f} at={cut} color="#fff4e0" peak={0.2} dur={4} />
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['HE', 'MISSED', 'LAST', 'TIME']} f={f} at={0} gap={4} y={250} size={160} accentWords={[1]} accent={C.or} font="Bebas" />
      <Board rows={[{name: 'ENGLAND', marks: 'oo ', hi: 2}, {name: 'SPAIN', marks: 'xo'}]} x={60} y={520} title="PENALTIES · EURO 96" o={lerp(f, [64, 70], [0, 1])} s={0.85} />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 2. cost: Turin 1990, night, blue. Run-up → contact → off Illgner's knee → ricochet → hands to his head; SAVED ---------- */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ea = Math.round(wf('cost', 'earlier')) - 2, pe = Math.round(wf('cost', 'penalty')), le = Math.round(wf('cost', 'legs')) - 6, en = Math.round(wf('cost', 'england')) - 2, ou = Math.round(wf('cost', 'out')) - 2;
  const c = le; // contact so that the ball meets the keeper on "legs"
  return (
    <AbsoluteFill style={{background: C.night}}>
      {f < en && (
        <Hit f={f} at={c + 6} amp={10} zoom={0.05}>
          <Cam d={en} from={1.0} to={1.06} origin="70% 70%">
            <Turin f={f} />
            <Kick f={f} c={c} aim="saved" night gk={GK1} react="pain" look={PEN} />
          </Cam>
          <Flash f={f} at={c + 6} color="#e8f4ff" peak={0.22} dur={4} />
        </Hit>
      )}
      {f >= en && (
        <Hit f={f} at={en} amp={6} zoom={0.04}>
          <Cam d={d - en} from={1.06} to={1.0} origin="50% 45%">
            <Turin f={f} blur={8} horizon={1150} />
            <KeyLight cx={540} cy={900} r={700} color="170,200,240" strength={0.35} />
            <Face x={540} y={900} size={680} expression="pain" to="sad" t={lerp(f, [en, ou + 10], [0, 1])} gaze={[0.3, 0.6]} tilt={6} hair={PEN.hair} skin={PEN.skin} hairColor={PEN.hairColor} rim={PEN.rim} shirt={ENG.top} />
          </Cam>
        </Hit>
      )}
      <AbsoluteFill style={{background: 'rgba(40,70,120,0.12)', mixBlendMode: 'multiply'}} />
      <TopShade />
      <Recon />
      <Label text="TURIN · 1990" x={70} y={190} color={C.ice} inF={ea} f={f} size={62} out={c + 4} />
      <Stamp text="SAVED" x={70} y={180} inF={c + 7} f={f} color="#ff5a48" size={150} rot={-3} box out={en - 2} />
      <Board rows={[{name: 'W. GERMANY', marks: 'ooo'}, {name: 'ENGLAND', marks: 'ooox', hi: 3}]} x={60} y={170} title="WORLD CUP SEMI-FINAL · PENS" o={lerp(f, [en, en + 6], [0, 1])} s={0.85} accent="#ff5a48" />
      <Stamp text="WORLD CUP: OUT" x={110} y={1330} inF={ou} f={f} color="#fff" size={110} rot={-2} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 3. turin: Waddle's kick sails over the bar; the board settles 4–3 ---------- */
const TurinScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wa = Math.round(wf('turin', 'waddle')) - 2, mi = Math.round(wf('turin', 'missed')) - 4, we = Math.round(wf('turin', 'west')) - 2;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={we} amp={6} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.06} origin="70% 60%">
          <Turin f={f} />
          <Kick f={f} c={mi} aim="over" night gk={GK1} outfit={ENG} look={WAD} react="pain" />
        </Cam>
      </Hit>
      <AbsoluteFill style={{background: 'rgba(40,70,120,0.12)', mixBlendMode: 'multiply'}} />
      <TopShade />
      <Recon />
      <Label text="SEMI-FINAL · 4 JULY 1990" x={70} y={190} color={C.ice} inF={0} f={f} size={58} out={wa - 2} />
      <Label text="CHRIS WADDLE" x={70} y={190} color="#fff" inF={wa} f={f} size={62} out={we - 4} />
      <Board rows={[{name: 'W. GERMANY', marks: 'oooo', hi: 3}, {name: 'ENGLAND', marks: 'oooxx', hi: 4}]} x={60} y={170} title="W. GERMANY WIN 4–3 ON PENS" o={lerp(f, [we, we + 6], [0, 1])} s={0.85} accent="#ff5a48" />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 4. euro (match-cut): the same face, blue night → Wembley sun; 0–0 v Spain; PENALTIES AGAIN ---------- */
const Euro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const eu = Math.round(wf('euro', 'euro')) - 2, sp = Math.round(wf('euro', 'spain')) - 2, pe = Math.round(wf('euro', 'penalties')) - 2;
  const day = lerp(f, [eu, eu + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={pe} amp={8} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 45%">
          <AbsoluteFill style={{opacity: 1 - day}}><Turin f={f} blur={8} horizon={1150} /></AbsoluteFill>
          <AbsoluteFill style={{opacity: day}}><Wembley f={f} blur={7} horizon={1150} /></AbsoluteFill>
          <KeyLight cx={540} cy={900} r={700} color={day > 0.5 ? '255,214,170' : '170,200,240'} strength={0.4} />
          <Face x={540} y={900} size={680} expression="sad" to="determined" t={lerp(f, [eu, pe + 6], [0, 1])} gaze={[0.3 + 0.4 * day, 0.6 - 0.5 * day]} tilt={6 * (1 - day)} hair={PE.hair} skin={PE.skin} hairColor={PE.hairColor} rim={day > 0.5 ? PE.rim : PEN.rim} shirt={ENG.top} />
        </Cam>
        <Flash f={f} at={eu} color="#fff4e0" peak={0.5} dur={6} />
      </Hit>
      <TopShade />
      <Recon />
      <Label text="EURO 96 · WEMBLEY" x={70} y={190} color={C.or2} inF={eu} f={f} size={64} out={sp - 2} />
      <Board rows={[{name: 'ENGLAND', marks: ''}, {name: 'SPAIN', marks: ''}]} x={60} y={170} title="QUARTER-FINAL · 0–0 AFTER EXTRA TIME" o={lerp(f, [sp, sp + 6], [0, 1]) * lerp(f, [pe - 2, pe + 2], [1, 0])} s={0.85} />
      <Stamp text="PENALTIES. AGAIN." x={70} y={180} inF={pe} f={f} color={C.or} size={124} rot={-2} box />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 5. ask: centre circle, he walks to Venables; the order 1 · 2 · 3, the third lights with his name ---------- */
const Ask: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const te = Math.round(wf('ask', 'terry')) - 2, th = Math.round(wf('ask', 'third')) - 2;
  return (
    <AbsoluteFill style={{background: '#bcd6ec'}}>
      <Hit f={f} at={th} amp={7} zoom={0.04}>
        <Cam d={d} from={1.06} to={1.0} origin="50% 70%">
          <Wembley f={f} horizon={960} />
          {[0, 1, 2, 3, 4].map((i) => <Figure key={i} x={150 + i * 70} y={1180} s={0.7} dir={1} pose={poses.stand(f + i * 7)} outfit={ENG} look={{skin: ['#eab896', '#c8906a', '#f0c8a8', '#8a5a3a', '#e8b890'][i], hair: (['short', 'buzz', 'curly', 'short', 'swept'] as const)[i], hairColor: '#3a2a1a'}} face={{expression: 'worry'}} ambient={0.85} />)}
          <Figure x={lerp(f, [0, te + 10], [180, 380])} y={1820} s={2.2} dir={1} pose={f < te + 10 ? poses.walk(f / 1.1) : mixPose(poses.stand(f), poses.point(1), lerp(f, [th - 6, th], [0, 1]))} outfit={ENG} look={PE} face={{expression: 'determined', gaze: [0.8, -0.1], talk: f > te + 4 && f < th + 8 ? 0.6 : 0}} ambient={0.95} glow={GLOW} />
          <Figure x={820} y={1820} s={2.2} dir={-1} pose={poses.stand(f)} outfit={SUIT} look={TV} face={{expression: f >= th ? 'shock' : 'calm', gaze: [-0.8, -0.1]}} ambient={0.95} glow={GLOW} />
        </Cam>
        {/* the order: three balls, the third is his */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 40}}>
          {[1, 2, 3].map((n) => {
            const on = n === 3 && f >= th;
            return (
              <div key={n} style={{textAlign: 'center', opacity: lerp(f, [te + (n - 1) * 4, te + (n - 1) * 4 + 4], [0, 1]), scale: String(on ? lerp(f, [th, th + 3, th + 9], [1, 1.35, 1.15]) : 1)}}>
                <div style={{width: 150, height: 150, borderRadius: 75, background: on ? C.or : 'rgba(0,0,0,0.55)', border: `6px solid ${on ? C.or2 : '#fff'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas', fontSize: 110, color: on ? '#1a0c00' : '#fff', boxShadow: on ? `0 0 60px ${C.or}` : 'none'}}>{n}</div>
                <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 3, color: '#fff', marginTop: 8, textShadow: '0 3px 10px #000', opacity: on ? 1 : 0}}>PEARCE</div>
              </div>
            );
          })}
        </div>
      </Hit>
      <TopShade />
      <Recon />
      <Label text="TERRY VENABLES · MANAGER" x={70} y={190} color="#fff" inF={te} f={f} size={56} />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 6. sure: Venables close-up, surprised; the card with the swear word blacked out ---------- */
const Sure: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const as = Math.round(wf('sure', 'asked')) - 2, su = Math.round(wf('sure', 'sure')), sw = Math.round(wf('sure', 'swear')) - 2;
  const talking = f >= as - 4 && f < su + 6;
  return (
    <AbsoluteFill style={{background: '#bcd6ec'}}>
      <Hit f={f} at={sw} amp={6} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 55%">
          <Wembley f={f} blur={8} horizon={1150} />
          <KeyLight cx={540} cy={1050} r={700} color="255,214,170" strength={0.4} />
          <Face x={560} y={1080} size={700} expression="calm" to="shock" t={lerp(f, [0, as + 4], [0, 1])} gaze={[-0.7, 0]} yaw={-0.15} hair={TV.hair} skin={TV.skin} hairColor={TV.hairColor} rim={TV.rim} shirt={SUIT.top} talk={talking ? 0.7 : 0} />
        </Cam>
      </Hit>
      <div style={{position: 'absolute', left: 60, right: 60, top: 170, background: 'rgba(8,10,6,0.9)', border: `5px solid ${C.gold}`, padding: '22px 30px 20px', opacity: lerp(f, [as, as + 5], [0, 1]), translate: `0px ${lerp(f, [as, as + 10], [-30, 0])}px`}}>
        <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 76, lineHeight: 1.1, color: '#fff', letterSpacing: 1}}>
          “ARE YOU <span style={{background: f >= sw ? C.or : '#000', color: 'transparent', borderRadius: 6, padding: '0 10px', boxShadow: f >= sw ? `0 0 30px ${C.or}` : 'none'}}>FFFFFF</span> SURE?”
        </div>
        <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 4, color: C.gold, marginTop: 10}}>VENABLES · AS TOLD BY PEARCE</div>
      </div>
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 7. reply: Pearce close-up, the ball in his hands; SURE. → SURE? as the doubt lands ---------- */
const Reply: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const su = Math.round(wf('reply', 'sure')) - 2, un = Math.round(wf('reply', 'until')) - 2, as = Math.round(wf('reply', 'asked')) + 2;
  const doubt = lerp(f, [un, un + 6], [0, 1]) * lerp(f, [as, as + 10], [1, 0.3]);
  return (
    <AbsoluteFill style={{background: '#bcd6ec'}}>
      <Hit f={f} at={un} amp={5} zoom={0.03}>
        <Cam d={d} from={1.04} to={1.12} origin="50% 50%">
          <Wembley f={f} blur={8} horizon={1150} />
          <KeyLight cx={540} cy={850} r={700} color="255,214,170" strength={0.42} />
          <Face x={520} y={820} size={660} expression="determined" to="worry" t={doubt} gaze={[0.7, 0.1 - 0.3 * doubt]} yaw={0.16} hair={PE.hair} skin={PE.skin} hairColor={PE.hairColor} rim={PE.rim} shirt={ENG.top} params={{sweat: 0.2 + 0.6 * doubt}} />
          <HeldBall x={560} y={1340} r={160} skin={PE.skin} shake={doubt * Math.sin(f * 2.1) * 6} />
        </Cam>
      </Hit>
      <TopShade />
      <Stamp text={f >= un ? 'SURE?' : 'SURE.'} x={100} y={200} inF={su} f={f} color={f >= un ? C.or : '#fff'} size={150} rot={f >= un ? -6 + Math.sin(f / 2) * 1.5 : -2} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 8. kick (signature): split screen, Turin 1990 above / Wembley 1996 below, the same run-up in sync;
 above it hits the keeper's knee, below it goes in the bottom corner; the 1990 half goes grey and the 1996 half takes the frame ---------- */
const KickScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const six = Math.round(wf('kick', 'six')), on = Math.round(wf('kick', 'one')) - 2, bo = Math.round(wf('kick', 'bottom')), co = Math.round(wf('kick', 'corner')) - 2;
  const c = co - 6; // contact so the ball reaches the corner on "corner"
  const split = lerp(f, [six, six + 8], [0, 1]) * lerp(f, [co + 6, co + 16], [1, 0]);
  const grey = lerp(f, [c + 7, c + 14], [0, 1]);
  const half = 960;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* 1996, full frame under, revealed as the split closes */}
      <Hit f={f} at={co} amp={12} zoom={0.06}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `0px ${split * 80}px`}}>
          <Cam d={d} from={1.0} to={1.05} origin="80% 70%">
            <Wembley f={f} />
            <Kick f={f} c={c} aim="corner" gk={GK2} react="joy" />
          </Cam>
        </div>
        <Flash f={f} at={co} color="#fff4e0" peak={0.28} dur={5} />
      </Hit>
      {/* 1990, top half */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: half * split, overflow: 'hidden', borderBottom: split > 0.02 ? `8px solid ${C.gold}` : 'none'}}>
        <div style={{position: 'absolute', left: 0, top: -880, width: W, height: H, filter: `grayscale(${grey}) brightness(${1 - 0.35 * grey})`}}>
          <Turin f={f} />
          <Kick f={f} c={c} aim="saved" night gk={GK1} look={PEN} />
        </div>
        <Label text="TURIN 1990" x={50} y={130} color={C.ice} inF={six} f={f} size={58} />
        <Stamp text="SAVED" x={720} y={120} inF={c + 7} f={f} color="#ff5a48" size={90} rot={-4} box />
      </div>
      {split > 0.02 && <Label text="WEMBLEY 1996" x={50} y={half + 40} color={C.or2} inF={six} f={f} size={58} out={co} />}
      <Stamp text="SCORED" x={80} y={1080} inF={co + 2} f={f} color={C.or} size={150} rot={-3} box />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 9. roar: extreme close-up, mouth wide, fists up; the crowd erupts — no text (useful silence in words) ---------- */
const Roar: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ro = Math.round(wf('roar', 'roar')) - 4;
  const open = lerp(f, [ro - 8, ro], [0.3, 1]);
  return (
    <AbsoluteFill style={{background: '#bcd6ec'}}>
      <Hit f={f} at={ro} amp={16} zoom={0.07}>
        <Cam d={d} from={1.0} to={1.1} origin="50% 45%">
          <Wembley f={f} blur={10} horizon={1200} />
          {new Array(26).fill(0).map((_, i) => <div key={i} style={{position: 'absolute', left: random('cx' + i) * 1000, top: 200 + random('cy' + i) * 700, width: 70, height: 70, borderRadius: 35, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 70%)', opacity: f > ro && Math.sin(f / 2.1 + i * 4.3) > 0.9 ? 0.85 : 0}} />)}
          <KeyLight cx={540} cy={860} r={760} color="255,200,140" strength={0.5} />
          <Face x={540} y={900} size={840} expression="determined" gaze={[0.1, -0.4]} tilt={-6} hair={PE.hair} skin={PE.skin} hairColor={PE.hairColor} rim={C.or} shirt={ENG.top} params={{mouthOpen: open, mouthW: 1.0 + 0.2 * open, teeth: 0.9, smile: 0, browY: -0.7, browTilt: -0.95, lid: 0.75, sweat: 0.5}} blink={false} />
          {[-1, 1].map((sd) => <div key={sd} style={{position: 'absolute', left: 540 + sd * 400 - 95, top: lerp(f, [ro - 8, ro + 2], [1700, 1290]), width: 190, height: 210, borderRadius: 80, background: PE.skin, boxShadow: 'inset -16px -12px 0 rgba(0,0,0,0.25), 0 14px 40px rgba(0,0,0,0.5)', rotate: `${sd * -12}deg`}} />)}
        </Cam>
        <Flash f={f} at={ro} color="#fff0d8" peak={0.35} dur={6} />
      </Hit>
      <Particles n={50} color={C.or2} seed="ro" speed={0.8} size={[3, 8]} dir={[0, 1]} opacity={lerp(f, [ro, ro + 8], [0, 0.6])} />
      <Vignette strength={0.2} />
    </AbsoluteFill>
  );
};

/* ---------- 10. payoff: 4–2 on the board → calendar 22 → 26 JUNE → the semi v Germany at dusk: another one, far post, SCORED AGAIN ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sh = Math.round(wf('payoff', 'shootout')) - 2, fo = Math.round(wf('payoff', 'four')) - 2, ag = Math.round(wf('payoff', 'against')) - 2, an = Math.round(wf('payoff', 'another')), sa = Math.round(wf('payoff', 'scored')) - 2;
  const c = sa - 8;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {f < ag && (
        <Hit f={f} at={sh} amp={7} zoom={0.04}>
          <Cam d={ag} from={1.0} to={1.05} origin="50% 50%">
            <Wembley f={f} blur={6} />
            <Figure x={540} y={2150} s={2.8} dir={1} pose={poses.armsUp(f, 0)} outfit={ENG} look={PE} face={{expression: 'joy', gaze: [0.3, -0.4]}} ambient={0.95} glow={GLOW} />
          </Cam>
          <Board rows={[{name: 'ENGLAND', marks: 'oooo', hi: 2}, {name: 'SPAIN', marks: 'xoox'}]} x={60} y={170} title="ENGLAND WIN 4–2 ON PENS" o={lerp(f, [0, 6], [0, 1]) * lerp(f, [fo - 2, fo + 2], [1, 0])} s={0.85} />
          {/* calendar */}
          <div style={{position: 'absolute', left: 300, top: 300, width: 480, background: '#f3eee2', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', textAlign: 'center', opacity: lerp(f, [fo, fo + 4], [0, 1])}}>
            <div style={{background: C.or, height: 56, fontFamily: 'Oswald', fontWeight: 600, fontSize: 38, letterSpacing: 6, color: '#1a0c00', lineHeight: '56px'}}>JUNE 1996</div>
            <div style={{fontFamily: 'Bebas', fontSize: 220, color: '#1a1214', lineHeight: 1, padding: '10px 0 0'}}>{Math.min(26, 22 + Math.floor(lerp(f, [fo + 4, ag - 6], [0, 4.99])))}</div>
          </div>
        </Hit>
      )}
      {f >= ag && (
        <Hit f={f} at={sa} amp={12} zoom={0.06}>
          <Cam d={d - ag} from={1.08} to={1.0} origin="70% 70%">
            <Wembley f={f} dusk={1} />
            <Kick f={f} c={c} aim="far" gk={GK3} react="joy" />
          </Cam>
          <Flash f={f} at={sa} color="#fff0d8" peak={0.28} dur={5} />
        </Hit>
      )}
      <TopShade />
      <Recon />
      {f >= ag && <Label text="SEMI-FINAL · v GERMANY" x={70} y={190} color={C.or2} inF={ag} f={f} size={60} out={sa - 2} />}
      <Stamp text="SCORED AGAIN" x={70} y={180} inF={sa} f={f} color={C.or} size={136} rot={-2} box />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 11. loop: two cards — TURIN 1990 SAVED (blue, grey) / WEMBLEY 1996 SCORED ×2 (orange) — over the blurred frame-0 face ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tu = Math.round(wf('loop', 'turin')) - 2, we = Math.round(wf('loop', 'wembley')) - 2;
  const card = (y: number, at: number, top: string, big: string, sub: string, lit: boolean, col: string) => (
    <div style={{position: 'absolute', left: 90, right: 90, top: y, background: lit ? 'rgba(20,10,0,0.88)' : 'rgba(6,10,18,0.88)', border: `6px solid ${col}`, padding: '20px 34px 22px', opacity: lerp(f, [at, at + 5], [0, 1]), scale: String(lerp(f, [at, at + 4, at + 12], [1.25, 0.96, 1])), boxShadow: lit ? `0 0 70px ${C.or}` : 'none'}}>
      <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 44, letterSpacing: 6, color: col}}>{top}</div>
      <div style={{fontFamily: 'Bebas', fontSize: 170, lineHeight: 1, color: '#fff', letterSpacing: 4}}>{big}</div>
      <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 3, color: '#ddd'}}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#14120c'}}>
      <Hit f={f} at={we} amp={12} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 50%">
          <AbsoluteFill style={{filter: 'blur(7px) brightness(0.55)'}}>
            <Wembley f={f} horizon={1100} />
            <Face x={500} y={780} size={660} expression="determined" gaze={[0.75, 0.15]} yaw={0.14} hair={PE.hair} skin={PE.skin} hairColor={PE.hairColor} rim={PE.rim} shirt={ENG.top} />
            <HeldBall x={560} y={1310} r={170} skin={PE.skin} />
          </AbsoluteFill>
          <div style={{filter: f >= we ? 'grayscale(0.8) brightness(0.7)' : 'none'}}>{card(300, tu, 'TURIN · 1990', 'SAVED', 'WORLD CUP SEMI-FINAL · ENGLAND OUT', false, C.ice)}</div>
          {card(760, we, 'WEMBLEY · 1996', 'SCORED ×2', 'v SPAIN (WON 4–2) · v GERMANY (LOST 6–5)', true, C.or)}
        </Cam>
        <Flash f={f} at={we} color="#ffffff" peak={0.28} dur={6} />
      </Hit>
      <TopShade />
      <Particles n={40} color={C.or2} seed="lo" speed={0.5} size={[3, 7]} dir={[0, 1]} opacity={lerp(f, [we, we + 10], [0, 0.55])} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'ninety-six.': '96.'};
export const PeaVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, cost: Cost, turin: TurinScene, euro: Euro, ask: Ask, sure: Sure, reply: Reply, kick: KickScene, roar: Roar, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['broke', 'legs.', 'cup.', 'through.', 'again.', 'third', 'sure.', 'swear', 'asked.', 'corner.', 'roar.', 'saved.', 'scored.']} emphColor={C.or}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const peaFrames = Math.ceil((timing.duration + 0.8) * FPS);
