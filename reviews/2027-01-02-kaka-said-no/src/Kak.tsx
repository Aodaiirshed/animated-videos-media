import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Kak_scenes.json';

/* ---------- Kaká, 19 Jan 2009: Manchester City's ~£100m bid (would have been a world record) → he stays, waves his shirt from his window to the fans
 below → "It was absolutely not economical" (Milan Channel) → Berlusconi: "Kaka is staying" → June 2009 Milan sell him to Real Madrid anyway
 (reported €65–68m; Galliani: reasons "economic") → his 2007 Ballon d'Or was the last before Messi/Ronaldo won ten in a row (2008–2017).
 Reconstruction. Generic faces only (no likenesses), no crests, no kit designs (plain black shirt, gold 22 = his real Milan number).
 Key colour: cyan (Ronaldinho magenta, Pearce orange, Pogba lime, Solskjær rose, Greaves copper, Fowler violet, Boxing Day blue, Shearer red …).
 Owner test (19 Dec) object → decision before chronology: frame 0 = the shirt held out of the window + SAID NO TO £100M; the cost (City's offer
 torn, REJECTED) by 7 s; the first date (19 JAN 2009) only at ~17.5 s. Screen direction: Kaká on the left looking screen-right; crowd right/below. */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', cy: '#3fe0ff', cy2: '#a8f2ff', cream: '#f4ecd8', red: '#e0342c', night: '#07090c', grey: '#9aa0a8'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const KK = {skin: '#d9a883', hair: 'short' as const, hairColor: '#24160e', rim: '#a8f2ff', beard: 'stubble' as const};
const SB = {skin: '#eec8a8', hair: 'bald' as const, hairColor: '#c8c2ba', rim: '#ffd27a', beard: 'none' as const};
const TEE = {kind: 'tee' as const, top: '#2a2f38', bottom: '#1c1c22', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#1e2430', trim: '#e8e2d6', bottom: '#15151a', shoes: '#111'};
const GLOW = 'rgba(255,214,120,0.40)';

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean; out?: number}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.72)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/* ---------- sets & props ---------- */
/** Milan apartment facade at night: warm stone, lit windows; the open window at (wx, wy) with size ww×wh. */
const Facade: React.FC<{f: number; wx: number; wy: number; ww: number; wh: number; blur?: number; lit?: number}> = ({f, wx, wy, ww, wh, blur = 0, lit = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: blur ? `blur(${blur}px)` : undefined}}>
    <defs>
      <linearGradient id="fac" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a2230" /><stop offset="100%" stopColor="#5a3e34" /></linearGradient>
      <radialGradient id="win" cx="0.4" cy="0.35" r="0.9"><stop offset="0%" stopColor={`rgba(255,214,150,${lit})`} /><stop offset="100%" stopColor={`rgba(140,80,40,${lit})`} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#fac)" />
    {new Array(12).fill(0).map((_, i) => <path key={i} d={`M0 ${160 * i} L1080 ${160 * i}`} stroke="#1a1418" strokeWidth={3} opacity={0.35} />)}
    <rect x={wx - 30} y={wy - 30} width={ww + 60} height={wh + 60} fill="#1a1214" />
    <rect x={wx} y={wy} width={ww} height={wh} fill="url(#win)" />
    <rect x={wx - 50} y={wy + wh} width={ww + 100} height={40} fill="#8a7a6a" />
    {new Array(9).fill(0).map((_, i) => <rect key={i} x={wx - 40 + i * (ww + 80) / 8} y={wy + wh + 40} width={10} height={90} fill="#15100e" />)}
    <rect x={wx - 50} y={wy + wh + 120} width={ww + 100} height={14} fill="#15100e" />
    <circle cx={wx + ww * 0.8} cy={wy + 40} r={20} fill="#fff4d8" opacity={0.5 + 0.2 * Math.sin(f / 6)} />
  </svg>
);
/** A plain black shirt held out by its shoulders, gold 22 (true to the story), waving by `wave`. */
const Shirt: React.FC<{x: number; y: number; w: number; f: number; wave?: number; rot?: number}> = ({x, y, w, f, wave = 1, rot = 0}) => {
  const k = Math.sin(f / 3.2) * wave;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 1.15, rotate: `${rot + k * 6}deg`, transformOrigin: '50% 0%'}}>
      <svg width={w} height={w * 1.15} viewBox="0 0 100 115" style={{position: 'absolute', overflow: 'visible'}}>
        <path d={`M30 4 Q50 12 70 4 L98 18 L88 38 L78 33 L${80 + k * 3} 112 Q50 ${116 + k * 4} ${20 + k * 3} 112 L22 33 L12 38 L2 18 Z`} fill="#16181c" stroke="#000" strokeWidth={1.5} />
        <path d="M30 4 Q50 14 70 4" stroke={C.gold} strokeWidth={3} fill="none" />
        <path d="M20 112 Q50 116 80 112" stroke={C.gold} strokeWidth={2} fill="none" opacity={0.6} />
        <text x={50} y={78} textAnchor="middle" fontFamily="Bebas" fontSize={46} fill={C.gold} letterSpacing={1}>22</text>
        <path d="M22 40 Q30 70 26 100" stroke="#000" strokeWidth={2} opacity={0.35} fill="none" />
      </svg>
    </div>
  );
};
/** Crowd of fans below (silhouettes, arms up when `wild` rises) with flares. */
const Crowd: React.FC<{f: number; y: number; wild: number; n?: number; scale?: number; seed?: string}> = ({f, y, wild, n = 26, scale = 1, seed = 'cr'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id={`fl${seed}`} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#fff2c0" /><stop offset="35%" stopColor="#ff5a2a" /><stop offset="100%" stopColor="rgba(255,60,20,0)" /></radialGradient></defs>
    {[0.18, 0.55, 0.85].map((p, i) => <circle key={i} cx={p * W} cy={y - 40 * scale} r={(140 + 20 * Math.sin(f / 2 + i)) * scale} fill={`url(#fl${seed})`} opacity={0.75} />)}
    {new Array(n).fill(0).map((_, i) => {
      const cx = (i + 0.5) / n * W + (random(seed + 'x' + i) - 0.5) * 40;
      const jump = wild * Math.max(0, Math.sin(f / 3 + i * 1.7)) * 26 * scale;
      const hy = y + random(seed + 'y' + i) * 60 * scale - jump;
      const r = 34 * scale;
      const arm = lerp(wild, [0, 1], [0, 1]);
      return (
        <g key={i} fill="#0a0708">
          <circle cx={cx} cy={hy} r={r} />
          <path d={`M${cx - r * 1.5} ${hy + r * 0.9} Q${cx} ${hy + r * 0.4} ${cx + r * 1.5} ${hy + r * 0.9} L${cx + r * 1.7} ${H} L${cx - r * 1.7} ${H} Z`} />
          {arm > 0.05 && <path d={`M${cx - r} ${hy + r} L${cx - r * 1.6} ${hy - r * 2.2 * arm} M${cx + r} ${hy + r} L${cx + r * 1.6} ${hy - r * 2.2 * arm}`} stroke="#0a0708" strokeWidth={r * 0.55} strokeLinecap="round" />}
        </g>
      );
    })}
    {i18(f, y, scale)}
  </svg>
);
const i18 = (f: number, y: number, s: number) => new Array(18).fill(0).map((_, i) => <circle key={i} cx={random('sp' + i) * W} cy={y - 100 * s - ((f * 6 + random('sq' + i) * 400) % (500 * s))} r={3} fill="#ffb060" opacity={0.7} />);
/** The offer sheet: generic fax/letter, no crest. tear 0..1 splits it in two. */
const Offer: React.FC<{x: number; y: number; w: number; tear?: number; rot?: number}> = ({x, y, w, tear = 0, rot = -3}) => {
  const half = (side: -1 | 1) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: w * 1.2, clipPath: side < 0 ? 'polygon(0 0, 52% 0, 46% 30%, 54% 55%, 47% 80%, 52% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 52% 100%, 47% 80%, 54% 55%, 46% 30%)', translate: `${side * tear * 120}px ${tear * 40}px`, rotate: `${side * tear * 10}deg`, background: '#f6f1e4', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', padding: w * 0.07, boxSizing: 'border-box'}}>
      <div style={{height: w * 0.045, background: C.cy, marginBottom: w * 0.04}} />
      <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: w * 0.06, letterSpacing: 4, color: '#333'}}>TRANSFER OFFER · MANCHESTER</div>
      <div style={{fontFamily: 'Bebas', fontSize: w * 0.2, color: '#111', marginTop: w * 0.05, lineHeight: 1}}>£100,000,000</div>
      {new Array(7).fill(0).map((_, i) => <div key={i} style={{height: w * 0.018, width: `${[92, 80, 88, 70, 95, 84, 60][i]}%`, background: '#c8c0b0', marginTop: w * 0.04}} />)}
    </div>
  );
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.2, rotate: `${rot}deg`}}>{half(-1)}{half(1)}</div>;
};
/** Generic golden ball trophy (not the real award's design). */
const GoldBall: React.FC<{x: number; y: number; r: number; f: number; o?: number; dim?: boolean}> = ({x, y, r, f, o = 1, dim}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, overflow: 'visible', left: 0, top: 0, filter: dim ? 'saturate(0.6) brightness(0.8)' : undefined}}>
    <defs><radialGradient id={`gb${Math.round(x)}${Math.round(y)}`} cx="0.35" cy="0.3" r="0.8"><stop offset="0%" stopColor="#fff6c8" /><stop offset="40%" stopColor="#f0c040" /><stop offset="100%" stopColor="#7a5008" /></radialGradient></defs>
    <circle cx={x} cy={y} r={r * 1.8} fill="rgba(255,210,100,0.16)" />
    <path d={`M${x - r * 0.6} ${y + r * 0.95} L${x + r * 0.6} ${y + r * 0.95} L${x + r * 0.85} ${y + r * 1.6} L${x - r * 0.85} ${y + r * 1.6} Z`} fill="#2a2018" stroke={C.gold} strokeWidth={3} />
    <circle cx={x} cy={y} r={r} fill={`url(#gb${Math.round(x)}${Math.round(y)})`} />
    <g stroke="#8a6010" strokeWidth={r * 0.05} fill="none" opacity={0.6} transform={`rotate(${f * 0.8} ${x} ${y})`}>
      <path d={`M${x - r} ${y} Q${x} ${y - r * 0.5} ${x + r} ${y}`} /><path d={`M${x - r} ${y} Q${x} ${y + r * 0.5} ${x + r} ${y}`} /><path d={`M${x} ${y - r} Q${x - r * 0.5} ${y} ${x} ${y + r}`} />
    </g>
    <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.15} fill="#fff" opacity={0.8} />
  </svg>
);
/** Arm from a Face towards a held object (simple skin limb). */
const Arm: React.FC<{x1: number; y1: number; x2: number; y2: number; w: number; skin: string; sleeve?: string}> = ({x1, y1, x2, y2, w, skin, sleeve = '#2a2f38'}) => {
  const len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return (
    <div style={{position: 'absolute', left: x1, top: y1 - w / 2, width: len, height: w, rotate: `${a}deg`, transformOrigin: '0 50%'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: len * 0.45, height: w, background: sleeve, borderRadius: w / 2}} />
      <div style={{position: 'absolute', left: len * 0.4, top: w * 0.08, width: len * 0.6, height: w * 0.84, background: skin, borderRadius: w / 2, boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.2)'}} />
      <div style={{position: 'absolute', right: -w * 0.35, top: -w * 0.15, width: w * 1.3, height: w * 1.3, background: skin, borderRadius: '45%', boxShadow: 'inset -6px -6px 0 rgba(0,0,0,0.2)'}} />
    </div>
  );
};

/* ---------- 1. hook: at his window, shirt held out, SAID NO TO £100M → 1.0 s wide from the street (fans, flares) → 2.0 s the shirt, 22 ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c1 = 30, c2 = 60;
  return (
    <AbsoluteFill style={{background: '#2a2230'}}>
      {f < c1 && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={c1} from={1.0} to={1.05} origin="40% 50%">
            <Facade f={f} wx={-40} wy={360} ww={760} wh={1200} blur={2} />
            <KeyLight cx={360} cy={860} r={760} color="255,210,160" strength={0.5} />
            <Face x={330} y={870} size={640} expression="joy" to="determined" t={f / 30} gaze={[0.8, 0.5]} yaw={0.22} tilt={4} {...KK} shirt={TEE.top} />
            <Arm x1={520} y1={1200} x2={760} y2={lerp(f, [0, c1], [820, 780])} w={90} skin={KK.skin} sleeve={TEE.top} />
            <Shirt x={820} y={lerp(f, [0, c1], [760, 720])} w={420} f={f} wave={1.2} rot={6} />
          </Cam>
        </Hit>
      )}
      {f >= c1 && f < c2 && (
        <Hit f={f} at={c1} amp={6} zoom={0.04}>
          <Cam d={c2 - c1} from={1.08} to={1.0} origin="40% 40%">
            <Facade f={f} wx={260} wy={420} ww={360} wh={520} />
            <Figure x={440} y={1180} s={1.0} dir={1} pose={{...poses.stand(f), sh: [150 + Math.sin(f / 3) * 10, -20], el: [10, 20]}} outfit={TEE} look={KK} face={{expression: 'joy', gaze: [0.6, 0.8]}} ambient={0.9} glow={GLOW} />
            <Shirt x={590} y={560 + Math.sin(f / 3) * 10} w={120} f={f} wave={1.5} />
            <Crowd f={f} y={1560} wild={1} scale={1.1} seed="a" />
          </Cam>
          <Flash f={f} at={c1} color="#ffe8d8" peak={0.18} dur={4} />
        </Hit>
      )}
      {f >= c2 && (
        <Hit f={f} at={c2} amp={8} zoom={0.05}>
          <Cam d={d - c2} from={1.0} to={1.1} origin="50% 50%">
            <Facade f={f} wx={-200} wy={200} ww={1500} wh={1500} blur={10} />
            <Shirt x={540} y={520} w={720} f={f} wave={1} />
          </Cam>
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['SAID', 'NO', 'TO', '£100M']} f={f} at={0} gap={4} y={250} size={150} accentWords={[1, 3]} accent={C.cy} font="Bebas" />
      {f >= c1 && <Recon />}
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 2. window: over-the-shoulder from inside — he leans out, waves the shirt, fans below wave back ---------- */
const Window: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wv = Math.round(wf('window', 'waved'));
  const lean = lerp(f, [wf('window', 'leaned') - 4, wf('window', 'out') + 4], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#120e14'}}>
      <Cam d={d} from={1.0} to={1.06} origin="50% 60%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="str" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1830" /><stop offset="100%" stopColor="#4a2a20" /></linearGradient></defs>
          <rect width={W} height={H} fill="#2a1c18" />
          <rect x={160} y={260} width={760} height={1300} fill="url(#str)" />
        </svg>
        <div style={{position: 'absolute', left: 160, top: 260, width: 760, height: 1300, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -160, top: -260}}><Crowd f={f} y={1400} wild={lerp(f, [wv - 4, wv + 6], [0.3, 1])} scale={0.7} n={30} seed="b" /></div>
        </div>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={120} y={220} width={840} height={40} fill="#1a1010" /><rect x={120} y={1560} width={840} height={60} fill="#5a4030" />
          <rect x={120} y={220} width={40} height={1400} fill="#1a1010" /><rect x={920} y={220} width={40} height={1400} fill="#1a1010" />
        </svg>
        <div style={{position: 'absolute', left: 0, top: 0, translate: `${lean * 60}px ${-lean * 40}px`}}>
          <Figure x={360} y={2350} s={2.7} dir={1} pose={{...poses.stand(f), lean: 14 * lean, sh: [10, -lerp(f, [wv - 6, wv + 2], [20, 150])], el: [20, -10], head: 6, nearArmBack: true}} outfit={TEE} look={KK} face={{expression: 'joy', gaze: [0.7, 0.9], yaw: 0.6}} ambient={0.55} glow="rgba(168,242,255,0.35)" />
        </div>
        <Shirt x={lerp(f, [wv - 6, wv + 2], [430, 210]) + lean * 60} y={lerp(f, [wv - 6, wv + 2], [1500, 900]) - lean * 40} w={230} f={f} wave={f > wv ? 2.2 : 0.2} rot={-8} />
      </Cam>
      <TopShade />
      <Label text="HIS FLAT · MILAN" x={70} y={190} inF={0} f={f} size={56} color={C.gold2} />
      <Recon />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 3. cost: City's £100,000,000 offer torn in two (REJECTED) → the street erupts ---------- */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dd = Math.round(wf('cost', 'dead')), fa = Math.round(wf('cost', 'fans')) - 4;
  return (
    <AbsoluteFill style={{background: '#101418'}}>
      {f < fa && (
        <Hit f={f} at={dd} amp={12} zoom={0.05}>
          <Cam d={fa} from={1.1} to={1.0} origin="50% 45%">
            <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #1c3a48, #07090c 75%)`}} />
            <Offer x={190} y={430} w={700} tear={lerp(f, [dd - 2, dd + 8], [0, 1])} />
          </Cam>
          <Stamp text="REJECTED" x={260} y={1260} inF={dd} f={f} color={C.cy} size={170} rot={-8} box />
        </Hit>
      )}
      {f >= fa && (
        <Hit f={f} at={fa + 6} amp={7} zoom={0.03}>
          <Cam d={d - fa} from={1.0} to={1.08} origin="50% 80%">
            <Facade f={f} wx={400} wy={260} ww={300} wh={420} blur={3} />
            <Shirt x={650} y={330 + Math.sin(f / 3) * 8} w={110} f={f} wave={1.5} />
            <Crowd f={f} y={1180} wild={1} scale={1.6} n={18} seed="c" />
          </Cam>
        </Hit>
      )}
      <TopShade />
      {f >= fa && <Label text="THE STREET BELOW" x={70} y={190} inF={fa} f={f} size={56} color={C.gold2} />}
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 4. record: transfer-record meter — the cyan bar shoots past every line: WOULD HAVE BEEN · BIGGEST EVER ---------- */
const Record: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bg = Math.round(wf('record', 'biggest')) - 3;
  const h = lerp(f, [0, bg + 4], [120, 900]);
  return (
    <AbsoluteFill style={{background: '#07090c'}}>
      <Hit f={f} at={bg + 4} amp={8} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.04}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, #10303a, #07090c 70%)'}} />
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: 120, width: 840, top: 1600 - i * 210, borderTop: '3px dashed rgba(255,255,255,0.2)'}} />)}
          <div style={{position: 'absolute', left: 120, top: 1500, fontFamily: 'Oswald', fontWeight: 600, fontSize: 46, letterSpacing: 6, color: C.grey}}>TRANSFER FEE</div>
          <div style={{position: 'absolute', left: 600, width: 300, top: 1600 - h, height: h, background: `linear-gradient(180deg, ${C.cy2}, ${C.cy})`, boxShadow: `0 0 60px ${C.cy}`}} />
          <div style={{position: 'absolute', left: 600, width: 300, top: 1600 - h - 110, textAlign: 'center', fontFamily: 'Bebas', fontSize: 110, color: '#fff', opacity: lerp(f, [bg, bg + 5], [0, 1])}}>£100M</div>
        </Cam>
      </Hit>
      <Stamp text="WOULD HAVE BEEN" x={70} y={200} inF={bg + 4} f={f} color="#fff" size={96} />
      <Stamp text="A WORLD RECORD" x={70} y={300} inF={bg + 6} f={f} color={C.gold} size={96} />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 5. heart: close-up, hand on chest; quote card (Milan Channel, 19 Jan 2009) ---------- */
const Heart: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ht = Math.round(wf('heart', 'heart')), ab = Math.round(wf('heart', 'absolutely')) - 4;
  return (
    <AbsoluteFill style={{background: '#1a1418'}}>
      <Cam d={d} from={1.06} to={1.0} origin="40% 50%">
        <Facade f={f} wx={-300} wy={-100} ww={1700} wh={2200} blur={12} lit={0.8} />
        <KeyLight cx={420} cy={900} r={700} color="255,210,160" strength={0.4} />
        <Face x={420} y={800} size={740} expression="calm" to="relief" t={(f - ht) / 12} gaze={[0.5, 0.1]} yaw={0.18} talk={f < ab ? 0.5 : 0} {...KK} shirt={TEE.top} />
        <div style={{position: 'absolute', left: 380, top: lerp(f, [ht - 10, ht], [1900, 1330]), width: 240, height: 200, borderRadius: '45%', background: KK.skin, boxShadow: 'inset -10px -10px 0 rgba(0,0,0,0.2)', rotate: '-20deg'}} />
      </Cam>
      <TopShade />
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, background: 'rgba(6,10,12,0.9)', border: `6px solid ${C.cy}`, padding: '26px 36px 22px', opacity: lerp(f, [ab, ab + 6], [0, 1]), scale: String(lerp(f, [ab, ab + 8], [1.12, 1]))}}>
        <div style={{fontFamily: 'Bebas', fontSize: 112, lineHeight: 1.02, color: '#fff', letterSpacing: 2}}>“IT WAS ABSOLUTELY <span style={{color: C.cy}}>NOT ECONOMICAL.”</span></div>
        <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 3, color: '#ccc', marginTop: 14}}>KAKÁ · MILAN CHANNEL · 19 JAN 2009</div>
      </div>
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 6. night: 19 JAN 2009 — owner at the microphones (generic face) → front page KAKÁ IS STAYING slams in ---------- */
const Night: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ja = Math.round(wf('night', 'january')) - 4, sb = Math.round(wf('night', 'silvio')), st = Math.round(wf('night', 'staying')) - 6;
  return (
    <AbsoluteFill style={{background: '#0c0c10'}}>
      {f < st && (
        <Cam d={st} from={1.0} to={1.08} origin="50% 40%">
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #3a3448, #0c0c10 70%)'}} />
          {new Array(16).fill(0).map((_, i) => <div key={i} style={{position: 'absolute', left: random('ph' + i) * W, top: 1300 + random('pv' + i) * 400, width: 90, height: 60, background: '#111', borderRadius: 8, boxShadow: (f + i * 5) % 23 < 2 ? '0 0 120px 60px rgba(255,255,255,0.8)' : 'none'}} />)}
          <Face x={540} y={760} size={640} expression="joy" gaze={[0, 0.2]} yaw={0} talk={f > sb ? 0.8 : 0.2} {...SB} shirt={SUIT.top} />
          {[380, 540, 700].map((x, i) => <React.Fragment key={i}><div style={{position: 'absolute', left: x - 18, top: 1180 - i % 2 * 30, width: 36, height: 380, background: 'linear-gradient(90deg,#222,#555,#222)', borderRadius: 18}} /><div style={{position: 'absolute', left: x - 42, top: 1090 - i % 2 * 30, width: 84, height: 110, background: 'radial-gradient(circle at 35% 30%, #777, #111 70%)', borderRadius: 40, border: `5px solid ${['#c8202c', C.cy, '#e8e2d6'][i]}`}} /></React.Fragment>)}
        </Cam>
      )}
      {f >= st && (
        <Hit f={f} at={st + 4} amp={12} zoom={0.06}>
          <Cam d={d - st} from={1.0} to={1.04}>
            <AbsoluteFill style={{background: '#0c0c10'}} />
            <div style={{position: 'absolute', left: 80, top: 360, width: 920, height: 1200, background: '#efe9db', rotate: `${lerp(f, [st, st + 6], [-14, -3])}deg`, scale: String(lerp(f, [st, st + 6], [1.6, 1])), boxShadow: '0 40px 80px rgba(0,0,0,0.7)', padding: 40, boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 8, color: '#333', borderBottom: '4px solid #222', paddingBottom: 10}}>MILAN · 20 JANUARY 2009</div>
              <div style={{fontFamily: 'Bebas', fontSize: 230, lineHeight: 0.9, color: '#111', marginTop: 30}}>KAKÁ IS<br /><span style={{color: '#0aa4c8'}}>STAYING</span></div>
              {new Array(8).fill(0).map((_, i) => <div key={i} style={{height: 18, width: `${[95, 88, 92, 70, 90, 84, 60, 86][i]}%`, background: '#c8c0b0', marginTop: 22}} />)}
            </div>
          </Cam>
        </Hit>
      )}
      <TopShade />
      {f < st && <Stamp text="19 JAN 2009" x={70} y={230} inF={ja} f={f} color={C.gold} size={110} />}
      {f < st && <Label text="MILAN OWNER · SILVIO BERLUSCONI" x={70} y={1470} inF={sb} f={f} size={50} color="#fff" />}
      <Recon />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 7. twist: calendar tears JAN → JUN 2009; the shirt on its hanger, SOLD stamp ---------- */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const so = Math.round(wf('twist', 'sold')) - 2;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
  const mi = Math.min(5, Math.max(0, Math.floor(lerp(f, [2, so - 6], [0, 5.99], (x) => x))));
  return (
    <AbsoluteFill style={{background: '#101418'}}>
      <Hit f={f} at={so} amp={12} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.05}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #243a44, #07090c 75%)'}} />
          <div style={{position: 'absolute', left: 90, top: 330, width: 420, background: '#f3eee2', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', textAlign: 'center', rotate: '-3deg'}}>
            <div style={{background: C.cy, height: 64, fontFamily: 'Oswald', fontWeight: 600, fontSize: 42, letterSpacing: 6, color: '#07222a', lineHeight: '64px'}}>2009</div>
            <div style={{fontFamily: 'Bebas', fontSize: 200, color: '#1a1214', lineHeight: 1, padding: '10px 0 4px'}}>{months[mi]}</div>
          </div>
          <div style={{position: 'absolute', left: 740, top: 340, width: 6, height: 120, background: '#888'}} />
          <Shirt x={745} y={440} w={420} f={f} wave={0.15} />
        </Cam>
        <Stamp text="SOLD" x={560} y={1040} inF={so} f={f} color={C.red} size={230} rot={-10} box />
      </Hit>
      <TopShade />
      <Label text="FIVE MONTHS LATER" x={70} y={190} inF={0} f={f} size={58} color={C.gold2} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 8. real: MILAN → REAL MADRID arrow, OVER €60M (REPORTED) → red ledger, Galliani quote "…WOULD BE ECONOMIC." ---------- */
const Real: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sx = Math.round(wf('real', 'sixty')) - 2, ms = Math.round(wf('real', 'milan')) - 4, ec = Math.round(wf('real', 'economic'));
  return (
    <AbsoluteFill style={{background: '#0c0c10'}}>
      {f < ms && (
        <Hit f={f} at={sx} amp={8} zoom={0.04}>
          <Cam d={ms} from={1.05} to={1.0}>
            <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #3a3020, #0c0c10 70%)'}} />
            <Figure x={lerp(f, [0, ms], [280, 760])} y={1980} s={1.7} dir={1} pose={poses.walk(f / 1.3)} outfit={TEE} look={KK} face={{expression: 'sad', gaze: [0.9, 0]}} ambient={0.85} glow={GLOW} />
            <div style={{position: 'absolute', left: 70, top: 470, fontFamily: 'Bebas', fontSize: 120, color: '#fff', letterSpacing: 3}}>MILAN <span style={{color: C.gold}}>→</span> REAL MADRID</div>
            <div style={{position: 'absolute', left: 70, top: 600, fontFamily: 'Oswald', fontSize: 40, letterSpacing: 5, color: C.gold2}}>JUNE 2009 · SIX-YEAR CONTRACT</div>
          </Cam>
          <Stamp text="OVER €60M" x={300} y={820} inF={sx} f={f} color={C.gold} size={150} rot={-5} box />
          <Label text="REPORTED FEE" x={320} y={1010} inF={sx + 6} f={f} size={40} color="#ddd" />
        </Hit>
      )}
      {f >= ms && (
        <Hit f={f} at={ec} amp={8} zoom={0.04}>
          <Cam d={d - ms} from={1.08} to={1.0} origin="50% 40%">
            <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3a1a1a, #0c0c10 70%)'}} />
            <div style={{position: 'absolute', left: 120, top: 360, width: 840, height: 820, background: '#efe9db', rotate: '2deg', padding: 40, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
              <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 6, color: '#333'}}>CLUB ACCOUNTS</div>
              {new Array(6).fill(0).map((_, i) => (
                <div key={i} style={{display: 'flex', justifyContent: 'space-between', marginTop: 34, opacity: lerp(f, [ms + i * 3, ms + i * 3 + 4], [0, 1])}}>
                  <div style={{height: 20, width: 380, background: '#c8c0b0', marginTop: 20}} />
                  <div style={{fontFamily: 'Bebas', fontSize: 72, color: C.red}}>– – – –</div>
                </div>
              ))}
            </div>
          </Cam>
          <div style={{position: 'absolute', left: 70, right: 70, top: 1230, background: 'rgba(8,6,6,0.92)', border: `6px solid ${C.gold}`, padding: '22px 32px 18px', opacity: lerp(f, [ec - 8, ec - 2], [0, 1])}}>
            <div style={{fontFamily: 'Bebas', fontSize: 88, lineHeight: 1.02, color: '#fff'}}>“THE REASONS… WOULD BE <span style={{color: C.gold}}>ECONOMIC.”</span></div>
            <div style={{fontFamily: 'Oswald', fontSize: 32, letterSpacing: 3, color: '#ccc', marginTop: 10}}>ADRIANO GALLIANI, MILAN · JUNE 2009</div>
          </div>
        </Hit>
      )}
      <TopShade />
      <Recon />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 9. payoff: trophy wall — 2007 KAKÁ lit, then ten golden balls flip in 2008–2017, each MESSI or RONALDO ---------- */
const WIN: [string, string][] = [['2008', 'RONALDO'], ['2009', 'MESSI'], ['2010', 'MESSI'], ['2011', 'MESSI'], ['2012', 'MESSI'], ['2013', 'RONALDO'], ['2014', 'RONALDO'], ['2015', 'MESSI'], ['2016', 'RONALDO'], ['2017', 'RONALDO']];
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const me = Math.round(wf('payoff', 'messi')) - 6, tn = Math.round(wf('payoff', 'ten'));
  return (
    <AbsoluteFill style={{background: '#0c0a08'}}>
      <Hit f={f} at={tn} amp={9} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.03}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #2a2010, #0c0a08 70%)'}} />
          <GoldBall x={540} y={470} r={130} f={f} />
          <div style={{position: 'absolute', left: 0, width: W, top: 700, textAlign: 'center', fontFamily: 'Bebas', fontSize: 110, color: C.cy, letterSpacing: 3}}>2007 · KAKÁ</div>
          {WIN.map(([y, n], i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const at = me + i * 2.2;
            const x = 130 + col * 205, yy = 950 + row * 330;
            return (
              <React.Fragment key={y}>
                <div style={{position: 'absolute', left: 0, top: 0, opacity: lerp(f, [at, at + 4], [0, 1]), scale: String(lerp(f, [at, at + 6], [0.4, 1])), transformOrigin: `${x}px ${yy}px`}}>
                  <GoldBall x={x} y={yy} r={58} f={f} />
                  <div style={{position: 'absolute', left: x - 100, width: 200, top: yy + 100, textAlign: 'center', fontFamily: 'Bebas', fontSize: 50, color: '#fff', lineHeight: 1}}>{y}</div>
                  <div style={{position: 'absolute', left: x - 100, width: 200, top: yy + 148, textAlign: 'center', fontFamily: 'Oswald', fontWeight: 600, fontSize: 30, letterSpacing: 2, color: n === 'MESSI' ? C.cy2 : C.gold2}}>{n}</div>
                </div>
              </React.Fragment>
            );
          })}
        </Cam>
        <Stamp text="THE LAST ONE BEFORE" x={150} y={230} inF={0} f={f} color="#fff" size={96} />
      </Hit>
      <Particles n={40} color={C.gold2} seed="po" speed={0.6} size={[3, 7]} dir={[0, 1]} opacity={0.5} />
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* ---------- 10. loop: back at the window (as frame 0) — the shirt lowered, the light behind him goes out ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const le = Math.round(wf('loop', 'leave')) - 2, st = Math.round(wf('loop', 'still')) - 2;
  return (
    <AbsoluteFill style={{background: '#2a2230'}}>
      <Hit f={f} at={st} amp={8} zoom={0.04}>
        <Cam d={d} from={1.05} to={1.0} origin="40% 50%">
          <Facade f={f} wx={-40} wy={360} ww={760} wh={1200} blur={2} lit={lerp(f, [le, le + 10], [1, 0.25])} />
          <KeyLight cx={360} cy={860} r={760} color="255,210,160" strength={lerp(f, [le, le + 10], [0.5, 0.15])} />
          <Face x={330} y={870} size={640} expression="joy" to="sad" t={(f - st) / 14} gaze={[0.8, 0.5]} yaw={0.22} tilt={4} {...KK} shirt={TEE.top} />
          <Arm x1={520} y1={1200} x2={760} y2={lerp(f, [st, st + 20], [780, 1120])} w={90} skin={KK.skin} sleeve={TEE.top} />
          <Shirt x={820} y={lerp(f, [st, st + 20], [720, 1060])} w={420} f={f} wave={lerp(f, [st, st + 10], [1.2, 0])} rot={6} />
        </Cam>
      </Hit>
      <TopShade />
      <Stamp text="SAID NO TO £100M" x={70} y={230} inF={0} f={f} color="#fff" size={120} />
      <Stamp text="SOLD ANYWAY" x={70} y={360} inF={st} f={f} color={C.cy} size={120} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'hundred': '£100', 'million': 'MILLION', 'pounds': '', 'sixty': '€60', 'euros': '', 'ten': '10', '2009': '2009'};
export const KakVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, window: Window, cost: Cost, record: Record, heart: Heart, night: Night, twist: Twist, real: Real, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1600, height: 280, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1690} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => { const k = s.toLowerCase().replace(/[.,:?]/g, ''); return k in DISPLAY ? DISPLAY[k] : s; }}
      emph={['pounds.', 'shirt.', 'dead.', 'history.', 'heart.', 'staying.', 'anyway.', 'economic.', 'ten.', 'leave.']} emphColor={C.cy}
      style={{fontFamily: 'Bebas', fontSize: 96, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const kakFrames = Math.ceil((timing.duration + 0.8) * FPS);
