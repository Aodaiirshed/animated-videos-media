import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Box_scenes.json';

/* ---------- Boxing Day 1963: Ipswich, champions in 1962 under Alf Ramsey, lose 10–1 at Fulham (Leggat hat-trick in
 ~3 minutes) on the day the top flight scored 66 goals in 10 games → beat Fulham 4–2 two days later → bottom, 121 conceded,
 relegated → Ramsey wins the 1966 World Cup with England.
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs (Ipswich = plain royal-blue top,
 Fulham = plain white top, no numbers). Key colour: Ipswich royal blue + frost white on floodlit black/gold
 (Shearer United red, Rattín yellow/red, Bartram fog silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec): object → decision before chronology. The trophy (object) is on frame 0, the cost (10–1) lands at 2.8 s,
 the decision (Ramsey leaves) at 4.3 s, the date only at 9.4 s. */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', blue: '#2a63d4', blue2: '#7fb0ff', frost: '#e8f1ff', red: '#d8262b', night: '#0b0d12', white: '#f4f1ea', green: '#2f6b2a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const IPS = {kind: 'kit' as const, top: '#2457c4', trim: '#f4f1ea', bottom: '#f4f1ea', socks: '#2457c4', shoes: '#111'};
const FUL = {kind: 'kit' as const, top: '#f4f1ea', trim: '#141414', bottom: '#141414', socks: '#f4f1ea', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#2b3142', trim: '#2b3142', bottom: '#2b3142', shoes: '#111'};
const P1 = {skin: '#efc4a0', hair: 'short' as const, hairColor: '#5a3e26', rim: '#9cc4ff'};
const LEG = {skin: '#f0c7a4', hair: 'swept' as const, hairColor: '#2e2218', rim: '#ffd27a'};
const RAM = {skin: '#eebf98', hair: 'swept' as const, hairColor: '#3a2c20', rim: '#ffd27a'};
const GLOW = 'rgba(255,214,120,0.4)';
const BGLOW = 'rgba(120,170,255,0.45)';
const ONE_ARM: Pose = {lean: -3, hips: [6, -6], knees: [8, 8], sh: [16, -168], el: [22, -4], head: -10};

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean; out?: number}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.66)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/* ---------- objects ---------- */
/** Generic league trophy (not the real one): gold cup with ribbons in Ipswich blue. */
const Cup: React.FC<{x: number; y: number; s?: number; color?: string; o?: number; glow?: string; ribbon?: string}> = ({x, y, s = 1, color = C.gold, o = 1, glow, ribbon}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, filter: glow ? `drop-shadow(0 0 30px ${glow})` : undefined}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {ribbon && <path d="M-60 -190 Q-120 -120 -95 -20 L-70 -40 L-52 -10 Q-80 -110 -40 -180 Z" fill={ribbon} />}
      {ribbon && <path d="M60 -190 Q120 -120 95 -20 L70 -40 L52 -10 Q80 -110 40 -180 Z" fill="#f4f1ea" />}
      <g fill={color}>
        <path d="M-70 -200 L70 -200 Q70 -90 18 -60 L14 -20 L40 0 L-40 0 L-14 -20 L-18 -60 Q-70 -90 -70 -200 Z" />
        <path d="M-70 -185 Q-120 -180 -105 -130 Q-95 -100 -55 -95" stroke={color} strokeWidth={12} fill="none" />
        <path d="M70 -185 Q120 -180 105 -130 Q95 -100 55 -95" stroke={color} strokeWidth={12} fill="none" />
        <rect x={-55} y={0} width={110} height={26} rx={4} />
      </g>
      <path d="M-46 -188 Q-40 -110 -10 -80" stroke="#fff6d0" strokeWidth={8} fill="none" opacity={0.6} />
    </g>
  </svg>
);
/** Floodlit 1960s ground on a frosty winter night (generic, no stands copied). */
const WinterBowl: React.FC<{f: number; horizon?: number; snow?: number; tint?: string}> = ({f, horizon = 980, snow = 1, tint = '#1b2433'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0d1220" /><stop offset="100%" stopColor={tint} /></linearGradient>
      <linearGradient id="wpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5d8a4c" /><stop offset="100%" stopColor="#24411d" /></linearGradient>
      <radialGradient id="wfl"><stop offset="0%" stopColor="rgba(255,240,200,1)" /><stop offset="100%" stopColor="rgba(255,240,200,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#wsky)" />
    {[110, 970].map((x, i) => <g key={i}><rect x={x - 6} y={horizon - 700} width={12} height={420} fill="#2a2a30" /><rect x={x - 70} y={horizon - 740} width={140} height={60} fill="#fff6dc" /><circle cx={x} cy={horizon - 710} r={280} fill="url(#wfl)" opacity={0.6} /></g>)}
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#22232a" />
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon - 330} L0 ${horizon - 330} Z`} fill="#3a3c44" />
    {new Array(260).fill(0).map((_, i) => (
      <circle key={i} cx={(i * 29) % 1080 + random('wx' + i) * 20} cy={horizon - 280 + Math.floor(i / 37) * 38 + random('wy' + i) * 8 + Math.sin(f / 6 + i) * 1.5} r={7} fill={['#2a2a2a', '#4a4440', '#e8e2d6', '#3a3a4a', '#6a5a4a'][i % 5]} opacity={0.75} />
    ))}
    <path d={`M-300 ${horizon} L1380 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#wpitch)" />
    <path d={`M-300 ${horizon} L1380 ${horizon} L1080 1920 L0 1920 Z`} fill="#e8f1ff" opacity={0.12} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-300 + i * 280} ${horizon} L${-700 + i * 400} 1920`} stroke="#9fc080" strokeWidth={70} opacity={0.08} />)}
    {new Array(Math.round(70 * snow)).fill(0).map((_, i) => { const y = (random('sy' + i) * H + f * (3 + random('sv' + i) * 3)) % H; const x = (random('sx' + i) * W + Math.sin(f / 20 + i) * 30) % W; return <circle key={'s' + i} cx={x} cy={y} r={2 + random('sr' + i) * 4} fill="#ffffff" opacity={0.6} />; })}
  </svg>
);
/** Goal frame, seen from behind the net, slightly angled. */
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
const Ball: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 30, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <circle cx={x} cy={y} r={r} fill="#d9c79a" stroke="#4a3a22" strokeWidth={4} />
    <path d={`M${x - r} ${y} Q${x} ${y - r * 0.4} ${x + r} ${y} M${x} ${y - r} Q${x - r * 0.3} ${y} ${x} ${y + r}`} stroke="#6a5432" strokeWidth={3} fill="none" />
  </svg>
);
/** 1960s manual half-time scoreboard. */
const Board: React.FC<{l: string; ls: string; r: string; rs: string; y?: number; sub?: string; f: number; inF?: number; flip?: number; scale?: number}> = ({l, ls, r, rs, y = 220, sub, f, inF = 0, flip, scale = 1}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `0px ${lerp(f, [inF, inF + 10], [-40, 0])}px`, scale: String(scale)}}>
    <div style={{background: 'rgba(12,14,18,0.95)', border: `5px solid ${C.gold}`, padding: '16px 34px 12px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 92, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 26, color: '#fff', alignItems: 'center'}}>
        <span>{l}</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px', display: 'inline-block', scale: flip !== undefined ? String(lerp(f, [flip, flip + 3, flip + 9], [1, 1.35, 1])) : undefined}}>{ls}</span>
        <span style={{color: C.gold}}>–</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px'}}>{rs}</span>
        <span>{r}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 36, letterSpacing: 6, color: C.gold, marginTop: 6}}>{sub}</div>}
    </div>
  </div>
);
const Counter: React.FC<{v: number; x?: number; y: number; size?: number; color?: string; o?: number}> = ({v, x = 0, y, size = 420, color = C.gold, o = 1}) => (
  <div style={{position: 'absolute', left: x, right: 0, top: y, textAlign: 'center', fontFamily: 'Bebas', fontSize: size, lineHeight: 1, color, opacity: o, textShadow: '0 10px 60px rgba(0,0,0,0.8), 0 0 40px rgba(212,160,23,0.45)'}}>{Math.round(v)}</div>
);

/* ---------- 1. hook: the trophy in blue light → the scoreboard flips to 10–1 ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lg = Math.round(wf('hook', 'league')) - 1;
  const th = Math.round(wf('hook', 'then')) - 2;
  const tn = Math.round(wf('hook', 'ten-one')) - 1;
  const raise = lerp(f, [0, 24], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#101a30'}}>
      {f < th && (
        <Hit f={f} at={lg} amp={6} zoom={0.05}><Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={th} from={1.0} to={1.06} origin="50% 50%">
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #3a63b0 0%, #152548 55%, #0b1224 85%)'}} />
            <Particles n={60} color={C.frost} seed="conf0" speed={1.2} size={[6, 12]} dir={[0.1, 1]} opacity={0.75} />
            <KeyLight cx={540} cy={760} r={760} color="190,215,255" strength={0.5} />
            <Face x={540} y={860} size={760} expression="joy" t={1} gaze={[0, 0.5]} yaw={0} hair={P1.hair} skin={P1.skin} hairColor={P1.hairColor} rim="#9cc4ff" shirt={IPS.top} />
            <Cup x={540} y={lerp(raise, [0, 1], [1780, 1620])} s={lerp(raise, [0, 1], [2.0, 2.3])} glow="rgba(255,214,120,0.85)" ribbon={C.blue} />
            <Flash f={f} at={lg} color="#fff1d0" peak={0.25} dur={5} />
          </Cam>
        </Hit></Hit>
      )}
      {f >= th && (
        <Hit f={f} at={tn} amp={14} zoom={0.08}>
          <WinterBowl f={f} horizon={1260} snow={1.4} />
          <KeyLight cx={540} cy={1300} r={700} color="190,215,255" strength={0.3} />
          <Face x={540} y={1400} size={640} expression="joy" to="shock" t={lerp(f, [tn - 2, tn + 4], [0, 1])} gaze={[0, -0.6]} hair={P1.hair} skin={P1.skin} hairColor={P1.hairColor} rim="#9cc4ff" shirt={IPS.top} />
          <Board l="FULHAM" ls={f >= tn ? '10' : '0'} r="IPSWICH" rs={f >= tn ? '1' : '0'} y={520} f={f} inF={th} flip={tn} scale={1.08} />
          <Flash f={f} at={tn} color="#ffffff" peak={0.35} dur={5} />
        </Hit>
      )}
      <TopShade />
      {f < th && <HookTitle words={['CHAMPIONS.']} f={f} at={0} y={200} size={190} accentWords={[0]} accent={C.gold} font="Bebas" />}
      {f >= th && <HookTitle words={['THEN', '10–1.']} f={f} at={th} gap={Math.max(3, tn - th)} y={200} size={190} accentWords={[1]} accent={C.red} font="Bebas" />}
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 2. decision: Ramsey leaves the trophy behind ---------- */
const Decision: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = wf('decision', 'alf'), ti = wf('decision', 'title'), fs = wf('decision', 'first'), en = Math.round(wf('decision', 'england')), aw = wf('decision', 'away');
  const leave = lerp(f, [en + 2, en + 40], [0, 1], (x) => x);
  const mx = lerp(leave, [0, 1], [640, -160]);
  return (
    <AbsoluteFill style={{background: '#1c1812'}}>
      <Hit f={f} at={en} amp={6} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.07} origin="40% 55%">
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 55% 35%, #5a4a34 0%, #1c1812 75%)'}} />
          {/* office window, winter dusk */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect x={90} y={300} width={420} height={560} fill="#2f4a78" opacity={0.7} />
            <rect x={294} y={300} width={12} height={560} fill="#1c1812" /><rect x={90} y={570} width={420} height={12} fill="#1c1812" />
            {new Array(30).fill(0).map((_, i) => <circle key={i} cx={100 + random('ow' + i) * 400} cy={310 + ((random('oh' + i) * 540 + f * 2) % 540)} r={3} fill="#fff" opacity={0.6} />)}
          </svg>
          <KeyLight cx={620} cy={900} r={620} color="255,226,170" strength={0.45} />
          <Figure x={mx} y={1500} s={2.0} dir={leave > 0.02 ? -1 : 1} pose={leave > 0.02 ? poses.walk(f) : poses.stand(f)} outfit={SUIT} look={RAM} face={{expression: f < en ? 'calm' : 'determined', gaze: [f < en ? 0.6 : -0.6, 0], talk: 0}} ambient={0.85} glow={GLOW} />
          <svg width={W} height={H} style={{position: 'absolute'}}><path d="M-100 1380 L1180 1380 L1180 1920 L-100 1920 Z" fill="#4a2f1c" /><rect x={-100} y={1372} width={1300} height={16} fill="#6a4a2c" /></svg>
          <Cup x={860} y={1380} s={1.15} glow="rgba(255,214,120,0.7)" ribbon={C.blue} o={lerp(f, [ti - 6, ti], [0, 1])} />
          {/* England letter: white envelope, plain red cross-less band (no FA crest) */}
          <div style={{position: 'absolute', left: lerp(f, [en - 8, en], [1200, 420]), top: 1420, width: 360, height: 220, background: '#f4f1ea', rotate: '-6deg', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', borderTop: `30px solid ${C.red}`}}>
            <div style={{fontFamily: 'Bebas', fontSize: 70, color: '#151210', textAlign: 'center', marginTop: 40, letterSpacing: 4}}>ENGLAND</div>
          </div>
        </Cam>
        <Flash f={f} at={en} color="#fff1d0" peak={0.2} dur={4} />
      </Hit>
      <TopShade />
      <Recon />
      <Label text="ALF RAMSEY" x={70} y={190} color="#fff" inF={al - 2} f={f} size={76} out={ti - 4} />
      <Stamp text="CHAMPIONS 1962" x={60} y={180} inF={ti - 2} f={f} color={C.gold} size={100} rot={-2} box out={en - 6} />
      <Label text="1ST TOP-FLIGHT SEASON" x={70} y={340} color={C.blue2} inF={fs - 2} f={f} size={58} out={en - 6} />
      <Stamp text="HIRED BY ENGLAND" x={60} y={180} inF={en - 2} f={f} color="#fff" size={100} rot={-2} box />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 3. cost: Boxing Day 1963, Craven Cottage, three goals in about three minutes ---------- */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bx = wf('cost', 'boxing'), fu = wf('cost', 'fulham'), gr = Math.round(wf('cost', 'graham')) - 4, ab = wf('cost', 'about'), mi = wf('cost', 'minutes');
  // three shots: approach / contact / net / reaction, each ~0.6 s
  const shots = [gr + 4, gr + 24, gr + 44];
  const cur = shots.filter((s) => f >= s).length;
  const s0 = shots[Math.max(0, cur - 1)];
  const k = f - s0;
  const contact = 8;
  const ballT = lerp(k, [contact, contact + 7], [0, 1]);
  const wide = f < gr;
  return (
    <AbsoluteFill style={{background: C.night}}>
      {wide && (
        <Cam d={gr} from={1.0} to={1.1} origin="50% 60%">
          <WinterBowl f={f} horizon={1000} snow={1.6} />
          {/* riverside cottage pavilion silhouette (generic) */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <path d="M700 700 L840 620 L980 700 L980 860 L700 860 Z" fill="#3a3028" />
            <rect x={760} y={760} width={50} height={60} fill="#ffe2a0" opacity={0.7} /><rect x={870} y={760} width={50} height={60} fill="#ffe2a0" opacity={0.7} />
          </svg>
          <Figure x={lerp(f, [0, gr], [300, 420])} y={1780} s={2.0} dir={1} pose={poses.run(f / 3, 0.8)} outfit={FUL} look={LEG} face={{expression: 'determined', gaze: [0.6, 0]}} ambient={0.75} glow={GLOW} />
          <Figure x={lerp(f, [0, gr], [820, 760])} y={1700} s={1.6} dir={-1} pose={poses.run(f / 3 + 1, 0.6)} outfit={IPS} look={P1} face={{expression: 'worry', gaze: [-0.6, 0]}} ambient={0.7} glow={BGLOW} />
        </Cam>
      )}
      {!wide && (
        <Hit f={f} at={s0 + contact} amp={9} zoom={0.05}>
          <WinterBowl f={f} horizon={760} snow={1.2} />
          <Goal x={720} y={1150} s={1.0} ripple={lerp(k, [contact + 7, contact + 10, contact + 20], [0, 1, 0])} />
          {/* striker: approach, contact, recoil */}
          <Figure x={lerp(k, [0, contact], [160, 260])} y={1820} s={2.2} dir={1} pose={k < contact - 3 ? poses.run(f / 2.5, 0.9) : k < contact + 10 ? poses.kick(lerp(k, [contact - 3, contact + 4], [0, 1])) : mixPose(poses.kick(1), ONE_ARM, lerp(k, [contact + 10, contact + 16], [0, 1]))} outfit={FUL} look={LEG} face={{expression: k < contact ? 'determined' : 'joy', gaze: [0.7, -0.2]}} ambient={0.8} glow={GLOW} />
          <Ball x={k < contact ? lerp(k, [0, contact], [330, 400]) : lerp(ballT, [0, 1], [400, 700 + cur * 60])} y={k < contact ? 1790 : lerp(ballT, [0, 1], [1790, 960 + cur * 40])} r={lerp(ballT, [0, 1], [32, 22])} />
          {/* keeper dives the wrong way, recoils */}
          <Figure x={lerp(k, [contact, contact + 8], [740, cur % 2 ? 560 : 900])} y={1140} s={1.1} dir={-1} pose={k < contact ? poses.stand(f) : poses.bend(lerp(k, [contact, contact + 6], [0, 1]))} outfit={{kind: 'kit', top: '#2e7a3a', trim: '#111', bottom: '#111', socks: '#111', shoes: '#111'}} look={P1} face={{expression: k < contact + 6 ? 'fear' : 'sad'}} ambient={0.7} />
          <Flash f={f} at={s0 + contact + 7} color="#fff6dc" peak={0.22} dur={4} />
          {/* tally */}
          <div style={{position: 'absolute', left: 70, top: 330, display: 'flex', gap: 24}}>
            {[0, 1, 2].map((i) => <div key={i} style={{width: 90, height: 90, borderRadius: 45, border: `6px solid ${C.gold}`, background: cur > i && f >= shots[i] + contact + 7 ? C.gold : 'transparent', scale: String(lerp(f, [shots[i] + contact + 7, shots[i] + contact + 11, shots[i] + contact + 16], [1, 1.4, 1]))}} />)}
          </div>
          {/* stopwatch */}
          <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [ab - 6, ab], [0, 1])}}>
            <circle cx={880} cy={420} r={120} fill="#f4f1ea" stroke={C.gold} strokeWidth={10} />
            <rect x={866} y={276} width={28} height={30} fill={C.gold} />
            <path d={`M880 420 L${880 + 100 * Math.sin((lerp(f, [ab - 6, mi + 10], [0, 3]) / 60) * 2 * Math.PI * 1)} ${420 - 100 * Math.cos((lerp(f, [ab - 6, mi + 10], [0, 3]) / 60) * 2 * Math.PI * 1)}`} stroke={C.red} strokeWidth={10} />
            <path d={`M880 420 L880 300 A120 120 0 0 1 ${880 + 120 * Math.sin(lerp(f, [ab - 6, mi + 10], [0, 3]) / 60 * 2 * Math.PI)} ${420 - 120 * Math.cos(lerp(f, [ab - 6, mi + 10], [0, 3]) / 60 * 2 * Math.PI)} Z`} fill={C.red} opacity={0.25} />
          </svg>
          <Stamp text="~3 MIN" x={760} y={570} inF={mi - 4} f={f} color={C.gold} size={90} />
        </Hit>
      )}
      <TopShade />
      <Label text="BOXING DAY 1963" x={70} y={190} inF={bx - 2} f={f} size={70} out={fu - 4} />
      <Label text="CRAVEN COTTAGE, FULHAM" x={70} y={190} color="#fff" inF={fu - 2} f={f} size={60} out={gr + 2} />
      <Label text="GRAHAM LEGGAT" x={70} y={190} color="#fff" inF={gr + 2} f={f} size={70} />
      <Recon />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 4. record: 52-year timeline ---------- */
const Record: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rc = wf('record', 'record'), fy = wf('record', 'fifty-two'), yr = wf('record', 'years');
  const p = lerp(f, [fy - 4, yr + 8], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={Math.round(rc)} amp={6} zoom={0.04}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #1d2a44 0%, #0b0d12 75%)'}} />
        <Stamp text="FASTEST" x={90} y={360} inF={0} f={f} color="#fff" size={150} />
        <Stamp text="TOP-FLIGHT HAT-TRICK" x={90} y={520} inF={4} f={f} color={C.gold} size={92} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M120 1100 L960 1100" stroke="#4a4a52" strokeWidth={14} strokeLinecap="round" />
          <path d={`M120 1100 L${120 + 840 * p} 1100`} stroke={C.gold} strokeWidth={14} strokeLinecap="round" />
          <circle cx={120} cy={1100} r={26} fill={C.gold} />
          <circle cx={120 + 840 * p} cy={1100} r={20} fill="#fff" />
          <circle cx={960} cy={1100} r={26} fill={p > 0.98 ? C.red : '#4a4a52'} />
        </svg>
        <Label text="1963" x={70} y={1160} inF={2} f={f} size={70} color={C.gold} />
        <Label text="2015" x={880} y={1160} inF={yr} f={f} size={70} color={C.red} />
        <Counter v={lerp(f, [fy - 4, yr + 8], [0, 52])} y={780} size={260} color="#fff" />
        <Stamp text="52 YEARS" x={350} y={1300} inF={yr - 2} f={f} color={C.gold} size={120} rot={-3} box />
        <Flash f={f} at={Math.round(rc)} color="#fff1d0" peak={0.2} dur={4} />
      </Hit>
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 5. rout: full time 10–1 ---------- */
const Rout: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ft = wf('rout', 'full'), tn = Math.round(wf('rout', 'ten-one')) - 1;
  const goals = Math.round(lerp(f, [2, tn], [3, 10], (x) => x));
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={tn} amp={12} zoom={0.07}>
        <Cam d={d} from={1.06} to={1.0} origin="50% 70%">
          <WinterBowl f={f} horizon={1150} snow={2} />
          <KeyLight cx={540} cy={1400} r={600} color="190,215,255" strength={0.35} />
          <Figure x={560} y={1900} s={2.6} dir={-1} pose={poses.slump(lerp(f, [0, 20], [0.3, 1]))} outfit={IPS} look={P1} face={{expression: 'sad', to: 'pain', t: lerp(f, [tn - 4, tn + 4], [0, 1]), gaze: [0, 0.6]}} ambient={0.8} glow={BGLOW} />
        </Cam>
        <Board l="FULHAM" ls={String(goals)} r="IPSWICH" rs="1" y={460} f={f} inF={0} flip={tn} sub={f >= Math.round(ft) ? 'FULL TIME · 26 DEC 1963' : undefined} />
        <Flash f={f} at={tn} color="#ffffff" peak={0.3} dur={5} />
      </Hit>
      <TopShade />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 6. day: the classified results fill up → 66 ---------- */
const RES: [string, string, string, string][] = [
  ['FULHAM', '10', '1', 'IPSWICH'], ['WEST HAM', '2', '8', 'BLACKBURN'], ['BURNLEY', '6', '1', 'MAN UTD'], ['LIVERPOOL', '6', '1', 'STOKE'], ['WEST BROM', '4', '4', 'TOTTENHAM'],
  ['BLACKPOOL', '1', '5', 'CHELSEA'], ['WOLVES', '3', '3', 'ASTON VILLA'], ["NOTT'M FOREST", '3', '3', 'SHEFF UTD'], ['SHEFF WED', '3', '0', 'BOLTON'], ['LEICESTER', '2', '0', 'EVERTON'],
];
const Day: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bb = Math.round(wf('day', 'blackburn')) - 2, tn = wf('day', 'ten'), ss = Math.round(wf('day', 'sixty-six')) - 1;
  const rowAt = (i: number) => (i === 0 ? 0 : i === 1 ? bb : tn - 4 + (i - 2) * 3.5);
  const shown = RES.filter((_, i) => f >= rowAt(i));
  const total = shown.reduce((a, r) => a + +r[1] + +r[2], 0);
  const big = f >= ss - 6;
  return (
    <AbsoluteFill style={{background: '#efe6cf'}}>
      <Hit f={f} at={ss} amp={12} zoom={0.07}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #f6efdc 0%, #d8ccae 90%)'}} />
        <Cam d={d} from={1.0} to={1.05} origin="50% 40%">
          <div style={{position: 'absolute', left: 60, right: 60, top: 300, borderTop: '6px solid #151210', borderBottom: '3px solid #151210', padding: '10px 0', textAlign: 'center', fontFamily: 'Bebas', fontSize: 74, color: '#151210', letterSpacing: 5}}>FIRST DIVISION · 26 DEC 1963</div>
          {RES.map((r, i) => {
            const at = rowAt(i);
            const hl = (i === 1 && f >= bb && f < tn - 4) || (i === 0 && f < bb);
            return (
              <div key={i} style={{position: 'absolute', left: 60, right: 60, top: 430 + i * 92, height: 84, display: 'flex', alignItems: 'center', fontFamily: 'Oswald', fontWeight: 600, fontSize: 50, color: '#151210', opacity: lerp(f, [at, at + 4], [0, 1]) * (big ? 0.25 : 1), translate: `${lerp(f, [at, at + 6], [-40, 0])}px 0px`, background: hl ? 'rgba(42,99,212,0.22)' : 'transparent', borderBottom: '1px solid rgba(21,18,16,0.25)'}}>
                <span style={{flex: 1, textAlign: 'right'}}>{r[0]}</span>
                <span style={{width: 170, textAlign: 'center', fontFamily: 'Bebas', fontSize: 66, color: hl ? C.blue : '#151210'}}>{r[1]}–{r[2]}</span>
                <span style={{flex: 1}}>{r[3]}</span>
              </div>
            );
          })}
        </Cam>
        {big && <AbsoluteFill style={{background: 'rgba(11,13,18,0.55)', opacity: lerp(f, [ss - 6, ss], [0, 1])}} />}
        {big && <Counter v={lerp(f, [ss - 6, ss + 2], [total - 10, 66])} y={640} size={480} />}
        {big && <Stamp text="GOALS · 10 GAMES" x={210} y={1120} inF={ss + 2} f={f} color="#fff" size={96} />}
        {!big && <div style={{position: 'absolute', right: 70, top: 1380, fontFamily: 'Bebas', fontSize: 120, color: C.red, opacity: lerp(f, [tn - 4, tn], [0, 1])}}>{total}</div>}
        <Flash f={f} at={ss} color="#fff1d0" peak={0.3} dur={5} />
      </Hit>
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 7. twist: two days later, Ipswich 4–2 Fulham ---------- */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ip = Math.round(wf('twist', 'ipswich')), fo = Math.round(wf('twist', 'four-two')) - 1;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={fo} amp={8} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 55%">
          <WinterBowl f={f} horizon={1000} snow={0.6} tint="#22304a" />
          <KeyLight cx={540} cy={1200} r={640} color="190,215,255" strength={0.45} />
          <Figure x={540} y={1840} s={2.4} dir={1} pose={f < ip ? poses.run(f / 2.5, 0.8) : poses.celebrate(f)} outfit={IPS} look={P1} face={{expression: f < ip ? 'determined' : 'joy', gaze: [0, -0.5]}} ambient={0.9} glow={BGLOW} />
        </Cam>
        <Board l="IPSWICH" ls="4" r="FULHAM" rs="2" y={430} f={f} inF={ip - 4} flip={fo} />
        <Flash f={f} at={fo} color="#cfe0ff" peak={0.25} dur={5} />
      </Hit>
      <TopShade />
      <Label text="28 DEC 1963 · PORTMAN ROAD" x={70} y={190} inF={0} f={f} size={58} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 8. fall: 121 against, bottom, relegated ---------- */
const TABLE = ['…', '19', '20', '21', '22'];
const Fall: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = Math.round(wf('fall', 'they')), tw = wf('fall', 'twenty-one'), bt = Math.round(wf('fall', 'bottom')), rl = Math.round(wf('fall', 'relegated')) - 2;
  const sink = lerp(f, [tw + 6, bt], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      {f < th && (
        <Cam d={th} from={1.0} to={1.04}>
          <WinterBowl f={f} horizon={1000} snow={1} tint="#22304a" />
          <Figure x={540} y={1840} s={2.4} dir={1} pose={mixPose(poses.celebrate(f), poses.slump(1), lerp(f, [0, th], [0.2, 1]))} outfit={IPS} look={P1} face={{expression: 'joy', to: 'worry', t: lerp(f, [0, th], [0, 1]), gaze: [0, 0.3]}} ambient={0.85} glow={BGLOW} />
        </Cam>
      )}
      {f >= th && (
        <Hit f={f} at={rl} amp={12} zoom={0.06}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1d2a44 0%, #0b0d12 75%)'}} />
          <Counter v={lerp(f, [th, tw + 6], [0, 121])} y={300} size={300} color={C.red} />
          <Label text="GOALS CONCEDED · 1963–64" x={150} y={610} color="#fff" inF={th + 4} f={f} size={56} />
          <div style={{position: 'absolute', left: 90, right: 90, top: 760, height: 560, border: `4px solid ${C.gold}`, background: 'rgba(14,16,22,0.9)'}} />
          {TABLE.map((p, i) => <div key={i} style={{position: 'absolute', left: 120, top: 790 + i * 104, fontFamily: 'Bebas', fontSize: 64, color: '#8a8a92'}}>{p}</div>)}
          <div style={{position: 'absolute', left: 230, right: 120, top: lerp(sink, [0, 1], [790, 790 + 4 * 104]) - 4, height: 86, background: C.blue, display: 'flex', alignItems: 'center', paddingLeft: 24, fontFamily: 'Bebas', fontSize: 70, color: '#fff', letterSpacing: 4, boxShadow: `0 0 40px ${C.blue}`}}>IPSWICH TOWN</div>
          <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [bt - 4, bt + 2], [0, 1])}}><path d={`M90 ${790 + 4 * 104 - 14} L990 ${790 + 4 * 104 - 14}`} stroke={C.red} strokeWidth={8} strokeDasharray="24 14" /></svg>
          <Stamp text="RELEGATED" x={230} y={1380} inF={rl} f={f} color={C.red} size={150} rot={-4} box />
          <Flash f={f} at={rl} color="#ff4a3a" peak={0.25} dur={5} />
        </Hit>
      )}
      <TopShade />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 9. payoff: Ramsey, 1966 — the same gold light as frame 0 ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rm = Math.round(wf('payoff', 'ramsey')), ns = Math.round(wf('payoff', 'sixty-six')) - 2, wc = Math.round(wf('payoff', 'world')) - 1;
  const lift = lerp(f, [wc - 4, wc + 14], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#1a1410'}}>
      {f < ns && (
        <Cam d={ns} from={1.08} to={1.0} origin="50% 50%">
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #4a3a24 0%, #120e0a 75%)'}} />
          <KeyLight cx={540} cy={900} r={700} color="255,226,170" strength={0.5} />
          <Face x={540} y={1000} size={720} expression="calm" to="determined" t={lerp(f, [rm, rm + 10], [0, 1])} gaze={[0.3, -0.2]} yaw={0.12} hair={RAM.hair} skin={RAM.skin} hairColor={RAM.hairColor} rim="#ffd27a" shirt="#2b3142" />
          <Label text="ALF RAMSEY" x={70} y={190} color="#fff" inF={rm - 4} f={f} size={76} />
        </Cam>
      )}
      {f >= ns && (
        <Hit f={f} at={wc} amp={9} zoom={0.05}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="sum" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8fb6d4" /><stop offset="100%" stopColor="#f1ddb0" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#sum)" />
            {[300, 780].map((x, i) => (
              <g key={i}><rect x={x - 40} y={360} width={80} height={260} fill="#eae3d1" /><path d={`M${x - 46} 360 Q${x} 270 ${x + 46} 360 Z`} fill="#eae3d1" />{[0, 1, 2].map((k) => <rect key={k} x={x - 24} y={380 + k * 74} width={48} height={42} fill="#b8ae98" />)}</g>
            ))}
            <path d="M0 620 L1080 620 L1080 920 L0 920 Z" fill="#6d6052" />
            {new Array(240).fill(0).map((_, i) => <circle key={i} cx={(i * 29) % 1080 + random('px' + i) * 20} cy={650 + Math.floor(i / 37) * 40 + random('py' + i) * 8 + Math.sin(f / 4 + i) * 3} r={7} fill={['#e8d6c0', '#d8262b', '#f4f1ea', '#2b3a8a', '#8a6a4a'][i % 5]} opacity={0.8} />)}
            <rect x={0} y={920} width={W} height={1000} fill="#3f7f34" />
          </svg>
          <Particles n={80} color={C.gold2} seed="pconf" speed={1.3} size={[6, 12]} dir={[0.15, 1]} opacity={lerp(f, [wc, wc + 6], [0, 0.85])} />
          <KeyLight cx={540} cy={1100} r={640} color="255,226,170" strength={0.45} />
          <Figure x={540} y={1840} s={2.3} dir={1} pose={mixPose(poses.stand(f), poses.armsUp(f), lift)} outfit={SUIT} look={RAM} face={{expression: 'calm', to: 'relief', t: lift, gaze: [0, -0.6]}} ambient={1} glow={GLOW} />
          <Cup x={540} y={lerp(lift, [0, 1], [1500, 640])} s={1.3} glow="rgba(255,214,120,0.9)" o={lerp(f, [wc - 6, wc], [0, 1])} />
          <Stamp text="1966" x={70} y={190} inF={0} f={f} color={C.gold} size={150} />
          <Stamp text="WORLD CHAMPIONS" x={130} y={1300} inF={wc + 6} f={f} color={C.gold} size={110} rot={-3} box />
          <Flash f={f} at={wc} color="#fff6dc" peak={0.3} dur={6} />
        </Hit>
      )}
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {
  'ten-one.': '10–1.', 'eight-two': '8–2', 'four-two.': '4–2.', 'nineteen': '', 'sixty-three.': '1963.', 'sixty-six,': '1966,',
  'fifty-two': '52', 'sixty-six': '66', 'ten': '10',
};
export const BoxVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, decision: Decision, cost: Cost, record: Record, rout: Rout, day: Day, twist: Twist, fall: Fall, payoff: Payoff}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['champions', 'league', 'title', 'england', 'leggat', 'three', 'record', '10–1.', 'sixty-six', 'save', 'bottom', 'relegated', 'world', 'cup']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const boxFrames = Math.ceil((timing.duration + 0.6) * FPS);
