import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight} from './v5/fx';
import T from '../public/audio/Bart_scenes.json';

/* ---------- Sam Bartram in the fog: Chelsea v Charlton, Stamford Bridge, Christmas Day (25 Dec) 1937, abandoned at 1–1 (~61') ----------
 Reconstruction. Generic faces and plain tints only: no crests, no real kit designs, no shirt numbers, no likenesses.
 Charlton = plain red top; Chelsea = plain royal blue; Bartram = plain bottle-green polo-neck jumper + flat cap-free generic hair; referee = black blazer.
 1937 afternoon match: NO floodlights (daylight in fog). Screen direction fixed: Bartram's goal on SCREEN LEFT, he faces SCREEN RIGHT (the pitch);
 players leave toward screen right / the far tunnel. Key colour: fog silver + gold (Henry emerald, Lampard amber, Panenka teal, Wenger crimson). */
const timing = T as unknown as Timing;
const C = {bg: '#9aa3a6', fog: '#dfe4e3', gold: '#d4a017', red: '#c8342b', blue: '#2747a8', paper: '#efe6cf', ink: '#151210', bronze: '#9a6a32'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const GK = {kind: 'kit' as const, top: '#244a2c', trim: '#1a3520', bottom: '#f1efe8', socks: '#244a2c', shoes: '#2a1a10'};
const CHA = {kind: 'kit' as const, top: '#c8342b', trim: '#c8342b', bottom: '#f1efe8', socks: '#c8342b', shoes: '#2a1a10'};
const CHE = {kind: 'kit' as const, top: '#2747a8', trim: '#2747a8', bottom: '#f1efe8', socks: '#2747a8', shoes: '#2a1a10'};
const REF = {kind: 'shirt' as const, top: '#1b1b1b', trim: '#1b1b1b', bottom: '#1b1b1b', shoes: '#111'};
const COP = {kind: 'shirt' as const, top: '#141c33', trim: '#141c33', bottom: '#141c33', shoes: '#0c0c0c'};
const CIV = [{kind: 'shirt' as const, top: '#e9e3d4', bottom: '#4a4034', shoes: '#1a1a1a'}, {kind: 'shirt' as const, top: '#cfd8e0', bottom: '#2f2f38', shoes: '#1a1a1a'}, {kind: 'tee' as const, top: '#efe8da', bottom: '#5a4a3a', shoes: '#1a1a1a'}];
const BAR = {skin: '#efc19a', hair: 'short' as const, hairColor: '#9a4a22', rim: '#fff3d0'};
const MATES = [{skin: '#f2c8a6', hair: 'swept' as const, hairColor: '#2a1d12', rim: '#ffd9a0'}, {skin: '#e8b892', hair: 'short' as const, hairColor: '#4a3020', rim: '#ffd9a0'}, {skin: '#f0caa8', hair: 'buzz' as const, hairColor: '#6a5030', rim: '#ffd9a0'}];
const PC = {skin: '#eec09c', hair: 'short' as const, hairColor: '#3a2a1a', rim: '#fff3d0', beard: 'stubble' as const};
const GLOW = 'rgba(255,240,200,0.35)';

/* ---------- fog ---------- */
/** Drifting fog banks: soft radial blobs moving at different speeds (parallax). density 0..1, drift px/frame. */
const Fog: React.FC<{f: number; density?: number; seed?: string; drift?: number; y0?: number; y1?: number; n?: number; size?: number}> = ({f, density = 0.6, seed = 'fg', drift = 1.2, y0 = 0, y1 = H, n = 14, size = 520}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {new Array(n).fill(0).map((_, i) => {
      const r = size * (0.7 + random(seed + 'r' + i) * 0.8);
      const sp = drift * (0.5 + random(seed + 's' + i));
      const x = ((random(seed + 'x' + i) * (W + 2 * r) + f * sp) % (W + 2 * r)) - r;
      const y = y0 + random(seed + 'y' + i) * (y1 - y0) + Math.sin(f / 40 + i) * 20;
      return <div key={i} style={{position: 'absolute', left: x - r, top: y - r * 0.55, width: r * 2, height: r * 1.1, borderRadius: '50%', background: `radial-gradient(ellipse at 50% 50%, rgba(232,236,235,${0.55 * density}) 0%, rgba(232,236,235,${0.25 * density}) 45%, rgba(232,236,235,0) 70%)`}} />;
    })}
  </AbsoluteFill>
);
/** Fog wash: a flat white veil over everything (how far you can see). */
const Veil: React.FC<{o: number}> = ({o}) => <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(225,229,228,${o}) 0%, rgba(214,219,218,${o * 0.85}) 60%, rgba(200,206,204,${o * 0.7}) 100%)`}} />;

/** Daylight ground in fog: grey sky, a ghost of the terraces, muddy winter pitch (no floodlights in 1937). */
const Ground: React.FC<{f: number; stand?: number; horizon?: number}> = ({f, stand = 0.35, horizon = 820}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c9cfcf" /><stop offset="100%" stopColor="#aeb6b5" /></linearGradient>
      <linearGradient id="bpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7d8f6c" /><stop offset="100%" stopColor="#3d4d2c" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#bsky)" />
    <path d={`M0 ${horizon - 260} L1080 ${horizon - 300} L1080 ${horizon} L0 ${horizon} Z`} fill="#7c8686" opacity={stand} />
    {new Array(160).fill(0).map((_, i) => <circle key={i} cx={(i * 41) % 1080 + random('cx' + i) * 30} cy={horizon - 240 + Math.floor(i / 27) * 38 + random('cy' + i) * 10} r={4} fill="#5d6666" opacity={stand * 0.7} />)}
    <path d={`M-200 ${horizon} L1280 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#bpitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} ${horizon} L${-400 + i * 380} 1920`} stroke="#93a67c" strokeWidth={60} opacity={0.12} />)}
    {new Array(40).fill(0).map((_, i) => <ellipse key={'m' + i} cx={random('mx' + i) * 1080} cy={horizon + 60 + random('my' + i) * 1000} rx={30 + random('mr' + i) * 60} ry={8 + random('mr' + i) * 14} fill="#3a2f22" opacity={0.25} />)}
  </svg>
);

/** Front-ish view of Bartram's goal (left of frame in wides; behind him in medium shots). */
const Goal: React.FC<{x: number; y: number; s: number; o?: number}> = ({x, y, s, o = 1}) => {
  const w = 520 * s, h = 230 * s, d = 120 * s;
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      <path d={`M${x} ${y - h} L${x + d} ${y - h - d * 0.35} L${x + d + w} ${y - h - d * 0.35} L${x + w} ${y - h} Z`} fill="#000" opacity={0.08} />
      {new Array(14).fill(0).map((_, i) => <line key={i} x1={x + (w * i) / 13} y1={y - h} x2={x + d + (w * i) / 13} y2={y - d * 0.35} stroke="#fff" strokeWidth={2} opacity={0.35} />)}
      {new Array(7).fill(0).map((_, i) => <line key={'h' + i} x1={x + d} y1={y - h - d * 0.35 + ((h) * i) / 6} x2={x + d + w} y2={y - h - d * 0.35 + (h * i) / 6} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
      <rect x={x - 8 * s} y={y - h} width={16 * s} height={h} fill="#f6f6f2" />
      <rect x={x + w - 8 * s} y={y - h} width={16 * s} height={h} fill="#f6f6f2" />
      <rect x={x - 8 * s} y={y - h - 8 * s} width={w + 16 * s} height={16 * s} fill="#f6f6f2" />
      <rect x={x - 200} y={y - 4} width={w + 400} height={8} fill="#f1f1ea" opacity={0.7} />
    </svg>
  );
};

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.62)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color?: string; inF: number; f: number; size?: number}> = ({text, x, y, color = C.gold, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000, 0 0 4px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Recon: React.FC = () => <div style={{position: 'absolute', right: 150, top: 120, fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px #000'}}>RECONSTRUCTION</div>;
const Quote: React.FC<{lines: string; who: string; f: number; inF: number; y: number; size?: number}> = ({lines, who, f, inF, y, size = 74}) => {
  const n = lines.length, shown = Math.floor(lerp(f, [inF, inF + 26], [0, n], (q) => q));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, background: C.paper, padding: '30px 44px 26px', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', rotate: '-1.5deg', opacity: lerp(f, [inF - 6, inF], [0, 1]), translate: `0px ${lerp(f, [inF - 6, inF + 4], [80, 0])}px`}}>
      <div style={{fontFamily: 'Bebas', fontSize: size, color: C.ink, lineHeight: 1.02}}><span style={{color: C.gold}}>“</span>{lines.slice(0, shown)}<span style={{opacity: shown < n ? 1 : 0}}>|</span></div>
      <div style={{fontFamily: 'Oswald', fontSize: 32, letterSpacing: 4, color: '#555', marginTop: 12}}>{who}</div>
    </div>
  );
};
/** Hand-operated 1930s scoreboard (generic): CHELSEA 1 – 1 CHARLTON. */
const Board: React.FC<{f: number; y?: number; sub?: string}> = ({f, y = 200, sub}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center'}}>
    <div style={{background: 'rgba(22,18,12,0.92)', border: `4px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 96, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, color: '#fff'}}>
        <span>CHELSEA</span><span style={{color: C.gold}}>1–1</span><span>CHARLTON</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: C.gold, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);

/* ---------- Bartram on his line (the frame-0 picture, reused for the loop) ---------- */
const KeeperShot: React.FC<{f: number; d: number; leavers?: number; still?: boolean}> = ({f, d, leavers = 1, still = false}) => {
  const ff = still ? 0 : f;
  const crouch = mixPose(poses.stand(ff), poses.bend(1), 0.42 + Math.sin(ff / 14) * 0.03);
  return (
    <Cam d={d} from={1.0} to={still ? 1.0 : 1.06} origin="40% 55%">
      <Ground f={ff} stand={0.25} horizon={980} />
      <Fog f={ff + 200} density={0.7} seed="far" drift={0.6} y0={700} y1={1100} n={10} size={600} />
      {/* players walking away into the fog (they fade as they go) */}
      {leavers > 0 && [0, 1, 2, 3].map((k) => {
        const t = lerp(ff, [0, 60], [0, 1], (q) => q);
        const op = lerp(ff, [10 + k * 4, 50 + k * 4], [0.75, 0]) * leavers;
        return op > 0.01 ? <div key={k} style={{position: 'absolute', inset: 0, opacity: op}}><Figure x={700 + k * 90 + t * 120} y={1010 - k * 8} s={0.55} dir={1} pose={poses.walk(ff + k * 9)} outfit={k % 2 ? CHE : CHA} look={MATES[k % 3]} ambient={0.6} /></div> : null;
      })}
      <Veil o={0.25} />
      <Goal x={-120} y={1530} s={1.5} />
      <KeyLight cx={430} cy={1080} r={620} color="255,246,220" strength={0.35} />
      <Figure x={430} y={1830} s={2.75} dir={1} pose={crouch} outfit={GK} look={BAR} face={{expression: 'determined', gaze: [0.7, 0]}} ambient={0.9} glow={GLOW} />
      <Fog f={ff} density={0.55} seed="near" drift={2.2} y0={1100} y1={1900} n={8} size={520} />
    </Cam>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nb = Math.round(wf('hook', 'nobody')) - 3, ba = wf('hook', 'bartram');
  const close = f >= nb;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!close && <Hit f={f} at={0} amp={8} zoom={0.04}><KeeperShot f={f} d={d} /></Hit>}
      {close && (
        <Hit f={f} at={nb} amp={7} zoom={0.03}>
          <Cam d={d} from={1.0} to={1.05} origin="50% 45%">
            <Ground f={f} stand={0.2} horizon={1300} />
            <Veil o={0.35} />
            <KeyLight cx={500} cy={840} r={600} color="255,246,220" strength={0.4} />
            <Face x={500} y={860} size={640} expression="determined" gaze={[0.75, 0.05]} hair="short" skin={BAR.skin} hairColor={BAR.hairColor} rim="#fff3d0" shirt={GK.top} />
            <Fog f={f + 90} density={0.6} seed="cl" drift={2.6} y0={500} y1={1500} n={7} size={480} />
          </Cam>
        </Hit>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />
      <HookTitle words={['MATCH', 'OVER.']} f={f} at={0} y={230} size={190} accentWords={[1]} accent={C.gold} font="Bebas" />
      {close && <Label text="SAM BARTRAM · CHARLTON GOALKEEPER" x={70} y={1430} inF={ba - 4} f={f} size={46} />}
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/** Crane up from the keeper: the whole pitch is empty. Gold ring on the only man left. */
const Alone: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = wf('alone', 'alone'), em = wf('alone', 'empty');
  const up = lerp(f, [0, al + 6], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(up, [0, 1], [2.3, 1], (q) => q)), transformOrigin: '18% 66%'}}>
        <Ground f={f} stand={0.18} horizon={640} />
        {/* pitch markings: halfway line + centre circle fading into fog */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M120 1640 L960 1640" stroke="#eef0e8" strokeWidth={6} opacity={0.5} />
          <path d="M60 1640 L360 700" stroke="#eef0e8" strokeWidth={5} opacity={0.45} />
          <ellipse cx={760} cy={900} rx={190} ry={60} fill="none" stroke="#eef0e8" strokeWidth={5} opacity={0.3} />
          <path d="M120 900 L1060 900" stroke="#eef0e8" strokeWidth={5} opacity={0.3} />
          <path d="M120 1640 L120 1380 L420 1380 L470 1640" fill="none" stroke="#eef0e8" strokeWidth={5} opacity={0.45} />
        </svg>
        <Goal x={20} y={1600} s={0.55} />
        <Figure x={180} y={1610} s={0.75} dir={1} pose={mixPose(poses.stand(f), poses.bend(1), 0.4)} outfit={GK} look={BAR} face={{expression: 'determined', gaze: [0.7, 0]}} ambient={0.9} glow={GLOW} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={190} cy={1500} r={lerp(f, [al - 4, al + 8], [260, 150])} fill="none" stroke={C.gold} strokeWidth={8} opacity={lerp(f, [al - 4, al + 2], [0, 1])} style={{filter: `drop-shadow(0 0 16px ${C.gold})`}} />
        </svg>
        <Fog f={f} density={lerp(f, [0, d], [0.5, 0.8])} seed="wide" drift={1.4} y0={500} y1={1700} n={16} size={420} />
        <Veil o={0.2} />
      </div>
      <Stamp text="EMPTY PITCH" x={500} y={1160} inF={em - 2} f={f} color="#fff" size={110} rot={-3} box />
      <Recon />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** Back at 1–1 (label only): the crowd ghosts out as a fog bank rolls across from the right. */
const FogIn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = wf('fog', 'fog'), one = wf('fog', 'one');
  const roll = lerp(f, [fo - 10, d], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.05} to={1.0} origin="50% 50%">
        <Ground f={f} stand={lerp(roll, [0, 1], [0.8, 0.1])} horizon={860} />
        {/* play in the far half before the fog closes */}
        {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{position: 'absolute', inset: 0, opacity: lerp(roll, [0, 0.8], [1, 0.05])}}><Figure x={420 + k * 105 + Math.sin(f / 9 + k) * 30} y={1120 + (k % 2) * 60} s={0.62} dir={k % 2 ? -1 : 1} pose={poses.run(f / 3 + k * 2, 0.8)} outfit={k % 2 ? CHE : CHA} look={MATES[k % 3]} ambient={0.75} /></div>)}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(roll, [0, 0.8], [1, 0.1])}}><circle cx={640 + Math.sin(f / 7) * 60} cy={1190} r={13} fill="#7a4a24" /></svg>
        <div style={{position: 'absolute', top: 0, bottom: 0, width: 1700, left: lerp(roll, [0, 1], [1100, -400]), background: 'linear-gradient(90deg, rgba(226,230,229,0) 0%, rgba(226,230,229,0.85) 30%, rgba(226,230,229,0.95) 100%)'}} />
        <Fog f={f * 2} density={0.9} seed="bank" drift={-3} y0={600} y1={1500} n={14} size={500} />
      </Cam>
      <Board f={f} y={210} sub="61' · STAMFORD BRIDGE" />
      <Label text="25 DEC 1937" x={70} y={470} color="#fff" inF={-4} f={f} size={54} />
      <Stamp text="FOG" x={360} y={860} inF={fo - 2} f={f} color={C.ink} size={220} rot={-2} />
      <Recon />
      <Vignette strength={0.25} />
    </AbsoluteFill>
  );
};

/** Split screen (signature): top, the referee calls it off and 21 players walk off; bottom, Bartram still crouched, staring into white. */
const Whistle: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ca = wf('whistle', 'calls'), tw = wf("whistle", "twentyone"), sees = wf('whistle', 'see');
  const split = f >= tw - 6;
  const walk = lerp(f, [tw - 6, d], [0, 1], (q) => q);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!split && (
        <Hit f={f} at={ca} amp={9} zoom={0.04}>
          <Cam d={d} from={1.0} to={1.05} origin="50% 60%">
            <Ground f={f} stand={0.1} horizon={900} />
            <Veil o={0.4} />
            <KeyLight cx={540} cy={1100} r={600} color="255,250,235" strength={0.3} />
            <Figure x={560} y={1820} s={2.5} dir={-1} pose={poses.armsUp(lerp(f, [ca - 4, ca + 6], [0, 1]) > 0.5 ? f : 0)} outfit={REF} look={{skin: '#eec09c', hair: 'buzz', hairColor: '#2a2a2a', rim: '#fff3d0', beard: 'stubble'}} face={{expression: 'determined', gaze: [-0.4, 0], talk: f > ca ? 0.5 : 0}} ambient={0.9} glow={GLOW} />
            <Fog f={f} density={0.6} seed="rf" drift={2} y0={900} y1={1900} n={7} />
          </Cam>
          <Stamp text="ABANDONED" x={170} y={330} inF={ca + 2} f={f} color={C.red} size={150} rot={-4} box />
        </Hit>
      )}
      {split && (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 960, overflow: 'hidden'}}>
            <Ground f={f} stand={0.1} horizon={520} />
            {[...Array(7)].map((_, k) => <div key={k} style={{position: 'absolute', inset: 0, opacity: lerp(walk, [0.25 + k * 0.06, 0.95], [1, 0.0])}}><Figure x={180 + k * 120 + walk * 260} y={800 - walk * 140 + (k % 2) * 40} s={1.0 - walk * 0.35} dir={1} pose={poses.walk(f + k * 7)} outfit={k % 2 ? CHE : CHA} look={MATES[k % 3]} ambient={0.75} /></div>)}
            <Fog f={f} density={0.45} seed="top" drift={1.6} y0={300} y1={960} n={8} size={360} />
            <Veil o={0.12} />
            <Label text="21 PLAYERS WALK OFF" x={60} y={70} color="#fff" inF={tw - 6} f={f} size={58} />
          </div>
          <div style={{position: 'absolute', left: 0, top: 960, width: W, height: 960, overflow: 'hidden'}}>
            <Cam d={d} from={1.08} to={1.0} origin="40% 40%">
              <AbsoluteFill style={{background: 'linear-gradient(180deg, #c7cdcc, #9aa39c)'}} />
              <KeyLight cx={420} cy={420} r={480} color="255,246,220" strength={0.4} />
              <Face x={420} y={430} size={560} expression="determined" to="worry" t={lerp(f, [sees - 6, sees + 12], [0, 0.45])} gaze={[0.8, 0]} yaw={0.15} hair="short" skin={BAR.skin} hairColor={BAR.hairColor} rim="#fff3d0" shirt={GK.top} />
              <Fog f={f + 60} density={0.85} seed="bot" drift={2.4} y0={100} y1={900} n={8} size={380} />
            </Cam>
            <Stamp text="STILL IN GOAL" x={440} y={700} inF={sees - 4} f={f} color={C.gold} size={96} rot={-3} box />
          </div>
          <div style={{position: 'absolute', left: 0, top: 955, width: W, height: 10, background: C.gold, boxShadow: `0 0 30px ${C.gold}`}} />
        </>
      )}
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** His own words: he thinks Charlton are pressing. Bartram on his toes, a quote card types in. */
const OnTop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const at = wf('ontop', 'attacking'), wo = wf('ontop', 'words');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.07} origin="45% 40%">
        <Ground f={f} stand={0.15} horizon={1100} />
        <Veil o={0.35} />
        <KeyLight cx={480} cy={720} r={560} color="255,246,220" strength={0.42} />
        <Face x={480} y={700} size={600} expression="determined" to="joy" t={lerp(f, [at - 4, at + 12], [0, 0.55])} gaze={[0.85, -0.05]} hair="short" skin={BAR.skin} hairColor={BAR.hairColor} rim="#fff3d0" shirt={GK.top} />
        {/* what he imagines: red shirts pressing far away in the fog (ghosted) */}
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [at - 6, at + 6], [0, 0.42])}}>
          {[0, 1, 2].map((k) => <Figure key={k} x={830 + k * 70} y={560 + k * 30} s={0.42} dir={1} pose={poses.run(f / 3 + k * 3, 0.9)} outfit={CHA} look={MATES[k]} ambient={0.8} />)}
        </div>
        <Fog f={f} density={0.6} seed="ot" drift={2} y0={300} y1={1400} n={8} />
      </Cam>
      <Label text="HE THINKS CHARLTON ARE ATTACKING" x={60} y={180} color="#fff" inF={at - 10} f={f} size={48} />
      <Quote lines="WE WERE ON TOP AT THIS TIME." who="SAM BARTRAM · AUTOBIOGRAPHY" f={f} inF={wo + 4} y={1120} size={86} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/** He waits: time-lapse. Same framing three times, fog thickening each jump, his stance shifting. */
const Wait: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const w2 = wf('wait', 'waits', 1), st = wf('wait', 'staring');
  const step = f < w2 - 2 ? 0 : f < st - 2 ? 1 : 2;
  const pose = [mixPose(poses.stand(f), poses.bend(1), 0.42), poses.stand(f), mixPose(poses.stand(f), poses.bend(1), 0.25)][step];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Hit f={f} at={step === 1 ? w2 - 2 : st - 2} amp={4} zoom={0.02}>
        <Cam d={d} from={1.0} to={1.12} origin="35% 60%">
          <Ground f={f} stand={0.1} horizon={1000} />
          <Goal x={-60} y={1500} s={1.15} o={lerp(step, [0, 2], [1, 0.55])} />
          <Figure x={380 + step * 40} y={1640} s={2.0} dir={1} pose={pose} outfit={GK} look={BAR} face={{expression: step === 2 ? 'worry' : 'calm', gaze: [0.85, 0], blink: true}} ambient={0.85} glow={GLOW} />
          <Fog f={f + step * 300} density={0.6 + step * 0.15} seed={'w' + step} drift={1.8} y0={500} y1={1900} n={12} />
          <Veil o={0.2 + step * 0.17} />
        </Cam>
      </Hit>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={900} cy={300} r={90} fill="rgba(20,16,10,0.75)" stroke={C.gold} strokeWidth={6} />
        <line x1={900} y1={300} x2={900 + Math.sin((f / d) * Math.PI * 2 * 1.5) * 70} y2={300 - Math.cos((f / d) * Math.PI * 2 * 1.5) * 70} stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
        <circle cx={900} cy={300} r={8} fill={C.gold} />
      </svg>
      <Label text={['WAITING', 'STILL WAITING', 'STARING INTO THE WHITE'][step]} x={70} y={190} color="#fff" inF={[0, w2 - 2, st - 2][step]} f={f} size={58} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** A figure walks out of the fog: a policeman's silhouette sharpens; Bartram's head turns. */
const Helmet: React.FC<{x: number; y: number; size: number}> = ({x, y, size}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <path d={`M${x - size * 0.36} ${y - size * 0.3} Q${x - size * 0.38} ${y - size * 0.95} ${x} ${y - size * 1.02} Q${x + size * 0.38} ${y - size * 0.95} ${x + size * 0.36} ${y - size * 0.3} Z`} fill="#121a30" />
    <rect x={x - size * 0.42} y={y - size * 0.34} width={size * 0.84} height={size * 0.07} rx={size * 0.03} fill="#0c1224" />
    <circle cx={x} cy={y - size * 1.03} r={size * 0.04} fill="#2a3350" />
    <path d={`M${x - size * 0.09} ${y - size * 0.62} L${x} ${y - size * 0.74} L${x + size * 0.09} ${y - size * 0.62} L${x} ${y - size * 0.5} Z`} fill="#c9b27a" opacity={0.85} />
  </svg>
);
const Figure2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('figure', 'figure'), po = wf('figure', 'policeman');
  const near = lerp(f, [fi - 8, po + 6], [0, 1], inOut);
  const ps = lerp(near, [0, 1], [0.7, 2.3]);
  const turn = f >= po - 2;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!turn && (
        <Cam d={d} from={1.0} to={1.04}>
          <Ground f={f} stand={0.05} horizon={900} />
          <Veil o={0.45} />
          <div style={{position: 'absolute', inset: 0, opacity: lerp(near, [0, 0.6], [0.15, 1]), filter: `blur(${lerp(near, [0, 1], [10, 0])}px)`}}>
            <Figure x={640} y={1100 + near * 700} s={ps} dir={-1} pose={poses.walk(f)} outfit={COP} look={PC} face={{expression: 'calm', gaze: [-0.5, 0]}} ambient={0.45 + near * 0.45} />
            <Helmet x={640 - ps * 6} y={1100 + near * 700 - ps * 441 + ps * 22} size={ps * 112} />
          </div>
          <Fog f={f} density={0.75} seed="fg2" drift={1.4} y0={600} y1={1900} n={12} />
        </Cam>
      )}
      {turn && (
        <Hit f={f} at={po - 2} amp={8} zoom={0.04}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #c3c9c8, #98a09a)'}} />
          <KeyLight cx={540} cy={860} r={600} color="255,246,220" strength={0.4} />
          <Face x={540} y={880} size={640} expression="calm" to="shock" t={lerp(f, [po, po + 10], [0, 0.6])} gaze={[0.9, 0]} yaw={0.35} hair="short" skin={BAR.skin} hairColor={BAR.hairColor} rim="#fff3d0" shirt={GK.top} />
          <Fog f={f + 40} density={0.55} seed="tn" drift={2.4} y0={500} y1={1500} n={6} />
        </Hit>
      )}
      {turn && <Stamp text="A POLICEMAN" x={300} y={300} inF={po - 2} f={f} color={C.gold} size={120} rot={-3} box />}
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/** The payoff: the policeman's line types out verbatim; Bartram's face falls. 15 MIN AGO counter. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const qu = wf('payoff', 'quarter'), em = wf('payoff', 'empty');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 960, overflow: 'hidden'}}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #b9c0bf, #8d968f)'}} />
        <KeyLight cx={540} cy={420} r={480} color="255,246,220" strength={0.35} />
        <Face x={540} y={420} size={430} expression="determined" to="calm" t={0.4} talk={f < em + 10 ? 0.6 : 0} gaze={[-0.6, 0.05]} hair="short" skin="#e2b08a" hairColor="#3a2a1a" rim="#fff3d0" shirt={COP.top} beard="beard" />
        <Helmet x={540} y={420 - 430 * 0.02} size={430 * 0.86} />
        <Fog f={f} density={0.5} seed="pt" drift={2} y0={300} y1={960} n={6} size={360} />
        <Label text="POLICEMAN" x={60} y={80} color="#fff" inF={-6} f={f} size={50} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 960, width: W, height: 960, overflow: 'hidden'}}>
        <Hit f={f} at={em} amp={10} zoom={0.04}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #c7cdcc, #9aa39c)'}} />
          <KeyLight cx={540} cy={460} r={480} color="255,246,220" strength={0.38} />
          <Face x={540} y={470} size={540} expression="shock" to="sad" t={lerp(f, [em - 4, em + 16], [0, 0.7])} gaze={[0.4, 0]} hair="short" skin={BAR.skin} hairColor={BAR.hairColor} rim="#fff3d0" shirt={GK.top} />
        </Hit>
      </div>
      <div style={{position: 'absolute', left: 0, top: 955, width: W, height: 10, background: C.gold, boxShadow: `0 0 30px ${C.gold}`}} />
      <Quote lines="THE GAME WAS STOPPED A QUARTER OF AN HOUR AGO. THE FIELD'S COMPLETELY EMPTY." who="THE POLICEMAN · AS BARTRAM RECALLED IT" f={f} inF={4} y={680} size={56} />
      <Stamp text="15 MIN AGO" x={50} y={1060} inF={qu} f={f} color={C.red} size={84} rot={-4} box />
      <Flash f={f} at={em} peak={0.35} color="#fff" />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/** Dressing room: warm light, steam; teammates in civvies, laughing; Bartram in the doorway, muddy, in green. */
const Bath: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ba = wf('bath', 'bath'), co = wf('bath', 'convulsed');
  const laugh = f >= co - 4;
  return (
    <AbsoluteFill style={{background: '#2a1d12'}}>
      <Cam d={d} from={1.0} to={1.08} origin="50% 55%" x={[0, -40]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #d9a35a 0%, #7a4b24 45%, #241609 85%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[...Array(9)].map((_, i) => <rect key={i} x={i * 125 - 20} y={300} width={6} height={900} fill="#3a2614" opacity={0.6} />)}
          {[...Array(9)].map((_, i) => <circle key={'p' + i} cx={i * 125 + 40} cy={560} r={14} fill="#c69a5a" />)}
          <rect x={0} y={1180} width={W} height={60} fill="#5a3a1c" />
          <rect x={560} y={1340} width={460} height={190} rx={40} fill="#e8e2d6" />
          <rect x={590} y={1340} width={400} height={40} rx={18} fill="#9fc1c9" opacity={0.8} />
        </svg>
        {[0, 1, 2].map((k) => (
          <Figure key={k} x={240 + k * 250} y={1560 - (k === 1 ? 30 : 0)} s={1.35} dir={k === 2 ? -1 : 1} pose={laugh ? mixPose(poses.stand(f), poses.bend(1), 0.25 + Math.abs(Math.sin(f / 4 + k)) * 0.15) : poses.stand(f + k * 9)} outfit={CIV[k]} look={MATES[k]} face={{expression: laugh ? 'joy' : 'calm', gaze: [k === 2 ? -0.3 : 0.3, 0], talk: laugh ? 0.8 : 0}} ambient={1} glow="rgba(255,200,120,0.35)" />
        ))}
        <Particles n={40} color="#fff6e8" seed="steam" speed={0.8} size={[18, 40]} dir={[0.1, -1]} area={[560, 900, 460, 500]} blur={14} opacity={0.4} />
      </Cam>
      <Label text="DRESSING ROOM" x={70} y={190} color={C.gold} inF={-4} f={f} size={58} />
      <Quote lines="ALREADY OUT OF THE BATH AND IN THEIR CIVVIES, WERE CONVULSED WITH LAUGHTER." who="SAM BARTRAM · AUTOBIOGRAPHY" f={f} inF={ba - 6} y={290} size={52} />
      <Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

/** Legacy: 623 games counter, then the bronze statue outside The Valley (generic stand, no crest). */
const Legacy: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const six = wf("legacy", "six"), to = wf('legacy', 'today'), st = wf('legacy', 'statue'), va = wf('legacy', 'valley');
  const statue = f >= to - 4;
  const n = Math.round(lerp(f, [six - 6, six + 18], [0, 623]));
  return (
    <AbsoluteFill style={{background: '#0d0b08'}}>
      {!statue && (
        <>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2c12 0%, #0d0b08 72%)'}} />
          <Particles n={50} color={C.gold} seed="gm" speed={1.2} size={[3, 7]} dir={[0, -1]} area={[0, 300, W, 1300]} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: 'Bebas', fontSize: 330, color: C.gold, textShadow: '0 0 50px rgba(212,160,23,0.6)', lineHeight: 1}}>{n}</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 980, textAlign: 'center', fontFamily: 'Oswald', fontSize: 58, letterSpacing: 8, color: '#fff'}}>GAMES FOR CHARLTON · 1934–1956</div>
        </>
      )}
      {statue && (
        <Hit f={f} at={to - 4} amp={6} zoom={0.03}>
          <Cam d={d} from={1.12} to={1.0} origin="50% 40%" y={[0, 0]}>
            <AbsoluteFill style={{background: 'linear-gradient(180deg, #8fa0b4 0%, #c9c2b0 60%, #6a6458 100%)'}} />
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <rect x={0} y={420} width={W} height={760} fill="#6e6a64" />
              {[...Array(12)].map((_, i) => <rect key={i} x={i * 92} y={420} width={60} height={760} fill="#5e5a54" />)}
              <rect x={0} y={400} width={W} height={34} fill="#3a3632" />
              <rect x={0} y={1180} width={W} height={740} fill="#8a857a" />
              <rect x={330} y={1240} width={420} height={330} fill="#4c463e" />
              <rect x={310} y={1220} width={460} height={40} fill="#5c564c" />
            </svg>
            <div style={{position: 'absolute', inset: 0, filter: 'sepia(1) saturate(2.4) hue-rotate(-14deg) brightness(0.72) contrast(1.15)'}}>
              <Figure x={540} y={1240} s={1.85} dir={1} pose={mixPose(poses.stand(0), poses.bend(1), 0.38)} outfit={{...GK, top: '#888', bottom: '#888', socks: '#888'}} look={{skin: '#999', hair: 'short', hairColor: '#777'}} face={{expression: 'determined', gaze: [0.7, 0], blink: false}} ambient={1} />
            </div>
            <div style={{position: 'absolute', left: 330, width: 420, top: 1330, textAlign: 'center', fontFamily: 'Bebas', fontSize: 80, color: '#d8c79a', letterSpacing: 4, lineHeight: 1}}>SAM BARTRAM</div>
          </Cam>
        </Hit>
      )}
      {statue && <Label text="OUTSIDE THE VALLEY" x={70} y={190} color={C.gold} inF={va - 4} f={f} size={64} />}
      {statue && <Label text="STATUE" x={70} y={270} color="#fff" inF={st - 2} f={f} size={48} />}
      <Vignette strength={0.36} />
    </AbsoluteFill>
  );
};

/** Loop: the bronze dissolves into the man in the fog again: frame 0. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <KeeperShot f={f} d={d} leavers={0} still />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 32%)'}} />
      <Label text="THE KEEPER WHO NEVER LEFT" x={70} y={240} color={C.gold} inF={2} f={f} size={64} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'one-all.': '1–1.', 'twenty-one': '21', 'six': '600', 'hundred': ''};
export const BartVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, alone: Alone, fog: FogIn, whistle: Whistle, ontop: OnTop, wait: Wait, figure: Figure2, payoff: Payoff, bath: Bath, legacy: Legacy, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['over', 'nobody', 'bartram', 'alone', 'empty', 'fog', 'off', 'attacking', 'waits', 'policeman', 'stopped', 'quarter', 'laughter', 'statue', 'never']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const bartFrames = Math.ceil((timing.duration + 0.5) * FPS);
