import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Rat_scenes.json';

/* ---------- Antonio Rattín, England 1–0 Argentina, World Cup QF, Wembley, 23 Jul 1966 → Ken Aston's traffic light → cards at the 1970 World Cup ----------
 Reconstruction. Generic faces and plain tints only: no crests, no real kit designs, no shirt numbers, no likenesses.
 Argentina = plain sky-blue top, black shorts; England = plain white top, navy shorts; referee = black.
 Afternoon match (3 pm, July): warm daylight, no floodlights. Screen direction fixed: the referee stands SCREEN LEFT facing right and
 points SCREEN RIGHT (off the pitch); Rattín stands right of centre FACING LEFT (toward the referee). Key colour: signal yellow + card red
 (Bartram fog silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson). */
const timing = T as unknown as Timing;
const C = {sky: '#f0dcaa', pitch: '#3d7a35', gold: '#d4a017', red: '#d8262b', yellow: '#ffc812', paper: '#efe6cf', ink: '#151210', night: '#120f0b'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const ARG = {kind: 'kit' as const, top: '#8cc4ec', trim: '#8cc4ec', bottom: '#151515', socks: '#e8e8e8', shoes: '#111'};
const ENG = {kind: 'kit' as const, top: '#f4f2ec', trim: '#f4f2ec', bottom: '#1d2a55', socks: '#f4f2ec', shoes: '#111'};
const REF = {kind: 'shirt' as const, top: '#161616', trim: '#161616', bottom: '#161616', shoes: '#0b0b0b'};
const BLAZER = {kind: 'shirt' as const, top: '#2a3550', trim: '#2a3550', bottom: '#3a3a40', shoes: '#111'};
const RAT = {skin: '#d6a27a', hair: 'short' as const, hairColor: '#120c08', rim: '#ffe2a0', beard: 'stubble' as const};
const RF = {skin: '#f0c8a6', hair: 'short' as const, hairColor: '#6b5a48', rim: '#ffe2a0'};
const OFF = [{skin: '#efc4a0', hair: 'short' as const, hairColor: '#3a2a1a', rim: '#ffe2a0'}, {skin: '#e4b48c', hair: 'buzz' as const, hairColor: '#5a4030', rim: '#ffe2a0'}];
const ENGL = {skin: '#f0c49c', hair: 'short' as const, hairColor: '#7a5a3a', rim: '#ffe2a0'};
const GLOW = 'rgba(255,214,120,0.4)';
const SIT: Pose = {lean: -6, hips: [82, 78], knees: [92, 86], sh: [24, -10], el: [40, 30], head: 4};

/* ---------- sets ---------- */
/** Wembley-style bowl in afternoon sun (generic): sky, packed terraces, roof shade, pitch with mown stripes. */
const Bowl: React.FC<{f: number; horizon?: number; towers?: boolean; crowd?: number}> = ({f, horizon = 900, towers = false, crowd = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9fc3dc" /><stop offset="100%" stopColor={C.sky} /></linearGradient>
      <linearGradient id="rpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5d9a48" /><stop offset="100%" stopColor="#2b5a25" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#rsky)" />
    {towers && [250, 830].map((x, i) => (
      <g key={i} opacity={0.85}>
        <rect x={x - 34} y={horizon - 520} width={68} height={240} fill="#e9e2d0" />
        <path d={`M${x - 40} ${horizon - 520} Q${x} ${horizon - 600} ${x + 40} ${horizon - 520} Z`} fill="#e9e2d0" />
        <rect x={x - 4} y={horizon - 640} width={8} height={60} fill="#cfc6b0" />
        {[0, 1, 2].map((k) => <rect key={k} x={x - 22} y={horizon - 500 + k * 70} width={44} height={40} fill="#b8ae98" />)}
      </g>
    ))}
    <path d={`M0 ${horizon - 300} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#6d6052" />
    <rect x={0} y={horizon - 320} width={W} height={40} fill="#3b332a" />
    {new Array(260).fill(0).map((_, i) => (
      <circle key={i} cx={(i * 29) % 1080 + random('cx' + i) * 20} cy={horizon - 270 + Math.floor(i / 37) * 38 + random('cy' + i) * 8 + Math.sin(f / 6 + i) * 1.5 * crowd} r={7}
        fill={['#e8d6c0', '#3a3a3a', '#c43a32', '#e9e9e9', '#8a6a4a'][i % 5]} opacity={0.75} />
    ))}
    <path d={`M-300 ${horizon} L1380 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#rpitch)" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-300 + i * 280} ${horizon} L${-700 + i * 400} 1920`} stroke="#8fc070" strokeWidth={70} opacity={0.12} />)}
  </svg>
);

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.66)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
/** Generic 1960s scoreboard. */
const Board: React.FC<{a: string; y?: number; sub?: string; f: number; inF?: number; flip?: number}> = ({a, y = 200, sub, f, inF = 0, flip}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `0px ${lerp(f, [inF, inF + 10], [-40, 0])}px`}}>
    <div style={{background: 'rgba(18,15,11,0.93)', border: `4px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 92, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 34, color: '#fff'}}>
        <span>ENGLAND</span><span style={{color: C.gold, scale: String(flip !== undefined ? lerp(f, [flip, flip + 4, flip + 10], [1, 1.2, 1]) : 1), display: 'inline-block'}}>{a}</span><span>ARGENTINA</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 5, color: C.gold, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);
/** Speech bubble with no invented words: just the tone. */
const Bubble: React.FC<{x: number; y: number; text: string; f: number; inF: number; tail?: 1 | -1; color?: string}> = ({x, y, text, f, inF, tail = 1, color = '#fff'}) => (
  <div style={{position: 'absolute', left: x, top: y, background: color, borderRadius: 60, padding: '10px 40px 0', fontFamily: 'Bebas', fontSize: 120, color: C.ink, lineHeight: 1.1, opacity: lerp(f, [inF, inF + 4], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [0.4, 1])), rotate: `${Math.sin((f - inF) / 3) * 3}deg`, boxShadow: '0 12px 40px rgba(0,0,0,0.4)'}}>
    {text}
    <div style={{position: 'absolute', bottom: -34, [tail === 1 ? 'left' : 'right']: 50, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `40px solid ${color}`}} />
  </div>
);
/** A card (yellow or red) drawn as an object. */
const Card: React.FC<{x: number; y: number; w?: number; color: string; rot?: number; o?: number; dashed?: boolean}> = ({x, y, w = 150, color, rot = 0, o = 1, dashed = false}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.7, width: w, height: w * 1.4, borderRadius: 10, background: dashed ? 'transparent' : color, border: dashed ? `8px dashed ${color}` : '3px solid rgba(0,0,0,0.25)', rotate: `${rot}deg`, opacity: o, boxShadow: dashed ? 'none' : `0 10px 40px rgba(0,0,0,0.45), 0 0 40px ${color}`}} />
);

/* ---------- the frame-0 picture: referee (left, back three-quarter) points off; Rattín (right) refuses ---------- */
const Standoff: React.FC<{f: number; d: number; card?: number; still?: boolean}> = ({f, d, card = 0, still = false}) => {
  const ff = still ? 12 : f;
  const protest = mixPose(poses.shrug(0.85 + Math.sin(ff / 5) * 0.15), poses.stand(ff), 0.15);
  const pt: Pose = {...poses.stand(ff), sh: [lerp(ff, [0, 8], [146, 155]), -8], el: [-6, 26]};
  return (
    <Cam d={d} from={1.0} to={still ? 1.0 : 1.1} origin="62% 45%">
      <Bowl f={ff} horizon={940} crowd={1} />
      {/* blurred players watching in the background */}
      {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', inset: 0, filter: 'blur(3px)', opacity: 0.85}}><Figure x={110 + k * 270} y={1100 + (k % 2) * 30} s={0.6} dir={k % 2 ? 1 : -1} pose={poses.stand(ff + k * 7)} outfit={k % 2 ? ENG : ARG} look={OFF[k % 2]} ambient={0.9} /></div>)}
      <KeyLight cx={680} cy={1000} r={700} color="255,236,190" strength={0.35} />
      <Figure x={720} y={1840} s={2.9} dir={-1} pose={protest} outfit={ARG} look={RAT} face={{expression: 'shock', to: 'determined', t: lerp(ff, [10, 30], [0, 1]), gaze: [-0.7, 0], talk: still ? 0 : 0.8}} ambient={1} glow={GLOW} />
      <div style={{position: 'absolute', inset: 0, filter: 'brightness(0.8)'}}>
        <Figure x={-40} y={2100} s={3.0} dir={1} pose={pt} outfit={REF} look={RF} face={{expression: 'determined', gaze: [0.8, 0]}} ambient={0.85} />
      </div>
      {card > 0 && <Card x={200} y={440} w={130} color={C.red} rot={lerp(card, [0, 1], [30, -8])} o={card} />}
    </Cam>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rf = Math.round(wf('hook', 'refused')) - 2;
  const close = f >= rf;
  return (
    <AbsoluteFill style={{background: C.sky}}>
      {!close && <Hit f={f} at={28} amp={7} zoom={0.07}><Hit f={f} at={0} amp={9} zoom={0.045}><div style={{position: 'absolute', inset: 0, scale: String(f >= 28 ? 1.14 : 1), transformOrigin: '66% 30%'}}><Standoff f={f} d={d * 1.4} /></div></Hit></Hit>}
      {!close && <Flash f={f} at={28} color="#fff6dd" peak={0.35} dur={5} />}
      {close && (
        <Hit f={f} at={rf} amp={8} zoom={0.04}>
          <Cam d={d} from={1.0} to={1.06} origin="50% 45%">
            <Bowl f={f} horizon={1250} />
            <AbsoluteFill style={{filter: 'blur(6px)'}}><Figure x={140} y={2100} s={3.2} dir={1} pose={poses.point(1)} outfit={REF} look={RF} ambient={0.7} /></AbsoluteFill>
            <KeyLight cx={600} cy={860} r={620} color="255,236,190" strength={0.4} />
            <Face x={610} y={880} size={660} expression="determined" gaze={[-0.6, 0.05]} yaw={-0.25} hair="short" beard="stubble" skin={RAT.skin} hairColor={RAT.hairColor} rim="#ffe2a0" shirt={ARG.top} talk={0.6} />
          </Cam>
        </Hit>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />
      <HookTitle words={['SENT', 'OFF.']} f={f} at={0} y={230} size={190} accentWords={[1]} accent={C.red} font="Bebas" />
      {close && <HookTitle words={['WON\u2019T', 'GO.']} f={f} at={rf} y={430} size={150} accentWords={[1]} accent={C.yellow} font="Bebas" />}
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** The decisive object is missing: the referee's hand holds nothing. Then two faces, two languages. */
const NoCard: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rc = wf('nocard', 'red'), ye = wf('nocard', 'yellow'), ge = wf('nocard', 'german');
  const split = f >= ge - 3;
  return (
    <AbsoluteFill style={{background: C.night}}>
      {f < rc - 6 && (
        <Cam d={rc} from={1.0} to={1.05} origin="50% 45%">
          <Bowl f={f} horizon={1250} />
          <KeyLight cx={560} cy={860} r={620} color="255,236,190" strength={0.4} />
          <Face x={560} y={900} size={680} expression="determined" gaze={[-0.4, 0.05]} yaw={-0.15} hair="short" beard="stubble" skin={RAT.skin} hairColor={RAT.hairColor} rim="#ffe2a0" shirt={ARG.top} />
          <Label text="ARGENTINA'S CAPTAIN" x={70} y={1420} inF={2} f={f} size={60} />
        </Cam>
      )}
      {!split && f >= rc - 6 && (
        <Cam d={ge} from={1.12} to={1.0} origin="50% 40%">
          <Bowl f={f} horizon={1500} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.25)'}} />
          <Figure x={330} y={2350} s={4.2} dir={1} pose={mixPose(poses.stand(f), poses.point(1), 1)} outfit={REF} look={RF} face={{expression: 'determined', gaze: [0.8, -0.1]}} ambient={0.95} glow={GLOW} />
          <Card x={840} y={720} w={190} color={C.red} dashed rot={-6} o={lerp(f, [rc - 6, rc], [0, 1])} />
          <Card x={840} y={720} w={190} color={C.yellow} dashed rot={8} o={lerp(f, [ye - 6, ye], [0, 1])} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <line x1={700} y1={540} x2={980} y2={900} stroke={C.red} strokeWidth={16} opacity={lerp(f, [rc, rc + 4], [0, 1])} strokeLinecap="round" />
          </svg>
          <Stamp text="NO CARDS." x={90} y={1210} inF={rc - 2} f={f} color="#fff" size={120} rot={-3} box />
        </Cam>
      )}
      {split && (
        <Hit f={f} at={ge - 3} amp={6} zoom={0.03}>
          <AbsoluteFill style={{background: `linear-gradient(90deg, #2a2416 0%, #2a2416 49.6%, ${C.gold} 49.6%, ${C.gold} 50.4%, #1d1b22 50.4%)`}} />
          <KeyLight cx={270} cy={900} r={520} color="255,236,190" strength={0.45} />
          <KeyLight cx={810} cy={900} r={520} color="220,230,255" strength={0.35} />
          <Face x={270} y={960} size={470} expression="determined" to="shock" t={lerp(f, [ge, ge + 25], [0, 1])} gaze={[0.7, 0]} yaw={0.35} hair="short" beard="stubble" skin={RAT.skin} hairColor={RAT.hairColor} rim="#ffe2a0" shirt={ARG.top} talk={0.9} />
          <Face x={810} y={960} size={470} expression="worry" to="determined" t={lerp(f, [ge + 10, ge + 30], [0, 1])} gaze={[-0.7, 0]} yaw={-0.35} hair="short" skin={RF.skin} hairColor={RF.hairColor} rim="#dfe8ff" shirt={REF.top} talk={0.5} />
          <Bubble x={70} y={430} text="?!" f={f} inF={ge} tail={1} />
          <Bubble x={700} y={470} text="?!" f={f} inF={ge + 10} tail={-1} color={C.paper} />
          <Label text="GERMAN REFEREE" x={590} y={1290} color="#fff" inF={ge + 4} f={f} size={50} />
        </Hit>
      )}
      <Recon />
      <Vignette strength={0.32} />
    </AbsoluteFill>
  );
};

/** Crane out: the whole of Wembley watching an argument in the middle. */
const Stakes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wq = wf('stakes', 'wembley'), en = wf('stakes', 'england'), nn = wf('stakes', 'nilnil');
  const out = lerp(f, [0, d], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.sky}}>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(out, [0, 1], [1.9, 1])), transformOrigin: '50% 72%'}}>
        <Bowl f={f} horizon={760} towers crowd={1.5} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <ellipse cx={540} cy={1330} rx={360} ry={110} fill="none" stroke="#f2f2ea" strokeWidth={7} opacity={0.6} />
          <path d="M-200 1330 L1280 1330" stroke="#f2f2ea" strokeWidth={7} opacity={0.6} />
        </svg>
        {/* the argument in the centre circle */}
        <Figure x={470} y={1380} s={0.75} dir={1} pose={poses.point(1)} outfit={REF} look={RF} ambient={1} />
        <Figure x={590} y={1385} s={0.8} dir={-1} pose={poses.shrug(0.9 + Math.sin(f / 5) * 0.1)} outfit={ARG} look={RAT} ambient={1} glow={GLOW} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <Figure key={k} x={160 + k * 110 + (k > 3 ? 40 : -40)} y={1240 + (k % 3) * 120} s={0.6} dir={k < 4 ? 1 : -1} pose={poses.stand(f + k * 5)} outfit={k % 2 ? ENG : ARG} look={OFF[k % 2]} ambient={1} />)}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={535} cy={1230} r={lerp(f, [en - 4, en + 8], [240, 130])} fill="none" stroke={C.gold} strokeWidth={8} opacity={lerp(f, [en - 4, en + 2], [0, 1])} style={{filter: `drop-shadow(0 0 16px ${C.gold})`}} />
        </svg>
      </div>
      <Label text="WEMBLEY · 23 JULY 1966" x={70} y={1460} inF={wq - 4} f={f} size={56} />
      <Board a="0–0" y={190} sub="WORLD CUP QUARTER-FINAL" f={f} inF={nn - 10} flip={nn} />
      <Vignette strength={0.25} />
    </AbsoluteFill>
  );
};

/** He wants an interpreter; officials crowd in; the clock keeps running. */
const Interp: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const it = wf('interp', 'interpreter'), mi = wf('interp', 'minutes'), st = wf('interp', 'stopped');
  const sweep = lerp(f, [mi - 4, d], [0, 1], (q) => q);
  return (
    <AbsoluteFill style={{background: C.sky}}>
      <Cam d={d} from={1.0} to={1.06} x={[0, -20]} origin="50% 55%">
        <Bowl f={f} horizon={980} />
        <AbsoluteFill style={{filter: 'blur(2px)'}}>
          {[0, 1].map((k) => <Figure key={k} x={170 + k * 220} y={1560 - k * 40} s={1.45} dir={1} pose={k ? poses.point(lerp(f, [it, it + 10], [0, 1])) : poses.stand(f)} outfit={BLAZER} look={OFF[k]} face={{expression: 'worry'}} ambient={0.95} />)}
        </AbsoluteFill>
        <Figure x={760} y={1860} s={2.5} dir={-1} pose={poses.shrug(0.8 + Math.sin(f / 4) * 0.2)} outfit={ARG} look={RAT} face={{expression: 'determined', to: 'worry', t: lerp(f, [st - 10, st + 10], [0, 1]), gaze: [-0.8, 0], talk: f < st ? 0.9 : 0}} ambient={1} glow={GLOW} />
      </Cam>
      <Bubble x={120} y={560} text="INTERPRETER?" f={f} inF={it - 2} tail={-1} />
      {/* the clock: the minute hand sweeps */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [mi - 6, mi], [0, 1])}}>
        <circle cx={820} cy={330} r={150} fill="#f6f1e4" stroke={C.gold} strokeWidth={12} />
        {new Array(12).fill(0).map((_, i) => <line key={i} x1={820 + Math.sin((i * Math.PI) / 6) * 120} y1={330 - Math.cos((i * Math.PI) / 6) * 120} x2={820 + Math.sin((i * Math.PI) / 6) * 138} y2={330 - Math.cos((i * Math.PI) / 6) * 138} stroke={C.ink} strokeWidth={6} />)}
        <path d={`M820 330 L${820 + Math.sin(sweep * 4.2) * 110} ${330 - Math.cos(sweep * 4.2) * 110}`} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <path d={`M820 330 L${820 + Math.sin(1.1 + sweep * 0.35) * 70} ${330 - Math.cos(1.1 + sweep * 0.35) * 70}`} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <Stamp text="GAME STOPPED" x={300} y={1290} inF={st - 2} f={f} color={C.yellow} size={110} rot={-4} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** The corner flag, crumpled; then the Queen's red carpet. */
const Carpet: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('carpet', 'crumpled'), sa = wf('carpet', 'sat'), qu = wf('carpet', 'queen');
  const sit = f >= sa - 4;
  const crush = lerp(f, [cr, cr + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.sky}}>
      {!sit && (
        <Hit f={f} at={cr} amp={8} zoom={0.04}>
          <Cam d={sa} from={1.05} to={1.12} origin="40% 45%">
            <Bowl f={f} horizon={1150} />
            {/* corner flag: plain white with a red cross (England's flag) */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <rect x={318} y={500} width={14} height={1300} fill="#eee" />
              <rect x={318} y={500} width={14} height={1300} fill="url(#none)" stroke="#bbb" strokeWidth={1} />
              <g transform={`translate(332 520) scale(${1 - crush * 0.55} ${1 - crush * 0.25}) rotate(${crush * 20 + Math.sin(f / 3) * 3 * (1 - crush)})`}>
                <path d={`M0 0 L330 ${20 + Math.sin(f / 4) * 14} L330 ${220 + Math.sin(f / 4) * 14} L0 230 Z`} fill="#fafafa" stroke="#ccc" strokeWidth={2} />
                <rect x={140} y={4} width={50} height={222} fill={C.red} />
                <rect x={0} y={94} width={330} height={46} fill={C.red} />
                {crush > 0.1 && <path d="M40 40 L120 120 L60 190 M200 30 L260 140 L210 200" stroke="#999" strokeWidth={6} fill="none" opacity={crush} />}
              </g>
            </svg>
            <Figure x={590} y={1880} s={2.4} dir={-1} pose={mixPose(poses.walk(f), poses.point(1), lerp(f, [cr - 8, cr], [0, 1]))} outfit={ARG} look={RAT} face={{expression: 'determined', gaze: [-0.8, -0.2]}} ambient={1} glow={GLOW} />
          </Cam>
        </Hit>
      )}
      {sit && (
        <Hit f={f} at={sa - 4} amp={6} zoom={0.03}>
          <Cam d={d - sa} from={1.0} to={1.08} origin="50% 60%">
            <AbsoluteFill style={{background: 'linear-gradient(180deg, #3a2c1c 0%, #5a4630 45%, #2a2016 100%)'}} />
            {/* royal box rail + gold drape, generic */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <rect x={0} y={420} width={W} height={60} fill="#6b5634" />
              {new Array(14).fill(0).map((_, i) => <rect key={i} x={i * 80 + 10} y={480} width={22} height={240} fill="#7a6440" />)}
              <rect x={0} y={720} width={W} height={34} fill="#6b5634" />
              <path d={`M0 420 ${new Array(9).fill(0).map((_, i) => `Q${i * 135 + 67} 520 ${(i + 1) * 135} 420`).join(' ')}`} fill={C.gold} opacity={0.9} />
              {/* red carpet in perspective */}
              <path d="M420 760 L660 760 L1000 1920 L80 1920 Z" fill="#b3161c" />
              <path d="M420 760 L660 760 L1000 1920 L80 1920 Z" fill="none" stroke={C.gold} strokeWidth={8} />
            </svg>
            <svg width={W} height={H} style={{position: 'absolute'}}><path d="M250 1340 L830 1340 L870 1420 L210 1420 Z" fill="#c41c22" /><rect x={210} y={1420} width={660} height={60} fill="#7e0f14" /><path d="M250 1340 L830 1340" stroke={C.gold} strokeWidth={6} /></svg>
            <Figure x={560} y={1640} s={2.3} dir={1} pose={SIT} outfit={ARG} look={RAT} face={{expression: 'determined', to: 'calm', t: lerp(f, [sa + 10, sa + 40], [0, 1]), gaze: [0.2, -0.2]}} ambient={0.95} glow={GLOW} />
            <Particles n={26} color="#f2e2c0" seed="deb" speed={2.4} size={[4, 9]} dir={[0.2, 1]} area={[0, 0, W, 900]} opacity={0.6} />
          </Cam>
          <Label text="THE QUEEN'S RED CARPET" x={70} y={1420} inF={qu - 6} f={f} size={60} />
        </Hit>
      )}
      <Recon />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/** Header in, 1–0; then the referee's notebook: who was booked? */
const Win: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const won = wf('win', 'won'), ch = wf('win', 'chaos'), bk = wf('win', 'booked');
  const book = f >= ch - 4;
  const jump = lerp(f, [0, 10, 22], [0, 1, 0.2]);
  const ballT = lerp(f, [8, 22], [0, 1], (q) => q);
  return (
    <AbsoluteFill style={{background: C.sky}}>
      {!book && (
        <Hit f={f} at={9} amp={10} zoom={0.05}>
          <Cam d={ch} from={1.08} to={1.0} origin="60% 40%">
            <Bowl f={f} horizon={900} crowd={3} />
            {/* goal frame, net on the right */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <rect x={700} y={760} width={16} height={560} fill="#fafafa" />
              <rect x={700} y={760} width={420} height={16} fill="#fafafa" />
              {new Array(10).fill(0).map((_, i) => <line key={i} x1={716 + i * 42} y1={776} x2={716 + i * 42} y2={1320} stroke="#fff" strokeWidth={2} opacity={0.45} />)}
              {new Array(12).fill(0).map((_, i) => <line key={'h' + i} x1={716} y1={776 + i * 46} x2={1080} y2={776 + i * 46} stroke="#fff" strokeWidth={2} opacity={0.45} />)}
              <circle cx={lerp(ballT, [0, 1], [380, 930])} cy={lerp(ballT, [0, 1], [700, 980])} r={26} fill="#b07a40" stroke="#5a3a1a" strokeWidth={4} />
            </svg>
            <Figure x={330} y={1500 - jump * 200} s={1.9} dir={1} pose={mixPose(poses.stand(f), poses.armsUp(f), jump * 0.6)} outfit={ENG} look={ENGL} face={{expression: 'determined', to: 'joy', t: lerp(f, [16, 26], [0, 1]), gaze: [0.6, -0.4]}} ambient={1} glow={GLOW} />
            <Flash f={f} at={21} color="#fff" peak={0.5} />
          </Cam>
          <Board a={f < 21 ? '0–0' : '1–0'} y={190} sub="FULL TIME" f={f} inF={won - 8} flip={21} />
        </Hit>
      )}
      {book && (
        <Hit f={f} at={ch - 4} amp={6} zoom={0.03}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a3020 0%, #0f0d0a 75%)'}} />
          <div style={{position: 'absolute', left: 150, top: 470, width: 780, height: 980, background: C.paper, rotate: '-3deg', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', padding: '60px 60px'}}>
            {new Array(12).fill(0).map((_, i) => <div key={i} style={{height: 2, background: '#b9c4d6', marginBottom: 70}} />)}
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: 80, top: 120 + i * 210, fontFamily: 'Oswald', fontSize: 64, color: '#2a2a40', opacity: lerp(f, [ch + i * 5, ch + i * 5 + 6], [0, 0.85])}}>
                <span style={{letterSpacing: 6}}>{['ENG ? ?', 'ARG ? ?', 'ENG ? ?'][i]}</span>
              </div>
            ))}
          </div>
          <Stamp text="WHO WAS BOOKED?" x={110} y={1290} inF={bk - 2} f={f} color={C.yellow} size={110} rot={-4} box />
          <Label text="REFEREE'S NOTES" x={70} y={240} color={C.gold} inF={ch} f={f} size={56} />
        </Hit>
      )}
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** Next morning: the paper tells him. */
const Charlton: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ne = wf('charlton', 'newspaper');
  const lower = lerp(f, [ne - 6, ne + 6], [0.35, 1]);
  return (
    <AbsoluteFill style={{background: '#d9cdb4'}}>
      <Cam d={d} from={1.0} to={1.08} origin="50% 40%">
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #efe4c8 0%, #c9b896 100%)'}} />
        <Face x={540} y={lerp(lower, [0, 1], [880, 700])} size={560} expression="calm" to="shock" t={lerp(f, [ne + 2, ne + 14], [0, 1])} gaze={[0, 0.6]} hair="short" skin={ENGL.skin} hairColor={ENGL.hairColor} rim="#fff1cc" shirt="#c9c1ae" />
        <div style={{position: 'absolute', left: 110, top: lerp(lower, [0, 1], [760, 1130]), width: 860, height: 820, background: '#f3efe4', rotate: '-2deg', boxShadow: '0 -10px 50px rgba(0,0,0,0.35)', padding: '30px 40px'}}>
          <div style={{fontFamily: 'Bebas', fontSize: 70, letterSpacing: 6, color: '#222', borderBottom: '6px double #222', textAlign: 'center'}}>THE MORNING PAPER</div>
          <div style={{fontFamily: 'Bebas', fontSize: 150, lineHeight: 0.95, color: C.ink, marginTop: 16}}>CHARLTON<br /><span style={{color: C.red}}>BOOKED</span></div>
          {new Array(9).fill(0).map((_, i) => <div key={i} style={{height: 12, background: '#bdb6a6', width: `${90 - (i % 3) * 12}%`, marginTop: 16}} />)}
        </div>
      </Cam>
      <Label text="JACK CHARLTON" x={70} y={210} color={C.ink} inF={4} f={f} size={64} />
      <Recon />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/** Dusk, Kensington High Street: Ken Aston at the wheel, the light ahead goes amber, then red. */
const Aston: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ka = wf('aston', 'ken'), tl = wf('aston', 'light');
  const amber = lerp(f, [tl - 14, tl - 8], [0, 1]) * (1 - lerp(f, [tl, tl + 3], [0, 1]));
  const red = lerp(f, [tl, tl + 3], [0, 1]);
  const glow = amber > 0.5 ? '255,190,40' : '255,60,50';
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Cam d={d} from={1.0} to={1.1} origin="62% 32%">
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #1e2a44 0%, #3a3048 40%, #5a3a2a 62%, #1a1410 100%)'}} />
        {/* street ahead: shopfronts, kerb, the traffic light */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(7).fill(0).map((_, i) => <rect key={i} x={i * 160 - 20} y={520 + (i % 2) * 30} width={140} height={420} fill={['#2a2430', '#33293a', '#2c2630'][i % 3]} />)}
          {new Array(7).fill(0).map((_, i) => <rect key={'w' + i} x={i * 160 + 10} y={700} width={80} height={90} fill="#f0c070" opacity={0.35 + (i % 2) * 0.2} />)}
          <path d="M0 960 L1080 960 L1080 1100 L0 1100 Z" fill="#2a2622" />
          <rect x={690} y={420} width={16} height={560} fill="#222" />
          <rect x={650} y={300} width={96} height={250} rx={14} fill="#111" />
          <circle cx={698} cy={345} r={30} fill={red > 0 ? `rgba(255,50,45,${0.25 + red * 0.75})` : '#3a1414'} />
          <circle cx={698} cy={425} r={30} fill={amber > 0 ? `rgba(255,190,30,${0.25 + amber * 0.75})` : '#3a3014'} />
          <circle cx={698} cy={505} r={30} fill={amber + red > 0.1 ? '#143a1a' : '#30d050'} />
          <circle cx={698} cy={amber > 0.5 ? 425 : 345} r={120} fill={`rgba(${glow},${0.25 * Math.max(amber, red)})`} />
          <rect x={120} y={430} width={420} height={70} fill="#f1f1ea" stroke="#111" strokeWidth={4} />
          <text x={330} y={480} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={40} fill="#111">KENSINGTON HIGH ST</text>
        </svg>
        {/* windscreen frame + dashboard */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M0 0 L1080 0 L1080 260 Q540 200 0 260 Z" fill="#0a0806" />
          <path d="M0 1140 Q540 1060 1080 1140 L1080 1920 L0 1920 Z" fill="#0d0a08" />
          <circle cx={300} cy={1420} r={230} fill="none" stroke="#1d1712" strokeWidth={34} />
          <rect x={0} y={0} width={60} height={1920} fill="#0a0806" />
        </svg>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 35%, rgba(${glow},${0.22 * Math.max(amber, red)}) 0%, rgba(0,0,0,0) 60%)`}} />
        <Face x={250} y={1250} size={520} expression="calm" to="shock" t={lerp(f, [tl + 2, tl + 14], [0, 1])} gaze={[0.6, -0.4]} yaw={0.55} hair="short" beard="stubble" skin="#e9bd98" hairColor="#9a948c" rim={`rgb(${glow})`} shirt="#2a3550" />
      </Cam>
      <Label text="KEN ASTON · HEAD OF REFEREES" x={70} y={600} color={C.gold} inF={ka - 4} f={f} size={50} />
      <Vignette strength={0.35} />
    </AbsoluteFill>
  );
};

/** Signature: the lamps become cards. */
const Lights: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ye = wf('lights', 'yellow'), re = wf('lights', 'red'), of = wf('lights', 'off');
  const yOut = lerp(f, [ye + 2, ye + 14], [0, 1]);
  const rOut = lerp(f, [re + 2, re + 14], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={Math.max(0, ye)} amp={7} zoom={0.04}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a2216 0%, #0b0906 72%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={430} y={380} width={220} height={620} rx={30} fill="#141414" stroke="#2a2a2a" strokeWidth={6} />
          <circle cx={540} cy={510} r={80} fill={rOut > 0 ? '#5a1414' : '#3a1414'} />
          <circle cx={540} cy={690} r={80} fill={yOut > 0 ? '#5a4a14' : '#3a3014'} />
          <circle cx={540} cy={870} r={80} fill="#143a1a" />
          <circle cx={540} cy={690} r={80 + 140 * (1 - yOut)} fill={`rgba(255,200,30,${lerp(f, [ye - 4, ye], [0, 0.35]) * (1 - yOut)})`} />
          <circle cx={540} cy={510} r={80 + 140 * (1 - rOut)} fill={`rgba(255,50,40,${lerp(f, [re - 4, re], [0, 0.35]) * (1 - rOut)})`} />
        </svg>
        {/* lamp → card (match shape) */}
        <Card x={lerp(yOut, [0, 1], [540, 260])} y={lerp(yOut, [0, 1], [690, 1180])} w={lerp(yOut, [0, 1], [110, 260])} color={C.yellow} rot={lerp(yOut, [0, 1], [0, -10])} o={lerp(f, [ye, ye + 3], [0, 1])} />
        <Card x={lerp(rOut, [0, 1], [540, 820])} y={lerp(rOut, [0, 1], [510, 1180])} w={lerp(rOut, [0, 1], [110, 260])} color={C.red} rot={lerp(rOut, [0, 1], [0, 10])} o={lerp(f, [re, re + 3], [0, 1])} />
        <Stamp text="CAUTION" x={140} y={1430} inF={ye + 8} f={f} color={C.yellow} size={100} rot={-4} />
        <Stamp text="OFF" x={760} y={1430} inF={of - 2} f={f} color={C.red} size={120} rot={4} />
        <Flash f={f} at={Math.round(re)} color="#ff4a3a" peak={0.35} />
      </Hit>
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/** Mexico 1970: a referee shows a yellow card in hard sunlight. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const yr = wf('payoff', '1970'), ca = wf('payoff', 'cards'), fi = wf('payoff', 'first');
  const raise = lerp(f, [ca - 10, ca], [0, 1]);
  const armA = lerp(raise, [0, 1], [20, 140]);
  // near shoulder ≈ (x, y-370*s); hand at shoulder + 152*s along the arm
  const s = 2.3, fx0 = 430, fy0 = 1880;
  const hx = fx0 + Math.sin((armA * Math.PI) / 180) * 152 * s + 10 * s, hy = fy0 - 372 * s + Math.cos((armA * Math.PI) / 180) * 152 * s;
  return (
    <AbsoluteFill style={{background: '#f3d38a'}}>
      <Hit f={f} at={Math.round(ca)} amp={8} zoom={0.04}>
        <Cam d={d} from={1.0} to={1.07} origin="45% 35%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6fb2e8" /><stop offset="100%" stopColor="#f6dc9a" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#msky)" />
            <path d="M0 640 L1080 560 L1080 980 L0 980 Z" fill="#a8876a" />
            {new Array(220).fill(0).map((_, i) => <circle key={i} cx={(i * 31) % 1080} cy={640 + Math.floor(i / 35) * 50 - ((i * 31) % 1080) * 0.07 + random('m' + i) * 10} r={7} fill={['#f2f0e6', '#d84a32', '#2a2a2a', '#f0c040'][i % 4]} opacity={0.7} />)}
            <path d="M-300 980 L1380 980 L1080 1920 L0 1920 Z" fill="#4f9a3e" />
            <circle cx={880} cy={260} r={110} fill="#fff6d0" opacity={0.85} />
          </svg>
          <AbsoluteFill style={{filter: 'blur(3px)'}}><Figure x={830} y={1500} s={1.3} dir={-1} pose={poses.holdHead(0.8)} outfit={{kind: 'kit', top: '#e8e4d8', trim: '#e8e4d8', bottom: '#b0302a', socks: '#e8e4d8', shoes: '#111'}} look={OFF[1]} face={{expression: 'worry'}} ambient={1} /></AbsoluteFill>
          <Figure x={fx0} y={fy0} s={s} dir={1} pose={{...poses.stand(f), sh: [armA, -8], el: [lerp(raise, [0, 1], [22, 2]), 26]}} outfit={REF} look={RF} face={{expression: 'determined', gaze: [0.5, -0.5]}} ambient={1} glow={GLOW} />
          <Card x={hx} y={hy - 70} w={150} color={C.yellow} rot={6} o={lerp(raise, [0.3, 0.6], [0, 1])} />
        </Cam>
        <Label text="1970 WORLD CUP · MEXICO" x={70} y={190} color="#fff" inF={yr - 4} f={f} size={60} />
        <Stamp text="FIRST CARDS" x={420} y={1330} inF={fi - 2} f={f} color={C.yellow} size={120} rot={-4} box />
      </Hit>
      <Vignette strength={0.25} />
    </AbsoluteFill>
  );
};

/** Loop: the frame-0 stand-off again, now with the red card that didn't exist. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.sky}}>
      <Standoff f={f} d={d} card={lerp(f, [2, 12], [0, 1])} still />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />
      <Label text="ONE CAPTAIN. TWO CARDS." x={70} y={240} color={C.gold} inF={4} f={f} size={70} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'one-nil.': '1–0.', 'nil-nil.': '0–0.'};
export const RatVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.sky}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, nocard: NoCard, stakes: Stakes, interp: Interp, carpet: Carpet, win: Win, charlton: Charlton, aston: Aston, lights: Lights, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['off', 'refused', 'leave', 'captain', 'red', 'yellow', 'german', 'interpreter', 'stopped', 'queen', 'booked', 'newspaper', 'light', 'caution', 'cards', 'first']} emphColor={C.yellow}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const ratFrames = Math.ceil((timing.duration + 0.6) * FPS);
