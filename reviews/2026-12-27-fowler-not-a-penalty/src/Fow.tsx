import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Fow_scenes.json';

/* ---------- Robbie Fowler, Arsenal 1–2 Liverpool, Highbury, 24 Mar 1997: goes over David Seaman (his England team-mate),
 gets straight up and waves the penalty off → referee gives it anyway → Seaman saves, McAteer scores the rebound →
 a fax from FIFA's Sepp Blatter praises his sportsmanship → UEFA fines him £900 for the dockers T-shirt he showed
 after scoring v Brann four days before Highbury (20 Mar 1997) → praised and fined in the same week.
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs, no shirt numbers
 (Liverpool = plain red top; keeper = plain slate-grey top; referee = black). The T-shirt slogan is not drawn (wording unsourced).
 Key colour: violet floodlight + chalk white (Boxing Day blue, Shearer red, Rattín yellow/red, Bartram fog silver,
 Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec): object → decision before chronology. The ball on the spot (object) and Fowler's "no" (decision) are on
 frame 0; the ruling lands at ~1.7 s; the place and date only at 16.6 s. */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', violet: '#8a5cff', violet2: '#c4adff', chalk: '#f4f1ea', red: '#d8262b', night: '#0b0a12', green: '#2f6b2a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const LIV = {kind: 'kit' as const, top: '#cf2027', trim: '#f4f1ea', bottom: '#f4f1ea', socks: '#cf2027', shoes: '#111'};
const GK = {kind: 'kit' as const, top: '#55606e', trim: '#d8dde4', bottom: '#2a2f38', socks: '#55606e', shoes: '#111'};
const REF = {kind: 'kit' as const, top: '#141414', trim: '#f4f1ea', bottom: '#141414', socks: '#141414', shoes: '#111'};
const TEE = {kind: 'tee' as const, top: '#f4f1ea', trim: '#cf2027', bottom: '#f4f1ea', socks: '#cf2027', shoes: '#111'};
const FOW = {skin: '#f0c6a2', hair: 'short' as const, hairColor: '#4a3220', rim: '#c4adff'};
const SEA = {skin: '#eebf98', hair: 'swept' as const, hairColor: '#2a1e16', beard: 'stubble' as const, rim: '#ffd27a'};
const MAC = {skin: '#efc19c', hair: 'buzz' as const, hairColor: '#2e2218', rim: '#ffd27a'};
const RF = {skin: '#e9bd96', hair: 'bald' as const, hairColor: '#3a2c20', rim: '#ffd27a'};
const GLOW = 'rgba(255,214,120,0.4)';
const VGLOW = 'rgba(160,120,255,0.45)';
const WAVE = (f: number): Pose => ({lean: 0, hips: [6, -6], knees: [8, 8], sh: [125 + Math.sin(f / 2.2) * 25, -125 - Math.sin(f / 2.2 + 1) * 25], el: [40, -40], head: Math.sin(f / 3) * 6});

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
/** Floodlit 1990s ground at night, violet-tinted floodlights, penalty box in perspective with the spot. */
const Box18: React.FC<{f: number; horizon?: number; spotY?: number; tint?: string; crowd?: number}> = ({f, horizon = 900, spotY = 1500, tint = '#1c1430', crowd = 1}) => {
  const vy = (y: number) => (y - horizon) / (1920 - horizon); // 0 at horizon .. 1 at bottom
  const px = (x: number, y: number) => 540 + (x - 540) * (0.25 + 0.75 * vy(y)) * 1.6;
  const by = horizon + (spotY - horizon) * 0.45; // goal line row
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0c0a18" /><stop offset="100%" stopColor={tint} /></linearGradient>
        <linearGradient id="bpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3f7a3a" /><stop offset="100%" stopColor="#1c3b19" /></linearGradient>
        <radialGradient id="bfl"><stop offset="0%" stopColor="rgba(220,205,255,1)" /><stop offset="100%" stopColor="rgba(220,205,255,0)" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#bsky)" />
      {[120, 960].map((x, i) => <g key={i}><rect x={x - 6} y={horizon - 640} width={12} height={360} fill="#2a2834" /><rect x={x - 70} y={horizon - 680} width={140} height={60} fill="#f2ecff" /><circle cx={x} cy={horizon - 650} r={300} fill="url(#bfl)" opacity={0.65} /></g>)}
      <path d={`M0 ${horizon - 280} L1080 ${horizon - 280} L1080 ${horizon} L0 ${horizon} Z`} fill="#201e2a" />
      {new Array(Math.round(250 * crowd)).fill(0).map((_, i) => (
        <circle key={i} cx={(i * 29) % 1080 + random('cx' + i) * 20} cy={horizon - 262 + Math.floor(i / 37) * 36 + random('cy' + i) * 8 + Math.sin(f / 5 + i) * 1.6} r={7} fill={['#2a2a2a', '#cf2027', '#e8e2d6', '#3a3a4a', '#6a5a4a'][i % 5]} opacity={0.72} />
      ))}
      <path d={`M-400 ${horizon} L1480 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#bpitch)" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${-400 + i * 270} ${horizon} L${-900 + i * 420} 1920`} stroke="#8fc080" strokeWidth={80} opacity={0.07} />)}
      {/* goal line, 18-yard box, spot */}
      <path d={`M-200 ${by} L1280 ${by}`} stroke="#f4f1ea" strokeWidth={5} opacity={0.8} />
      <path d={`M${px(140, by)} ${by} L${px(80, 1880)} 1880 M${px(940, by)} ${by} L${px(1000, 1880)} 1880`} stroke="#f4f1ea" strokeWidth={6} opacity={0.75} />
      <path d={`M${px(330, by)} ${by} L${px(300, by + (spotY - by) * 0.55)} ${by + (spotY - by) * 0.55} L${px(780, by + (spotY - by) * 0.55)} ${by + (spotY - by) * 0.55} L${px(750, by)} ${by}`} stroke="#f4f1ea" strokeWidth={5} fill="none" opacity={0.75} />
      <ellipse cx={540} cy={spotY + 40} rx={26} ry={9} fill="#ffffff" opacity={0.95} />
    </svg>
  );
};
const Goal: React.FC<{x?: number; y?: number; s?: number; ripple?: number}> = ({x = 540, y = 1100, s = 1, ripple = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {new Array(15).fill(0).map((_, i) => <path key={'v' + i} d={`M${-360 + i * 51} -300 Q${-360 + i * 51 + ripple * Math.sin(i) * 14} -150 ${-360 + i * 51} 0`} stroke="#ffffff" strokeWidth={2} opacity={0.35} fill="none" />)}
      {new Array(7).fill(0).map((_, i) => <path key={'h' + i} d={`M-360 ${-300 + i * 50} Q0 ${-300 + i * 50 + ripple * 24} 360 ${-300 + i * 50}`} stroke="#ffffff" strokeWidth={2} opacity={0.35} fill="none" />)}
      <rect x={-372} y={-312} width={20} height={320} fill="#fafafa" />
      <rect x={352} y={-312} width={20} height={320} fill="#fafafa" />
      <rect x={-372} y={-312} width={744} height={20} fill="#fafafa" />
    </g>
  </svg>
);
const Ball: React.FC<{x: number; y: number; r?: number; o?: number; glow?: boolean}> = ({x, y, r = 30, o = 1, glow}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, filter: glow ? 'drop-shadow(0 0 28px rgba(255,255,255,0.85))' : undefined}}>
    <ellipse cx={x} cy={y + r * 0.95} rx={r * 1.1} ry={r * 0.28} fill="#000" opacity={0.35} />
    <circle cx={x} cy={y} r={r} fill="#f6f4ee" stroke="#2a2a2a" strokeWidth={Math.max(2, r * 0.06)} />
    <path d={`M${x} ${y - r * 0.32} l${r * 0.3} ${r * 0.22} l${-r * 0.12} ${r * 0.36} l${-r * 0.36} 0 l${-r * 0.12} ${-r * 0.36} Z`} fill="#222" />
    <path d={`M${x - r * 0.95} ${y - r * 0.2} Q${x - r * 0.6} ${y - r * 0.05} ${x - r * 0.42} ${y + r * 0.14} M${x + r * 0.95} ${y - r * 0.2} Q${x + r * 0.6} ${y - r * 0.05} ${x + r * 0.42} ${y + r * 0.14}`} stroke="#555" strokeWidth={Math.max(2, r * 0.04)} fill="none" />
  </svg>
);
/** 1990s electronic scoreboard (generic). */
const Board: React.FC<{l: string; ls: string; r: string; rs: string; y?: number; sub?: string; f: number; inF?: number; flip?: number; scale?: number}> = ({l, ls, r, rs, y = 220, sub, f, inF = 0, flip, scale = 1}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `0px ${lerp(f, [inF, inF + 10], [-40, 0])}px`, scale: String(scale)}}>
    <div style={{background: 'rgba(12,10,18,0.95)', border: `5px solid ${C.gold}`, padding: '16px 34px 12px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 88, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 24, color: '#fff', alignItems: 'center'}}>
        <span>{l}</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px'}}>{ls}</span>
        <span style={{color: C.gold}}>–</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px', display: 'inline-block', scale: flip !== undefined ? String(lerp(f, [flip, flip + 3, flip + 9], [1, 1.35, 1])) : undefined}}>{rs}</span>
        <span>{r}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 36, letterSpacing: 6, color: C.gold, marginTop: 6}}>{sub}</div>}
    </div>
  </div>
);
/** Paper document (fax or letter): header, grey placeholder lines (no invented wording), optional big line. */
const Doc: React.FC<{x: number; y: number; w?: number; h?: number; head: string; headColor?: string; big?: string; bigColor?: string; rot?: number; reveal?: number; sub?: string; thermal?: boolean}> = ({x, y, w = 560, h = 700, head, headColor = '#151210', big, bigColor = C.red, rot = 0, reveal = 1, sub, thermal}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h * reveal, overflow: 'hidden', rotate: `${rot}deg`, background: thermal ? '#f2efe2' : '#f7f4ea', boxShadow: '0 24px 50px rgba(0,0,0,0.6)'}}>
    <div style={{padding: '30px 36px', fontFamily: 'Bebas', fontSize: 82, color: headColor, letterSpacing: 6, borderBottom: '4px solid #151210'}}>{head}</div>
    {sub && <div style={{padding: '10px 36px 0', fontFamily: 'Oswald', fontSize: 34, letterSpacing: 4, color: '#4a4440'}}>{sub}</div>}
    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{margin: '26px 36px 0', height: 16, width: `${[88, 72, 80, 64, 76, 40][i]}%`, background: '#b9b2a2', opacity: 0.7}} />)}
    {big && <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: 'Bebas', fontSize: 170, color: bigColor, lineHeight: 1}}>{big}</div>}
  </div>
);

/* ---------- 1. hook: the ball on the spot, Fowler shakes his head → the referee points anyway ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bg = Math.round(wf('hook', 'begged')) - 2;
  const rf = Math.round(wf('hook', 'ref')) - 3;
  const no = Math.round(wf('hook', 'no'));
  const pe = Math.round(wf('hook', 'penalty')) - 1;
  const wide = f >= bg;
  return (
    <AbsoluteFill style={{background: '#1a1430'}}>
      {!wide && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={bg} from={1.0} to={1.06} origin="50% 45%">
            <Box18 f={f} horizon={760} spotY={1560} />
            <KeyLight cx={540} cy={760} r={760} color="215,200,255" strength={0.5} />
            <Face x={540} y={700} size={720} expression="worry" to="determined" t={lerp(f, [4, bg], [0, 1])} yaw={Math.sin(f / 2.6) * 0.6} gaze={[0, 0.25]} hair={FOW.hair} skin={FOW.skin} hairColor={FOW.hairColor} rim={FOW.rim} shirt={LIV.top} talk={lerp(f, [0, 6], [0, 1])} />
            <Ball x={540} y={lerp(f, [0, bg], [1440, 1420])} r={115} glow />
          </Cam>
        </Hit>
      )}
      {wide && (
        <Hit f={f} at={pe} amp={12} zoom={0.06}>
          <Cam d={d - bg} from={1.08} to={1.0} origin="50% 70%">
            <Box18 f={f} horizon={860} spotY={1420} />
            <KeyLight cx={540} cy={1250} r={720} color="215,200,255" strength={0.4} />
            <Ball x={560} y={1440} r={46} glow />
            {/* referee: points to the spot */}
            <Figure x={930} y={1800} s={2.1} dir={-1} pose={poses.point(lerp(f, [rf, rf + 8], [0, 0.45]))} outfit={REF} look={RF} face={{expression: 'determined', gaze: [-0.7, 0.3]}} ambient={0.85} glow={GLOW} />
            {/* Fowler: arms waving it off */}
            <Figure x={210} y={1820} s={2.0} dir={1} pose={mixPose(poses.stand(f), WAVE(f), lerp(f, [bg, bg + 6], [0.4, 1]))} outfit={LIV} look={FOW} face={{expression: 'worry', gaze: [0.7, -0.1], talk: 1}} ambient={0.85} glow={VGLOW} />
          </Cam>
          <Flash f={f} at={pe} color="#ffffff" peak={0.3} dur={5} />
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['NO', 'PENALTY.']} f={f} at={0} gap={Math.max(3, pe - 2)} y={200} size={190} accentWords={[1]} accent={C.violet2} font="Bebas" />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 2. decision: over Seaman, down, straight up, waving it off ---------- */
const Decision: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ju = wf('decision', 'jumped'), se = wf('decision', 'seaman'), en = wf('decision', 'england'), fa = Math.round(wf('decision', 'fallen')), st = Math.round(wf('decision', 'straight')), wv = Math.round(wf('decision', 'waving'));
  // side view: run (approach) → hurdle over the diving keeper (contact-free) → land/fall → up → wave
  const jumpT = lerp(f, [ju - 2, fa], [0, 1]);
  const fx = lerp(f, [0, ju - 2, fa, fa + 6], [120, 330, 560, 600]);
  const arc = Math.sin(Math.PI * jumpT) * 150;
  const down = lerp(f, [fa - 2, fa + 4], [0, 1]) * (1 - lerp(f, [st - 4, st + 4], [0, 1]));
  const close = f >= wv - 2;
  return (
    <AbsoluteFill style={{background: C.night}}>
      {!close && (
        <Hit f={f} at={fa} amp={10} zoom={0.05}>
          <Cam d={wv} from={1.0} to={1.07} origin={`${lerp(f, [0, wv], [35, 60])}% 70%`}>
            <Box18 f={f} horizon={1000} spotY={1700} />
            <KeyLight cx={540} cy={1400} r={700} color="215,200,255" strength={0.35} />
            {/* Seaman dives at the feet: comes out, goes down */}
            <Figure x={lerp(f, [0, ju + 4], [900, 600])} y={1580} s={1.9} dir={-1} pose={mixPose(poses.run(f / 3, 0.6), poses.bend(1), lerp(f, [ju - 6, ju + 2], [0, 1]))} outfit={GK} look={SEA} face={{expression: 'determined', to: 'shock', t: lerp(f, [fa - 4, fa + 4], [0, 1]), gaze: [-0.6, 0.2]}} ambient={0.8} glow={GLOW} />
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${fx}px 1600px`, rotate: `${down * 38}deg`, translate: `0px ${-arc + down * 30}px`}}>
              <Figure x={fx} y={1600} s={2.0} dir={1} pose={f < ju - 2 ? poses.run(f / 2.5, 0.9) : f < st ? mixPose(poses.run(4, 0.9), poses.shrug(1), down) : mixPose(poses.stand(f), WAVE(f), lerp(f, [st, wv], [0, 1]))} outfit={LIV} look={FOW} face={{expression: f < fa ? 'determined' : f < st ? 'pain' : 'worry', gaze: [0.5, 0]}} ambient={0.85} glow={VGLOW} />
            </div>
            <Ball x={lerp(f, [0, ju], [220, 640])} y={1610} r={26} />
          </Cam>
          <Flash f={f} at={fa} color="#e9e0ff" peak={0.2} dur={4} />
        </Hit>
      )}
      {close && (
        <Cam d={d - wv} from={1.0} to={1.06} origin="50% 40%">
          <Box18 f={f} horizon={1100} spotY={1700} />
          <KeyLight cx={540} cy={860} r={700} color="215,200,255" strength={0.5} />
          <Figure x={540} y={2350} s={3.4} dir={1} pose={WAVE(f)} outfit={LIV} look={FOW} face={{expression: 'worry', gaze: [0.8, -0.1], talk: 1}} ambient={0.9} glow={VGLOW} />
        </Cam>
      )}
      <TopShade />
      <Recon />
      <Label text="DAVID SEAMAN" x={70} y={190} color="#fff" inF={se - 3} f={f} size={76} out={wv - 6} />
      <Label text="HIS ENGLAND TEAM-MATE" x={70} y={290} color={C.violet2} inF={en - 2} f={f} size={56} out={wv - 6} />
      <Stamp text="NOT A PEN" x={70} y={200} inF={wv} f={f} color="#fff" size={110} rot={-2} box />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 3. ruling: the referee points anyway; Fowler's own words on a quote card ---------- */
const Ruling: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pt = Math.round(wf('ruling', 'pointed')) - 2, sp = Math.round(wf('ruling', 'spot')), an = Math.round(wf('ruling', 'anyway'));
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={sp} amp={10} zoom={0.05}>
        <Cam d={d} from={1.06} to={1.0} origin="60% 50%">
          <Box18 f={f} horizon={980} spotY={1640} />
          <KeyLight cx={640} cy={1100} r={700} color="255,226,170" strength={0.4} />
          <Figure x={900} y={1640} s={1.6} dir={-1} pose={mixPose(poses.stand(f), poses.holdHead(1), lerp(f, [an - 4, an + 4], [0, 1]))} outfit={LIV} look={FOW} face={{expression: 'worry', to: 'sad', t: lerp(f, [an - 4, an + 6], [0, 1]), gaze: [-0.6, -0.2]}} ambient={0.8} glow={VGLOW} />
          <Figure x={620} y={2050} s={3.0} dir={-1} pose={poses.point(lerp(f, [pt, pt + 7], [0, 1]))} outfit={REF} look={RF} face={{expression: 'determined', gaze: [-0.8, 0.4]}} ambient={0.9} glow={GLOW} />
          <Ball x={430} y={1690} r={34} glow />
        </Cam>
        <Flash f={f} at={sp} color="#ffffff" peak={0.22} dur={4} />
      </Hit>
      <TopShade />
      <Stamp text="PENALTY" x={70} y={190} inF={sp - 2} f={f} color={C.gold} size={120} rot={-3} box />
      <div style={{position: 'absolute', left: 70, right: 70, top: 470, opacity: lerp(f, [4, 10], [0, 1]), background: 'rgba(12,10,18,0.82)', borderLeft: `10px solid ${C.violet}`, padding: '22px 30px'}}>
        <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 50, color: '#fff', lineHeight: 1.2}}>“I just said it wasn’t a pen.”</div>
        <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 4, color: C.gold2, marginTop: 10}}>ROBBIE FOWLER · LIVERPOOL ECHO INTERVIEW</div>
      </div>
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 4. cost: approach, contact, the save, the rebound ---------- */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tk = Math.round(wf('cost', 'took')), sv = Math.round(wf('cost', 'saved')), ja = Math.round(wf('cost', 'jason')), sm = Math.round(wf('cost', 'smashed')), mc = wf('cost', 'mcateer');
  const contact = tk + 2;          // Fowler's boot meets the ball
  const parry = sv - 3;            // ball meets Seaman's hands
  const hit = sm + 2;              // McAteer's contact
  const net = hit + 6;
  let bx = 540, by = 1500, br = 38;
  if (f >= contact && f < parry) { const t = lerp(f, [contact, parry], [0, 1]); bx = lerp(t, [0, 1], [540, 700]); by = lerp(t, [0, 1], [1500, 1010]); br = lerp(t, [0, 1], [38, 24]); }
  else if (f >= parry && f < hit) { const t = lerp(f, [parry, parry + 14], [0, 1]); bx = lerp(t, [0, 1], [700, 360]); by = lerp(t, [0, 1], [1010, 1530]) - Math.sin(Math.PI * t) * 160; br = lerp(t, [0, 1], [24, 32]); }
  else if (f >= hit) { const t = lerp(f, [hit, net], [0, 1]); bx = lerp(t, [0, 1], [360, 330]); by = lerp(t, [0, 1], [1530, 900]); br = lerp(t, [0, 1], [32, 22]); }
  const gkX = lerp(f, [contact, parry, parry + 10], [540, 680, 700]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={f < hit ? parry : net} amp={10} zoom={0.05}>
        <Box18 f={f} horizon={700} spotY={1460} />
        <Goal x={540} y={1060} s={1.0} ripple={lerp(f, [net, net + 3, net + 14], [0, 1, 0])} />
        {/* Seaman: set, dives right, parries, recoils on the ground */}
        <Figure x={gkX} y={1060} s={1.1} dir={1} pose={f < contact ? poses.stand(f) : poses.bend(lerp(f, [contact, parry], [0, 1]))} outfit={GK} look={SEA} face={{expression: f < parry ? 'determined' : f < hit ? 'relief' : 'shock', gaze: [0.4, 0.5]}} ambient={0.75} glow={GLOW} />
        {/* Fowler: approach, contact, follow-through, then hands to head */}
        <Figure x={lerp(f, [0, contact, parry + 4, parry + 16], [420, 520, 520, 780])} y={1800} s={2.3} dir={1} pose={f < contact - 3 ? poses.run(f / 2.5, 0.8) : f < parry + 4 ? poses.kick(lerp(f, [contact - 3, contact + 5], [0, 1])) : mixPose(poses.kick(1), poses.holdHead(1), lerp(f, [parry + 4, parry + 12], [0, 1]))} outfit={LIV} look={FOW} face={{expression: f < parry ? 'determined' : 'pain', gaze: [0.2, -0.6]}} ambient={0.85} glow={VGLOW} />
        {/* McAteer: arrives from the left for the rebound */}
        {f >= ja - 8 && <Figure x={lerp(f, [ja - 8, hit], [-80, 250])} y={1580} s={1.8} dir={1} pose={f < hit - 3 ? poses.run(f / 2.3, 1) : f < net + 8 ? poses.kick(lerp(f, [hit - 3, hit + 4], [0, 1])) : poses.celebrate(f)} outfit={LIV} look={MAC} face={{expression: f < hit ? 'determined' : 'joy', gaze: [0.3, -0.5]}} ambient={0.85} glow={VGLOW} />}
        <Ball x={bx} y={by} r={br} />
        <Flash f={f} at={parry} color="#fff6dc" peak={0.18} dur={4} />
        <Flash f={f} at={net} color="#ffffff" peak={0.3} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text="SAVED" x={70} y={190} inF={sv - 1} f={f} color="#fff" size={120} rot={-3} box out={ja - 6} />
      <Label text="JASON McATEER" x={70} y={200} color="#fff" inF={Math.round(mc) - 2} f={f} size={74} />
      <Stamp text="GOAL" x={640} y={360} inF={net} f={f} color={C.gold} size={130} rot={-4} />
      <Recon />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 5. result: Highbury, March 97, Arsenal 1–2 Liverpool ---------- */
const Result: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ma = wf('result', 'march'), wo = Math.round(wf('result', 'won')), to = Math.round(wf('result', 'two-one')) - 1, ti = wf('result', 'title');
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={to} amp={8} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 65%">
          <Box18 f={f} horizon={1050} spotY={1750} crowd={1.2} />
          <KeyLight cx={540} cy={1300} r={700} color="215,200,255" strength={0.4} />
          <Figure x={270} y={1880} s={2.1} dir={1} pose={poses.celebrate(f)} outfit={LIV} look={MAC} face={{expression: 'joy', gaze: [0.3, -0.5]}} ambient={0.9} glow={VGLOW} />
          <Figure x={800} y={1900} s={2.2} dir={-1} pose={mixPose(poses.stand(f), poses.armsUp(f, 1), lerp(f, [wo - 4, wo + 6], [0, 1]))} outfit={LIV} look={FOW} face={{expression: 'calm', to: 'joy', t: lerp(f, [wo - 4, wo + 6], [0, 1]), gaze: [-0.3, -0.5]}} ambient={0.9} glow={VGLOW} />
        </Cam>
        <Board l="ARSENAL" ls={f >= to ? '1' : '0'} r="LIVERPOOL" rs="2" y={460} f={f} inF={wo - 6} flip={to} sub={f >= ma ? 'HIGHBURY · 24 MAR 1997' : undefined} />
        <Flash f={f} at={to} color="#e9e0ff" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Label text="HIGHBURY" x={70} y={190} inF={0} f={f} size={70} out={wo - 6} />
      <Stamp text="TITLE RIVALS" x={250} y={760} inF={ti - 2} f={f} color={C.violet2} size={96} rot={-2} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 6. twist: the fax from FIFA ---------- */
const Office: React.FC<{f: number; warm?: number}> = ({f, warm = 1}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, ${warm ? '#4a3a6a' : '#3a2030'} 0%, #120e18 75%)`}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect x={80} y={260} width={380} height={520} fill="#2a2348" opacity={0.7} />
      <rect x={262} y={260} width={14} height={520} fill="#120e18" /><rect x={80} y={510} width={380} height={14} fill="#120e18" />
      {new Array(18).fill(0).map((_, i) => <circle key={i} cx={100 + random('ol' + i) * 340} cy={290 + random('oh' + i) * 460} r={4 + random('or' + i) * 4} fill="#ffe2a0" opacity={0.25 + 0.2 * Math.sin(f / 9 + i)} />)}
      <path d="M-100 1320 L1180 1320 L1180 1920 L-100 1920 Z" fill="#3a2a22" /><rect x={-100} y={1312} width={1300} height={16} fill="#5a4030" />
    </svg>
  </>
);
const FaxMachine: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <g transform={`translate(${x} ${y})`}>
      <rect x={-300} y={-60} width={600} height={190} rx={22} fill="#d8d4ca" />
      <rect x={-300} y={-60} width={600} height={40} rx={18} fill="#bdb8ac" />
      <rect x={-240} y={-40} width={480} height={14} rx={6} fill="#2a2620" />
      <rect x={120} y={10} width={140} height={60} rx={6} fill="#5a7a52" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={r + '-' + c} x={-250 + c * 52} y={20 + r * 34} width={40} height={24} rx={5} fill="#9a958a" />))}
    </g>
  </svg>
);
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fx = wf('twist', 'fax'), ar = wf('twist', 'arrived'), se = wf('twist', 'sepp'), pr = Math.round(wf('twist', 'praising'));
  const reveal = lerp(f, [ar - 4, pr + 6], [0.05, 1]);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Hit f={f} at={pr} amp={6} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 40%">
          <Office f={f} />
          <KeyLight cx={540} cy={900} r={640} color="255,236,200" strength={0.45} />
          <Doc x={130} y={1240 - 760 * reveal} w={580} h={760} head="FAX · FIFA" headColor="#1a3a8a" sub="ATTN: ROBBIE FOWLER" thermal reveal={1} big={f >= pr ? 'PRAISED' : undefined} bigColor={C.gold} rot={-1} />
          <FaxMachine x={420} y={1300} />
          <Face x={880} y={1080} size={400} expression="calm" to="joy" t={lerp(f, [pr - 4, pr + 8], [0, 1])} gaze={[-0.6, -0.5]} yaw={-0.25} hair={FOW.hair} skin={FOW.skin} hairColor={FOW.hairColor} rim={C.gold2} shirt={LIV.top} />
        </Cam>
        <Flash f={f} at={pr} color="#fff1d0" peak={0.22} dur={4} />
      </Hit>
      <TopShade />
      <Label text="DAYS LATER" x={70} y={190} inF={0} f={f} size={60} out={se - 6} />
      <Label text="SEPP BLATTER · FIFA" x={70} y={190} color="#fff" inF={se - 2} f={f} size={70} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 7. turn: UEFA fines him £900 ---------- */
const Turn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ue = wf('turn', 'uefa'), fi = Math.round(wf('turn', 'fined')) - 1, ni = wf('turn', 'nine'), po = wf('turn', 'pounds');
  const amt = Math.round(lerp(f, [ni - 2, po + 2], [0, 900]) / 10) * 10;
  return (
    <AbsoluteFill style={{background: '#160c12'}}>
      <Hit f={f} at={fi} amp={14} zoom={0.07}>
        <Office f={f} warm={0} />
        <KeyLight cx={540} cy={700} r={640} color="255,120,110" strength={0.35} />
        <Face x={540} y={600} size={640} expression="joy" to="shock" t={lerp(f, [fi - 2, fi + 5], [0, 1])} gaze={[0, 0.7]} hair={FOW.hair} skin={FOW.skin} hairColor={FOW.hairColor} rim="#ff8a7a" shirt={LIV.top} />
        <Doc x={lerp(f, [ue - 10, ue], [1180, 240])} y={930} w={600} h={560} head="UEFA" sub="DISCIPLINARY" big={f >= ni - 2 ? `£${amt}` : undefined} rot={3} />
        <Flash f={f} at={fi} color="#ff4a3a" peak={0.25} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text="FINED" x={620} y={880} inF={fi} f={f} color={C.red} size={140} rot={-8} box />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 8. why: four days earlier, v Brann at Anfield, the T-shirt under the shirt ---------- */
const Cranes: React.FC<{o: number}> = ({o}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    {[160, 520, 880].map((x, i) => (
      <g key={i} fill="#0c0a12" stroke="#0c0a12">
        <rect x={x - 14} y={420 - i * 20} width={28} height={420} />
        <path d={`M${x - 220} ${430 - i * 20} L${x + 180} ${430 - i * 20} L${x + 180} ${450 - i * 20} L${x - 220} ${450 - i * 20} Z`} />
        <path d={`M${x} ${330 - i * 20} L${x - 200} ${430 - i * 20} M${x} ${330 - i * 20} L${x + 170} ${430 - i * 20}`} strokeWidth={8} />
        <path d={`M${x - 160} ${450 - i * 20} L${x - 160} ${560 - i * 20}`} strokeWidth={4} />
      </g>
    ))}
  </svg>
);
const Why: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sc = Math.round(wf('why', 'scored')), br = wf('why', 'brann'), li = Math.round(wf('why', 'lifted')) - 1, un = wf('why', 'underneath'), ts = Math.round(wf('why', 't-shirt')), dk = wf('why', 'dockers');
  const lift = lerp(f, [li, li + 8], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#14100c'}}>
      <Hit f={f} at={li + 4} amp={8} zoom={0.05}>
        <AbsoluteFill style={{filter: 'sepia(0.55) saturate(0.85) contrast(1.05)'}}>
          <Cam d={d} from={1.0} to={1.1} origin="50% 55%">
            <Box18 f={f} horizon={1000} spotY={1750} tint="#2a2018" />
            <Cranes o={lerp(f, [dk - 10, dk], [0, 1])} />
            <KeyLight cx={540} cy={1150} r={700} color="255,226,170" strength={0.45} />
            <Figure x={540} y={1900} s={2.7} dir={1} pose={f < sc ? poses.run(f / 2.5, 0.8) : f < li ? poses.celebrate(f) : poses.armsUp(f * 0.3)} outfit={lift > 0.5 ? TEE : LIV} look={FOW} face={{expression: f < sc ? 'determined' : 'joy', to: 'determined', t: lerp(f, [ts, ts + 10], [0, 1]), gaze: [0, -0.3]}} ambient={0.9} glow={GLOW} />
            {/* the red shirt rolled up over his chest (the T-shirt slogan is not drawn: wording unsourced) */}
            {lift > 0.5 && <div style={{position: 'absolute', left: 540 - 150, top: 1000, width: 300, height: 70, borderRadius: 30, background: LIV.top, boxShadow: '0 6px 16px rgba(0,0,0,0.4)'}} />}
          </Cam>
        </AbsoluteFill>
        <Flash f={f} at={li + 4} color="#fff1d0" peak={0.25} dur={5} />
      </Hit>
      <TopShade />
      <Label text="4 DAYS BEFORE · 20 MAR 1997" x={70} y={190} inF={0} f={f} size={56} out={br - 4} />
      <Label text="LIVERPOOL 3–0 BRANN" x={70} y={190} color="#fff" inF={br - 2} f={f} size={70} out={un - 4} />
      <Stamp text="SACKED DOCKERS" x={70} y={190} inF={dk - 2} f={f} color={C.gold} size={110} rot={-2} box />
      <Label text="T-SHIRT UNDER HIS SHIRT" x={70} y={350} color="#fff" inF={ts - 2} f={f} size={52} />
      <Vignette strength={0.32} />
    </AbsoluteFill>
  );
};

/* ---------- 9. payoff: the two documents side by side, same week ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pr = Math.round(wf('payoff', 'praised')), fi = Math.round(wf('payoff', 'fined')) - 1, sw = Math.round(wf('payoff', 'same')) - 1, wk = wf('payoff', 'week');
  const split = lerp(f, [fi - 2, fi + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={sw} amp={10} zoom={0.05}>
        {/* left: gold, praised */}
        <div style={{position: 'absolute', left: 0, top: 0, width: lerp(split, [0, 1], [1080, 540]), height: H, overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #6a5220 0%, #1a1408 80%)'}}>
          <Doc x={lerp(split, [0, 1], [270, 50])} y={520} w={lerp(split, [0, 1], [540, 440])} h={600} head="FIFA" headColor="#1a3a8a" big="PRAISED" bigColor={C.gold} rot={-3} />
        </div>
        {/* right: red, fined */}
        <div style={{position: 'absolute', right: 0, top: 0, width: lerp(split, [0, 1], [0, 540]), height: H, overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #6a1a1a 0%, #1a0808 80%)', borderLeft: `6px solid ${C.chalk}`}}>
          <Doc x={50} y={520} w={440} h={600} head="UEFA" big="£900" rot={3} />
        </div>
        <Face x={540} y={1330} size={500} expression="calm" to="worry" t={lerp(f, [fi, fi + 10], [0, 1])} gaze={[lerp(split, [0, 1], [-0.6, 0.6]), -0.2]} yaw={lerp(split, [0, 1], [-0.2, 0.2])} hair={FOW.hair} skin={FOW.skin} hairColor={FOW.hairColor} rim={C.gold2} shirt={LIV.top} />
        <Flash f={f} at={sw} color="#ffffff" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text="HONESTY" x={60} y={330} inF={pr} f={f} color={C.gold} size={96} rot={-3} out={sw - 4} />
      <Stamp text="A T-SHIRT" x={600} y={330} inF={fi + 4} f={f} color={C.red} size={96} rot={3} out={sw - 4} />
      <Stamp text="SAME WEEK." x={230} y={250} inF={sw} f={f} color="#fff" size={150} rot={-2} box />
      <Particles n={40} color={C.gold2} seed="pp" speed={0.6} size={[4, 9]} dir={[0, 1]} opacity={lerp(f, [wk, wk + 10], [0, 0.6])} />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'ninety-seven.': '’97.', 'two-one': '2–1', 'nine': '£900', 'hundred': '', 'pounds.': ''};
export const FowVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.7}} map={{hook: Hook, decision: Decision, ruling: Ruling, cost: Cost, result: Result, twist: Twist, turn: Turn, why: Why, payoff: Payoff}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['penalty.', 'seaman,', 'england', 'anyway.', 'saved', 'mcateer', '2–1', 'fax', 'blatter,', 'fined', '£900', 'brann', 'dockers.', 'honesty.', 'week.']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const fowFrames = Math.ceil((timing.duration + 0.7) * FPS);
