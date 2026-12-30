import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, SpeedLines} from './v5/fx';
import T from '../public/audio/Pog_scenes.json';

/* ---------- Paul Pogba: pushed back United's contract at 19 (2012) → United let him go for ~£800K (tribunal compensation)
 → Ferguson on MUTV: "I don't think he showed us any respect at all." → Juventus: four Serie A titles in four seasons + 2015 CL final
 → United pay a world-record £89M (9 Aug 2016) → six years later his contract runs out again (Jun 2022) → leaves for nothing, back to Juventus.
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs, no shirt numbers
 (United = plain red top, Juventus = plain white top with black trim, never stripes). The contract shows no real signatures.
 Key colour: acid lime + gold (Solskjær rose, Greaves copper, Fowler violet, Boxing Day blue, Shearer red, Rattín yellow/red,
 Bartram silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec): object → decision before chronology. This video moves the decision onto frame 0 (the contract is already
 being pushed back as the video starts; Solskjær's "no" came at 3.4 s). Signature device: the price tag (£800K → £89M → £0). */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', lime: '#b8ff3c', lime2: '#e2ff9a', cream: '#f4ecd8', red: '#d8262b', night: '#080a06', grey: '#9aa0a8'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const UTD = {kind: 'kit' as const, top: '#c8202a', trim: '#f4ecd8', bottom: '#f4ecd8', socks: '#111', shoes: '#111'};
const JUV = {kind: 'kit' as const, top: '#f2f0ea', trim: '#111', bottom: '#111', socks: '#111', shoes: '#111'};
const TEE = {kind: 'hoodie' as const, top: '#1e2218', trim: '#b8ff3c', bottom: '#1a1a1e', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#22222a', trim: '#e8e2d6', bottom: '#1c1c22', shoes: '#111'};
const PB = {skin: '#7a4a32', hair: 'buzz' as const, hairColor: '#120e0c', rim: '#e2ff9a'};
const FERG = {skin: '#e8b898', hair: 'short' as const, hairColor: '#c8c4c0', rim: '#ffd27a'};
const EXEC = {skin: '#eec0a0', hair: 'swept' as const, hairColor: '#5a4636', rim: '#ffd27a'};
const OPP = {skin: '#e8b890', hair: 'short' as const, hairColor: '#2a1c10', rim: '#c8d0ff'};
const GLOW = 'rgba(184,255,60,0.38)';
const GLOWG = 'rgba(255,214,120,0.42)';

/* ---------- type ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean; out?: number}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.66)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number; out?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60, out}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]) * (out !== undefined ? lerp(f, [out, out + 5], [1, 0]) : 1), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const TopShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />;

/* ---------- props ---------- */
/** Club office at night: panelling, desk lamp, window with a distant floodlight (lime haze). */
const Office: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id="olamp" cx="0.38" cy="0.62"><stop offset="0%" stopColor="#ffe2b0" /><stop offset="100%" stopColor="#14120c" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#olamp)" />
    {new Array(9).fill(0).map((_, i) => <rect key={i} x={i * 130 - 20} y={0} width={6} height={1300} fill="#2a1e10" opacity={0.35} />)}
    <rect x={640} y={220} width={340} height={440} fill="#18240e" />
    <circle cx={860} cy={330} r={70} fill="#dcff9a" opacity={0.35 + 0.05 * Math.sin(f / 7)} />
    <rect x={640} y={220} width={340} height={440} fill="none" stroke="#4a3418" strokeWidth={18} />
    <rect x={-20} y={1300} width={1120} height={40} fill="#6a4422" /><rect x={-20} y={1340} width={1120} height={600} fill="#2a1a0e" />
  </svg>
);
/** The contract: club name as plain text (no crest), terms, an empty signature line. */
const Contract: React.FC<{x: number; y: number; w?: number; rot?: number; s?: number; o?: number; title?: string; line?: string; stamp?: string; stampO?: number; stampColor?: string; grey?: number}> = ({x, y, w = 640, rot = 0, s = 1, o = 1, title = 'NEW CONTRACT', line = 'MANCHESTER UNITED', stamp, stampO = 0, stampColor = C.red, grey = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, rotate: `${rot}deg`, scale: String(s), transformOrigin: '50% 0%', background: '#f3eee2', boxShadow: '0 24px 60px rgba(0,0,0,0.65), 0 0 90px rgba(184,255,60,0.28)', padding: '26px 34px 30px', opacity: o, filter: grey ? `grayscale(${grey}) brightness(${1 - grey * 0.35})` : undefined}}>
    <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#5a4a44', borderBottom: '3px solid #8a7a70', paddingBottom: 10}}>{line}</div>
    <div style={{fontFamily: 'Bebas', fontSize: 96, color: '#1a1214', letterSpacing: 3, marginTop: 10, lineHeight: 1}}>{title}</div>
    {[0, 1, 2].map((k) => <div key={k} style={{height: 12, width: `${88 - k * 14}%`, background: '#cfc6b6', marginTop: 16}} />)}
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 18, marginTop: 34}}>
      <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 3, color: '#5a4a44'}}>SIGNED</div>
      <div style={{flex: 1, borderBottom: '4px solid #1a1214', height: 40}} />
    </div>
    {stamp && <div style={{position: 'absolute', right: 26, top: 210, fontFamily: 'Bebas', fontSize: 96, color: stampColor, border: `7px solid ${stampColor}`, padding: '4px 16px 0', rotate: '-10deg', opacity: stampO, scale: String(lerp(stampO, [0, 1], [1.5, 1]))}}>{stamp}</div>}
  </div>
);
/** The price tag that follows him: £800K → £89M → £0. String hole on the left. */
const Tag: React.FC<{x: number; y: number; text: string; sub?: string; rot?: number; s?: number; o?: number; lit?: number; w?: number}> = ({x, y, text, sub, rot = 0, s = 1, o = 1, lit = 1, w = 420}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, rotate: `${rot}deg`, scale: String(s), transformOrigin: '0% 50%', opacity: o}}>
    <div style={{background: lit > 0.5 ? C.lime : '#3a4030', clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)', padding: '18px 26px 12px 86px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 120, lineHeight: 0.95, color: lit > 0.5 ? '#10140a' : '#8a9478', letterSpacing: 2}}>{text}</div>
      {sub && <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 32, letterSpacing: 4, color: lit > 0.5 ? '#2a3410' : '#6a7460'}}>{sub}</div>}
    </div>
    <div style={{position: 'absolute', left: 26, top: '50%', width: 26, height: 26, marginTop: -13, borderRadius: 13, background: '#0a0a0a'}} />
  </div>
);
/** Players' tunnel / corridor toward a lit doorway. door = colour of the light beyond. */
const Tunnel: React.FC<{f: number; door?: string; glow?: number}> = ({f, door = '#e2ff9a', glow = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id="tdoor" cx="0.5" cy="0.42"><stop offset="0%" stopColor={door} stopOpacity={0.95 * glow} /><stop offset="45%" stopColor={door} stopOpacity={0.25 * glow} /><stop offset="100%" stopColor="#0a0c08" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="#12140e" />
    {/* walls converge to the door */}
    <path d="M0 0 L400 620 L400 1180 L0 1920 Z" fill="#20241a" /><path d="M1080 0 L680 620 L680 1180 L1080 1920 Z" fill="#1a1e14" />
    <path d="M0 0 L1080 0 L680 620 L400 620 Z" fill="#161a10" /><path d="M0 1920 L400 1180 L680 1180 L1080 1920 Z" fill="#2a2c22" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + i * 70} ${190 + i * 110} L${960 - i * 70} ${190 + i * 110}`} stroke="#fff8e0" strokeWidth={10 - i * 2} opacity={0.5 + 0.1 * Math.sin(f / 6 + i)} />)}
    <rect x={400} y={620} width={280} height={560} fill={door} opacity={0.9 * glow} />
    <rect width={W} height={H} fill="url(#tdoor)" />
  </svg>
);
/** Floodlit night stadium (Turin), lime haze. */
const Flood: React.FC<{f: number; horizon?: number}> = ({f, horizon = 980}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#070a06" /><stop offset="70%" stopColor="#1e2a12" /><stop offset="100%" stopColor="#3c5220" /></linearGradient>
      <linearGradient id="fpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3f7a3a" /><stop offset="100%" stopColor="#16301a" /></linearGradient>
      <radialGradient id="flamp"><stop offset="0%" stopColor="rgba(255,255,240,1)" /><stop offset="35%" stopColor="rgba(220,255,160,0.55)" /><stop offset="100%" stopColor="rgba(184,255,60,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#fsky)" />
    {[90, 990].map((x, i) => <g key={i}><circle cx={x} cy={horizon - 560} r={260} fill="url(#flamp)" opacity={0.85} /><rect x={x - 60} y={horizon - 600} width={120} height={70} fill="#fffbee" opacity={0.95} /></g>)}
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#161c10" />
    {new Array(280).fill(0).map((_, i) => <circle key={i} cx={(i * 29) % 1080 + random('fx' + i) * 20} cy={horizon - 282 + Math.floor(i / 37) * 38 + random('fy' + i) * 8 + Math.sin(f / 5 + i) * 1.8} r={7} fill={['#2a3020', '#f2f0ea', '#111', '#4a5040', '#8a9478'][i % 5]} opacity={0.75} />)}
    <path d={`M-400 ${horizon} L1480 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#fpitch)" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${-400 + i * 270} ${horizon} L${-900 + i * 420} 1920`} stroke="#a8d090" strokeWidth={80} opacity={0.07} />)}
  </svg>
);
const Ball: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 30, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <circle cx={x} cy={y} r={r} fill="#f4f2ec" stroke="#2a2a2a" strokeWidth={Math.max(2, r * 0.06)} />
    <path d={`M${x} ${y - r * 0.45} l${r * 0.42} ${r * 0.3} l${-r * 0.16} ${r * 0.5} l${-r * 0.52} 0 l${-r * 0.16} ${-r * 0.5} Z`} fill="#2a2a2a" />
  </svg>
);
const Bag: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-90} y={-60} width={180} height={110} rx={26} fill="#1a1c16" stroke="#3a3e30" strokeWidth={5} />
      <path d="M-50 -60 Q0 -120 50 -60" stroke="#3a3e30" strokeWidth={10} fill="none" />
    </g>
  </svg>
);

/* ---------- 1. hook (decision on frame 0): his face over the contract he is already pushing back → wide: it slides across the desk ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cut = 30;
  const ma = Math.round(wf('hook', 'manchester')) - 2;
  return (
    <AbsoluteFill style={{background: '#2a2010'}}>
      {f < cut && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={cut} from={1.0} to={1.05} origin="50% 45%">
            <Office f={f} />
            <KeyLight cx={540} cy={760} r={760} color="255,226,180" strength={0.55} />
            <Face x={540} y={720} size={640} expression="calm" to="determined" t={lerp(f, [0, 18], [0.3, 1])} gaze={[0.2, 0.8]} yaw={lerp(f, [0, cut], [0.06, -0.06])} hair={PB.hair} skin={PB.skin} hairColor={PB.hairColor} rim={PB.rim} shirt={TEE.top} />
            <Contract x={lerp(f, [0, cut], [230, 380])} y={lerp(f, [0, cut], [1110, 1060])} w={640} rot={lerp(f, [0, cut], [-3, 6])} />
            {/* his hand on the contract, pushing it away */}
            <div style={{position: 'absolute', left: lerp(f, [0, cut], [150, 300]), top: lerp(f, [0, cut], [1430, 1380]), width: 230, height: 120, borderRadius: 60, background: PB.skin, boxShadow: 'inset -14px -10px 0 rgba(0,0,0,0.25), 0 10px 30px rgba(0,0,0,0.5)', rotate: '-12deg'}} />
          </Cam>
        </Hit>
      )}
      {f >= cut && (
        <Hit f={f} at={ma} amp={6} zoom={0.04}>
          <Cam d={d - cut} from={1.08} to={1.0} origin="50% 60%">
            <Office f={f} />
            <KeyLight cx={540} cy={1200} r={720} color="255,226,180" strength={0.45} />
            <Figure x={250} y={1900} s={2.3} dir={1} pose={poses.stand(f)} outfit={SUIT} look={EXEC} face={{expression: 'worry', gaze: [0.8, 0.4]}} ambient={0.8} glow={GLOWG} />
            <svg width={W} height={H} style={{position: 'absolute'}}><rect x={60} y={1330} width={960} height={70} fill="#4a2e18" /><rect x={90} y={1400} width={40} height={520} fill="#2a1a0e" /><rect x={950} y={1400} width={40} height={520} fill="#2a1a0e" /></svg>
            <Contract x={lerp(f, [cut, cut + 20], [600, 200], )} y={1100} w={420} rot={lerp(f, [cut, cut + 20], [8, -4])} />
            <Figure x={830} y={1900} s={2.6} dir={-1} pose={mixPose(poses.point(lerp(f, [cut, cut + 16], [0.6, 0])), poses.stand(f), lerp(f, [cut + 16, cut + 30], [0, 1]))} outfit={TEE} look={PB} face={{expression: 'determined', gaze: [-0.8, 0.3]}} ambient={0.9} glow={GLOW} />
          </Cam>
          <Flash f={f} at={cut} color="#f4ffe0" peak={0.2} dur={4} />
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['HE', "WOULDN'T", 'SIGN']} f={f} at={0} gap={4} y={200} size={170} accentWords={[2]} accent={C.lime} font="Bebas" />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 2. decision: 19, he walks down the tunnel with his bag; a £800K tag swings onto it ---------- */
const Decision: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ni = Math.round(wf('decision', 'nineteen')) - 2, go = Math.round(wf('decision', 'go')) - 2, ei = Math.round(wf('decision', 'eight')) - 2;
  const walkX = lerp(f, [0, d], [700, 560]);
  const walkS = lerp(f, [0, d], [3.0, 2.0]);
  return (
    <AbsoluteFill style={{background: '#12140e'}}>
      <Hit f={f} at={ei + 4} amp={8} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.05} origin="50% 40%">
          <Tunnel f={f} glow={lerp(f, [go, go + 10], [0.6, 1])} />
          <Figure x={walkX} y={lerp(f, [0, d], [2060, 1700])} s={walkS} dir={-1} pose={f < go ? poses.walk(f / 1.1) : poses.walk(f / 1.1)} outfit={TEE} look={PB} face={{expression: 'determined', gaze: [-0.4, -0.2]}} ambient={0.75} glow={GLOW} />
          <Bag x={walkX + 140 * walkS / 2.6} y={lerp(f, [0, d], [1540, 1380])} s={walkS / 2.6} />
          <Tag x={walkX + 150 * walkS / 2.6} y={lerp(f, [0, d], [1360, 1250])} text="£800K" sub="2012 · COMPENSATION" rot={lerp(f, [ei, ei + 6, ei + 14, ei + 22], [-70, 14, -6, 4])} s={lerp(f, [0, d], [1.0, 0.85])} o={lerp(f, [ei - 2, ei + 2], [0, 1])} />
        </Cam>
        <Flash f={f} at={ei + 4} color="#f4ffe0" peak={0.18} dur={4} />
      </Hit>
      <TopShade />
      <Recon />
      <Stamp text="AGE 19" x={70} y={180} inF={ni} f={f} color="#fff" size={130} rot={-2} out={go} />
      <Stamp text="UNITED LET HIM GO" x={60} y={180} inF={go + 1} f={f} color={C.lime} size={110} rot={-2} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 3. ferguson: the manager on the club's TV channel (scanlines), quote card word for word ---------- */
const Ferguson: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = Math.round(wf('ferguson', 'alex')) - 2, i0 = Math.round(wf('ferguson', 'i')) - 2, re = Math.round(wf('ferguson', 'respect')) - 1, end = Math.round(wf('ferguson', 'all')) + 8;
  const talking = (f > 3 && f < i0 - 8) || (f >= i0 && f < end);
  return (
    <AbsoluteFill style={{background: '#14120c'}}>
      <Hit f={f} at={re} amp={5} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.1} origin="50% 55%">
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #4a4630 0%, #14120c 75%)'}} />
          <KeyLight cx={540} cy={1000} r={700} color="255,214,160" strength={0.5} />
          <Face x={540} y={1040} size={700} expression="calm" to="determined" t={lerp(f, [i0, re + 6], [0, 1])} gaze={[0.15, 0]} yaw={Math.sin(f / 18) * 0.08} tilt={-0.04} hair={FERG.hair} skin={FERG.skin} hairColor={FERG.hairColor} rim={FERG.rim} shirt={SUIT.top} talk={talking ? 0.5 + 0.5 * Math.abs(Math.sin(f / 2.2)) : 0} />
          {/* TV scanlines + screen edge */}
          <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 6px)'}} />
          <AbsoluteFill style={{boxShadow: 'inset 0 0 160px 40px rgba(0,0,0,0.85)', borderRadius: 60}} />
        </Cam>
      </Hit>
      {/* quote card: appears on "I", the key words light as he says them */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 170, background: 'rgba(8,10,6,0.9)', border: `5px solid ${C.gold}`, padding: '22px 30px 20px', opacity: lerp(f, [i0, i0 + 5], [0, 1]), translate: `0px ${lerp(f, [i0, i0 + 10], [-30, 0])}px`}}>
        <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 58, lineHeight: 1.12, color: '#fff', letterSpacing: 1}}>
          “I DON'T THINK HE SHOWED US <span style={{color: f >= re ? C.lime : '#fff'}}>ANY RESPECT</span> AT ALL.”
        </div>
        <div style={{fontFamily: 'Oswald', fontSize: 32, letterSpacing: 5, color: C.gold, marginTop: 10}}>ALEX FERGUSON · MUTV · 2012</div>
      </div>
      <Label text="ALEX FERGUSON · MANAGER" x={70} y={190} color="#fff" inF={al} f={f} size={58} out={i0 - 4} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 4. juventus: Turin under floodlights, he strikes; four titles light up season by season; the 2015 final ---------- */
const Juventus: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ju = Math.round(wf('juventus', 'juventus')) - 2, fo = Math.round(wf('juventus', 'four')) - 2, se = Math.round(wf('juventus', 'seasons')), fi = Math.round(wf('juventus', 'final')) - 2;
  const hit = ju + 4;
  const t = lerp(f, [hit, hit + 10], [0, 1]);
  const lights = [0, 1, 2, 3].map((i) => fo + Math.round(i * (se - fo) / 3));
  const k = lights.filter((s) => f >= s).length;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={k ? lights[k - 1] : hit} amp={k ? 6 : 9} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 60%" x={[0, -20]}>
          <Flood f={f} horizon={1000} />
          <KeyLight cx={540} cy={1400} r={720} color="220,255,170" strength={0.35} />
          <Figure x={lerp(f, [0, hit], [300, 470])} y={1880} s={2.5} dir={1} pose={f < hit - 4 ? poses.run(f / 2.2, 1) : f < hit + 10 ? poses.kick(lerp(f, [hit - 4, hit + 4], [0, 1])) : f >= fi ? poses.celebrate(f) : poses.run(f / 2.6, 0.6)} outfit={JUV} look={PB} face={{expression: f >= fo ? 'joy' : 'determined', gaze: [0.6, -0.4]}} ambient={0.85} glow={GLOW} />
          <Figure x={900} y={1400} s={1.1} dir={-1} pose={f >= hit + 8 ? poses.slump(1) : poses.stand(f)} outfit={{...UTD, top: '#5a6a80', bottom: '#5a6a80', socks: '#5a6a80'}} look={OPP} face={{expression: f >= hit + 8 ? 'shock' : 'determined'}} ambient={0.6} />
          <Ball x={f < hit ? lerp(f, [0, hit], [420, 560]) : lerp(t, [0, 1], [560, 1000])} y={f < hit ? 1850 : lerp(t, [0, 1], [1850, 1180]) - Math.sin(t * Math.PI) * 160} r={f < hit ? 40 : lerp(t, [0, 1], [40, 18])} o={f > hit + 10 ? 0 : 1} />
          <SpeedLines f={f} cx={lerp(t, [0, 1], [560, 1000])} cy={lerp(t, [0, 1], [1850, 1180])} n={22} color="#e2ff9a" inner={60} opacity={lerp(f, [hit, hit + 2, hit + 10], [0, 0.45, 0])} />
        </Cam>
        {/* four seasons, four titles */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', gap: 26, opacity: lerp(f, [fo - 6, fo], [0, 1])}}>
          {['2013', '2014', '2015', '2016'].map((y, i) => (
            <div key={y} style={{textAlign: 'center', scale: String(f >= lights[i] ? lerp(f, [lights[i], lights[i] + 3, lights[i] + 9], [1, 1.3, 1]) : 1)}}>
              <svg width={190} height={170}>
                <path d="M95 12 L117 62 L172 66 L130 102 L143 156 L95 128 L47 156 L60 102 L18 66 L73 62 Z" fill={k > i ? C.gold : 'rgba(255,255,255,0.08)'} stroke={k > i ? C.gold2 : 'rgba(255,255,255,0.45)'} strokeWidth={6} />
              </svg>
              <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 3, color: k > i ? C.gold2 : '#aaa', textShadow: '0 3px 10px #000'}}>{y}</div>
            </div>
          ))}
        </div>
        <Flash f={f} at={hit + 2} color="#f4ffe0" peak={0.18} dur={4} />
      </Hit>
      <TopShade />
      <Recon />
      <Label text="TURIN · JUVENTUS" x={70} y={190} color="#fff" inF={0} f={f} size={60} out={fo - 6} />
      <Stamp text="4 SERIE A TITLES" x={70} y={180} inF={se} f={f} color={C.gold2} size={110} rot={-2} box out={fi - 3} />
      <Stamp text="+ 2015 CHAMPIONS LEAGUE FINAL" x={50} y={190} inF={fi} f={f} color={C.lime} size={74} rot={-2} />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 5. turn (match-cut of frame 0): the same office, now the contract slides TOWARD him ---------- */
const Turn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wa = Math.round(wf('turn', 'wanted')) - 2, ba = Math.round(wf('turn', 'back')) - 1;
  return (
    <AbsoluteFill style={{background: '#2a2010'}}>
      <Hit f={f} at={ba} amp={7} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.07} origin="50% 50%">
          <Office f={f} />
          <KeyLight cx={540} cy={760} r={760} color="255,226,180" strength={0.55} />
          <Face x={540} y={720} size={600} expression="worry" to="determined" t={lerp(f, [0, wa + 6], [0, 1])} gaze={[0, 0.7]} hair={EXEC.hair} skin={EXEC.skin} hairColor={EXEC.hairColor} rim={EXEC.rim} shirt={SUIT.top} />
          {/* the reverse of frame 0: the contract is pushed toward the camera */}
          <Contract x={lerp(f, [wa - 6, ba + 4], [380, 210])} y={lerp(f, [wa - 6, ba + 4], [1060, 1120])} w={640} rot={lerp(f, [wa - 6, ba + 4], [6, -3])} s={lerp(f, [wa - 6, ba + 4], [0.9, 1.05])} title="COME BACK" />
          <div style={{position: 'absolute', left: lerp(f, [wa - 6, ba + 4], [700, 520]), top: lerp(f, [wa - 6, ba + 4], [1380, 1430]), width: 230, height: 120, borderRadius: 60, background: EXEC.skin, boxShadow: 'inset -14px -10px 0 rgba(0,0,0,0.25), 0 10px 30px rgba(0,0,0,0.5)', rotate: '12deg'}} />
        </Cam>
        <Flash f={f} at={ba} color="#f4ffe0" peak={0.16} dur={4} />
      </Hit>
      <TopShade />
      <Recon />
      <Stamp text="UNITED WANT HIM BACK" x={50} y={180} inF={wa} f={f} color={C.lime} size={104} rot={-2} box />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 6. fee: the tag counts £0.8M → £89M, WORLD RECORD stamps, flashbulbs at the unveiling ---------- */
const Fee: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ei = Math.round(wf('fee', 'eighty-nine')) - 2, po = Math.round(wf('fee', 'pounds')), wo = Math.round(wf('fee', 'world')) - 2, mo = Math.round(wf('fee', 'most')) - 2;
  const n = lerp(f, [ei, po - 2], [0.8, 89]);
  const txt = n < 1 ? '£800K' : `£${Math.round(n)}M`;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a4a20 0%, #080a06 80%)'}}>
      <Hit f={f} at={wo} amp={12} zoom={0.06}>
        <Cam d={d} from={1.06} to={1.0} origin="50% 50%">
          <KeyLight cx={540} cy={1200} r={760} color="220,255,170" strength={0.4} />
          {/* flashbulbs */}
          {new Array(18).fill(0).map((_, i) => {
            const on = Math.sin(f / 2.3 + i * 5.1) > 0.93 && f > mo - 20;
            return <div key={i} style={{position: 'absolute', left: random('px' + i) * 1000, top: 1250 + random('py' + i) * 500, width: 90, height: 90, borderRadius: 45, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 70%)', opacity: on ? 0.9 : 0}} />;
          })}
          <Figure x={540} y={2240} s={3.0} dir={1} pose={f >= mo ? poses.armsUp(lerp(f, [mo, mo + 8], [0, 0.85])) : poses.stand(f)} outfit={UTD} look={PB} face={{expression: f >= mo ? 'joy' : 'calm', gaze: [0, -0.3]}} ambient={0.9} glow={GLOW} />
          <Tag x={170} y={lerp(f, [0, ei + 6], [520, 440])} text={txt} sub={n >= 89 ? '2016 · TRANSFER FEE' : 'TRANSFER FEE'} rot={lerp(f, [0, 10, 22, 32], [-12, 6, -3, 0])} s={lerp(f, [ei, po], [1.05, 1.35])} w={460} />
        </Cam>
        <Flash f={f} at={wo} color="#ffffff" peak={0.3} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text="WORLD RECORD" x={70} y={180} inF={wo} f={f} color={C.gold2} size={140} rot={-3} box out={mo - 2} />
      <Stamp text="MOST EXPENSIVE EVER" x={60} y={190} inF={mo} f={f} color={C.lime} size={104} rot={-2} />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 7. later: years flip 2017 → 2022 over his face; the contract greys out — AGAIN ---------- */
const Later: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = Math.round(wf('later', 'later')), co = Math.round(wf('later', 'contract')) - 2, ra = Math.round(wf('later', 'ran')) - 2, ag = Math.round(wf('later', 'again')) - 2;
  const yr = Math.min(2022, 2016 + Math.floor(lerp(f, [0, la + 4], [0, 6.99])));
  return (
    <AbsoluteFill style={{background: '#14120c'}}>
      <Hit f={f} at={ag} amp={10} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 55%">
          <Office f={f} />
          <KeyLight cx={540} cy={1000} r={700} color="255,226,180" strength={0.4} />
          <Face x={540} y={1180} size={560} expression="calm" to="worry" t={lerp(f, [co, ag], [0, 1])} gaze={[0, 0.6]} hair={PB.hair} skin={PB.skin} hairColor={PB.hairColor} rim={PB.rim} shirt={UTD.top} />
          {/* calendar card */}
          <div style={{position: 'absolute', left: 340, top: 410, width: 400, background: '#f3eee2', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', textAlign: 'center', opacity: lerp(f, [co, co + 6], [1, 0])}}>
            <div style={{background: C.red, height: 50}} />
            <div style={{fontFamily: 'Bebas', fontSize: 190, color: '#1a1214', lineHeight: 1, padding: '10px 0 0', rotate: `${(f % 5 === 0 && f < la + 4) ? -3 : 0}deg`}}>{yr}</div>
          </div>
          <Contract x={230} y={lerp(f, [co, co + 10], [1500, 380])} w={620} s={0.95} o={lerp(f, [co, co + 6], [0, 1])} title="CONTRACT" line="MAN UNITED · 2016–22" stamp="EXPIRED" stampO={lerp(f, [ra, ra + 5], [0, 1])} grey={lerp(f, [ra, ra + 12], [0, 0.6])} />
        </Cam>
        <Flash f={f} at={ag} color="#f4ffe0" peak={0.2} dur={4} />
      </Hit>
      <TopShade />
      <Label text="SIX YEARS LATER" x={70} y={190} color="#fff" inF={0} f={f} size={62} out={co - 2} />
      <Stamp text="AGAIN." x={620} y={1480} inF={ag} f={f} color={C.lime} size={150} rot={-6} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 8. payoff: the same tunnel as 2012 (match), now in red; the tag flips to £0; the doorway light turns black and white ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = Math.round(wf('payoff', 'nothing')) - 2, ju = Math.round(wf('payoff', 'juventus')) - 2;
  const walkX = lerp(f, [0, d], [700, 560]);
  const walkS = lerp(f, [0, d], [3.0, 2.0]);
  const flip = lerp(f, [no - 2, no + 4], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#12140e'}}>
      <Hit f={f} at={no + 2} amp={10} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.05} origin="50% 40%">
          <Tunnel f={f} door={f >= ju ? '#f4f4ee' : '#e2ff9a'} glow={lerp(f, [ju, ju + 8], [0.8, 1.1])} />
          {f >= ju && <svg width={W} height={H} style={{position: 'absolute'}}>{[0, 1, 2, 3].map((i) => <rect key={i} x={420 + i * 70} y={620} width={30} height={560} fill="#111" opacity={lerp(f, [ju, ju + 8], [0, 0.6])} />)}</svg>}
          <Figure x={walkX} y={lerp(f, [0, d], [2060, 1700])} s={walkS} dir={-1} pose={poses.walk(f / 1.1)} outfit={UTD} look={PB} face={{expression: 'calm', gaze: [-0.4, -0.2]}} ambient={0.75} glow={GLOW} />
          <Bag x={walkX + 140 * walkS / 2.6} y={lerp(f, [0, d], [1540, 1380])} s={walkS / 2.6} />
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scaleY(${Math.abs(1 - 2 * flip) || 0.02})`, transformOrigin: `${walkX + 300}px ${lerp(f, [0, d], [1360, 1250]) + 80}px`}}>
            <Tag x={walkX + 150 * walkS / 2.6} y={lerp(f, [0, d], [1360, 1250])} text={flip < 0.5 ? '£89M' : '£0'} sub={flip < 0.5 ? '2016' : '2022 · FREE TRANSFER'} rot={lerp(f, [no + 4, no + 12, no + 20], [10, -5, 2])} s={lerp(f, [0, d], [1.0, 0.85])} />
          </div>
        </Cam>
        <Flash f={f} at={no + 2} color="#f4ffe0" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Recon />
      <Stamp text="FOR NOTHING" x={70} y={180} inF={no} f={f} color={C.lime} size={130} rot={-2} box out={ju - 2} />
      <Stamp text="BACK TO JUVENTUS" x={60} y={190} inF={ju} f={f} color="#fff" size={110} rot={-2} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 9. loop: the three tags side by side — £800K · £89M · £0 — over the desk from frame 0 ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const a = Math.round(wf('loop', 'eight')) - 2, b = Math.round(wf('loop', 'eighty-nine')) - 2, z = Math.round(wf('loop', 'zero')) - 2;
  const tags = [{t: '£800K', s: '2012 · LEFT', at: a}, {t: '£89M', s: '2016 · BOUGHT BACK', at: b}, {t: '£0', s: '2022 · LEFT', at: z}];
  return (
    <AbsoluteFill style={{background: '#14120c'}}>
      <Hit f={f} at={z} amp={14} zoom={0.07}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 50%">
          <AbsoluteFill style={{filter: 'blur(6px) brightness(0.55)'}}>
            <Office f={f} />
            <Contract x={230} y={1110} w={640} rot={-3} />
          </AbsoluteFill>
          {tags.map((g, i) => (
            <Tag key={g.t} x={130} y={380 + i * 330} text={g.t} sub={g.s} w={760} rot={lerp(f, [g.at, g.at + 6, g.at + 14], [-30, 4, 0])} o={lerp(f, [g.at - 2, g.at + 2], [0, 1])} lit={i === 2 ? (f >= z ? 1 : 0) : f >= z ? 0 : 1} s={i === 2 ? lerp(f, [z, z + 4, z + 12], [1, 1.18, 1.08]) : 1} />
          ))}
        </Cam>
        <Flash f={f} at={z} color="#ffffff" peak={0.3} dur={6} />
      </Hit>
      <TopShade />
      <Particles n={40} color={C.lime2} seed="lo" speed={0.5} size={[3, 7]} dir={[0, 1]} opacity={lerp(f, [z, z + 10], [0, 0.55])} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'eighty-nine': '89', 'nineteen.': '19.'};
export const PogVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, decision: Decision, ferguson: Ferguson, juventus: Juventus, turn: Turn, fee: Fee, later: Later, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['back', 'contract.', '19.', 'pounds.', 'respect', 'juventus.', 'four', 'final.', 'back.', '89', 'record.', 'planet.', 'again.', 'nothing.', 'zero.']} emphColor={C.lime}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const pogFrames = Math.ceil((timing.duration + 0.8) * FPS);
