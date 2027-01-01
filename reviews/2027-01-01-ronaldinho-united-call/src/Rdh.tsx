import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Rdh_scenes.json';

/* ---------- Ronaldinho, summer 2003: "48 hours" from Manchester United (his words, FourFourTwo 2014) → Sandro Rosell calls; months earlier he'd
 asked "If I become Barça president, will you come?" → Ronaldinho said yes → Rosell's side (Laporta) wins the 2003 election → Barcelona (~€30m)
 → United sign 18-year-old Cristiano Ronaldo from Sporting for £12.24m (12 Aug 2003) → Ballon d'Or: Ronaldinho 2005, Ronaldo 2008.
 Reconstruction. Generic faces only (no likenesses), no crests, no kit designs, no shirt numbers.
 Key colour: magenta (Pearce orange, Pogba lime, Solskjær rose, Greaves copper, Fowler violet, Boxing Day blue, Shearer red, Rattín yellow/red,
 Bartram silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec) object → decision before chronology: frame 0 = pen over the unsigned contract + the buzzing phone + "48 HOURS FROM UNITED";
 the decision (pen down, MANCHESTER CANCELLED / BARCELONA BOARDING) by 7 s; the first date (SUMMER 2003) only after it, at 8.5 s.
 Screen direction: Ronaldinho always on the left / looking screen-right; Rosell on the right looking screen-left; Manchester rows/arrows go right. */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', mg: '#ff3d8b', mg2: '#ff9cc4', cream: '#f4ecd8', red: '#e0342c', night: '#07090c', grey: '#9aa0a8', sepia: '#c8a878'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const RD = {skin: '#8a5a3c', hair: 'long' as const, hairColor: '#1a120c', rim: '#ff9cc4', beard: 'stubble' as const};
const RS = {skin: '#e8c0a0', hair: 'short' as const, hairColor: '#5a4a3e', rim: '#ffd27a', beard: 'stubble' as const};
const CR = {skin: '#d9a883', hair: 'swept' as const, hairColor: '#1e140c', rim: '#ffd27a'};
const TEE = {kind: 'tee' as const, top: '#f2efe8', bottom: '#2a2a30', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#2a3040', trim: '#e8e2d6', bottom: '#1c1c22', shoes: '#111'};
const GLOW = 'rgba(255,214,120,0.40)';

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean; out?: number}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.7)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/* ---------- sets & props ---------- */
/** Paris flat at night: warm lamp-lit wall, a window with the city and a generic iron tower, a wooden table from y = table. */
const Room: React.FC<{f: number; blur?: number; table?: number; lamp?: number; sepia?: boolean}> = ({f, blur = 0, table = 1250, lamp = 1, sepia}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: `${blur ? `blur(${blur}px) ` : ''}${sepia ? 'sepia(0.75) saturate(0.8)' : ''}`}}>
    <defs>
      <radialGradient id="rlamp" cx="0.22" cy="0.3" r="0.9"><stop offset="0%" stopColor={`rgba(255,196,130,${0.95 * lamp})`} /><stop offset="55%" stopColor="rgba(150,80,60,0.5)" /><stop offset="100%" stopColor="rgba(40,20,24,1)" /></radialGradient>
      <linearGradient id="rwin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0c1430" /><stop offset="100%" stopColor="#3a2a5a" /></linearGradient>
      <linearGradient id="rtab" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7a4a2a" /><stop offset="100%" stopColor="#3a2012" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="#3a2420" />
    <rect width={W} height={H} fill="url(#rlamp)" />
    <g>
      <rect x={600} y={170} width={400} height={640} fill="url(#rwin)" stroke="#1a0e0c" strokeWidth={22} />
      {new Array(60).fill(0).map((_, i) => <circle key={i} cx={620 + random('wl' + i) * 360} cy={560 + random('wy' + i) * 230} r={2 + random('wr' + i) * 3} fill={i % 3 ? '#ffd9a0' : '#fff'} opacity={0.5 + 0.5 * Math.sin(f / 7 + i)} />)}
      <path d="M800 330 L770 700 L830 700 Z M786 520 L814 520 M778 610 L822 610" stroke="#1a1430" strokeWidth={10} fill="#1a1430" />
      <circle cx={800} cy={326} r={5} fill={C.mg} opacity={0.5 + 0.5 * Math.sin(f / 4)} />
      <rect x={790} y={170} width={20} height={640} fill="#1a0e0c" />
    </g>
    <path d={`M0 ${table} L1080 ${table} L1080 1920 L0 1920 Z`} fill="url(#rtab)" />
    <path d={`M0 ${table} L1080 ${table}`} stroke="#b07a4a" strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${table + 90 + i * 150} Q540 ${table + 60 + i * 150} 1080 ${table + 100 + i * 150}`} stroke="#2a160c" strokeWidth={3} fill="none" opacity={0.5} />)}
  </svg>
);
/** Front edge of the table, drawn over seated figures so their legs are hidden. */
const TableFront: React.FC<{y: number; sepia?: boolean}> = ({y, sepia}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, height: H - y, background: 'linear-gradient(180deg,#8a5432,#3a2012)', borderTop: '6px solid #b07a4a', boxShadow: '0 -10px 30px rgba(0,0,0,0.35)', filter: sepia ? 'sepia(0.75) saturate(0.8)' : undefined}} />
);
const SEAT = {lean: 6, hips: [10, -10] as [number, number], knees: [0, 0] as [number, number], sh: [38, 28] as [number, number], el: [85, 95] as [number, number], head: 6};
/** The transfer agreement (generic: no club name, no crest). */
const Contract: React.FC<{x: number; y: number; w?: number; rot?: number; stamp?: number; sepia?: boolean}> = ({x, y, w = 620, rot = -4, stamp = 0, sepia}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.25, rotate: `${rot}deg`, background: '#f6f1e4', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', padding: w * 0.07, boxSizing: 'border-box', filter: sepia ? 'sepia(0.7)' : undefined}}>
    <div style={{height: w * 0.05, background: C.red, marginBottom: w * 0.04}} />
    <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: w * 0.075, letterSpacing: 4, color: '#1a1a1a'}}>TRANSFER AGREEMENT</div>
    {new Array(9).fill(0).map((_, i) => <div key={i} style={{height: w * 0.018, width: `${[92, 80, 88, 70, 95, 84, 60, 90, 76][i]}%`, background: '#c8c0b0', marginTop: w * 0.035}} />)}
    <div style={{position: 'absolute', left: w * 0.07, bottom: w * 0.12, width: w * 0.55, borderBottom: '4px solid #1a1a1a'}} />
    <div style={{position: 'absolute', left: w * 0.07, bottom: w * 0.05, fontFamily: 'Oswald', fontSize: w * 0.04, letterSpacing: 3, color: '#444'}}>SIGNATURE</div>
    {stamp > 0 && <div style={{position: 'absolute', right: w * 0.05, bottom: w * 0.2, fontFamily: 'Bebas', fontSize: w * 0.15, color: C.mg, border: `${w * 0.012}px solid ${C.mg}`, padding: `${w * 0.01}px ${w * 0.03}px 0`, rotate: '-12deg', opacity: stamp, scale: String(1.5 - 0.5 * stamp)}}>UNSIGNED</div>}
  </div>
);
const Pen: React.FC<{x: number; y: number; rot: number; len?: number}> = ({x, y, rot, len = 330}) => (
  <div style={{position: 'absolute', left: x, top: y, width: len, height: len * 0.075, rotate: `${rot}deg`, transformOrigin: '0% 50%', borderRadius: len * 0.04, background: 'linear-gradient(180deg,#2a2a2e,#0c0c0e)', boxShadow: '0 12px 20px rgba(0,0,0,0.5)'}}>
    <div style={{position: 'absolute', left: -len * 0.08, top: len * 0.012, width: 0, height: 0, borderTop: `${len * 0.025}px solid transparent`, borderBottom: `${len * 0.025}px solid transparent`, borderRight: `${len * 0.08}px solid ${C.gold}`}} />
    <div style={{position: 'absolute', right: len * 0.1, top: -len * 0.01, width: len * 0.2, height: len * 0.02, background: C.gold}} />
  </div>
);
/** Phone lying on the table / held. buzz shakes it; name = caller id (null = hidden). */
const Phone: React.FC<{x: number; y: number; w?: number; rot?: number; f: number; buzz?: boolean; name?: string | null; sub?: string}> = ({x, y, w = 220, rot = 8, f, buzz = true, name = null, sub = 'INCOMING CALL'}) => {
  const j = buzz ? Math.sin(f * 2.6) * 5 : 0;
  return (
    <div style={{position: 'absolute', left: x + j, top: y, width: w, height: w * 2, rotate: `${rot + (buzz ? Math.sin(f * 3.1) * 1.5 : 0)}deg`, background: '#111', borderRadius: w * 0.14, padding: w * 0.06, boxSizing: 'border-box', boxShadow: buzz ? `0 0 ${60 + 20 * Math.sin(f / 2)}px ${C.mg}, 0 30px 40px rgba(0,0,0,0.6)` : '0 30px 40px rgba(0,0,0,0.6)'}}>
      <div style={{width: '100%', height: '100%', borderRadius: w * 0.09, background: `linear-gradient(180deg, #3a0e24, ${C.mg})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: w * 0.06}}>
        <div style={{fontFamily: 'Oswald', fontSize: w * 0.1, letterSpacing: 3, color: '#fff', opacity: 0.85}}>{sub}</div>
        <div style={{fontFamily: 'Bebas', fontSize: w * 0.2, color: '#fff', letterSpacing: 2}}>{name ?? '• • • • •'}</div>
        <div style={{display: 'flex', gap: w * 0.2, marginTop: w * 0.3}}>
          <div style={{width: w * 0.24, height: w * 0.24, borderRadius: '50%', background: '#e0342c'}} />
          <div style={{width: w * 0.24, height: w * 0.24, borderRadius: '50%', background: '#2ec45a', scale: String(1 + 0.12 * Math.sin(f / 2))}} />
        </div>
      </div>
    </div>
  );
};
/** Airport departures board: rows of split-flap text. */
type Dep = {city: string; status: string; col: string; flip: number};
const Departures: React.FC<{rows: Dep[]; x: number; y: number; f: number; s?: number}> = ({rows, x, y, f, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s), transformOrigin: '0 0', background: '#0c0d10', border: `5px solid ${C.gold}`, padding: '18px 26px', boxShadow: '0 30px 60px rgba(0,0,0,0.7)'}}>
    <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 34, letterSpacing: 8, color: C.gold2, marginBottom: 10}}>DEPARTURES · PARIS</div>
    {rows.map((r) => (
      <div key={r.city} style={{display: 'flex', gap: 24, height: 96, alignItems: 'center'}}>
        <div style={{fontFamily: 'Bebas', fontSize: 80, color: '#fff', width: 420, letterSpacing: 4}}>{r.city}</div>
        <div style={{fontFamily: 'Bebas', fontSize: 80, width: 330, letterSpacing: 4, color: f >= r.flip ? r.col : '#8a8a8a', background: '#18191e', padding: '0 14px', scale: `1 ${f >= r.flip && f < r.flip + 4 ? Math.abs(Math.cos((f - r.flip) * Math.PI / 4)) : 1}`}}>{f >= r.flip ? r.status : 'ON TIME'}</div>
      </div>
    ))}
  </div>
);
/** Tactics board (green felt, white lines) with named magnets. */
type Mag = {name: string; x: number; y: number; o?: number; col?: string; big?: boolean};
const TacBoard: React.FC<{mags: Mag[]; f: number; pulse?: {x: number; y: number; o: number}}> = ({mags, f, pulse}) => (
  <>
    <div style={{position: 'absolute', left: 60, top: 300, width: 960, height: 1240, background: 'linear-gradient(180deg,#2f7a3a,#1e5a2a)', border: '18px solid #d8d4cc', boxShadow: '0 40px 80px rgba(0,0,0,0.6)', boxSizing: 'border-box'}}>
      <svg width={924} height={1204} style={{position: 'absolute'}}>
        <g stroke="#f2f2ea" strokeWidth={5} fill="none" opacity={0.75}>
          <rect x={40} y={40} width={844} height={1124} />
          <path d="M40 602 L884 602" /><circle cx={462} cy={602} r={110} />
          <rect x={232} y={40} width={460} height={190} /><rect x={232} y={974} width={460} height={190} />
        </g>
      </svg>
      {pulse && <div style={{position: 'absolute', left: pulse.x - 90, top: pulse.y - 90, width: 180, height: 180, borderRadius: '50%', border: `8px dashed ${C.mg}`, opacity: pulse.o * (0.6 + 0.4 * Math.sin(f / 3))}} />}
      {mags.map((m) => (
        <div key={m.name} style={{position: 'absolute', left: m.x - (m.big ? 80 : 60), top: m.y - (m.big ? 80 : 60), opacity: m.o ?? 1, textAlign: 'center'}}>
          <div style={{width: m.big ? 160 : 120, height: m.big ? 160 : 120, borderRadius: '50%', background: m.col ?? '#d8d4cc', boxShadow: 'inset -8px -10px 0 rgba(0,0,0,0.25), 0 10px 20px rgba(0,0,0,0.5)'}} />
          <div style={{fontFamily: 'Bebas', fontSize: m.big ? 66 : 52, color: '#fff', letterSpacing: 2, textShadow: '0 3px 8px #000', marginTop: 6, whiteSpace: 'nowrap', translate: '-50% 0', position: 'absolute', left: '50%'}}>{m.name}</div>
        </div>
      ))}
    </div>
  </>
);
/** Generic golden ball trophy on a plinth (not the real award's design). */
const GoldBall: React.FC<{x: number; y: number; r: number; f: number; o?: number}> = ({x, y, r, f, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, overflow: 'visible'}}>
    <defs><radialGradient id={`gb${x}${y}`} cx="0.35" cy="0.3" r="0.8"><stop offset="0%" stopColor="#fff6c8" /><stop offset="40%" stopColor="#f0c040" /><stop offset="100%" stopColor="#7a5008" /></radialGradient></defs>
    <circle cx={x} cy={y} r={r * 1.9} fill="rgba(255,210,100,0.18)" />
    <path d={`M${x - r * 0.6} ${y + r * 0.95} L${x + r * 0.6} ${y + r * 0.95} L${x + r * 0.85} ${y + r * 1.6} L${x - r * 0.85} ${y + r * 1.6} Z`} fill="#2a2018" stroke={C.gold} strokeWidth={4} />
    <circle cx={x} cy={y} r={r} fill={`url(#gb${x}${y})`} />
    <g stroke="#8a6010" strokeWidth={r * 0.04} fill="none" opacity={0.6} transform={`rotate(${f * 0.8} ${x} ${y})`}>
      <path d={`M${x - r} ${y} Q${x} ${y - r * 0.5} ${x + r} ${y}`} /><path d={`M${x - r} ${y} Q${x} ${y + r * 0.5} ${x + r} ${y}`} /><path d={`M${x} ${y - r} Q${x - r * 0.5} ${y} ${x} ${y + r}`} />
    </g>
    <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.15} fill="#fff" opacity={0.7 + 0.3 * Math.sin(f / 5)} />
  </svg>
);
/** A hand holding a phone to the ear (left side of a Face at fx, fy, size). side = 1 phone on the face's right (screen-right). */
const EarPhone: React.FC<{fx: number; fy: number; size: number; side: 1 | -1; skin: string}> = ({fx, fy, size, side, skin}) => (
  <>
    <div style={{position: 'absolute', left: fx + side * size * 0.42 - size * 0.08, top: fy - size * 0.18, width: size * 0.16, height: size * 0.36, borderRadius: size * 0.03, background: '#111', boxShadow: `0 0 30px ${C.mg}`, rotate: `${side * 12}deg`}} />
    <div style={{position: 'absolute', left: fx + side * size * 0.46 - size * 0.11, top: fy + size * 0.02, width: size * 0.22, height: size * 0.3, borderRadius: size * 0.11, background: skin, boxShadow: 'inset -10px -8px 0 rgba(0,0,0,0.22)', rotate: `${side * 18}deg`}} />
  </>
);

/* ---------- 1. hook: pen over the unsigned contract, phone buzzing, 48 HOURS FROM UNITED → 1.0 s wide flat → 2.0 s the phone, caller hidden ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c1 = 30, c2 = 60;
  return (
    <AbsoluteFill style={{background: '#3a2420'}}>
      {f < c1 && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={c1} from={1.0} to={1.05} origin="45% 55%">
            <Room f={f} blur={6} table={1120} />
            <KeyLight cx={420} cy={760} r={760} color="255,200,150" strength={0.45} />
            <Face x={400} y={700} size={600} expression="worry" to="calm" t={f / 30} gaze={[0.6, 0.55]} yaw={0.16} tilt={6} {...RD} shirt={TEE.top} />
            <Contract x={170} y={1130} w={560} rot={-6} />
            <Pen x={lerp(f, [0, c1], [430, 410])} y={lerp(f, [0, c1], [1520, 1540])} rot={-28} />
            <Phone x={760} y={1250} w={230} rot={10} f={f} />
          </Cam>
        </Hit>
      )}
      {f >= c1 && f < c2 && (
        <Hit f={f} at={c1} amp={6} zoom={0.04}>
          <Cam d={c2 - c1} from={1.08} to={1.0} origin="40% 60%">
            <Room f={f} table={1380} />
            <Figure x={380} y={2180} s={2.6} dir={1} pose={mixPose(poses.stand(f), SEAT, 1)} outfit={TEE} look={RD} face={{expression: 'calm', gaze: [0.9, 0.5]}} ambient={0.9} glow={GLOW} />
            <TableFront y={1380} />
            <Contract x={480} y={1420} w={300} rot={-8} />
            <Phone x={860} y={1430} w={110} rot={12} f={f} />
          </Cam>
          <Flash f={f} at={c1} color="#ffe8d8" peak={0.18} dur={4} />
        </Hit>
      )}
      {f >= c2 && (
        <Hit f={f} at={c2} amp={8} zoom={0.05}>
          <Cam d={d - c2} from={1.0} to={1.1} origin="50% 55%">
            <Room f={f} blur={9} table={700} />
            <Contract x={-80} y={900} w={560} rot={-10} />
            <Phone x={330} y={560} w={420} rot={4} f={f} />
          </Cam>
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['48', 'HOURS', 'FROM', 'UNITED']} f={f} at={0} gap={4} y={250} size={150} accentWords={[0, 1]} accent={C.mg} font="Bebas" />
      {f >= c1 && <Recon />}
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 2. cost: he answers (close-up) → pen dropped on the contract → departures board: MANCHESTER CANCELLED, BARCELONA BOARDING ---------- */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pe = Math.round(wf('cost', 'pen')) - 2, ch = Math.round(wf('cost', 'chose')) - 4, ba = Math.round(wf('cost', 'barcelona'));
  const drop = pe + 6;
  return (
    <AbsoluteFill style={{background: '#3a2420'}}>
      {f < pe && (
        <Cam d={pe} from={1.0} to={1.06} origin="40% 45%">
          <Room f={f} blur={7} table={1500} />
          <KeyLight cx={440} cy={760} r={700} color="255,190,150" strength={0.4} />
          <Face x={440} y={820} size={720} expression="calm" to="shock" t={(f - 14) / 10} gaze={[0.4, 0.1]} yaw={0.2} {...RD} shirt={TEE.top} />
          <EarPhone fx={440} fy={820} size={720} side={1} skin={RD.skin} />
        </Cam>
      )}
      {f >= pe && f < ch && (
        <Hit f={f} at={drop} amp={10} zoom={0.05}>
          <Cam d={ch - pe} from={1.12} to={1.0} origin="50% 60%">
            <Room f={f} blur={8} table={500} />
            <Contract x={200} y={640} w={700} rot={-5} />
            <Pen x={lerp(f, [pe, drop], [470, 430])} y={lerp(f, [pe, drop], [900, 1180]) - (f > drop ? Math.abs(Math.sin((f - drop) / 3)) * 30 * Math.max(0, 1 - (f - drop) / 12) : 0)} rot={lerp(f, [pe, drop, drop + 8], [-70, -12, -4])} len={420} />
          </Cam>
        </Hit>
      )}
      {f >= ch && (
        <Hit f={f} at={ba} amp={8} zoom={0.04}>
          <Cam d={d - ch} from={1.05} to={1.0}>
            <Room f={f} blur={10} table={1600} lamp={0.6} />
            <Face x={300} y={1400} size={520} expression="joy" gaze={[0.9, -0.6]} yaw={0.3} {...RD} shirt={TEE.top} />
            <Departures x={50} y={440} f={f} s={1.04} rows={[{city: 'MANCHESTER', status: 'CANCELLED', col: C.red, flip: ba - 8}, {city: 'BARCELONA', status: 'BOARDING', col: C.mg, flip: ba}]} />
          </Cam>
        </Hit>
      )}
      <TopShade />
      <Recon />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 3. beckham: SUMMER 2003 tactics board: BECKHAM magnet slides off → REAL MADRID; RONALDINHO slides into the gap ---------- */
const Beckham: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bk = Math.round(wf('beckham', 'beckham')), md = Math.round(wf('beckham', 'madrid')), ro = Math.round(wf('beckham', 'ronaldinho')), rp = Math.round(wf('beckham', 'replace'));
  const bx = lerp(f, [md - 8, md + 6], [760, 1250]);
  const rx = lerp(f, [ro - 2, ro + 10], [-200, 760]);
  return (
    <AbsoluteFill style={{background: '#14100c'}}>
      <Hit f={f} at={rp} amp={6} zoom={0.03}>
        <Cam d={d} from={1.04} to={1.0} origin="70% 45%">
          <TacBoard f={f} pulse={{x: 760, y: 420, o: lerp(f, [md, md + 6], [0, 1]) * lerp(f, [ro + 6, ro + 12], [1, 0])}}
            mags={[
              {name: 'SCHOLES', x: 462, y: 470},
              {name: 'KEANE', x: 300, y: 560},
              {name: 'GIGGS', x: 160, y: 420},
              {name: 'BECKHAM', x: bx, y: 420, col: '#d8d4cc'},
              {name: 'RONALDINHO', x: rx, y: 420, col: C.mg, big: true, o: lerp(f, [ro - 2, ro + 2], [0, 1])},
            ]} />
        </Cam>
      </Hit>
      <TopShade />
      <Label text="MAN UNITED · SUMMER 2003" x={70} y={190} inF={bk - 6} f={f} size={58} color={C.gold2} />
      <Stamp text="→ REAL MADRID" x={400} y={1560} inF={md} f={f} color={C.gold} size={96} out={ro} />
      <Stamp text="THE REPLACEMENT" x={300} y={1560} inF={rp - 4} f={f} color={C.mg} size={96} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 4. caller: split-screen call — Ronaldinho (left, looks right) / Rosell (right, looks left, talking); name on the phone ---------- */
const Caller: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rs = Math.round(wf('caller', 'rosell')), fr = Math.round(wf('caller', 'friend'));
  return (
    <AbsoluteFill style={{background: '#1a1014'}}>
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: H, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -270, top: 0, width: W, height: H}}><Room f={f} blur={8} table={1700} /></div>
          <KeyLight cx={270} cy={900} r={500} color="255,190,150" strength={0.35} />
          <Face x={250} y={900} size={520} expression="calm" to="joy" t={(fr - f) < 0 ? (f - fr) / 10 : 0} gaze={[0.8, 0]} yaw={0.35} {...RD} shirt={TEE.top} />
          <EarPhone fx={250} fy={900} size={520} side={1} skin={RD.skin} />
        </div>
        <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: H, overflow: 'hidden', translate: `${lerp(f, [0, 8], [540, 0])}px 0px`}}>
          <svg width={540} height={H} style={{position: 'absolute'}}>
            <defs><radialGradient id="bcn" cx="0.5" cy="0.4" r="0.8"><stop offset="0%" stopColor="#4a2a5a" /><stop offset="100%" stopColor="#120a18" /></radialGradient></defs>
            <rect width={540} height={H} fill="url(#bcn)" />
            {new Array(30).fill(0).map((_, i) => <rect key={i} x={20 + (i % 6) * 86} y={300 + Math.floor(i / 6) * 120} width={50} height={70} fill="#ffd9a0" opacity={0.15 + 0.2 * random('bw' + i)} />)}
          </svg>
          <Face x={290} y={900} size={520} expression="joy" gaze={[-0.8, 0]} yaw={-0.35} talk={0.9} {...RS} shirt={SUIT.top} />
          <EarPhone fx={290} fy={900} size={520} side={-1} skin={RS.skin} />
        </div>
        <div style={{position: 'absolute', left: 534, top: 0, width: 12, height: H, background: C.gold}} />
      </Cam>
      <TopShade />
      <Label text="PARIS" x={70} y={190} inF={0} f={f} size={56} color={C.gold2} />
      <Label text="BARCELONA" x={610} y={190} inF={6} f={f} size={56} color={C.mg2} />
      <Stamp text="SANDRO ROSELL" x={570} y={1300} inF={rs} f={f} color={C.mg} size={66} box />
      <Label text="HIS FRIEND · EX-NIKE" x={600} y={1420} inF={fr} f={f} size={44} color="#fff" />
      <Recon />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 5. promise: MONTHS EARLIER (sepia) — two men at a table, Rosell asks; the question on a card ---------- */
const Promise: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ifw = Math.round(wf('promise', 'if')) - 3;
  return (
    <AbsoluteFill style={{background: '#2a1e14'}}>
      <Cam d={d} from={1.1} to={1.0} origin="50% 60%">
        <Room f={f} table={1320} sepia blur={f > ifw ? 4 : 0} />
        <Figure x={300} y={1900} s={1.8} dir={1} pose={mixPose(poses.stand(f), SEAT, 1)} outfit={TEE} look={RD} face={{expression: 'calm', to: 'joy', t: (f - ifw - 20) / 12, gaze: [0.9, 0.1]}} ambient={0.85} />
        <Figure x={790} y={1900} s={1.8} dir={-1} pose={mixPose(poses.stand(f), {...SEAT, sh: [70, 30]}, 1)} outfit={SUIT} look={RS} face={{expression: 'calm', gaze: [-0.9, 0.1], talk: f > ifw ? 0.8 : 0}} ambient={0.85} />
        <TableFront y={1330} sepia />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(60,40,20,0.18)'}} />
      <TopShade />
      <Label text="MONTHS EARLIER" x={70} y={190} inF={0} f={f} size={58} color={C.sepia} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 440, background: 'rgba(12,8,6,0.9)', border: `6px solid ${C.mg}`, padding: '28px 38px 24px', opacity: lerp(f, [ifw, ifw + 6], [0, 1]), scale: String(lerp(f, [ifw, ifw + 8], [1.15, 1]))}}>
        <div style={{fontFamily: 'Bebas', fontSize: 104, lineHeight: 1.02, color: '#fff', letterSpacing: 2}}>“IF I BECOME BARÇA PRESIDENT, <span style={{color: C.mg}}>WILL YOU COME?”</span></div>
        <div style={{fontFamily: 'Oswald', fontSize: 32, letterSpacing: 3, color: '#ccc', marginTop: 14}}>ROSELL'S QUESTION · AS TOLD BY RONALDINHO (FOURFOURTWO, 2014)</div>
      </div>
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 6. yes: handshake close-up on "yes" → election night: RESULTS · LAPORTA WINS, Rosell celebrating ---------- */
const Yes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ye = Math.round(wf('yes', 'yes')) - 2, th = Math.round(wf('yes', 'then')) - 2, wo = Math.round(wf('yes', 'won'));
  const hs = ye + 4;
  return (
    <AbsoluteFill style={{background: '#2a1e14'}}>
      {f < th && (
        <Hit f={f} at={hs} amp={10} zoom={0.05}>
          <Cam d={th} from={1.08} to={1.0}>
            <Room f={f} blur={8} table={1500} sepia />
            <Figure x={lerp(f, [0, hs], [60, 150])} y={1950} s={2.5} dir={1} pose={mixPose(poses.stand(f), {lean: 6, hips: [10, -10], knees: [0, 0], sh: [lerp(f, [0, hs], [20, 62]), 8], el: [lerp(f, [0, hs], [40, 22]), 10], head: 4}, 1)} outfit={TEE} look={RD} face={{expression: 'calm', to: 'joy', t: (f - hs) / 8, gaze: [0.9, 0]}} ambient={0.9} glow={GLOW} />
            <Figure x={lerp(f, [0, hs], [1020, 930])} y={1950} s={2.5} dir={-1} pose={mixPose(poses.stand(f), {lean: 6, hips: [10, -10], knees: [0, 0], sh: [lerp(f, [0, hs], [20, 62]), 8], el: [lerp(f, [0, hs], [40, 22]), 10], head: 4}, 1)} outfit={SUIT} look={RS} face={{expression: 'joy', gaze: [-0.9, 0]}} ambient={0.9} glow={GLOW} />
            <TableFront y={1500} sepia />
          </Cam>
          <Stamp text="YES" x={420} y={330} inF={hs} f={f} color={C.mg} size={200} rot={-4} box />
        </Hit>
      )}
      {f >= th && (
        <Hit f={f} at={wo} amp={8} zoom={0.04}>
          <Cam d={d - th} from={1.05} to={1.0}>
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <defs><radialGradient id="eln" cx="0.5" cy="0.35" r="0.9"><stop offset="0%" stopColor="#5a2a4a" /><stop offset="100%" stopColor="#0e0810" /></radialGradient></defs>
              <rect width={W} height={H} fill="url(#eln)" />
              {new Array(40).fill(0).map((_, i) => <circle key={i} cx={random('fx' + i) * W} cy={1500 + random('fy' + i) * 300} r={10} fill="#fff" opacity={f > wo && (f + i) % 9 < 2 ? 0.9 : 0} />)}
            </svg>
            <div style={{position: 'absolute', left: 90, top: 380, width: 900, background: 'rgba(8,6,10,0.92)', border: `5px solid ${C.gold}`, padding: '22px 30px'}}>
              <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 6, color: C.gold2}}>BARCELONA ELECTION · 2003</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 18}}>
                <div style={{fontFamily: 'Bebas', fontSize: 78, color: '#fff', width: 300}}>LAPORTA</div>
                <div style={{height: 56, width: lerp(f, [th + 4, wo], [0, 480]), background: C.mg}} />
              </div>
              <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 3, color: '#ddd', marginTop: 10}}>ROSELL ON HIS TEAM</div>
            </div>
            <Figure x={560} y={1800} s={2.2} dir={-1} pose={f > wo ? poses.armsUp(f, 0) : poses.stand(f)} outfit={SUIT} look={RS} face={{expression: f > wo ? 'joy' : 'worry', gaze: [0, -0.3]}} ambient={0.9} glow={GLOW} />
          </Cam>
          <Stamp text="WON" x={640} y={1000} inF={wo} f={f} color={C.mg} size={170} rot={-6} box />
        </Hit>
      )}
      <TopShade />
      <Recon />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 7. word: the contract stays unsigned (stamp), he stands and walks out of frame right ---------- */
const Word: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const kw = Math.round(wf('word', 'kept')), wd = Math.round(wf('word', 'word'));
  return (
    <AbsoluteFill style={{background: '#3a2420'}}>
      <Hit f={f} at={wd} amp={8} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.06} origin="40% 70%">
          <Room f={f} table={1380} />
          <Figure x={lerp(f, [kw, d], [600, 880])} y={lerp(f, [kw - 6, kw + 2], [1960, 1880])} s={1.9} dir={1} pose={f < kw - 4 ? mixPose(poses.stand(f), SEAT, 1) : poses.walk(f / 1.2)} outfit={TEE} look={RD} face={{expression: 'determined', gaze: [0.9, 0]}} ambient={0.9} glow={GLOW} />
          <TableFront y={1380} />
          <Contract x={70} y={1240} w={400} rot={-8} stamp={lerp(f, [wd, wd + 6], [0, 1])} />
          <Pen x={140} y={1560} rot={-4} len={250} />
        </Cam>
      </Hit>
      <TopShade />
      <Recon />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 8. united: board — RONALDINHO magnet drops off; calendar JULY → AUGUST 2003; £12.24M; an 18-year-old backlit in a tunnel (face hidden) ---------- */
const United: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mv = Math.round(wf('united', 'move')), wk = Math.round(wf('united', 'weeks')), tw = Math.round(wf('united', 'twelve')), ei = Math.round(wf('united', 'eighteenyearold')) - 4, li = Math.round(wf('united', 'lisbon'));
  return (
    <AbsoluteFill style={{background: '#14100c'}}>
      {f < ei && (
        <Hit f={f} at={tw} amp={8} zoom={0.04}>
          <Cam d={ei} from={1.0} to={1.04}>
            <TacBoard f={f} pulse={{x: 760, y: 420, o: lerp(f, [mv, mv + 6], [0, 1])}}
              mags={[{name: 'SCHOLES', x: 462, y: 470}, {name: 'KEANE', x: 300, y: 560}, {name: 'GIGGS', x: 160, y: 420},
                {name: 'RONALDINHO', x: 760, y: lerp(f, [0, 10], [420, 1400]), col: C.mg, big: true, o: lerp(f, [4, 12], [1, 0])}]} />
            <div style={{position: 'absolute', left: 300, top: 700, width: 480, background: '#f3eee2', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', textAlign: 'center', opacity: lerp(f, [wk - 4, wk], [0, 1]), rotate: '-3deg'}}>
              <div style={{background: C.mg, height: 60, fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 6, color: '#fff', lineHeight: '60px'}}>2003</div>
              <div style={{fontFamily: 'Bebas', fontSize: 180, color: '#1a1214', lineHeight: 1, padding: '10px 0 4px', scale: `1 ${f > wk + 8 && f < wk + 12 ? 0.2 : 1}`}}>{f < wk + 10 ? 'JULY' : 'AUGUST'}</div>
            </div>
          </Cam>
          <Stamp text="£12.24M" x={290} y={1120} inF={tw} f={f} color={C.gold} size={190} rot={-5} box />
        </Hit>
      )}
      {f >= ei && (
        <Cam d={d - ei} from={1.0} to={1.12} origin="50% 55%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><radialGradient id="tun" cx="0.5" cy="0.45" r="0.55"><stop offset="0%" stopColor="#fff4d8" /><stop offset="30%" stopColor="#e8b860" /><stop offset="100%" stopColor="#0a0806" /></radialGradient></defs>
            <rect width={W} height={H} fill="#0a0806" />
            <path d="M140 1920 L140 700 Q540 300 940 700 L940 1920 Z" fill="url(#tun)" />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${140 + i * 40} ${1920} L${140 + i * 40} ${720 - i * 30} Q540 ${320 + i * 40} ${940 - i * 40} ${720 - i * 30} L${940 - i * 40} 1920`} stroke="#1a1410" strokeWidth={6} fill="none" opacity={0.6} />)}
          </svg>
          <div style={{filter: 'brightness(0.08)'}}>
            <Figure x={540} y={lerp(f, [ei, d], [1600, 1700])} s={lerp(f, [ei, d], [1.7, 2.0])} dir={1} pose={poses.walk(f / 1.3)} outfit={{kind: 'tee', top: '#ddd', bottom: '#333', shoes: '#111'}} look={CR} face={{expression: 'determined'}} ambient={0.4} />
          </div>
        </Cam>
      )}
      <TopShade />
      {f >= ei && <Label text="18 · FROM LISBON" x={70} y={190} inF={li - 4} f={f} size={62} color={C.gold2} />}
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 9. reveal: the light comes on — generic teen face, name stamp, hold ---------- */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = Math.round(wf('reveal', 'cristiano')) - 2;
  return (
    <AbsoluteFill style={{background: '#0a0806'}}>
      <Hit f={f} at={cr} amp={12} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.05}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><radialGradient id="rvl" cx="0.5" cy="0.4" r="0.7"><stop offset="0%" stopColor="#ffe8b0" /><stop offset="60%" stopColor="#7a4a18" /><stop offset="100%" stopColor="#0a0806" /></radialGradient></defs>
            <rect width={W} height={H} fill="url(#rvl)" opacity={lerp(f, [cr - 2, cr + 4], [0.15, 1])} />
          </svg>
          <div style={{filter: `brightness(${lerp(f, [cr - 2, cr + 4], [0.08, 1])})`}}>
            <Face x={540} y={860} size={760} expression="determined" gaze={[0, 0.05]} yaw={0} blink={false} {...CR} shirt="#e8e4dc" />
          </div>
        </Cam>
        <Flash f={f} at={cr} color="#fff4d8" peak={0.5} dur={7} />
      </Hit>
      <TopShade />
      <Stamp text="CRISTIANO RONALDO" x={70} y={1340} inF={cr + 2} f={f} color={C.gold} size={126} box />
      <Label text="SIGNED · 12 AUG 2003" x={90} y={1510} inF={cr + 8} f={f} size={48} color="#fff" />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 10. payoff: split — top 2005 · RONALDINHO · BALLON D'OR; bottom 2008 · RONALDO · BALLON D'OR ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const a = Math.round(wf('payoff', 'ballon')) - 4, b = Math.round(wf('payoff', 'three')) - 2, r2 = Math.round(wf('payoff', 'ronaldo'));
  const panel = (top: number, at: number, look: {skin: string; hair: any; hairColor: string; rim: string}, shirt: string, year: string, name: string, col: string) => (
    <div style={{position: 'absolute', left: 0, top, width: W, height: 740, overflow: 'hidden', opacity: lerp(f, [at - 10, at - 4], [0, 1]), translate: `${lerp(f, [at - 10, at], [top < 800 ? -200 : 200, 0])}px 0px`}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 30% 50%, ${col}55, #0c0a08 70%)`}} />
      <Face x={300} y={350} size={440} expression="joy" gaze={[0.6, -0.2]} yaw={0.25} {...look} shirt={shirt} />
      <div style={{position: 'absolute', left: 0, top: -560}}><GoldBall x={800} y={960} r={120} f={f} /></div>
      <div style={{position: 'absolute', left: 700, top: 40, fontFamily: 'Bebas', fontSize: 120, color: '#fff', letterSpacing: 3, lineHeight: 1, textShadow: '0 4px 14px #000'}}>{year}</div>
      <div style={{position: 'absolute', left: 60, top: 660, fontFamily: 'Oswald', fontWeight: 600, fontSize: 52, color: col, letterSpacing: 4, background: 'rgba(0,0,0,0.78)', padding: '4px 18px'}}>{name}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#0c0a08'}}>
      <Hit f={f} at={r2} amp={8} zoom={0.04}>
        {panel(140, 8, RD, TEE.top, '2005', "RONALDINHO · BALLON D'OR", C.mg2)}
        {panel(900, b, CR, '#e8e4dc', '2008', "RONALDO · BALLON D'OR", C.gold2)}
        <div style={{position: 'absolute', left: 0, top: 886, width: W, height: 10, background: C.gold, opacity: lerp(f, [b - 10, b - 4], [0, 1])}} />
      </Hit>
      <Particles n={50} color={C.gold2} seed="po" speed={0.6} size={[3, 7]} dir={[0, 1]} opacity={0.5} />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 11. loop: the phone on the table between two golden balls; ONE CALL → TWO BALLON D'ORS; "RONALDINHO or RONALDO?" ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = Math.round(wf('loop', 'two')) - 2;
  return (
    <AbsoluteFill style={{background: '#3a2420'}}>
      <Hit f={f} at={tw} amp={10} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 60%">
          <Room f={f} blur={5} table={1150} />
          <GoldBall x={230} y={1180} r={110} f={f} o={lerp(f, [tw, tw + 5], [0, 1])} />
          <GoldBall x={850} y={1180} r={110} f={f} o={lerp(f, [tw + 3, tw + 8], [0, 1])} />
          <Phone x={430} y={1050} w={220} rot={4} f={f} buzz={f < tw} name={f < tw ? null : 'ROSELL'} sub={f < tw ? 'INCOMING CALL' : 'CALL ENDED'} />
        </Cam>
      </Hit>
      <TopShade />
      <Stamp text="ONE CALL" x={70} y={230} inF={0} f={f} color="#fff" size={130} />
      <Stamp text="TWO BALLON D'ORS" x={70} y={360} inF={tw} f={f} color={C.gold} size={130} />
      <Stamp text="RONALDINHO or RONALDO?" x={70} y={1540} inF={tw + 18} f={f} color={C.mg} size={92} box />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'forty-eight': '48', 'twelve': '£12', 'million': 'MILLION', 'pounds': '', 'eighteen-year-old': '18-YEAR-OLD'};
export const RdhVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, cost: Cost, beckham: Beckham, caller: Caller, promise: Promise, yes: Yes, word: Word, united: United, reveal: Reveal, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1600, height: 280, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1690} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => { const k = s.toLowerCase().replace(/[.,:?]/g, ''); return k in DISPLAY ? DISPLAY[k] : s; }}
      emph={['rang.', 'barcelona.', 'madrid.', 'rosell,', 'come?', 'yes.', 'won', 'word.', 'lisbon.', 'ronaldo.', "d'or.", 'winners.']} emphColor={C.mg}
      style={{fontFamily: 'Bebas', fontSize: 96, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const rdhFrames = Math.ceil((timing.duration + 0.8) * FPS);
