import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Grv_scenes.json';

/* ---------- Jimmy Greaves and the 1966 World Cup final: fit, left out by Alf Ramsey → injured v France (group stage,
 14 stitches) → Geoff Hurst in, only goal v Argentina → Ramsey keeps the winning team → Hurst hat-trick, England 4–2
 West Germany, Wembley 1966 → Greaves on the touchline in a suit → only the 11 on the pitch got medals → 43 years later,
 10 Downing Street (10 Jun 2009), the Prime Minister hands him one → 44 England goals, a medal 43 years late.
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs, no shirt numbers
 (England = plain red top, France = plain blue, West Germany = plain white). Team sheets carry grey bars, not names.
 Key colour: copper afternoon sun + cream (Fowler violet, Boxing Day blue, Shearer red, Rattín yellow/red, Bartram silver,
 Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec): object → decision before chronology. The team sheet (object) and his face are on frame 0; the decision
 ("Ramsey left him out") lands at 3.1 s; the place and year only at 18.9 s. */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', cu: '#ff8a3d', cu2: '#ffc08a', cream: '#f4ecd8', red: '#d8262b', night: '#120c08', blue: '#2f56b0'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const ENG = {kind: 'kit' as const, top: '#c8202a', trim: '#f4ecd8', bottom: '#f4ecd8', socks: '#c8202a', shoes: '#111'};
const FRA = {kind: 'kit' as const, top: '#2f56b0', trim: '#f4ecd8', bottom: '#f4ecd8', socks: '#c8202a', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#2a2a30', trim: '#e8e2d6', bottom: '#22222a', shoes: '#111'};
const OLD_SUIT = {kind: 'shirt' as const, top: '#2c3446', trim: '#e8e2d6', bottom: '#222634', shoes: '#111'};
const GRV = {skin: '#f0c6a2', hair: 'swept' as const, hairColor: '#3a2618', rim: '#ffc08a'};
const GRV_OLD = {skin: '#eebd9c', hair: 'short' as const, hairColor: '#e6e2dc', rim: '#ffd27a'};
const HUR = {skin: '#eebf98', hair: 'curly' as const, hairColor: '#5a3a22', rim: '#ffd27a'};
const RAM = {skin: '#e9bd96', hair: 'short' as const, hairColor: '#6a6460', rim: '#ffd27a'};
const FR = {skin: '#e8b890', hair: 'buzz' as const, hairColor: '#20160e', rim: '#9ab8ff'};
const PM = {skin: '#eebf98', hair: 'short' as const, hairColor: '#4a4440', rim: '#ffd27a'};
const GLOW = 'rgba(255,192,138,0.42)';
const GLOWG = 'rgba(255,214,120,0.4)';

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean; out?: number}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.66)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/* ---------- sets ---------- */
/** 1960s ground in the afternoon sun: copper sky, terraces, striped pitch, optional twin towers. */
const Ground: React.FC<{f: number; horizon?: number; towers?: boolean; crowd?: number; sun?: number}> = ({f, horizon = 900, towers = false, crowd = 1, sun = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3a2a3a" /><stop offset="60%" stopColor="#b8643a" /><stop offset="100%" stopColor="#f0a868" /></linearGradient>
      <linearGradient id="gpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5c8a3e" /><stop offset="100%" stopColor="#2a4a1e" /></linearGradient>
      <radialGradient id="gsun"><stop offset="0%" stopColor="rgba(255,230,180,1)" /><stop offset="100%" stopColor="rgba(255,200,140,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#gsky)" />
    <circle cx={820} cy={horizon - 520} r={420} fill="url(#gsun)" opacity={0.7 * sun} />
    {towers && [300, 780].map((x, i) => (
      <g key={i} fill="#e8d8c0" opacity={0.92}>
        <rect x={x - 44} y={horizon - 520} width={88} height={260} />
        <path d={`M${x - 44} ${horizon - 520} Q${x} ${horizon - 600} ${x + 44} ${horizon - 520} Z`} />
        <rect x={x - 6} y={horizon - 640} width={12} height={60} fill="#e8d8c0" />
        {[0, 1, 2].map((k) => <rect key={k} x={x - 30 + k * 22} y={horizon - 490} width={12} height={70} fill="#8a6a50" />)}
      </g>
    ))}
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#3a2a22" />
    {new Array(Math.round(260 * crowd)).fill(0).map((_, i) => (
      <circle key={i} cx={(i * 29) % 1080 + random('gx' + i) * 20} cy={horizon - 282 + Math.floor(i / 37) * 38 + random('gy' + i) * 8 + Math.sin(f / 5 + i) * 1.8} r={7} fill={['#2a2420', '#c8202a', '#e8e2d6', '#4a3a30', '#6a5a4a'][i % 5]} opacity={0.75} />
    ))}
    <path d={`M-400 ${horizon} L1480 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#gpitch)" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${-400 + i * 270} ${horizon} L${-900 + i * 420} 1920`} stroke="#a8d090" strokeWidth={80} opacity={0.07} />)}
    <path d={`M-200 ${horizon + 60} L1280 ${horizon + 60}`} stroke="#f4ecd8" strokeWidth={5} opacity={0.6} />
  </svg>
);
/** Dressing room: tiled wall, bench, pegs, warm window light. */
const Room: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id="rwin" cx="0.7" cy="0.25"><stop offset="0%" stopColor="#ffcf98" /><stop offset="100%" stopColor="#3a2418" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#rwin)" />
    {new Array(12).fill(0).map((_, r) => new Array(8).fill(0).map((_, c) => <rect key={r + '-' + c} x={c * 140 + (r % 2) * 70 - 70} y={r * 80 + 200} width={134} height={74} fill="#e6d4b8" opacity={0.08} />))}
    <rect x={640} y={140} width={360} height={420} fill="#ffe8c0" opacity={0.25} />
    {[120, 300, 480].map((x, i) => <g key={i}><circle cx={x} cy={420} r={10} fill="#2a1a10" /><path d={`M${x - 50} 430 L${x + 50} 430 L${x + 70} 700 L${x - 70} 700 Z`} fill={i === 1 ? '#c8202a' : '#5a3a2a'} opacity={0.55} /></g>)}
    <rect x={-20} y={1360} width={1120} height={60} fill="#5a3a22" /><rect x={-20} y={1420} width={1120} height={500} fill="#2a1a10" />
    {new Array(14).fill(0).map((_, i) => <circle key={'d' + i} cx={80 + random('dd' + i) * 900} cy={200 + random('dh' + i) * 900} r={3 + random('dr' + i) * 4} fill="#ffe2a0" opacity={0.18 + 0.15 * Math.sin(f / 9 + i)} />)}
  </svg>
);
/** A team sheet: heading, 11 grey bars (no invented names), optional gap highlight. */
const Sheet: React.FC<{x: number; y: number; w?: number; head: string; sub?: string; rot?: number; stamp?: string; stampO?: number; s?: number}> = ({x, y, w = 560, head, sub, rot = 0, stamp, stampO = 1, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, rotate: `${rot}deg`, scale: String(s), transformOrigin: '50% 0%', background: '#f3ecd9', boxShadow: '0 24px 50px rgba(0,0,0,0.6)', paddingBottom: 30}}>
    <div style={{padding: '24px 32px 14px', fontFamily: 'Bebas', fontSize: 80, color: '#1a1410', letterSpacing: 6, borderBottom: '4px solid #1a1410', lineHeight: 1}}>{head}</div>
    {sub && <div style={{padding: '8px 32px 0', fontFamily: 'Oswald', fontSize: 30, letterSpacing: 4, color: '#5a4a3a'}}>{sub}</div>}
    {new Array(11).fill(0).map((_, i) => (
      <div key={i} style={{display: 'flex', alignItems: 'center', margin: '16px 32px 0', gap: 18}}>
        <div style={{fontFamily: 'Oswald', fontSize: 28, color: '#5a4a3a', width: 34}}>{i + 1}</div>
        <div style={{height: 14, width: `${[62, 54, 70, 58, 66, 50, 72, 60, 56, 68, 52][i]}%`, background: '#b9ae98', opacity: 0.8}} />
      </div>
    ))}
    {stamp && <div style={{position: 'absolute', left: 40, right: 40, top: '42%', textAlign: 'center', fontFamily: 'Bebas', fontSize: 120, color: C.red, border: `8px solid ${C.red}`, rotate: '-8deg', opacity: stampO, lineHeight: 1.05}}>{stamp}</div>}
  </div>
);
const Ball: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 30, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <ellipse cx={x} cy={y + r * 0.95} rx={r * 1.1} ry={r * 0.28} fill="#000" opacity={0.3} />
    <circle cx={x} cy={y} r={r} fill="#b8743a" stroke="#4a2a14" strokeWidth={Math.max(2, r * 0.07)} />
    <path d={`M${x - r} ${y} Q${x} ${y - r * 0.3} ${x + r} ${y} M${x} ${y - r} Q${x + r * 0.3} ${y} ${x} ${y + r}`} stroke="#5a3418" strokeWidth={Math.max(2, r * 0.06)} fill="none" />
  </svg>
);
const Board: React.FC<{l: string; ls: string; r: string; rs: string; y?: number; sub?: string; f: number; inF?: number; flip?: number}> = ({l, ls, r, rs, y = 220, sub, f, inF = 0, flip}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `0px ${lerp(f, [inF, inF + 10], [-40, 0])}px`}}>
    <div style={{background: 'rgba(18,12,8,0.94)', border: `5px solid ${C.gold}`, padding: '16px 30px 12px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 84, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, color: '#fff', alignItems: 'center'}}>
        <span>{l}</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px', display: 'inline-block', scale: flip !== undefined ? String(lerp(f, [flip, flip + 3, flip + 9], [1, 1.35, 1])) : undefined}}>{ls}</span>
        <span style={{color: C.gold}}>–</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px'}}>{rs}</span>
        <span>{r}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, color: C.gold, marginTop: 6}}>{sub}</div>}
    </div>
  </div>
);
const Medal: React.FC<{x: number; y: number; r?: number; o?: number; empty?: boolean; glow?: number}> = ({x, y, r = 40, o = 1, empty, glow = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, filter: glow ? `drop-shadow(0 0 ${30 * glow}px rgba(255,214,120,0.9))` : undefined}}>
    {!empty && <path d={`M${x - r * 0.5} ${y - r * 2.4} L${x - r * 0.2} ${y - r * 0.9} L${x + r * 0.2} ${y - r * 0.9} L${x + r * 0.5} ${y - r * 2.4} Z`} fill="#c8202a" />}
    {empty ? <circle cx={x} cy={y} r={r} fill="none" stroke="#f4ecd8" strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
      : <><circle cx={x} cy={y} r={r} fill="#d4a017" stroke="#8a6410" strokeWidth={r * 0.1} /><circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#ffe08a" strokeWidth={r * 0.06} /><path d={`M${x - r * 0.25} ${y + r * 0.3} L${x} ${y - r * 0.4} L${x + r * 0.25} ${y + r * 0.3} Z`} fill="#ffe08a" opacity={0.8} /></>}
  </svg>
);

/* ---------- 1. hook: Greaves reads the final team sheet → the decision → Ramsey ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cut = 30; // wide at 1.0 s
  const fi = Math.round(wf('hook', 'final')) - 2;
  return (
    <AbsoluteFill style={{background: '#3a2418'}}>
      {f < cut && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={cut} from={1.0} to={1.05} origin="50% 40%">
            <Room f={f} />
            <KeyLight cx={560} cy={700} r={760} color="255,200,150" strength={0.55} />
            <Face x={560} y={860} size={660} expression="determined" to="worry" t={lerp(f, [4, cut], [0, 1])} gaze={[0, 0.75]} yaw={lerp(f, [0, cut], [-0.1, 0.1])} hair={GRV.hair} skin={GRV.skin} hairColor={GRV.hairColor} rim={GRV.rim} shirt={ENG.top} />
            <Sheet x={200} y={lerp(f, [0, cut], [1260, 1230])} w={680} head="ENGLAND · FINAL" rot={lerp(f, [0, cut], [-4, -2])} />
          </Cam>
        </Hit>
      )}
      {f >= cut && (
        <Hit f={f} at={fi} amp={8} zoom={0.05}>
          <Cam d={d - cut} from={1.08} to={1.0} origin="50% 60%">
            <Ground f={f} horizon={1000} towers sun={1.1} />
            <KeyLight cx={540} cy={1200} r={700} color="255,200,150" strength={0.35} />
            {/* the team walk out into the sun; he stays at the tunnel mouth */}
            {[0, 1, 2, 3, 4, 5].map((i) => <Figure key={i} x={lerp(f, [cut, d], [380 + i * 70, 300 + i * 90])} y={lerp(f, [cut, d], [1420, 1320]) - i * 6} s={1.0} dir={1} pose={poses.walk(f + i * 7)} outfit={ENG} look={{...HUR, hair: (['short', 'swept', 'curly', 'buzz', 'short', 'bald'] as const)[i]}} face={{expression: 'determined'}} ambient={0.75} glow={GLOW} />)}
            <Figure x={200} y={1880} s={2.4} dir={1} pose={mixPose(poses.stand(f), poses.slump(1), lerp(f, [cut, d], [0, 0.6]))} outfit={ENG} look={GRV} face={{expression: 'worry', to: 'sad', t: lerp(f, [cut, d], [0, 1]), gaze: [0.8, -0.2]}} ambient={0.85} glow={GLOW} />
          </Cam>
          <Flash f={f} at={cut} color="#fff1d0" peak={0.2} dur={4} />
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['FIT', 'FOR', 'THE', 'FINAL']} f={f} at={0} gap={4} y={200} size={170} accentWords={[3]} accent={C.cu2} font="Bebas" />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 2. decision: Ramsey close-up, LEFT OUT ---------- */
const Decision: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = Math.round(wf('decision', 'alf')) - 2, le = Math.round(wf('decision', 'left')) - 1;
  return (
    <AbsoluteFill style={{background: '#2a1a10'}}>
      <Hit f={f} at={le} amp={12} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.06} origin="40% 45%">
          <Room f={f} />
          <KeyLight cx={400} cy={760} r={700} color="255,200,150" strength={0.5} />
          <Face x={400} y={720} size={620} expression="calm" to="determined" t={lerp(f, [al, le], [0, 1])} gaze={[0.7, 0.1]} yaw={0.35} hair={RAM.hair} skin={RAM.skin} hairColor={RAM.hairColor} rim={RAM.rim} shirt={SUIT.top} talk={lerp(f, [al, al + 4, le + 10, le + 14], [0, 1, 1, 0])} />
          <Sheet x={560} y={980} w={480} head="FINAL XI" rot={4} s={1} stamp={f >= le ? 'NO GREAVES' : undefined} stampO={lerp(f, [le, le + 4], [0, 1])} />
        </Cam>
        <Flash f={f} at={le} color="#ff6a3a" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Label text="ALF RAMSEY · MANAGER" x={70} y={190} color="#fff" inF={al} f={f} size={62} out={le - 4} />
      <Stamp text="LEFT OUT" x={70} y={180} inF={le} f={f} color={C.cu2} size={130} rot={-3} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 3. injury: v France, studs down the shin, 14 stitches ---------- */
const Injury: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('injury', 'france'), st = Math.round(wf('injury', 'studs')), ra = Math.round(wf('injury', 'raked')), fo = Math.round(wf('injury', 'fourteen')) - 2;
  const contact = ra + 2;
  const close = f >= fo;
  return (
    <AbsoluteFill style={{background: C.night}}>
      {!close && (
        <Hit f={f} at={contact} amp={14} zoom={0.07}>
          <Cam d={fo} from={1.0} to={1.07} origin={`${lerp(f, [0, fo], [40, 58])}% 72%`}>
            <Ground f={f} horizon={1000} />
            <KeyLight cx={540} cy={1400} r={700} color="255,200,150" strength={0.35} />
            {/* Greaves dribbles right; the defender slides in from the right; contact → he goes down */}
            <Figure x={lerp(f, [0, contact, contact + 10], [180, 520, 560])} y={1640} s={2.0} dir={1} pose={f < contact ? poses.run(f / 2.4, 0.9) : mixPose(poses.run(4, 0.9), poses.bend(1), lerp(f, [contact, contact + 8], [0, 1]))} outfit={ENG} look={GRV} face={{expression: f < contact ? 'determined' : 'pain', gaze: [0.5, 0.3]}} ambient={0.85} glow={GLOW} />
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${lerp(f, [st - 6, contact], [980, 700])}px 1640px`, rotate: `${lerp(f, [st - 4, contact - 2], [0, -62])}deg`}}>
              <Figure x={lerp(f, [st - 6, contact], [1000, 700])} y={1640} s={2.0} dir={-1} pose={f < st - 4 ? poses.run(f / 2.4, 0.9) : poses.kick(lerp(f, [st - 4, contact], [0, 0.5]))} outfit={FRA} look={FR} face={{expression: 'determined', gaze: [-0.6, 0.5]}} ambient={0.8} glow="rgba(160,190,255,0.35)" />
            </div>
            <Ball x={lerp(f, [0, contact, contact + 14], [260, 600, 820])} y={1680} r={24} />
          </Cam>
          <Flash f={f} at={contact} color="#ff4a3a" peak={0.3} dur={5} />
        </Hit>
      )}
      {close && (
        <Hit f={f} at={fo + 2} amp={8} zoom={0.05}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #5a3a28 0%, #140c08 80%)'}} />
          {/* shin close-up: white sock rolled down, a strip of 14 stitches (no wound drawn) */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <path d="M330 520 Q300 1100 360 1700 L720 1700 Q780 1100 750 520 Z" fill="#eebd96" />
            <path d="M330 520 Q300 1100 360 1700" stroke="#c8946e" strokeWidth={16} fill="none" opacity={0.5} />
            <rect x={350} y={1500} width={390} height={220} rx={30} fill="#c8202a" />
            <rect x={350} y={1500} width={390} height={40} fill="#f4ecd8" />
            {new Array(14).fill(0).map((_, i) => {
              const y = 700 + i * 52, o = lerp(f, [fo + 2 + i * 1.6, fo + 4 + i * 1.6], [0, 1]);
              return <g key={i} opacity={o}><path d={`M${520} ${y} L${590} ${y + 24} M${590} ${y} L${520} ${y + 24}`} stroke="#3a1a1a" strokeWidth={6} strokeLinecap="round" /></g>;
            })}
            <path d="M555 690 L555 1430" stroke="#a04a3a" strokeWidth={5} opacity={0.55} />
          </svg>
          <Face x={860} y={560} size={330} expression="pain" to="sad" t={lerp(f, [fo, fo + 20], [0, 1])} gaze={[-0.6, 0.7]} yaw={-0.3} hair={GRV.hair} skin={GRV.skin} hairColor={GRV.hairColor} rim={GRV.rim} shirt={ENG.top} />
        </Hit>
      )}
      <TopShade />
      {!close && <Recon />}
      <Label text="v FRANCE · GROUP STAGE" x={70} y={190} color="#fff" inF={fr - 4} f={f} size={60} out={fo - 4} />
      <Stamp text="14 STITCHES" x={70} y={190} inF={fo + 2} f={f} color={C.cu2} size={120} rot={-3} box />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 4. replace: Geoff Hurst in, the only goal v Argentina ---------- */
const Replace: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ge = Math.round(wf('replace', 'geoff')) - 3, pl = wf('replace', 'place'), sc = Math.round(wf('replace', 'scored')) - 1, ar = Math.round(wf('replace', 'argentina')) - 2;
  const hit = sc, net = sc + 8;
  const t = lerp(f, [hit, net], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={net} amp={10} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 55%">
          <Ground f={f} horizon={820} sun={0.8} />
          {/* goal at the top of frame */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <g opacity={0.95}>{new Array(12).fill(0).map((_, i) => <path key={i} d={`M${260 + i * 50} 700 Q${260 + i * 50 + lerp(f, [net, net + 3, net + 14], [0, 1, 0]) * 12 * Math.sin(i)} 780 ${260 + i * 50} 880`} stroke="#fff" strokeWidth={2} opacity={0.35} />)}
              <rect x={240} y={690} width={20} height={200} fill="#fafafa" /><rect x={820} y={690} width={20} height={200} fill="#fafafa" /><rect x={240} y={690} width={600} height={18} fill="#fafafa" /></g>
          </svg>
          <Figure x={lerp(f, [0, hit], [60, 430])} y={1700} s={2.3} dir={1} pose={f < hit - 4 ? poses.run(f / 2.3, 1) : f < net + 6 ? poses.kick(lerp(f, [hit - 4, hit + 4], [0, 1])) : poses.celebrate(f)} outfit={ENG} look={HUR} face={{expression: f < net ? 'determined' : 'joy', gaze: [0.2, -0.6]}} ambient={0.9} glow={GLOWG} />
          <Ball x={f < hit ? lerp(f, [0, hit], [140, 520]) : lerp(t, [0, 1], [520, 640])} y={f < hit ? 1760 : lerp(t, [0, 1], [1760, 790])} r={f < hit ? 30 : lerp(t, [0, 1], [30, 16])} />
        </Cam>
        <Board l="ENGLAND" ls={f >= net ? '1' : '0'} r="ARGENTINA" rs="0" y={420} f={f} inF={ar} flip={net} sub="QUARTER-FINAL" />
        <Flash f={f} at={net} color="#fff1d0" peak={0.25} dur={5} />
      </Hit>
      <TopShade />
      <Recon />
      <Label text="GEOFF HURST" x={70} y={190} color="#fff" inF={ge} f={f} size={76} />
      <Label text="IN FOR GREAVES" x={70} y={290} color={C.cu2} inF={Math.round(pl) - 2} f={f} size={54} out={ar - 2} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 5. ruling: fit again → same team ---------- */
const Ruling: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = Math.round(wf('ruling', 'fit')) - 1, bu = Math.round(wf('ruling', 'but')) - 2, ke = Math.round(wf('ruling', 'kept')) - 1;
  const two = f >= bu;
  return (
    <AbsoluteFill style={{background: '#2a1a10'}}>
      {!two && (
        <Cam d={bu} from={1.0} to={1.06} origin="50% 45%">
          <Ground f={f} horizon={1150} sun={1.2} />
          <KeyLight cx={540} cy={800} r={700} color="255,200,150" strength={0.5} />
          {/* training: he juggles the ball, fit again */}
          <Figure x={540} y={2150} s={3.2} dir={1} pose={poses.kick(0.5 + 0.5 * Math.sin(f / 5))} outfit={ENG} look={GRV} face={{expression: 'determined', to: 'joy', t: lerp(f, [fi, fi + 10], [0, 1]), gaze: [0.1, 0.6]}} ambient={0.95} glow={GLOW} />
          <Ball x={600} y={1250 - Math.abs(Math.sin(f / 5)) * 220} r={46} />
        </Cam>
      )}
      {two && (
        <Hit f={f} at={ke} amp={10} zoom={0.05}>
          <Cam d={d - bu} from={1.06} to={1.0} origin="55% 45%">
            <Room f={f} />
            <KeyLight cx={540} cy={900} r={700} color="255,200,150" strength={0.45} />
            <Figure x={850} y={1960} s={2.6} dir={-1} pose={poses.point(lerp(f, [ke - 4, ke + 4], [0, 0.6]))} outfit={SUIT} look={RAM} face={{expression: 'determined', gaze: [-0.7, -0.1]}} ambient={0.9} glow={GLOWG} />
            <Sheet x={110} y={lerp(f, [bu, ke], [620, 560])} w={520} head="FINAL XI" rot={-3} />
          </Cam>
          <Flash f={f} at={ke} color="#fff1d0" peak={0.2} dur={4} />
        </Hit>
      )}
      <TopShade />
      <Stamp text="FIT AGAIN" x={70} y={190} inF={fi} f={f} color="#fff" size={120} rot={-2} box out={bu - 3} />
      <Stamp text="UNCHANGED" x={70} y={190} inF={ke} f={f} color={C.cu2} size={120} rot={-3} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 6. cost: Wembley 1966, the hat-trick, 4–2 ---------- */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wb = wf('cost', 'wembley'), hu = Math.round(wf('cost', 'hurst')), ha = Math.round(wf('cost', 'hat-trick')) - 2, fo = Math.round(wf('cost', 'four-two')) - 2;
  const strikes = [hu - 2, hu + 10, ha + 4];
  const k = strikes.filter((s) => f >= s).length;
  const last = strikes[Math.max(0, k - 1)];
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={k ? last + 2 : -99} amp={9} zoom={0.05}>
        <Cam d={d} from={1.08} to={1.0} origin="50% 60%">
          <Ground f={f} horizon={980} towers crowd={1.2} />
          <KeyLight cx={540} cy={1300} r={720} color="255,200,150" strength={0.35} />
          <Figure x={540} y={1900} s={2.6} dir={k % 2 ? -1 : 1} pose={f >= fo ? poses.celebrate(f) : f >= last && f < last + 8 ? poses.kick(lerp(f, [last, last + 6], [0.2, 1])) : poses.run(f / 2.3, 0.8)} outfit={ENG} look={HUR} face={{expression: f >= fo ? 'joy' : 'determined', gaze: [0.2, -0.5]}} ambient={0.9} glow={GLOWG} />
        </Cam>
        {/* three ball icons fill as the hat-trick counts up */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', gap: 40, opacity: lerp(f, [hu - 4, hu], [0, 1]) * lerp(f, [fo - 4, fo], [1, 0])}}>
          {[0, 1, 2].map((i) => <div key={i} style={{width: 110, height: 110, borderRadius: 55, background: k > i ? '#b8743a' : 'transparent', border: `6px solid ${k > i ? C.gold : 'rgba(255,255,255,0.4)'}`, scale: String(f >= strikes[i] ? lerp(f, [strikes[i], strikes[i] + 3, strikes[i] + 8], [1, 1.4, 1]) : 1)}} />)}
        </div>
        <Board l="ENGLAND" ls="4" r="W. GERMANY" rs="2" y={440} f={f} inF={fo} flip={fo + 2} sub="WORLD CUP FINAL · WEMBLEY · 1966" />
        <Flash f={f} at={fo + 2} color="#fff1d0" peak={0.25} dur={5} />
      </Hit>
      <TopShade />
      <Recon />
      <Label text="WEMBLEY · 1966" x={70} y={190} inF={wb - 3} f={f} size={70} out={ha - 2} />
      <Stamp text="HAT-TRICK" x={70} y={190} inF={ha} f={f} color="#fff" size={120} rot={-3} box out={fo - 3} />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 7. suit (signature 1): he watches the celebration from the touchline, in a suit ---------- */
const Suit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wa = wf('suit', 'watched'), su = Math.round(wf('suit', 'suit')) - 1;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={su} amp={5} zoom={0.03}>
        <Cam d={d} from={1.0} to={1.08} origin="35% 45%">
          {/* background: celebration, softened (depth) */}
          <AbsoluteFill style={{filter: 'blur(5px) brightness(0.9)'}}>
            <Ground f={f} horizon={900} towers crowd={1.2} />
            {[0, 1, 2, 3, 4].map((i) => <Figure key={i} x={520 + i * 110} y={1340 + (i % 2) * 20} s={1.3} dir={i % 2 ? -1 : 1} pose={poses.celebrate(f + i * 5)} outfit={ENG} look={{...HUR, hair: (['short', 'curly', 'swept', 'bald', 'buzz'] as const)[i]}} face={{expression: 'joy'}} ambient={0.8} glow={GLOWG} />)}
          </AbsoluteFill>
          <KeyLight cx={330} cy={800} r={640} color="255,200,150" strength={0.45} />
          <Figure x={330} y={2200} s={3.4} dir={1} pose={mixPose(poses.stand(f), poses.slump(1), 0.5)} outfit={SUIT} look={GRV} face={{expression: 'calm', to: 'sad', t: lerp(f, [wa, su + 10], [0, 1]), gaze: [0.8, -0.1]}} ambient={0.9} glow={GLOW} />
        </Cam>
      </Hit>
      <TopShade />
      <Stamp text="IN A SUIT" x={540} y={190} inF={su} f={f} color={C.cu2} size={120} rot={2} box />
      <Particles n={30} color={C.gold2} seed="cf" speed={0.5} size={[4, 8]} dir={[0, 1]} opacity={0.5} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 8. medals: eleven medals, one empty space ---------- */
const Medals: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const el = Math.round(wf('medals', 'eleven')) - 2, me = Math.round(wf('medals', 'medals')) - 1;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a3020 0%, #120c08 80%)'}}>
      <Hit f={f} at={me} amp={7} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 50%">
          {new Array(12).fill(0).map((_, i) => {
            const col = i % 4, row = Math.floor(i / 4);
            const x = 210 + col * 220, y = 760 + row * 330;
            const at = el + i * 1.2;
            return i < 11
              ? <Medal key={i} x={x} y={lerp(f, [at, at + 6], [y - 120, y])} r={70} o={lerp(f, [at, at + 4], [0, 1])} glow={lerp(f, [me, me + 6], [0, 0.6])} />
              : <Medal key={i} x={x} y={y} r={70} empty o={lerp(f, [me - 2, me + 4], [0, 1])} />;
          })}
        </Cam>
        <Flash f={f} at={me} color="#fff1d0" peak={0.15} dur={4} />
      </Hit>
      <TopShade />
      <Stamp text="11 MEDALS" x={70} y={190} inF={el} f={f} color={C.gold2} size={120} rot={-2} box />
      <Label text="NONE FOR GREAVES" x={70} y={360} color="#fff" inF={me + 2} f={f} size={56} />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 9. twist: 1966 → 2009, Downing Street, the medal handed over ---------- */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ye = Math.round(wf('twist', 'forty-three')), dn = Math.round(wf('twist', 'downing')) - 2, pm = Math.round(wf('twist', 'prime')) - 2, ha = Math.round(wf('twist', 'handed')) - 1;
  const year = Math.round(lerp(f, [ye, dn - 2], [1966, 2009]));
  const door = f >= dn;
  return (
    <AbsoluteFill style={{background: '#100c10'}}>
      {!door && (
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2818 0%, #0c0806 80%)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: 'Bebas', fontSize: 340, color: C.gold2, letterSpacing: 10, textShadow: '0 10px 40px rgba(0,0,0,0.8)'}}>{year}</div>
        </AbsoluteFill>
      )}
      {door && (
        <Hit f={f} at={ha} amp={8} zoom={0.05}>
          <Cam d={d - dn} from={1.08} to={1.0} origin="50% 55%">
            {/* a black Georgian door with the number 10, brick wall */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <rect width={W} height={H} fill="#3a2418" />
              {new Array(40).fill(0).map((_, r) => new Array(10).fill(0).map((_, c) => <rect key={r + '-' + c} x={c * 120 + (r % 2) * 60 - 60} y={r * 50} width={114} height={44} fill="#2a1a12" opacity={0.6} />))}
              <rect x={300} y={360} width={480} height={1000} fill="#2a2a2a" /><rect x={330} y={390} width={420} height={970} fill="#0e0e10" />
              <path d="M300 360 Q540 200 780 360 Z" fill="#f4ecd8" opacity={0.85} />
              <circle cx={540} cy={760} r={26} fill="#c8a040" />
              <text x={540} y={640} textAnchor="middle" fontFamily="Bebas" fontSize={90} fill="#e8e2d6">10</text>
              <rect x={-20} y={1360} width={1120} height={560} fill="#2a2a2e" />
            </svg>
            <KeyLight cx={540} cy={1100} r={700} color="255,226,170" strength={0.4} />
            {/* the Prime Minister (generic, back three-quarter) hands the medal to an older Greaves */}
            {f >= pm && <Figure x={lerp(f, [pm, ha], [1180, 820])} y={1940} s={2.6} dir={-1} pose={poses.point(lerp(f, [ha - 6, ha + 2], [0, 0.55]))} outfit={OLD_SUIT} look={PM} face={{expression: 'joy', gaze: [-0.8, 0]}} ambient={0.85} glow={GLOWG} />}
            <Figure x={300} y={1960} s={2.6} dir={1} pose={mixPose(poses.stand(f), poses.point(0.5), lerp(f, [ha, ha + 6], [0, 1]))} outfit={SUIT} look={GRV_OLD} face={{expression: 'calm', to: 'joy', t: lerp(f, [ha, ha + 10], [0, 1]), gaze: [0.8, 0.2]}} ambient={0.9} glow={GLOW} />
            {f >= ha - 6 && <Medal x={lerp(f, [ha - 6, ha + 2], [760, 560])} y={1140} r={44} glow={lerp(f, [ha, ha + 6], [0, 1])} />}
          </Cam>
          <Flash f={f} at={ha} color="#fff1d0" peak={0.22} dur={5} />
        </Hit>
      )}
      <TopShade />
      <Label text="43 YEARS LATER" x={70} y={190} inF={ye} f={f} size={68} out={dn - 3} />
      <Label text="DOWNING STREET · 10 JUNE 2009" x={70} y={190} color="#fff" inF={dn} f={f} size={54} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 10. payoff (signature 2): the medal, 44 goals, 43 years late ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = Math.round(wf('payoff', 'forty-four')) - 1, me = Math.round(wf('payoff', 'medal')) - 1, la = Math.round(wf('payoff', 'late')) - 2;
  const goals = Math.round(lerp(f, [fo, fo + 14], [0, 44]));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #6a4420 0%, #140c08 80%)'}}>
      <Hit f={f} at={la} amp={10} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.07} origin="50% 55%">
          <KeyLight cx={540} cy={900} r={760} color="255,200,150" strength={0.5} />
          <Face x={540} y={660} size={540} expression="calm" to="relief" t={lerp(f, [me, la], [0, 1])} gaze={[0, 0.6]} hair={GRV_OLD.hair} skin={GRV_OLD.skin} hairColor={GRV_OLD.hairColor} rim={GRV_OLD.rim} shirt={SUIT.top} />
          <Medal x={540} y={lerp(f, [me - 6, me + 4], [1560, 1360])} r={120} o={lerp(f, [me - 6, me], [0, 1])} glow={lerp(f, [me, la], [0.3, 1])} />
        </Cam>
        <Flash f={f} at={la} color="#ffffff" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text={`${goals} ENGLAND GOALS`} x={70} y={190} inF={fo} f={f} color="#fff" size={104} rot={-2} out={la - 3} />
      <Stamp text="43 YEARS LATE." x={120} y={190} inF={la} f={f} color={C.gold2} size={130} rot={-2} box />
      <Particles n={40} color={C.gold2} seed="pp" speed={0.6} size={[4, 9]} dir={[0, 1]} opacity={lerp(f, [me, me + 10], [0, 0.6])} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'fourteen': '14', 'nineteen': '1966', 'sixty-six.': '', 'four-two.': '4–2', 'eleven': '11', 'forty-three': '43', 'forty-four': '44'};
export const GrvVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.7}} map={{hook: Hook, decision: Decision, injury: Injury, replace: Replace, ruling: Ruling, cost: Cost, suit: Suit, medals: Medals, twist: Twist, payoff: Payoff}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['greaves', 'final.', 'out.', 'stitches.', 'hurst', 'argentina.', 'team.', 'hat-trick.', '4–2', 'suit.', 'medals.', 'downing', 'one.', 'late.']} emphColor={C.cu2}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const grvFrames = Math.ceil((timing.duration + 0.7) * FPS);
