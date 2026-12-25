import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/She_scenes.json';

/* ---------- Alan Shearer says no to Manchester United (summer 1996) → Newcastle, world-record £15m (30 Jul 1996)
 → FA Cup finals lost 1998 (Arsenal 2–0, hit the post) and 1999 (Man United 2–0, treble) → 206 club-record goals,
 260 Premier League goals → statue outside St James' Park (2016).
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs (Newcastle = plain black top with
 white trim and the true No. 9; United = a red folder/red light, never a kit). Key colour: United red vs floodlight gold
 on black (Rattín yellow/red daylight, Bartram fog silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec): object → decision before chronology. The decisive object (the red United offer) is on screen on
 frame 0 being pushed away; the cost (an empty trophy plinth) follows at 3.4 s; the date arrives only at 18 s. */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', red: '#d8262b', paper: '#efe6cf', ink: '#151210', night: '#0d0b09', wood: '#4a2f1c', white: '#f4f1ea', bronze: '#9a6a34'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const SH = {skin: '#efc4a0', hair: 'short' as const, hairColor: '#6a4a2c', rim: '#ffd27a'};
const NUFC = {kind: 'kit' as const, top: '#141414', trim: '#f4f1ea', bottom: '#141414', socks: '#141414', shoes: '#111', number: '9'};
const POLO = {kind: 'tee' as const, top: '#e9e4d8', trim: '#e9e4d8', bottom: '#2a3040', shoes: '#111'};
const KK = {skin: '#eebf98', hair: 'swept' as const, hairColor: '#4a3524', rim: '#ffd27a'};
const AF = {skin: '#f2c6a8', hair: 'short' as const, hairColor: '#b9b4ac', rim: '#ffd27a'};
const SUIT = {kind: 'shirt' as const, top: '#2b3142', trim: '#2b3142', bottom: '#2b3142', shoes: '#111'};
const BRONZE = {kind: 'kit' as const, top: C.bronze, trim: '#c08a4a', bottom: '#7a5226', socks: C.bronze, shoes: '#6a4520'};
const BRONZE_LOOK = {skin: '#a87440', hair: 'short' as const, hairColor: '#7a5226', rim: '#ffd27a'};
const GLOW = 'rgba(255,214,120,0.4)';
const ONE_ARM: Pose = {lean: -3, hips: [6, -6], knees: [8, 8], sh: [16, -168], el: [22, -4], head: -10};

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.66)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/* ---------- objects ---------- */
/** A contract folder seen from above-front; band = club colour (no crest, no name). */
const Folder: React.FC<{x: number; y: number; w?: number; band: string; body?: string; rot?: number; o?: number; glow?: number; stripes?: boolean; tag?: string; tagO?: number}> = ({x, y, w = 420, band, body = '#f1ead8', rot = 0, o = 1, glow = 0, stripes = false, tag, tagO = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.36, width: w, height: w * 0.72, rotate: `${rot}deg`, opacity: o, borderRadius: 14, background: body, boxShadow: `0 24px 50px rgba(0,0,0,0.55)${glow ? `, 0 0 ${80 * glow}px ${band}` : ''}`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: w * 0.2, background: stripes ? `repeating-linear-gradient(90deg, #111 0 ${w / 12}px, #f4f1ea ${w / 12}px ${w / 6}px)` : band}} />
    {tag && <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.015, textAlign: 'center', fontFamily: 'Bebas', fontSize: w * 0.17, lineHeight: 1, color: '#fff', letterSpacing: 4, opacity: tagO, scale: String(1 + (1 - tagO) * 0.6)}}>{tag}</div>}
    {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: w * 0.1, right: w * (0.12 + (k % 2) * 0.18), top: w * (0.3 + k * 0.09), height: w * 0.025, background: '#c9bfa8', borderRadius: 4}} />)}
  </div>
);
/** Pen + forearm reaching in from the right. */
const Arm: React.FC<{x: number; y: number; rot?: number; pen?: boolean; s?: number}> = ({x, y, rot = 0, pen = false, s = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={0} y={-48} width={700} height={96} rx={44} fill="#e9e4d8" />
      <rect x={-8} y={-50} width={40} height={100} rx={18} fill="#d8d1c2" />
      <ellipse cx={-70} cy={0} rx={82} ry={56} fill={SH.skin} />
      <ellipse cx={-130} cy={-26} rx={40} ry={18} fill={SH.skin} />
      {pen && <rect x={-200} y={-14} width={170} height={16} rx={6} fill="#151515" transform="rotate(-24 -120 0)" />}
    </g>
  </svg>
);
/** Gold cup silhouette (generic). */
const Cup: React.FC<{x: number; y: number; s?: number; color?: string; o?: number; glow?: string}> = ({x, y, s = 1, color = C.gold, o = 1, glow}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, filter: glow ? `drop-shadow(0 0 30px ${glow})` : undefined}}>
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <path d="M-70 -200 L70 -200 Q70 -90 18 -60 L14 -20 L40 0 L-40 0 L-14 -20 L-18 -60 Q-70 -90 -70 -200 Z" />
      <path d="M-70 -185 Q-120 -180 -105 -130 Q-95 -100 -55 -95" stroke={color} strokeWidth={12} fill="none" />
      <path d="M70 -185 Q120 -180 105 -130 Q95 -100 55 -95" stroke={color} strokeWidth={12} fill="none" />
      <rect x={-55} y={0} width={110} height={26} rx={4} />
    </g>
  </svg>
);
/** Spot-lit plinth, empty or holding something. */
const Plinth: React.FC<{x?: number; y?: number; f: number; beam?: number}> = ({x = 540, y = 1300, f, beam = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="rgba(255,226,160,0.55)" /><stop offset="100%" stopColor="rgba(255,226,160,0.05)" /></linearGradient></defs>
    <path d={`M${x - 70} 0 L${x + 70} 0 L${x + 260} ${y} L${x - 260} ${y} Z`} fill="url(#beam)" opacity={beam * (0.9 + Math.sin(f / 7) * 0.05)} />
    <ellipse cx={x} cy={y} rx={250} ry={40} fill="#3a2c1c" />
    <rect x={x - 230} y={y} width={460} height={420} fill="#2a2016" />
    <rect x={x - 230} y={y} width={460} height={18} fill="#6a5232" />
    <ellipse cx={x} cy={y + 2} rx={230} ry={30} fill="#5a4428" />
  </svg>
);
/** Generic floodlit stadium at night (black & gold). */
const NightBowl: React.FC<{f: number; horizon?: number; crowd?: number}> = ({f, horizon = 980, crowd = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1712" /><stop offset="100%" stopColor="#4a3c22" /></linearGradient>
      <linearGradient id="npitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f8a3c" /><stop offset="100%" stopColor="#1f4219" /></linearGradient>
      <radialGradient id="fl"><stop offset="0%" stopColor="rgba(255,240,200,1)" /><stop offset="100%" stopColor="rgba(255,240,200,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#nsky)" />
    {[120, 960].map((x, i) => <g key={i}><rect x={x - 6} y={horizon - 700} width={12} height={420} fill="#2a261e" /><rect x={x - 70} y={horizon - 740} width={140} height={60} fill="#fff6dc" /><circle cx={x} cy={horizon - 710} r={260} fill="url(#fl)" opacity={0.55} /></g>)}
    <path d={`M0 ${horizon - 330} L1080 ${horizon - 330} L1080 ${horizon} L0 ${horizon} Z`} fill="#2a241a" />
    {new Array(280).fill(0).map((_, i) => (
      <circle key={i} cx={(i * 29) % 1080 + random('nx' + i) * 20} cy={horizon - 300 + Math.floor(i / 37) * 40 + random('ny' + i) * 8 + Math.sin(f / 5 + i) * 2 * crowd} r={7} fill={['#f4f1ea', '#141414', '#d4a017', '#e9e9e9', '#3a3a3a'][i % 5]} opacity={0.7} />
    ))}
    <path d={`M-300 ${horizon} L1380 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#npitch)" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-300 + i * 280} ${horizon} L${-700 + i * 400} 1920`} stroke="#8fc070" strokeWidth={70} opacity={0.1} />)}
  </svg>
);
/** Generic twin-tower cup-final stadium, May afternoon. */
const FinalBowl: React.FC<{f: number; horizon?: number}> = ({f, horizon = 900}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8fb6d4" /><stop offset="100%" stopColor="#f1ddb0" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#fsky)" />
    {[290, 790].map((x, i) => (
      <g key={i}>
        <rect x={x - 40} y={horizon - 560} width={80} height={260} fill="#eae3d1" />
        <path d={`M${x - 46} ${horizon - 560} Q${x} ${horizon - 650} ${x + 46} ${horizon - 560} Z`} fill="#eae3d1" />
        <rect x={x - 4} y={horizon - 690} width={8} height={70} fill="#cfc6b0" />
        {[0, 1, 2].map((k) => <rect key={k} x={x - 24} y={horizon - 540 + k * 74} width={48} height={42} fill="#b8ae98" />)}
      </g>
    ))}
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#6d6052" />
    {new Array(260).fill(0).map((_, i) => (
      <circle key={i} cx={(i * 29) % 1080 + random('fx' + i) * 20} cy={horizon - 270 + Math.floor(i / 37) * 38 + random('fy' + i) * 8 + Math.sin(f / 6 + i) * 1.5} r={7} fill={['#e8d6c0', '#141414', '#c43a32', '#f4f1ea', '#8a6a4a'][i % 5]} opacity={0.75} />
    ))}
    <path d={`M-300 ${horizon} L1380 ${horizon} L1080 1920 L0 1920 Z`} fill="#3f7f34" />
  </svg>
);
/** Generic cup-final scoreboard. */
const Board: React.FC<{l: string; s: string; r: string; y?: number; sub?: string; f: number; inF?: number}> = ({l, s, r, y = 220, sub, f, inF = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `0px ${lerp(f, [inF, inF + 10], [-40, 0])}px`}}>
    <div style={{background: 'rgba(14,12,9,0.94)', border: `4px solid ${C.gold}`, padding: '14px 34px 10px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 88, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 30, color: '#fff'}}>
        <span>{l}</span><span style={{color: C.gold, scale: String(lerp(f, [inF + 4, inF + 8, inF + 14], [1, 1.2, 1])), display: 'inline-block'}}>{s}</span><span>{r}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 5, color: C.gold, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);
const Counter: React.FC<{v: number; x?: number; y: number; size?: number; color?: string; o?: number}> = ({v, x = 0, y, size = 420, color = C.gold, o = 1}) => (
  <div style={{position: 'absolute', left: x, right: 0, top: y, textAlign: 'center', fontFamily: 'Bebas', fontSize: size, lineHeight: 1, color, opacity: o, textShadow: '0 10px 60px rgba(0,0,0,0.8), 0 0 40px rgba(212,160,23,0.45)'}}>{Math.round(v)}</div>
);

/* ---------- 1. hook: the red offer pushed away → an empty plinth ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = Math.round(wf('hook', 'no')) - 1;
  const nv = Math.round(wf('hook', 'never')) - 2;
  const push = lerp(f, [0, 34], [0, 1]);
  const mu = Math.round(wf('hook', 'manchester')) - 1;
  return (
    <AbsoluteFill style={{background: '#2b2218'}}>
      {f < nv && (
        <Hit f={f} at={mu} amp={5} zoom={0.035}><Hit f={f} at={no} amp={7} zoom={0.06}>
          <Hit f={f} at={0} amp={9} zoom={0.04}>
            <Cam d={nv} from={1.0} to={1.05} origin="50% 60%">
              <AbsoluteFill style={{background: 'radial-gradient(ellipse at 55% 35%, #6a5236 0%, #2b2218 70%)'}} />
              <svg width={W} height={H} style={{position: 'absolute'}}><rect x={640} y={140} width={360} height={520} fill="#3a5a7a" opacity={0.55} /><rect x={814} y={140} width={12} height={520} fill="#2b2218" /><rect x={640} y={392} width={360} height={12} fill="#2b2218" /></svg>
              <KeyLight cx={540} cy={760} r={720} color="255,226,170" strength={0.5} />
              <Face x={560} y={700} size={700} expression="worry" to="determined" t={lerp(f, [0, 20], [0.4, 1])} gaze={[-0.55, 0.35]} yaw={-0.12} hair={SH.hair} skin={SH.skin} hairColor={SH.hairColor} rim="#ffd27a" shirt="#e9e4d8" />
              <svg width={W} height={H} style={{position: 'absolute'}}><path d="M-100 1180 L1180 1180 L1180 1920 L-100 1920 Z" fill={C.wood} /><rect x={-100} y={1172} width={1300} height={16} fill="#6a4a2c" /></svg>
              <Folder x={lerp(push, [0, 1], [600, 250])} y={lerp(push, [0, 1], [1420, 1470])} w={520} band={C.red} rot={lerp(push, [0, 1], [-4, -16])} glow={lerp(f, [no, no + 6, mu, mu + 4], [0.3, 1, 0.7, 1.2])} tag="MAN UTD" tagO={lerp(f, [mu, mu + 5], [0, 1])} />
              <Arm x={lerp(push, [0, 1], [920, 600])} y={lerp(push, [0, 1], [1440, 1480])} rot={-8} />
            </Cam>
          </Hit>
        </Hit></Hit>
      )}
      {f < nv && <Flash f={f} at={no} color="#fff1d0" peak={0.3} dur={5} />}
      {f >= nv && (
        <Hit f={f} at={nv} amp={6} zoom={0.04}>
          <Cam d={d - nv} from={1.06} to={1.0} origin="50% 55%">
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #3a2c1c 0%, #0f0c09 75%)'}} />
            <Plinth f={f} y={1220} />
            <Cup x={540} y={1210} s={1.5} color="#ffe6a8" o={lerp(f, [nv, nv + 14], [0.55, 0])} glow="rgba(255,214,120,0.7)" />
            <Particles n={40} color="#ffe6b0" seed="dust" speed={0.3} size={[2, 5]} area={[300, 0, 480, 1200]} opacity={0.5} />
          </Cam>
        </Hit>
      )}
      <TopShade />
      {f < nv && <HookTitle words={['SAID', 'NO.']} f={f} at={0} y={230} size={200} accentWords={[1]} accent={C.red} font="Bebas" />}
      {f >= nv && <HookTitle words={['NO', 'TROPHY.']} f={f} at={nv} y={230} size={180} accentWords={[1]} accent={C.gold} font="Bebas" />}
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 2. offer: both folders, one day, two visitors ---------- */
const Offer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bo = wf('offer', 'both'), sd = wf('offer', 'same'), kk = wf('offer', 'keegan'), af = wf('offer', 'ferguson'), th = wf('offer', 'then');
  const clock = lerp(f, [sd, d], [0, 1]);
  const look = lerp(f, [kk - 6, kk, th, th + 6], [0, -0.8, -0.8, 0.8]);
  return (
    <AbsoluteFill style={{background: '#2b2218'}}>
      <Cam d={d} from={1.0} to={1.06} origin="50% 45%">
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #6a5236 0%, #241c14 75%)'}} />
        {/* wall clock: morning → afternoon */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [sd - 4, sd + 4], [0, 1])}}>
          <circle cx={540} cy={430} r={150} fill="#efe6cf" stroke={C.gold} strokeWidth={10} />
          {new Array(12).fill(0).map((_, i) => <rect key={i} x={536} y={292} width={8} height={24} fill="#151210" transform={`rotate(${i * 30} 540 430)`} />)}
          <rect x={534} y={330} width={12} height={100} rx={6} fill="#151210" transform={`rotate(${300 + clock * 150} 540 430)`} />
          <rect x={536} y={300} width={8} height={130} rx={4} fill={C.red} transform={`rotate(${clock * 1440} 540 430)`} />
        </svg>
        {/* visitors: Keegan left, Ferguson right (generic, blurred background) */}
        <AbsoluteFill style={{filter: 'blur(2px)', opacity: lerp(f, [kk - 8, kk, th, th + 6], [0, 1, 1, 0.25])}}><Figure x={170} y={1500} s={1.75} dir={1} pose={poses.point(lerp(f, [kk, kk + 10], [0, 0.6]))} outfit={SUIT} look={KK} face={{expression: 'joy', gaze: [0.6, 0], talk: 0.5}} ambient={0.9} /></AbsoluteFill>
        <AbsoluteFill style={{filter: 'blur(2px)', opacity: lerp(f, [af - 10, af - 2], [0, 1])}}><Figure x={910} y={1500} s={1.75} dir={-1} pose={poses.stand(f)} outfit={{...SUIT, trim: C.red}} look={AF} face={{expression: 'determined', gaze: [-0.6, 0], talk: 0.4}} ambient={0.9} /></AbsoluteFill>
        <KeyLight cx={540} cy={980} r={600} color="255,226,170" strength={0.4} />
        <Face x={540} y={990} size={480} expression="worry" gaze={[look, 0.1]} yaw={look * 0.25} hair={SH.hair} skin={SH.skin} hairColor={SH.hairColor} rim="#ffd27a" shirt="#e9e4d8" />
        <svg width={W} height={H} style={{position: 'absolute'}}><path d="M-100 1300 L1180 1300 L1180 1920 L-100 1920 Z" fill={C.wood} /><rect x={-100} y={1292} width={1300} height={16} fill="#6a4a2c" /></svg>
        <Folder x={lerp(f, [bo, bo + 10], [-300, 280])} y={1450} w={400} band="#111" stripes rot={-6} glow={lerp(f, [kk, kk + 6], [0, 0.6])} />
        <Folder x={lerp(f, [bo + 4, bo + 14], [1380, 800])} y={1450} w={400} band={C.red} rot={6} glow={lerp(f, [af, af + 6], [0, 0.9])} />
      </Cam>
      <TopShade />
      <Recon />
      <Label text="SAME DAY" x={70} y={190} inF={sd} f={f} size={70} out={kk - 6} />
      <Label text="KEVIN KEEGAN" x={70} y={190} color="#fff" inF={kk - 2} f={f} size={70} out={th - 2} />
      <Label text="ALEX FERGUSON" x={530} y={190} color="#fff" inF={af - 2} f={f} size={70} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 3. stakes: the 1995–96 table flips ---------- */
const Stakes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nc = wf('stakes', 'newcastle'), ti = wf('stakes', 'title'), tw = wf('stakes', 'twelve');
  const swap = lerp(f, [ti - 10, ti], [0, 1]);
  const uLen = lerp(f, [4, ti], [360, 760]);
  const nLen = lerp(f, [nc, ti], [720, 700]);
  const row = (name: string, len: number, top: number, color: string, k: string) => (
    <div key={k} style={{position: 'absolute', left: 90, top, width: 900, height: 150}}>
      <div style={{fontFamily: 'Bebas', fontSize: 84, color: '#fff', letterSpacing: 3, lineHeight: 1}}>{name}</div>
      <div style={{marginTop: 10, height: 52, width: len, background: color, boxShadow: `0 0 30px ${color}`}} />
    </div>
  );
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={Math.round(ti)} amp={7} zoom={0.04}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2e1c 0%, #0d0b09 75%)'}} />
        <div style={{position: 'absolute', left: 60, right: 60, top: 520, height: 640, border: `4px solid ${C.gold}`, background: 'rgba(20,16,10,0.85)'}} />
        {row('NEWCASTLE', nLen, lerp(swap, [0, 1], [600, 860]), C.white, 'n')}
        {row('MAN UTD', uLen, lerp(swap, [0, 1], [860, 600]), C.red, 'u')}
        <div style={{opacity: lerp(f, [ti - 12, ti - 6], [1, 0])}}><Stamp text="+12" x={830} y={622} inF={nc - 2} f={f} color={C.gold} size={90} /></div>
        <Stamp text="CHAMPIONS" x={520} y={1220} inF={ti - 2} f={f} color={C.red} size={110} rot={-4} box />
        <Stamp text="FROM 12 POINTS BEHIND" x={140} y={1420} inF={tw - 2} f={f} color={C.gold} size={70} />
        <Flash f={f} at={Math.round(ti)} color="#ff4a3a" peak={0.25} />
      </Hit>
      <Label text="1995–96 TITLE RACE" x={70} y={190} inF={0} f={f} size={64} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 4. choice: road north → signs the other folder → £15M, 30 July 1996 ---------- */
const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ho = wf('choice', 'home'), pk = Math.round(wf('choice', 'picked')) - 3, wr = wf('choice', 'worldrecord'), ff = wf('choice', 'fifteen'), po = wf('choice', 'pounds');
  const road = f < pk;
  return (
    <AbsoluteFill style={{background: '#1a2230'}}>
      {road && (
        <Cam d={pk} from={1.0} to={1.12} origin="50% 55%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a3a5a" /><stop offset="70%" stopColor="#c98a4a" /></linearGradient></defs>
            <rect width={W} height={1100} fill="url(#dusk)" />
            <path d="M0 1050 L1080 1020 L1080 1100 L0 1100 Z" fill="#1a1a1a" />
            <path d="M-200 1920 L460 1080 L620 1080 L1280 1920 Z" fill="#2c2c2e" />
            <path d="M-400 1920 L-400 1100 L460 1080 Z" fill="#20301e" /><path d="M1480 1920 L1480 1100 L620 1080 Z" fill="#20301e" />
            {new Array(8).fill(0).map((_, i) => { const p = ((f * 0.06 + i / 8) % 1); return <rect key={i} x={540 - 6 - p * 10} y={1080 + p * p * 840} width={12 + p * 20} height={20 + p * 90} fill="#f4f1ea" opacity={0.9} />; })}
            {/* blue motorway sign */}
            <g transform={`translate(540 ${lerp(f, [0, pk], [560, 600])}) scale(${lerp(f, [0, pk], [0.9, 1.15])})`}>
              <rect x={-14} y={160} width={28} height={300} fill="#555" />
              <rect x={-380} y={-200} width={760} height={380} rx={20} fill="#1f4fa8" stroke="#fff" strokeWidth={10} />
              <text x={-40} y={-80} fill="#fff" fontFamily="Oswald" fontSize={84} fontWeight={600} textAnchor="middle">NEWCASTLE</text>
              <path d="M300 -60 L300 -150 M270 -120 L300 -150 L330 -120" stroke="#fff" strokeWidth={14} fill="none" />
              <text x={-40} y={110} fill="#fff" fontFamily="Oswald" fontSize={70} fontWeight={600} textAnchor="middle" opacity={lerp(f, [ho - 2, ho + 8], [1, 0.35])}>MANCHESTER</text>
              <path d="M300 80 L210 80 M240 50 L210 80 L240 110" stroke="#fff" strokeWidth={14} fill="none" opacity={lerp(f, [ho - 2, ho + 8], [1, 0.35])} />
            </g>
          </svg>
          <Stamp text="HOME" x={380} y={1240} inF={ho - 2} f={f} color={C.gold} size={170} box />
        </Cam>
      )}
      {!road && (
        <Hit f={f} at={pk} amp={6} zoom={0.04}>
          <Cam d={d - pk} from={1.0} to={1.08} origin="50% 60%">
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #6a5236 0%, #1c150e 75%)'}} />
            <svg width={W} height={H} style={{position: 'absolute'}}><path d="M-100 700 L1180 700 L1180 1920 L-100 1920 Z" fill={C.wood} /></svg>
            <KeyLight cx={540} cy={1100} r={600} color="255,226,170" strength={0.5} />
            <Folder x={540} y={1120} w={760} band="#111" stripes rot={-3} glow={0.4} />
            <svg width={W} height={H} style={{position: 'absolute'}}><path d={`M260 1290 ${new Array(12).fill(0).map((_, i) => `Q${280 + i * 40} ${1250 + (i % 2) * 70} ${300 + i * 40} 1290`).join(' ')}`} stroke="#1a2a6a" strokeWidth={8} fill="none" strokeDasharray={1200} strokeDashoffset={lerp(f, [pk + 2, pk + 30], [1200, 0])} /></svg>
            <Arm x={lerp(f, [pk, pk + 30], [330, 780])} y={1300} rot={-14} pen />
            <Folder x={lerp(f, [pk, pk + 12], [940, 1200])} y={1600} w={380} band={C.red} rot={14} o={0.8} />
          </Cam>
          <Stamp text="WORLD RECORD" x={250} y={300} inF={wr - 2} f={f} color={C.gold} size={100} rot={-3} box />
          <Stamp text="£15M" x={360} y={450} inF={ff - 2} f={f} color="#fff" size={220} />
          <Label text="30 JULY 1996" x={330} y={700} color={C.gold} inF={po} f={f} size={70} />
          <Flash f={f} at={Math.round(wr)} color="#fff1d0" peak={0.25} />
        </Hit>
      )}
      <TopShade />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 5. goals came, trophies didn't ---------- */
const Goals: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tr = Math.round(wf('goals', 'trophies')) - 2;
  return (
    <AbsoluteFill style={{background: C.night}}>
      {f < tr && (
        <Cam d={tr} from={1.0} to={1.08} origin="50% 50%">
          <NightBowl f={f} horizon={1000} crowd={2} />
          <KeyLight cx={540} cy={1100} r={620} color="255,226,170" strength={0.4} />
          <Figure x={540} y={1820} s={2.4} dir={1} pose={mixPose(poses.run(f / 2.5, 0.8), ONE_ARM, lerp(f, [0, 10], [0.3, 1]))} outfit={NUFC} look={SH} face={{expression: 'joy', gaze: [0, -0.5], talk: 0.3}} ambient={0.95} glow={GLOW} />
          <Stamp text="GOALS" x={70} y={190} inF={0} f={f} color={C.gold} size={110} />
        </Cam>
      )}
      {f >= tr && (
        <Hit f={f} at={tr} amp={5} zoom={0.03}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #3a2c1c 0%, #0f0c09 75%)'}} />
          <Plinth f={f} y={1220} />
          <Stamp text="TROPHIES: 0" x={240} y={420} inF={tr + 2} f={f} color={C.red} size={130} box />
        </Hit>
      )}
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 6. 1998: off the post ---------- */
const F1998: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ht = Math.round(wf('f1998', 'hit')) - 6, po = Math.round(wf('f1998', 'post')), ar = Math.round(wf('f1998', 'arsenal')) - 3;
  const shot = lerp(f, [ht, po], [0, 1]);
  const back = lerp(f, [po, po + 14], [0, 1]);
  const bx = po <= f ? lerp(back, [0, 1], [860, 600]) : lerp(shot, [0, 1], [280, 860]);
  const by = po <= f ? lerp(back, [0, 1], [1180, 1560]) : lerp(shot, [0, 1], [1620, 1180]);
  return (
    <AbsoluteFill style={{background: '#f1ddb0'}}>
      {f < ht && (
        <Cam d={ht} from={1.0} to={1.1} origin="50% 40%">
          <FinalBowl f={f} horizon={980} />
          <Figure x={360} y={1860} s={2.2} dir={1} pose={poses.run(f / 3, 0.9)} outfit={NUFC} look={SH} face={{expression: 'determined', gaze: [0.6, 0]}} ambient={1} glow={GLOW} />
        </Cam>
      )}
      {f >= ht && f < ar && (
        <Hit f={f} at={po} amp={14} zoom={0.06}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #9fc3dc 0%, #e8dcc0 40%, #3f7f34 62%, #2b5a25 100%)'}} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            {new Array(14).fill(0).map((_, i) => <path key={i} d={`M${900 - i * 22} 700 L${900 - i * 22} 1300`} stroke="#fff" strokeWidth={2} opacity={0.35} />)}
            {new Array(10).fill(0).map((_, i) => <path key={i} d={`M600 ${720 + i * 60} L900 ${720 + i * 60}`} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
            <rect x={880} y={640} width={46} height={700} fill="#fafafa" stroke="#bbb" strokeWidth={3} />
            <rect x={300} y={640} width={626} height={40} fill="#fafafa" stroke="#bbb" strokeWidth={3} />
            <circle cx={bx} cy={by} r={56} fill="#fafafa" stroke="#222" strokeWidth={5} />
            <path d={`M${bx - 30} ${by - 20} L${bx} ${by - 40} L${bx + 30} ${by - 20} L${bx + 18} ${by + 14} L${bx - 18} ${by + 14} Z`} fill="#222" />
          </svg>
          <Flash f={f} at={po} color="#fff6dc" peak={0.28} dur={4} />
          <Stamp text="POST" x={500} y={900} inF={po} f={f} color={C.red} size={170} rot={-8} box />
        </Hit>
      )}
      {f >= ar && (
        <AbsoluteFill>
          <FinalBowl f={f} horizon={1000} />
          <Figure x={540} y={1840} s={2.3} dir={-1} pose={poses.slump(lerp(f, [ar, ar + 15], [0, 1]))} outfit={NUFC} look={SH} face={{expression: 'sad', gaze: [0, 0.6]}} ambient={1} glow={GLOW} />
          <Board l="ARSENAL" s="2–0" r="NEWCASTLE" y={430} f={f} inF={ar} />
        </AbsoluteFill>
      )}
      <TopShade />
      <Label text="FA CUP FINAL · 1998" x={70} y={190} color="#fff" inF={0} f={f} size={64} />
      <Vignette strength={0.25} />
    </AbsoluteFill>
  );
};

/* ---------- 7. 1999: United, on the way to three trophies ---------- */
const F1999: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ma = Math.round(wf('f1999', 'manchester')) - 3, wy = wf('f1999', 'way'), tb = Math.round(wf('f1999', 'treble')) - 2;
  const three = f >= Math.round(wy) - 8;
  return (
    <AbsoluteFill style={{background: '#f1ddb0'}}>
      {!three && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 40%">
          <FinalBowl f={f} horizon={1000} />
          <Particles n={70} color={C.red} seed="conf" speed={1.4} size={[8, 16]} dir={[0.2, 1]} opacity={lerp(f, [ma, ma + 8], [0, 0.9])} />
          <Figure x={540} y={1840} s={2.3} dir={1} pose={poses.slump(lerp(f, [ma, ma + 20], [0.2, 1]))} outfit={NUFC} look={SH} face={{expression: 'sad', gaze: [-0.2, 0.6]}} ambient={1} glow={GLOW} />
          <Board l="MAN UTD" s="2–0" r="NEWCASTLE" y={430} f={f} inF={ma} />
        </Cam>
      )}
      {three && (
        <Hit f={f} at={tb} amp={8} zoom={0.04}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #4a1414 0%, #0d0907 75%)'}} />
          {[0, 1, 2].map((k) => {
            const at = Math.round(wy) - 8 + k * 7;
            return <Cup key={k} x={220 + k * 320} y={1120} s={lerp(f, [at, at + 8], [0.6, 1.25])} color={k === 1 ? '#e8e4dc' : C.gold} o={lerp(f, [at, at + 4], [0, 1])} glow="rgba(255,60,40,0.6)" />;
          })}
          <Stamp text="THE TREBLE" x={250} y={1270} inF={tb} f={f} color={C.red} size={140} box />
          <Flash f={f} at={tb} color="#ff4a3a" peak={0.3} />
        </Hit>
      )}
      <TopShade />
      <Label text="FA CUP FINAL · 1999" x={70} y={190} color="#fff" inF={2} f={f} size={64} out={three ? Math.round(wy) - 10 : undefined} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 8. payoff: 206 ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('payoff', 'two'), sx = wf('payoff', 'six'), rc = wf('payoff', 'record');
  const v = lerp(f, [tw, sx + 4], [0, 206]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={Math.round(sx + 4)} amp={8} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 60%">
          <NightBowl f={f} horizon={1150} crowd={2} />
          <KeyLight cx={540} cy={1300} r={640} color="255,226,170" strength={0.35} />
          <Figure x={540} y={1900} s={2.0} dir={1} pose={ONE_ARM} outfit={NUFC} look={SH} face={{expression: 'joy', gaze: [0, -0.6]}} ambient={0.8} glow={GLOW} />
        </Cam>
        <Counter v={v} y={330} size={400} />
        <Label text="GOALS FOR NEWCASTLE" x={190} y={760} inF={wf('payoff', 'goals') - 2} f={f} size={62} color="#fff" />
        <Stamp text="CLUB RECORD" x={290} y={1240} inF={rc - 2} f={f} color={C.gold} size={120} rot={-3} box />
      </Hit>
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 9. record: 260, nobody above ---------- */
const Record: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('record', 'two'), sx = wf('record', 'sixty'), pl = wf('record', 'premier'), nb = wf('record', 'nobody');
  const v = lerp(f, [tw, sx + 4], [206, 260]);
  const bars = [0.78, 0.82, 0.72, 0.68, 0.75];
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={Math.round(nb)} amp={7} zoom={0.04}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a2e1c 0%, #0d0b09 75%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M60 1500 L1020 1500" stroke={C.gold} strokeWidth={4} />
          {bars.map((b, i) => { const x = 110 + i * 150 + (i >= 2 ? 160 : 0); const h = 700 * b * lerp(f, [pl + i * 3, nb], [0.2, 1]); return <rect key={i} x={x} y={1500 - h} width={110} height={h} fill="#4a443a" />; })}
          <rect x={430} y={1500 - 700 * lerp(f, [0, 12], [0.75, 1])} width={180} height={700 * lerp(f, [0, 12], [0.75, 1])} fill={C.gold} />
          <path d={`M60 ${800} L1020 ${800}`} stroke={C.red} strokeWidth={6} strokeDasharray="20 16" opacity={lerp(f, [nb - 4, nb + 4], [0, 1])} />
        </svg>
        <Counter v={v} y={380} size={300} />
        <Label text="PREMIER LEAGUE GOALS" x={170} y={690} inF={pl - 2} f={f} size={62} color="#fff" />
        <Stamp text="STILL NO. 1" x={330} y={180} inF={nb - 2} f={f} color={C.red} size={120} rot={-3} box />
      </Hit>
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 10. loop: the empty plinth gets its statue ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = wf('loop', 'statue');
  const rise = lerp(f, [st - 8, st + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#2a2230'}}>
      <Cam d={d} from={1.06} to={1.0} origin="50% 50%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="ldusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a3150" /><stop offset="75%" stopColor="#b9784a" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#ldusk)" />
          <path d="M-50 980 L1130 900 L1130 1250 L-50 1250 Z" fill="#3a3430" />
          {new Array(9).fill(0).map((_, i) => <rect key={i} x={20 + i * 120} y={940 - i * 8} width={60} height={250} fill="#4a423c" />)}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 140} y={880 - i * 10} width={110} height={18} fill="#ffe2a0" opacity={0.6} />)}
          <rect x={0} y={1250} width={W} height={670} fill="#5a5450" />
        </svg>
        <KeyLight cx={540} cy={900} r={560} color="255,214,140" strength={0.35} />
        <Plinth f={f} y={1300} beam={0.6} />
        <AbsoluteFill style={{opacity: rise, translate: `0px ${lerp(rise, [0, 1], [60, 0])}px`, filter: 'drop-shadow(0 0 26px rgba(255,200,120,0.55))'}}>
          <Figure x={540} y={1300} s={1.9} dir={1} pose={ONE_ARM} outfit={BRONZE} look={BRONZE_LOOK} face={{expression: 'joy', gaze: [0, -0.5], blink: false}} ambient={0.85} />
        </AbsoluteFill>
        {[0, 1].map((k) => <AbsoluteFill key={k} style={{filter: 'blur(6px)', opacity: 0.55}}><Figure x={lerp(f, [0, d], k ? [1260, 1000] : [-180, 80])} y={1960} s={2.3} dir={k ? -1 : 1} pose={poses.walk(f + k * 9)} outfit={{kind: 'hoodie', top: k ? '#141414' : '#3a3a3a', trim: '#f4f1ea', bottom: '#222', shoes: '#111'}} look={{skin: '#e8b890', hair: k ? 'buzz' : 'short', hairColor: '#2a1c10'}} ambient={0.4} /></AbsoluteFill>)}
      </Cam>
      <TopShade />
      <HookTitle words={['NO', 'TROPHIES.']} f={f} at={0} y={220} size={150} accentWords={[1]} accent={C.red} font="Bebas" />
      <Label text="JUST A STATUE." x={290} y={1420} color={C.gold} inF={st} f={f} size={80} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'two-nil.': '2–0.', 'two-nil,': '2–0,', 'fifteen': '£15', 'million': 'MILLION', 'pounds.': '', 'twelve': '12'};
export const SheVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, offer: Offer, stakes: Stakes, choice: Choice, goals: Goals, f1998: F1998, f1999: F1999, payoff: Payoff, record: Record, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['no', 'trophy', 'trophies', 'keegan', 'ferguson', 'title', 'home', 'boyhood', 'post', 'treble', 'record', 'nobody', 'statue']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const sheFrames = Math.ceil((timing.duration + 0.6) * FPS);
