import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, SpeedLines} from './v5/fx';
import T from '../public/audio/Ole_scenes.json';

/* ---------- Ole Gunnar Solskjær: United agreed Tottenham's £5.5m bid (1998), he said no → Ferguson asked him to stay →
 the bench → Forest 1–8 United (6 Feb 1999), four off the bench → Champions League final, Barcelona (26 May 1999):
 Bayern 1–0 after 90 → Beckham corner, Sheringham 1–1 → another corner, Sheringham on, Solskjær 2–1 → the treble.
 Reconstruction. Generic faces only, no likenesses, no crests, no real kit designs, no shirt numbers
 (United = plain red top, Forest = plain white top, Bayern = plain grey). The fax shows no real signatures (scribble lines).
 Key colour: rose-magenta floodlight haze + gold (Greaves copper, Fowler violet, Boxing Day blue, Shearer red, Rattín yellow/red,
 Bartram silver, Henry emerald, Lampard amber, Panenka teal, Wenger crimson).
 Owner test (19 Dec): object → decision before chronology. The fax with £5.5M AGREED (object) + his face on frame 0;
 the decision ("he said no") at 3.4 s; the first date only at 15 s (6 FEB 1999). */
const timing = T as unknown as Timing;
const C = {gold: '#d4a017', gold2: '#ffd27a', rose: '#ff5fa2', rose2: '#ffa8cf', cream: '#f4ecd8', red: '#d8262b', night: '#0c070c', grey: '#9aa0a8'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const UTD = {kind: 'kit' as const, top: '#c8202a', trim: '#f4ecd8', bottom: '#f4ecd8', socks: '#111', shoes: '#111'};
const TRACK = {kind: 'shirt' as const, top: '#1c1c24', trim: '#c8202a', bottom: '#1c1c24', shoes: '#111'};
const FOR = {kind: 'kit' as const, top: '#e8e4dc', trim: '#c8202a', bottom: '#e8e4dc', socks: '#e8e4dc', shoes: '#111'};
const BAY = {kind: 'kit' as const, top: '#7a828c', trim: '#c8202a', bottom: '#7a828c', socks: '#7a828c', shoes: '#111'};
const SUIT = {kind: 'shirt' as const, top: '#22222a', trim: '#e8e2d6', bottom: '#1c1c22', shoes: '#111'};
const COAT = {kind: 'shirt' as const, top: '#2c2a30', trim: '#8a8a90', bottom: '#202024', shoes: '#111'};
const OLE = {skin: '#f3cfb0', hair: 'short' as const, hairColor: '#4a3220', rim: '#ffa8cf'};
const FERG = {skin: '#e8b898', hair: 'short' as const, hairColor: '#c8c4c0', rim: '#ffd27a'};
const SHER = {skin: '#eebf98', hair: 'buzz' as const, hairColor: '#6a5040', rim: '#ffd27a'};
const BEX = {skin: '#f0c6a2', hair: 'swept' as const, hairColor: '#c8a060', rim: '#ffd27a'};
const OPP = {skin: '#e8b890', hair: 'short' as const, hairColor: '#2a1c10', rim: '#c8d0ff'};
const GLOW = 'rgba(255,120,190,0.42)';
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

/* ---------- sets ---------- */
/** Floodlit night ground: rose haze, four pylons, tiered crowd with flash bulbs, striped pitch. big = a huge bowl (Barcelona). */
const Flood: React.FC<{f: number; horizon?: number; big?: boolean; crowd?: number}> = ({f, horizon = 900, big = false, crowd = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a060c" /><stop offset="70%" stopColor="#3a1630" /><stop offset="100%" stopColor="#6a2a50" /></linearGradient>
      <linearGradient id="fpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3f7a3a" /><stop offset="100%" stopColor="#16301a" /></linearGradient>
      <radialGradient id="flamp"><stop offset="0%" stopColor="rgba(255,250,240,1)" /><stop offset="35%" stopColor="rgba(255,190,230,0.55)" /><stop offset="100%" stopColor="rgba(255,120,190,0)" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#fsky)" />
    {[90, 990].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={horizon - (big ? 700 : 560)} r={260} fill="url(#flamp)" opacity={0.85} />
        <rect x={x - 60} y={horizon - (big ? 740 : 600)} width={120} height={70} fill="#fff6ee" opacity={0.95} />
      </g>
    ))}
    {big && <path d={`M-40 ${horizon - 640} Q540 ${horizon - 760} 1120 ${horizon - 640} L1120 ${horizon} L-40 ${horizon} Z`} fill="#1e1018" />}
    <path d={`M0 ${horizon - (big ? 600 : 300)} L1080 ${horizon - (big ? 600 : 300)} L1080 ${horizon} L0 ${horizon} Z`} fill="#24121e" opacity={big ? 0.6 : 1} />
    {new Array(Math.round((big ? 560 : 260) * crowd)).fill(0).map((_, i) => (
      <circle key={i} cx={(i * 29) % 1080 + random('fx' + i) * 20} cy={horizon - (big ? 582 : 282) + Math.floor(i / 37) * 38 + random('fy' + i) * 8 + Math.sin(f / 5 + i) * 1.8} r={7} fill={['#3a2030', '#c8202a', '#e8e2d6', '#4a3040', '#7a828c'][i % 5]} opacity={0.75} />
    ))}
    {new Array(16).fill(0).map((_, i) => <circle key={'b' + i} cx={random('bx' + i) * 1080} cy={horizon - 40 - random('by' + i) * (big ? 560 : 260)} r={5} fill="#fff" opacity={Math.max(0, Math.sin(f / 3 + i * 7)) > 0.97 ? 0.95 : 0} />)}
    <path d={`M-400 ${horizon} L1480 ${horizon} L1080 1920 L0 1920 Z`} fill="url(#fpitch)" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${-400 + i * 270} ${horizon} L${-900 + i * 420} 1920`} stroke="#a8d090" strokeWidth={80} opacity={0.07} />)}
    <path d={`M-200 ${horizon + 60} L1280 ${horizon + 60}`} stroke="#f4ecd8" strokeWidth={5} opacity={0.6} />
  </svg>
);
/** Club office at night: wood panelling, desk lamp, window with distant floodlight. */
const Office: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id="olamp" cx="0.35" cy="0.6"><stop offset="0%" stopColor="#ffd7a0" /><stop offset="100%" stopColor="#1a0e10" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#olamp)" />
    {new Array(9).fill(0).map((_, i) => <rect key={i} x={i * 130 - 20} y={0} width={6} height={1300} fill="#2a1410" opacity={0.35} />)}
    <rect x={640} y={220} width={340} height={440} fill="#2a1030" />
    <circle cx={860} cy={330} r={70} fill="#ffb8dc" opacity={0.35 + 0.05 * Math.sin(f / 7)} />
    <rect x={640} y={220} width={340} height={440} fill="none" stroke="#4a2a1a" strokeWidth={18} />
    <rect x={-20} y={1300} width={1120} height={40} fill="#6a3a22" /><rect x={-20} y={1340} width={1120} height={600} fill="#2a160e" />
  </svg>
);
/** The fax: header, fee, two scribbled signatures (no real signatures), AGREED. */
const Fax: React.FC<{x: number; y: number; w?: number; rot?: number; s?: number; sig?: number; agreed?: number; fee?: string; o?: number; strike?: number}> = ({x, y, w = 640, rot = 0, s = 1, sig = 1, agreed = 1, fee = '£5.5M', o = 1, strike = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, rotate: `${rot}deg`, scale: String(s), transformOrigin: '50% 0%', background: '#f3eee2', boxShadow: '0 24px 60px rgba(0,0,0,0.65), 0 0 80px rgba(255,140,200,0.25)', padding: '26px 34px 34px', opacity: o}}>
    <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#5a4a44', borderBottom: '3px dashed #8a7a70', paddingBottom: 10}}>FAX · TRANSFER · 1998</div>
    <div style={{fontFamily: 'Bebas', fontSize: 64, color: '#1a1214', letterSpacing: 4, marginTop: 14}}>TOTTENHAM BID</div>
    <div style={{fontFamily: 'Bebas', fontSize: 170, color: '#1a1214', lineHeight: 0.95, letterSpacing: 2}}>{fee}</div>
    <svg width={w - 68} height={110} style={{display: 'block', marginTop: 10}}>
      {[0, 1].map((k) => {
        const x0 = 20 + k * ((w - 68) / 2);
        const len = lerp(sig, [k * 0.5, k * 0.5 + 0.5], [0, 1]);
        return <g key={k}>
          <path d={`M${x0} 70 c20 -40 30 30 50 -10 s30 -30 40 10 s20 20 40 -20 s30 10 60 0`} stroke="#1a2a6a" strokeWidth={5} fill="none" strokeDasharray={300} strokeDashoffset={300 * (1 - len)} />
          <path d={`M${x0} 92 L${x0 + 210} 92`} stroke="#8a7a70" strokeWidth={3} />
        </g>;
      })}
    </svg>
    <div style={{position: 'absolute', right: 30, top: 150, fontFamily: 'Bebas', fontSize: 92, color: C.red, border: `7px solid ${C.red}`, padding: '4px 16px 0', rotate: '-9deg', opacity: agreed, scale: String(lerp(agreed, [0, 1], [1.5, 1]))}}>AGREED</div>
    {strike > 0 && <div style={{position: 'absolute', left: -20, top: '50%', height: 16, width: `${strike * 112}%`, background: C.rose, rotate: '-14deg', boxShadow: '0 0 20px rgba(255,95,162,0.8)'}} />}
  </div>
);
const Ball: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 30, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <ellipse cx={x} cy={y + r * 0.95} rx={r * 1.1} ry={r * 0.28} fill="#000" opacity={0.25} />
    <circle cx={x} cy={y} r={r} fill="#f4f2ec" stroke="#2a2a2a" strokeWidth={Math.max(2, r * 0.06)} />
    <path d={`M${x} ${y - r * 0.45} l${r * 0.42} ${r * 0.3} l${-r * 0.16} ${r * 0.5} l${-r * 0.52} 0 l${-r * 0.16} ${-r * 0.5} Z`} fill="#2a2a2a" />
  </svg>
);
const Board: React.FC<{l: string; ls: string; r: string; rs: string; y?: number; sub?: string; clock?: string; f: number; inF?: number; flip?: number; flipR?: number}> = ({l, ls, r, rs, y = 220, sub, clock, f, inF = 0, flip, flipR}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `0px ${lerp(f, [inF, inF + 10], [-40, 0])}px`}}>
    <div style={{background: 'rgba(12,7,12,0.94)', border: `5px solid ${C.gold}`, padding: '16px 30px 12px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: 84, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, color: '#fff', alignItems: 'center'}}>
        {clock && <span style={{fontFamily: 'Oswald', fontSize: 54, color: C.rose2, marginRight: 6}}>{clock}</span>}
        <span>{l}</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px', display: 'inline-block', scale: flip !== undefined ? String(lerp(f, [flip, flip + 3, flip + 9], [1, 1.35, 1])) : undefined}}>{ls}</span>
        <span style={{color: C.gold}}>–</span>
        <span style={{color: C.gold, background: '#000', padding: '0 14px', display: 'inline-block', scale: flipR !== undefined ? String(lerp(f, [flipR, flipR + 3, flipR + 9], [1, 1.35, 1])) : undefined}}>{rs}</span>
        <span>{r}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, color: C.gold, marginTop: 6}}>{sub}</div>}
    </div>
  </div>
);
/** Goal seen from behind the line at the top of frame; net bulges at `net`. */
const Goal: React.FC<{f: number; net: number; y?: number}> = ({f, net, y = 640}) => {
  const b = lerp(f, [net, net + 3, net + 16], [0, 1, 0.2]);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <g opacity={0.95}>
        {new Array(13).fill(0).map((_, i) => <path key={i} d={`M${240 + i * 50} ${y} Q${240 + i * 50 + b * 14 * Math.sin(i)} ${y + 100 - b * 40} ${240 + i * 50} ${y + 200}`} stroke="#fff" strokeWidth={2} opacity={0.35} />)}
        {new Array(5).fill(0).map((_, i) => <path key={'h' + i} d={`M240 ${y + 30 + i * 40} Q540 ${y + 30 + i * 40 - b * 50} 840 ${y + 30 + i * 40}`} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
        <rect x={220} y={y} width={20} height={210} fill="#fafafa" /><rect x={840} y={y} width={20} height={210} fill="#fafafa" /><rect x={220} y={y - 10} width={640} height={18} fill="#fafafa" />
      </g>
    </svg>
  );
};

/* ---------- 1. hook: the agreed fax + his face → wide: the fax machine prints, he stands over it ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cut = 30;
  const so = Math.round(wf('hook', 'sell')) - 2;
  return (
    <AbsoluteFill style={{background: '#2a1418'}}>
      {f < cut && (
        <Hit f={f} at={0} amp={9} zoom={0.04}>
          <Cam d={cut} from={1.0} to={1.05} origin="50% 45%">
            <Office f={f} />
            <KeyLight cx={540} cy={760} r={760} color="255,200,170" strength={0.55} />
            <Face x={540} y={760} size={640} expression="calm" to="worry" t={lerp(f, [4, cut], [0, 1])} gaze={[0, 0.8]} yaw={lerp(f, [0, cut], [-0.08, 0.08])} hair={OLE.hair} skin={OLE.skin} hairColor={OLE.hairColor} rim={OLE.rim} shirt={UTD.top} />
            <Fax x={190} y={lerp(f, [0, cut], [1150, 1120])} w={700} rot={lerp(f, [0, cut], [-4, -2])} />
          </Cam>
        </Hit>
      )}
      {f >= cut && (
        <Hit f={f} at={so} amp={7} zoom={0.04}>
          <Cam d={d - cut} from={1.08} to={1.0} origin="50% 60%">
            <Office f={f} />
            <KeyLight cx={420} cy={1200} r={700} color="255,200,170" strength={0.45} />
            {/* desk with the fax machine; paper curls out */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <rect x={120} y={1260} width={520} height={60} fill="#4a2a1a" />
              <rect x={200} y={1150} width={340} height={120} rx={14} fill="#d8d2c6" /><rect x={230} y={1170} width={120} height={40} fill="#3a5a4a" />
              <circle cx={470} cy={1190} r={10} fill={Math.sin(f) > 0 ? '#5aff8a' : '#2a6a3a'} />
            </svg>
            <div style={{position: 'absolute', left: 250, top: lerp(f, [cut, d], [1150, 820]), width: 240, height: lerp(f, [cut, d], [20, 340]), background: '#f3eee2', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', overflow: 'hidden'}}>
              <div style={{fontFamily: 'Bebas', fontSize: 70, color: '#1a1214', padding: '10px 16px', lineHeight: 1}}>£5.5M</div>
              <div style={{fontFamily: 'Bebas', fontSize: 44, color: C.red, padding: '0 16px'}}>AGREED</div>
            </div>
            <Figure x={800} y={1900} s={2.6} dir={-1} pose={mixPose(poses.stand(f), poses.slump(1), lerp(f, [cut, d], [0, 0.4]))} outfit={TRACK} look={OLE} face={{expression: 'worry', to: 'determined', t: lerp(f, [cut, d], [0, 1]), gaze: [-0.8, 0.5]}} ambient={0.85} glow={GLOW} />
          </Cam>
          <Flash f={f} at={cut} color="#ffe6f2" peak={0.2} dur={4} />
        </Hit>
      )}
      <TopShade />
      <HookTitle words={['UNITED', 'SAID', 'YES']} f={f} at={0} gap={4} y={200} size={180} accentWords={[2]} accent={C.rose2} font="Bebas" />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

/* ---------- 2. decision: close-up, he shakes his head; the fax is pushed back across the desk ---------- */
const Decision: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = Math.round(wf('decision', 'no')) - 1;
  const shakeY = f >= no - 6 ? Math.sin((f - no + 6) / 2.2) * 0.35 * lerp(f, [no - 6, no + 18], [1, 0]) : 0;
  return (
    <AbsoluteFill style={{background: '#1a0e10'}}>
      <Hit f={f} at={no} amp={12} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.06} origin="45% 45%">
          <Office f={f} />
          <KeyLight cx={460} cy={720} r={700} color="255,200,170" strength={0.55} />
          <Face x={460} y={700} size={660} expression="determined" gaze={[0.3, 0.1]} yaw={shakeY} hair={OLE.hair} skin={OLE.skin} hairColor={OLE.hairColor} rim={OLE.rim} shirt={TRACK.top} />
          <Fax x={lerp(f, [no - 4, no + 10], [420, 620])} y={1180} w={560} rot={lerp(f, [no - 4, no + 10], [-3, 8])} strike={lerp(f, [no, no + 6], [0, 1])} />
        </Cam>
        <Flash f={f} at={no} color="#ff5fa2" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text="HE SAID NO" x={70} y={180} inF={no} f={f} color={C.rose2} size={140} rot={-3} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 3. fax: the bid in detail, both signatures draw on, AGREED stamps ---------- */
const FaxScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = Math.round(wf('fax', 'five')) - 2, bo = Math.round(wf('fax', 'both')) - 2, ye = Math.round(wf('fax', 'yes')) - 1;
  const n = lerp(f, [fi, fi + 14], [0, 5.5]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #4a2030 0%, #0c070c 80%)'}}>
      <Hit f={f} at={ye} amp={10} zoom={0.05}>
        <Cam d={d} from={1.1} to={1.0} origin="50% 55%" rot={[-2, 0]}>
          <Fax x={110} y={560} w={860} s={1} sig={lerp(f, [bo, ye], [0, 1])} agreed={lerp(f, [ye, ye + 4], [0, 1])} fee={`£${n.toFixed(1)}M`} />
          {/* the two chairmen's pens (hands only) */}
          {[0, 1].map((k) => {
            const at = bo + k * 10;
            return <div key={k} style={{position: 'absolute', left: lerp(f, [at, at + 10], [260 + k * 380, 330 + k * 380]), top: lerp(f, [at - 6, at], [1500, 1210]), width: 26, height: 260, background: 'linear-gradient(#222, #555)', borderRadius: 10, rotate: '24deg', opacity: lerp(f, [at - 6, at, at + 12, at + 16], [0, 1, 1, 0]), boxShadow: '0 10px 20px rgba(0,0,0,0.5)'}} />;
          })}
        </Cam>
        <Flash f={f} at={ye} color="#fff1e0" peak={0.18} dur={4} />
      </Hit>
      <TopShade />
      <Label text="BOTH CHAIRMEN" x={70} y={190} color="#fff" inF={bo} f={f} size={64} out={ye - 2} />
      <Stamp text="YES · YES" x={70} y={180} inF={ye} f={f} color={C.gold2} size={130} rot={-2} box />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 4. ferguson: the manager's office, he leans in, asks him to stay ---------- */
const Ferguson: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = Math.round(wf('ferguson', 'alex')) - 2, ca = Math.round(wf('ferguson', 'called')) - 1, st = Math.round(wf('ferguson', 'stay')) - 2;
  const close = f >= st - 4;
  return (
    <AbsoluteFill style={{background: '#1a0e10'}}>
      {!close && (
        <Cam d={st} from={1.0} to={1.06} origin="50% 50%">
          <Office f={f} />
          <KeyLight cx={540} cy={1000} r={700} color="255,200,170" strength={0.45} />
          <Figure x={lerp(f, [0, ca + 10], [1200, 760])} y={1940} s={2.6} dir={-1} pose={f < ca + 10 ? poses.walk(f) : poses.point(lerp(f, [ca + 10, ca + 18], [0, 0.5]))} outfit={COAT} look={FERG} face={{expression: 'calm', gaze: [-0.8, 0.1], talk: f > ca ? 0.6 + 0.4 * Math.sin(f / 2) : 0}} ambient={0.9} glow={GLOWG} />
          <Figure x={300} y={1940} s={2.5} dir={1} pose={poses.stand(f)} outfit={TRACK} look={OLE} face={{expression: 'worry', gaze: [0.8, -0.1]}} ambient={0.85} glow={GLOW} />
        </Cam>
      )}
      {close && (
        <Hit f={f} at={st} amp={6} zoom={0.04}>
          <Cam d={d - st + 4} from={1.0} to={1.08} origin="60% 40%">
            <Office f={f} />
            <KeyLight cx={620} cy={700} r={700} color="255,210,160" strength={0.55} />
            <Face x={620} y={760} size={640} expression="determined" to="calm" t={lerp(f, [st, st + 20], [0, 1])} gaze={[-0.7, 0.1]} yaw={-0.3} hair={FERG.hair} skin={FERG.skin} hairColor={FERG.hairColor} rim={FERG.rim} shirt={COAT.top} talk={lerp(f, [st - 4, st, st + 10, st + 14], [0, 1, 1, 0])} />
          </Cam>
        </Hit>
      )}
      <TopShade />
      <Label text="ALEX FERGUSON · MANAGER" x={70} y={190} color="#fff" inF={al} f={f} size={58} out={st - 4} />
      <Stamp text="STAY" x={70} y={180} inF={st} f={f} color={C.gold2} size={170} rot={-3} box />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 5. bench: floodlit dugout, he sits, the game goes on without him ---------- */
const Bench: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = Math.round(wf('bench', 'bench')) - 2;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={be} amp={5} zoom={0.03}>
        <Cam d={d} from={1.06} to={1.0} origin="40% 60%" x={[0, -30]}>
          <AbsoluteFill style={{filter: 'blur(4px)'}}>
            <Flood f={f} horizon={1000} />
            {[0, 1, 2, 3].map((i) => <Figure key={i} x={(320 + i * 220 + f * 4) % 1300 - 100} y={1260} s={1.0} dir={1} pose={poses.run(f / 2.4 + i, 0.8)} outfit={i % 2 ? FOR : UTD} look={OPP} face={{expression: 'determined'}} ambient={0.6} glow={GLOWG} />)}
          </AbsoluteFill>
          {/* dugout roof + bench */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <path d="M-20 1180 L1100 1180 L1100 1240 L-20 1240 Z" fill="#141016" />
            <path d="M-20 1240 L1100 1240 L1100 1290 L-20 1290 Z" fill="rgba(200,220,255,0.12)" />
            <rect x={-20} y={1700} width={1120} height={50} fill="#2a2a32" /><rect x={-20} y={1750} width={1120} height={200} fill="#141016" />
          </svg>
          <KeyLight cx={420} cy={1400} r={600} color="255,150,200" strength={0.4} />
          <Figure x={430} y={1920} s={2.4} dir={1} pose={mixPose(poses.stand(f), poses.slump(1), 0.55)} outfit={TRACK} look={OLE} face={{expression: 'calm', gaze: [0.9, -0.3]}} ambient={0.8} glow={GLOW} />
          <Figure x={150} y={1920} s={2.2} dir={1} pose={mixPose(poses.stand(f + 9), poses.slump(1), 0.5)} outfit={TRACK} look={{...OPP, hair: 'curly'}} face={{expression: 'calm', gaze: [0.9, -0.3]}} ambient={0.6} />
        </Cam>
      </Hit>
      <TopShade />
      <Stamp text="SO HE STAYED" x={70} y={190} inF={0} f={f} color="#fff" size={100} rot={-2} out={be - 3} />
      <Stamp text="ON THE BENCH" x={70} y={180} inF={be} f={f} color={C.rose2} size={130} rot={-3} box />
      <Particles n={24} color={C.rose2} seed="bn" speed={0.4} size={[3, 6]} dir={[0, 1]} opacity={0.45} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- 6. forest: sub board, he runs on, four strikes fill four balls, 1–8 ---------- */
const Forest: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = Math.round(wf('forest', 'nottingham')) - 2, co = Math.round(wf('forest', 'comes')) - 2, sc = Math.round(wf('forest', 'scores')), fo = Math.round(wf('forest', 'four')), ei = Math.round(wf('forest', 'eight-one')) - 2;
  const strikes = [sc - 4, sc + 3, fo - 1, fo + 6];
  const k = strikes.filter((s) => f >= s).length;
  const last = strikes[Math.max(0, k - 1)];
  const on = f >= co;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={k ? last + 2 : co} amp={9} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 60%">
          <Flood f={f} horizon={980} crowd={1.1} />
          <KeyLight cx={540} cy={1300} r={720} color="255,170,210" strength={0.35} />
          {!on && (
            /* the board goes up at the touchline */
            <div style={{position: 'absolute', left: 300, top: 1100, width: 480, height: 170, background: '#111', border: '6px solid #444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontFamily: 'Bebas', fontSize: 110, translate: `0px ${lerp(f, [no, no + 8], [200, 0])}px`}}>
              <span style={{color: '#ff4a4a'}}>▼</span><span style={{color: '#5aff8a'}}>▲</span><span style={{color: '#fff', fontSize: 64, fontFamily: 'Oswald'}}>SUB</span>
            </div>
          )}
          {on && <Figure x={lerp(f, [co, d], [200, 640])} y={1880} s={2.5} dir={1} pose={f >= ei ? poses.celebrate(f) : f >= last && f < last + 6 ? poses.kick(lerp(f, [last, last + 5], [0.2, 1])) : poses.run(f / 2.2, 0.95)} outfit={UTD} look={OLE} face={{expression: f >= ei ? 'joy' : 'determined', gaze: [0.6, -0.4]}} ambient={0.85} glow={GLOW} />}
          {on && k > 0 && f < ei && <Ball x={lerp(f, [last, last + 6], [lerp(f, [co, d], [300, 740]), 980])} y={lerp(f, [last, last + 6], [1820, 1050])} r={lerp(f, [last, last + 6], [28, 14])} o={lerp(f, [last + 5, last + 7], [1, 0])} />}
        </Cam>
        <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', gap: 34, opacity: lerp(f, [sc - 8, sc - 4], [0, 1]) * lerp(f, [ei - 4, ei], [1, 0])}}>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{width: 120, height: 120, borderRadius: 60, background: k > i ? '#f4f2ec' : 'transparent', border: `7px solid ${k > i ? C.gold : 'rgba(255,255,255,0.4)'}`, scale: String(f >= strikes[i] ? lerp(f, [strikes[i], strikes[i] + 3, strikes[i] + 8], [1, 1.4, 1]) : 1)}} />)}
        </div>
        <Board l="FOREST" ls="1" r="UNITED" rs="8" y={440} f={f} inF={ei} flipR={ei + 2} sub="CITY GROUND · 6 FEB 1999" />
        <Flash f={f} at={ei + 2} color="#ffe6f2" peak={0.22} dur={5} />
      </Hit>
      <TopShade />
      <Recon />
      <Label text="NOTTINGHAM FOREST · AWAY" x={70} y={190} color="#fff" inF={no} f={f} size={56} out={sc - 6} />
      <Stamp text="OFF THE BENCH: 4" x={70} y={180} inF={sc - 4} f={f} color={C.rose2} size={110} rot={-2} box out={ei - 3} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 7. final: the huge bowl in Barcelona, clock 90:00, Bayern 1–0 ---------- */
const Final: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ba = Math.round(wf('final', 'barcelona')) - 2, ni = Math.round(wf('final', 'ninety')) - 2, by = Math.round(wf('final', 'bayern')) - 2;
  const close = f >= by;
  const mins = Math.min(90, Math.round(lerp(f, [ni, ni + 18], [84, 90])));
  return (
    <AbsoluteFill style={{background: C.night}}>
      {!close && (
        <Cam d={by} from={1.12} to={1.0} origin="50% 40%">
          <Flood f={f} horizon={1120} big crowd={1} />
          <KeyLight cx={540} cy={1300} r={760} color="255,170,210" strength={0.3} />
          {[0, 1, 2, 3, 4, 5].map((i) => <Figure key={i} x={200 + i * 140} y={1500 + (i % 2) * 30} s={0.9} dir={i % 2 ? -1 : 1} pose={poses.run(f / 2.4 + i, 0.7)} outfit={i % 2 ? BAY : UTD} look={OPP} face={{expression: 'determined'}} ambient={0.6} glow={GLOWG} />)}
          <Ball x={540 + Math.sin(f / 9) * 140} y={1560} r={14} />
        </Cam>
      )}
      {close && (
        <Hit f={f} at={by + 4} amp={6} zoom={0.04}>
          <Cam d={d - by} from={1.0} to={1.08} origin="40% 45%">
            <Flood f={f} horizon={1100} big />
            {/* he waits on the touchline, bib off, the clock above him */}
            <Figure x={380} y={2150} s={3.3} dir={1} pose={poses.stand(f)} outfit={UTD} look={OLE} face={{expression: 'worry', gaze: [0.6, -0.6]}} ambient={0.85} glow={GLOW} />
            <Figure x={900} y={1650} s={1.6} dir={-1} pose={poses.celebrate(f)} outfit={BAY} look={OPP} face={{expression: 'joy'}} ambient={0.6} glow={GLOWG} />
          </Cam>
        </Hit>
      )}
      <Board l="BAYERN" ls="1" r="UNITED" rs="0" clock={`${mins}:00`} y={440} f={f} inF={ni} sub="CHAMPIONS LEAGUE FINAL · 1999" />
      <TopShade />
      <Recon />
      <Label text="BARCELONA · 26 MAY 1999" x={70} y={190} color="#fff" inF={ba} f={f} size={58} />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 8. equaliser: Beckham's corner curls in, Sheringham turns it in, 1–1 ---------- */
const Equaliser: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = Math.round(wf('equaliser', "beckham's")) - 4, sh = Math.round(wf('equaliser', 'sheringham')) - 1, eq = Math.round(wf('equaliser', 'equalises')) - 2;
  const cross = lerp(f, [be + 4, sh], [0, 1]);
  const shot = lerp(f, [sh, eq], [0, 1]);
  const bx = f < sh ? lerp(cross, [0, 1], [1010, 520]) : lerp(shot, [0, 1], [520, 600]);
  const by = f < sh ? lerp(cross, [0, 1], [1320, 1300]) - Math.sin(cross * Math.PI) * 420 : lerp(shot, [0, 1], [1300, 760]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={eq} amp={12} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 50%">
          <Flood f={f} horizon={560} big crowd={0.8} />
          <Goal f={f} net={eq} y={560} />
          {/* corner flag + taker at right edge */}
          <svg width={W} height={H} style={{position: 'absolute'}}><path d="M1040 1100 L1040 1330" stroke="#fff" strokeWidth={6} /><path d="M1040 1100 L1000 1120 L1040 1140 Z" fill={C.rose} /></svg>
          <Figure x={1000} y={1400} s={1.5} dir={-1} pose={f < be + 4 ? poses.run(f / 2.4, 0.6) : poses.kick(lerp(f, [be, be + 6], [0, 1]))} outfit={UTD} look={BEX} face={{expression: 'determined', gaze: [-0.8, -0.2]}} ambient={0.8} glow={GLOWG} />
          <Figure x={470} y={1570} s={1.9} dir={1} pose={f >= eq ? poses.celebrate(f) : f >= sh - 3 ? poses.kick(lerp(f, [sh - 3, sh + 3], [0, 1])) : poses.stand(f)} outfit={UTD} look={SHER} face={{expression: f >= eq ? 'joy' : 'determined', gaze: [0.5, -0.4]}} ambient={0.85} glow={GLOWG} />
          <Figure x={850} y={1430} s={1.5} dir={-1} pose={f >= eq ? poses.slump(1) : poses.stand(f)} outfit={BAY} look={OPP} face={{expression: f >= eq ? 'shock' : 'determined'}} ambient={0.7} />
          <Ball x={bx} y={by} r={f < sh ? 28 : lerp(shot, [0, 1], [28, 16])} o={lerp(f, [be, be + 4], [0, 1]) * (f > eq + 4 ? 0 : 1)} />
        </Cam>
        <Flash f={f} at={eq} color="#ffffff" peak={0.28} dur={5} />
      </Hit>
      <Board l="BAYERN" ls="1" r="UNITED" rs={f >= eq ? '1' : '0'} clock="90+" y={440} f={f} inF={0} flipR={eq} />
      <TopShade />
      <Recon />
      <Label text="BECKHAM'S CORNER" x={70} y={190} color="#fff" inF={be} f={f} size={62} out={eq - 3} />
      <Stamp text="SHERINGHAM · 1–1" x={70} y={180} inF={eq} f={f} color={C.gold2} size={110} rot={-2} box />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 9. corner: another corner, Sheringham heads it on (freeze + punch on the header) ---------- */
const Corner: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const an = Math.round(wf('corner', 'another')) - 2, he = Math.round(wf('corner', 'heads')) - 1;
  const cross = lerp(f, [an + 4, he], [0, 1]);
  const on = lerp(f, [he, d], [0, 1]);
  const bx = f < he ? lerp(cross, [0, 1], [1040, 560]) : lerp(on, [0, 1], [560, 420]);
  const by = f < he ? lerp(cross, [0, 1], [1500, 860]) - Math.sin(cross * Math.PI) * 300 : lerp(on, [0, 1], [860, 1320]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={he} amp={8} zoom={0.07}>
        <Cam d={d} from={1.06} to={1.16} origin="50% 50%">
          <Flood f={f} horizon={760} big crowd={0.8} />
          <KeyLight cx={560} cy={900} r={600} color="255,170,210" strength={0.4} />
          {/* Sheringham rises for the header, close */}
          <Figure x={560} y={lerp(f, [he - 10, he, he + 12], [1960, 1880, 1960])} s={3.0} dir={-1} pose={f >= he - 6 && f < he + 10 ? poses.armsUp(1) : poses.stand(f)} outfit={UTD} look={SHER} face={{expression: 'determined', gaze: [0.2, -0.8]}} ambient={0.9} glow={GLOWG} />
          <Figure x={830} y={1980} s={2.6} dir={-1} pose={poses.armsUp(lerp(f, [he - 8, he], [0, 0.7]))} outfit={BAY} look={OPP} face={{expression: 'determined', gaze: [-0.4, -0.8]}} ambient={0.7} />
          <Ball x={bx} y={by} r={30} o={lerp(f, [an + 2, an + 6], [0, 1])} />
        </Cam>
        <SpeedLines f={f} cx={560} cy={860} n={24} color="#ffffff" opacity={lerp(f, [he, he + 3, he + 12], [0, 0.35, 0])} />
      </Hit>
      <Board l="BAYERN" ls="1" r="UNITED" rs="1" clock="90+" y={440} f={f} inF={0} />
      <TopShade />
      <Recon />
      <Label text="ANOTHER CORNER" x={70} y={190} color="#fff" inF={an} f={f} size={62} />
      <Vignette strength={0.28} />
    </AbsoluteFill>
  );
};

/* ---------- 10. winner (signature): the ghost of the agreed fax, then the toe-poke into the roof of the net, 2–1 ---------- */
const Winner: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const so = Math.round(wf('winner', 'solskjær')) - 2, al = Math.round(wf('winner', 'almost')) - 2, wi = Math.round(wf('winner', 'wins')) - 2;
  const hit = wi - 6, net = wi + 1;
  const t = lerp(f, [hit, net], [0, 1]);
  const slow = f >= hit - 8 && f < net + 10;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Hit f={f} at={net} amp={16} zoom={0.08}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 45%">
          <Flood f={f} horizon={560} big crowd={0.8} />
          <Goal f={f} net={net} y={560} />
          <KeyLight cx={540} cy={1300} r={700} color="255,150,200" strength={slow ? 0.55 : 0.35} />
          <Figure x={lerp(f, [0, hit], [300, 500])} y={1740} s={2.4} dir={1} pose={f < hit - 4 ? poses.run(f / (slow ? 4 : 2.3), 1) : f < net + 8 ? poses.kick(lerp(f, [hit - 4, hit + 4], [0, 1])) : poses.celebrate(f)} outfit={UTD} look={OLE} face={{expression: f < net ? 'determined' : 'joy', gaze: [0.3, -0.7]}} ambient={0.9} glow={GLOW} />
          <Figure x={890} y={1420} s={1.5} dir={-1} pose={f >= net ? poses.slump(1) : poses.armsUp(lerp(f, [hit - 6, hit], [0, 0.6]))} outfit={BAY} look={OPP} face={{expression: f >= net ? 'shock' : 'fear'}} ambient={0.7} />
          <Ball x={f < hit ? lerp(f, [so, hit], [380, 560]) : lerp(t, [0, 1], [560, 640])} y={f < hit ? lerp(f, [so, hit], [1300, 1710]) : lerp(t, [0, 1], [1710, 600])} r={f < hit ? 26 : lerp(t, [0, 1], [26, 14])} o={f > net + 4 ? 0 : 1} />
        </Cam>
        {/* ghost of the agreed fax: the deal that almost happened, torn away on "wins" */}
        <Fax x={lerp(f, [wi - 4, wi + 8], [560, 1400])} y={1020} w={560} rot={lerp(f, [al, wi + 8], [6, 30])} o={lerp(f, [al, al + 6], [0, 0.85]) * lerp(f, [wi + 2, wi + 8], [1, 0])} s={0.72} />
        <Flash f={f} at={net} color="#ffffff" peak={0.4} dur={6} />
      </Hit>
      <Board l="BAYERN" ls="1" r="UNITED" rs={f >= net ? '2' : '1'} clock="90+" y={440} f={f} inF={0} flipR={net} />
      <TopShade />
      <Recon />
      <Label text="THE STRIKER UNITED ALMOST SOLD" x={60} y={190} color={C.rose2} inF={al} f={f} size={50} out={net - 3} />
      <Stamp text="SOLSKJÆR · 2–1" x={70} y={180} inF={net} f={f} color={C.gold2} size={120} rot={-2} box />
      <Vignette strength={0.26} />
    </AbsoluteFill>
  );
};

/* ---------- 11. payoff: his face, three trophies light up = the treble; the torn fax: HE SAID NO ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tr = Math.round(wf('payoff', 'treble')) - 2, be = Math.round(wf('payoff', 'because')) - 2;
  const cups = ['LEAGUE', 'FA CUP', 'EUROPE'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #5a2040 0%, #0c070c 80%)'}}>
      <Hit f={f} at={be + 2} amp={10} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.07} origin="50% 55%">
          <KeyLight cx={540} cy={800} r={760} color="255,170,210" strength={0.5} />
          <Face x={540} y={700} size={560} expression="joy" to="relief" t={lerp(f, [tr, be + 10], [0, 1])} gaze={[0, -0.3]} hair={OLE.hair} skin={OLE.skin} hairColor={OLE.hairColor} rim={OLE.rim} shirt={UTD.top} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', gap: 50}}>
            {cups.map((c, i) => {
              const at = tr - 6 + i * 4, lit = lerp(f, [at, at + 5], [0, 1]);
              return (
                <div key={c} style={{textAlign: 'center', opacity: lerp(f, [at - 4, at], [0.25, 1]), scale: String(lerp(f, [at, at + 3, at + 9], [1, 1.25, 1]))}}>
                  <svg width={200} height={230}>
                    <path d="M50 30 L150 30 Q150 130 100 150 Q50 130 50 30 Z" fill={lit > 0.5 ? C.gold : '#4a3a30'} stroke="#ffe08a" strokeWidth={lit * 4} />
                    <path d="M50 50 Q10 50 20 90 Q30 120 60 115 M150 50 Q190 50 180 90 Q170 120 140 115" stroke={lit > 0.5 ? C.gold : '#4a3a30'} strokeWidth={10} fill="none" />
                    <rect x={88} y={150} width={24} height={40} fill={lit > 0.5 ? C.gold : '#4a3a30'} /><rect x={60} y={188} width={80} height={26} fill={lit > 0.5 ? '#8a6410' : '#3a2a20'} />
                  </svg>
                  <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 40, letterSpacing: 4, color: lit > 0.5 ? C.gold2 : '#9a8a80'}}>{c}</div>
                </div>
              );
            })}
          </div>
        </Cam>
        <Flash f={f} at={be + 2} color="#ffffff" peak={0.2} dur={5} />
      </Hit>
      <TopShade />
      <Stamp text="2–1 · THE TREBLE" x={70} y={190} inF={tr - 6} f={f} color="#fff" size={110} rot={-2} out={be - 2} />
      <Stamp text="BECAUSE HE SAID NO." x={60} y={180} inF={be + 2} f={f} color={C.rose2} size={112} rot={-2} box />
      <Particles n={44} color={C.gold2} seed="po" speed={0.6} size={[4, 9]} dir={[0, 1]} opacity={lerp(f, [tr, tr + 10], [0, 0.6])} />
      <Vignette strength={0.24} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'eight-one.': '8–1.', 'one-nil.': '1–0.', 'two-one.': '2–1.', 'ninety': '90'};
export const OleVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, decision: Decision, fax: FaxScene, ferguson: Ferguson, bench: Bench, forest: Forest, final: Final, equaliser: Equaliser, corner: Corner, winner: Winner, payoff: Payoff}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, transparent)'}} />
    <Captions words={timing.words} top={1650} active="#ffffff" inactive="#9a9a9a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['solskjær.', 'no.', 'pounds.', 'yes.', 'stay.', 'bench.', 'four.', '8–1.', '1–0.', 'equalises.', 'solskjær,', 'wins', '2–1.', 'treble.']} emphColor={C.rose2}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const oleFrames = Math.ceil((timing.duration + 0.8) * FPS);
