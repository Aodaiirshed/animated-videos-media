import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face, FaceParams, FaceState} from './v5/Face';
import {Hit, Flash, KeyLight} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderTaste_scenes.json';

/* WonderSynapse 31 Dec 2026 — "Why food tastes like nothing when you have a cold".
   One primary mechanism (established): much of what we call taste is smell. Chewing + breathing out carries aroma
   from the back of the mouth up into the nose (retronasal route) to smell sensors high inside; the brain blends that
   with the tongue's basic tastes into flavor. A cold swells the nasal lining and adds mucus, so aroma can't reach the
   sensors and only plain taste is left. Safe viewer test: pinch the nose + jelly bean = just sweet; let go = flavor.
   Card: smell not back after the cold clears → talk to a doctor.
   HOOKTEST symptom (odd date): frame 0 = lit face of a woman with a cold mid-chew, pizza at her mouth, aroma wisps
   bouncing off her blocked red nose. Key colour: grape violet + candy red (new vs 26 frost, 27 saffron, 28 crimson,
   29 rose, 30 lemon). One recurring object changing state: the side-view head (route open → sensors lit → swollen +
   mucus → blocked). Side view faces right (+x = front). All story scenes new; hard cuts on action, no crossfades
   between face shots (fixes the 2.4 s double exposure of the last two videos). */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', grape: '#8e5cff', grapeL: '#d9c6ff', candy: '#ff3d6e', aroma: '#ff7ab6',
  skin: '#e0ac69', tissue: '#e89aa6', tissueD: '#b85a6e', wall: '#f6c3cb', mucus: '#cfe86a', mucusD: '#9fbf3a', bone: '#f3e6c8'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers (kit pattern) ---------- */
type Cam = {fx: number; fy: number; s: number};
const Focus: React.FC<Cam & {cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 900, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const camAt = (f: number, keys: [number, Cam][]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, A] = keys[i], [b, B] = keys[i + 1];
    if (f <= b) {
      const t = inOut(Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a))));
      return {fx: A.fx + (B.fx - A.fx) * t, fy: A.fy + (B.fy - A.fy) * t, s: A.s + (B.s - A.s) * t};
    }
  }
  return keys[keys.length - 1][1];
};
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number; x?: number}> = ({y, color, text, o, size = 60, x}) => (
  <div style={{position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(20,12,48,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 120, until = 1e9}) => {
  if (f < at || f > until) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Care: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 42, lineHeight: 1.22, color: '#f3ecff', padding: '14px 14px', borderRadius: 18, background: 'rgba(20,12,48,0.95)', border: `4px solid ${C.mint}`, opacity: o}}>
    Smell not back after your cold clears?<br /><span style={{color: C.mint}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);
const LabBg: React.FC<{tint?: string}> = ({tint = '#5a3f9a'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 55% 40%, ${tint} 0%, #2a2466 55%, #120f33 100%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={C.cyan} strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={C.cyan} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};
// grape-violet living room on New Year's Eve: fairy lights (slow), soft bokeh (faster), sofa back (fg)
const RoomBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 36%, #f6eaff 0%, #c9a6ff 30%, #8e5cff 64%, #4a2a9a 100%)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><filter id="rb"><feGaussianBlur stdDeviation="14" /></filter></defs>
      <path d={`M-20 150 Q270 ${250 + Math.sin(f / 40) * 6} 540 170 T1100 160`} stroke="#3a1f6a" strokeWidth={3} fill="none" opacity={0.5} />
      {new Array(11).fill(0).map((_, i) => {
        const x = -10 + i * 110, y = 150 + 70 * Math.sin((i / 10) * Math.PI) * (i < 5 ? 1 : 0.9) + Math.sin(f / 40 + i) * 3;
        const on = 0.6 + 0.4 * Math.sin(f / 9 + i * 1.7);
        return <g key={i}><circle cx={x} cy={y} r={10} fill={i % 2 ? '#fff3b0' : '#ffd0e6'} opacity={on} /><circle cx={x} cy={y} r={42} fill="#fff3d6" opacity={0.25 * on} filter="url(#rb)" /></g>;
      })}
      {new Array(12).fill(0).map((_, i) => (
        <circle key={'b' + i} cx={((random(`rx${i}`) * W + f * (0.5 + random(`rs${i}`))) % (W + 200)) - 100} cy={330 + random(`ry${i}`) * 1200} r={28 + random(`rr${i}`) * 50} fill={i % 2 ? '#ffffff' : '#ffb3d1'} opacity={0.15} filter="url(#rb)" />
      ))}
      <rect x={0} y={1460} width={W} height={460} fill="#3b2380" />
      <rect x={0} y={1450} width={W} height={30} rx={14} fill="#6b48c8" />
    </svg>
  </AbsoluteFill>
);

/* ---------- the woman with a cold ---------- */
const HER = {skin: C.skin, hair: 'long' as const, hairColor: '#3b2418', rim: C.cyan};
const chewFace: Partial<FaceParams> = {browY: -0.1, browTilt: 0.55, lid: 0.62, lower: 0.2, smile: -0.35, blush: 0.55, sweat: 0};
const meh = (f: number, base: Partial<FaceParams> = chewFace): Partial<FaceParams> => ({...base, mouthOpen: 0.08 + 0.22 * Math.max(0, Math.sin(f / 3.2))});
type Her = {x: number; y: number; size: number; f: number; state: FaceState; nose?: number; pinch?: number; bean?: number; pizza?: number; wisps?: number; blocked?: number; flood?: number};
// face-local helpers: head centre (x,y), local units -100..100 = crown..chin
const L = (h: {x: number; y: number; size: number}, lx: number, ly: number): [number, number] => [h.x + (lx * h.size) / 200, h.y + (ly * h.size) / 200];
const Woman: React.FC<Her> = (h) => {
  const {x, y, size, f, state, nose = 1, pinch = 0, bean = 0, pizza = 0, wisps = 0, blocked = 0, flood = 0} = h;
  const k = size / 200;
  const [nx, ny] = L(h, 0, 20);
  const [mx, my] = L(h, 0, 56);
  return (
    <>
      <Face x={x} y={y} size={size} {...HER} shirt="#ff8a3d" {...state} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs><filter id="wb"><feGaussianBlur stdDeviation={6} /></filter></defs>
        {/* red cold nose */}
        <ellipse cx={nx} cy={ny + 2 * k} rx={15 * k} ry={11 * k} fill={C.candy} opacity={0.5 * nose} filter="url(#wb)" />
        <ellipse cx={nx} cy={ny + 3 * k} rx={9 * k} ry={6 * k} fill="#ff8fa3" opacity={0.55 * nose} />
        {/* knit scarf */}
        <path d={`M${x - 92 * k} ${y + 108 * k} C${x - 40 * k} ${y + 140 * k} ${x + 40 * k} ${y + 140 * k} ${x + 92 * k} ${y + 108 * k} L${x + 100 * k} ${y + 150 * k} C${x + 40 * k} ${y + 182 * k} ${x - 40 * k} ${y + 182 * k} ${x - 100 * k} ${y + 150 * k} Z`} fill="#5cf2b5" stroke="#2aa07a" strokeWidth={3 * k} />
        {new Array(7).fill(0).map((_, i) => <line key={i} x1={x - 80 * k + i * 27 * k} y1={y + 128 * k} x2={x - 74 * k + i * 27 * k} y2={y + 160 * k} stroke="#2aa07a" strokeWidth={3 * k} opacity={0.6} />)}
        {/* aroma wisps rising toward the nose (from the food) */}
        {wisps > 0 ? new Array(5).fill(0).map((_, i) => {
          const ph = ((f * 0.022 + i / 5) % 1);
          const sx = x - 120 * k + i * 10 * k, sy = y + 96 * k;
          const reach = blocked > 0.5 ? 0.78 : 1.0;
          const p = Math.min(ph, reach);
          const px = sx + (nx - sx) * p + Math.sin(ph * 9 + i) * 10 * k, py = sy + (ny + 12 * k - sy) * p;
          const bounce = ph > reach ? (ph - reach) / (1 - reach) : 0;
          return <circle key={'w' + i} cx={px - bounce * 70 * k * (i % 2 ? 1 : -1)} cy={py + bounce * 30 * k} r={(7 + 3 * (i % 3)) * k} fill={C.aroma} stroke="#fff" strokeWidth={1.5 * k} opacity={wisps * (bounce ? 0.9 * (1 - bounce) : 0.9 * Math.sin(Math.PI * Math.min(1, ph / reach)) + 0.1)} />;
        }) : null}
        {blocked > 0 ? (
          <g opacity={blocked}>
            <circle cx={nx} cy={ny + 4 * k} r={24 * k} fill="none" stroke={C.coral} strokeWidth={4 * k} />
            <circle cx={nx} cy={ny + 4 * k} r={(24 + 14 * ((f % 16) / 16)) * k} fill="none" stroke={C.coral} strokeWidth={3 * k} opacity={1 - (f % 16) / 16} />
          </g>
        ) : null}
        {/* flavor flooding up into the nose */}
        {flood > 0 ? new Array(16).fill(0).map((_, i) => {
          const ph = ((f * 0.045 + i / 16) % 1);
          const sx0 = x + (i % 2 ? -1 : 1) * (40 + 20 * random(`fs${i}`)) * k, sy0 = y + 98 * k;
          const px = sx0 + (nx - sx0) * ph + Math.sin(ph * 10 + i) * 12 * k * (1 - ph), py = sy0 + (ny + 6 * k - sy0) * ph;
          return <g key={'fl' + i}><circle cx={px} cy={py} r={9 * k} fill={C.aroma} opacity={0.3 * flood * Math.sin(Math.PI * ph)} filter="url(#wb)" /><circle cx={px} cy={py} r={(3.5 + 2 * random(`fr${i}`)) * k} fill={i % 3 ? C.aroma : '#ffffff'} opacity={flood * Math.sin(Math.PI * ph)} /></g>;
        }) : null}
        {/* pizza slice held at the mouth (pizza = 0..1 how close) */}
        {pizza > 0 ? (() => { const [tx, ty] = L(h, -24, 60); return (
          <g transform={`translate(${tx - 70 * (1 - pizza) * k} ${ty + 50 * (1 - pizza) * k}) rotate(-34) scale(${-k * 0.62} ${k * 0.62})`}>
            <path d="M0 0 L150 -40 L120 80 Z" fill="#ffd36b" stroke="#e8a23a" strokeWidth={4} />
            <path d="M118 -36 Q150 -46 162 -40 L128 88 Q116 86 118 78 Z" fill="#d98a3a" />
            <circle cx={70} cy={0} r={13} fill="#d9363e" /><circle cx={105} cy={30} r={11} fill="#d9363e" /><circle cx={45} cy={16} r={9} fill="#d9363e" />
            <ellipse cx={150} cy={30} rx={28} ry={34} fill={C.skin} stroke="#b9824d" strokeWidth={3} />
            <ellipse cx={130} cy={8} rx={13} ry={9} fill={C.skin} stroke="#b9824d" strokeWidth={2} />
          </g>); })() : null}
        {/* red jelly bean between finger and thumb, travelling to the mouth (bean 0..1) */}
        {bean > 0 && bean < 1 ? (
          <g transform={`translate(${mx + (70 - 70 * bean) * k} ${my + (80 - 80 * bean) * k}) rotate(-20) scale(${k * (1 - 0.5 * bean)})`}>
            <path d="M-24 2 C-26 -14 -12 -18 0 -12 C12 -16 26 -12 24 2 C22 14 10 16 0 12 C-10 16 -22 14 -24 2 Z" fill={C.candy} stroke="#a3123a" strokeWidth={3} />
            <ellipse cx={-8} cy={-10} rx={6} ry={3} fill="#fff" opacity={0.7} />
            {bean < 0.6 ? <ellipse cx={22} cy={14} rx={22} ry={16} fill={C.skin} stroke="#b9824d" strokeWidth={3} opacity={1 - bean / 0.6} /> : null}
          </g>
        ) : null}
        {/* hand pinching the nose (pinch 0..1 raises it from below) */}
        {pinch > 0 ? (
          <g transform={`translate(${x} ${y + (1 - pinch) * 260 * k}) scale(${k})`} opacity={Math.min(1, pinch * 3)}>
            <path d="M70 46 C100 70 120 140 150 260 L210 260 C186 150 150 70 108 30 Z" fill="#ff8a3d" />
            <ellipse cx={80} cy={34} rx={34} ry={40} fill={C.skin} stroke="#b9824d" strokeWidth={3} />
            <path d="M64 10 C46 6 28 8 16 14" stroke={C.skin} strokeWidth={17} strokeLinecap="round" fill="none" />
            <path d="M64 10 C46 6 28 8 16 14" stroke="#b9824d" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.6} />
            <path d="M62 48 C30 44 4 38 -14 24" stroke={C.skin} strokeWidth={17} strokeLinecap="round" fill="none" />
            <path d="M62 48 C30 44 4 38 -14 24" stroke="#b9824d" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.6} />
            <ellipse cx={14} cy={16} rx={9} ry={11} fill="#f2c08a" />
            <ellipse cx={-14} cy={22} rx={9} ry={11} fill="#f2c08a" />
          </g>
        ) : null}
      </svg>
    </>
  );
};

/* ---------- SIDE-VIEW HEAD (local units, facing right: +x = front) ---------- */
const P = (pts: [number, number][], t: number): [number, number] => {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); tot += d; }
  let s = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (s <= seg[i] || i === seg.length - 1) { const u = seg[i] ? Math.min(1, s / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; }
    s -= seg[i];
  }
  return pts[pts.length - 1];
};
// aroma: back of the mouth → down behind the tongue → up behind the soft palate → into the nose → up to the roof
const ROUTE: [number, number][] = [[720, 760], [640, 770], [578, 792], [540, 770], [536, 690], [548, 600], [590, 560], [650, 540], [690, 518]];
// exhaled air: up the throat, through the nose, out of the nostril
const AIR: [number, number][] = [[530, 1120], [532, 920], [536, 780], [540, 660], [600, 590], [760, 625], [866, 676]];
// taste signal from the tongue to the brain (stylised nerve path down the throat side, up the brainstem)
const TASTEPATH: [number, number][] = [[700, 745], [600, 800], [470, 760], [420, 600], [430, 420]];
const SMELLPATH: [number, number][] = [[690, 500], [680, 478], [600, 462], [520, 440], [450, 410]];
type HeadState = {aroma?: number; air?: number; sensors?: number; swell?: number; mucus?: number; blocked?: number; tasteOn?: number; brain?: number; smellSig?: number; tasteSig?: number; hiRoute?: number; bits?: number};
const Head: React.FC<HeadState & {x: number; y: number; s: number; f: number; id: string}> = ({x, y, s, f, id, aroma = 0, air = 0, sensors = 0, swell = 0, mucus = 0, blocked = 0, tasteOn = 0, brain = 0, smellSig = 0, tasteSig = 0, hiRoute = 0, bits = 1}) => {
  const reach = blocked > 0.5 ? 0.5 : 1; // aroma stops at the mucus plug behind the nose
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <filter id={`hg${id}`}><feGaussianBlur stdDeviation="10" /></filter>
        <filter id={`hs${id}`}><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {/* transparent head outline (profile facing right) */}
      <path d="M260 1150 C250 1000 220 900 200 780 C170 600 170 380 260 240 C340 120 520 90 640 140 C740 185 790 300 790 420 C790 450 800 470 812 500 C830 560 870 610 900 650 C906 668 892 680 860 684 L846 690 C846 720 838 740 842 760 C850 770 846 784 832 790 C846 806 840 828 826 836 C818 870 812 900 790 920 C740 960 680 965 640 960 L640 1150 Z" fill="#e0ac69" opacity={0.3} />
      <path d="M260 1150 C250 1000 220 900 200 780 C170 600 170 380 260 240 C340 120 520 90 640 140 C740 185 790 300 790 420 C790 450 800 470 812 500 C830 560 870 610 900 650 C906 668 892 680 860 684 L846 690 C846 720 838 740 842 760 C850 770 846 784 832 790 C846 806 840 828 826 836 C818 870 812 900 790 920 C740 960 680 965 640 960 L640 1150" fill="none" stroke="#ffe9d6" strokeWidth={7} />
      <path d="M700 440 Q730 424 760 440 Q730 452 700 440 Z" fill="#2a1a12" opacity={0.85} /><path d="M690 410 Q730 392 772 404" stroke="#3b2418" strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={360} cy={560} rx={34} ry={60} fill="none" stroke="#ffe9d6" strokeWidth={5} opacity={0.45} />
      <path d="M842 760 C860 768 856 780 838 786" stroke={C.candy} strokeWidth={8} fill="none" opacity={0.6} />
      {/* brain */}
      <ellipse cx={470} cy={330} rx={300} ry={190} fill="#f0b7c9" opacity={0.32 + 0.25 * brain} stroke="#ffd6e4" strokeOpacity={0.5} strokeWidth={4} />
      {[[300, 300, 380, 250], [380, 380, 470, 320], [480, 260, 560, 300], [560, 380, 640, 340], [330, 420, 420, 400], [450, 200, 520, 180]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} Q${(a + c) / 2} ${b - 40} ${c} ${d}`} stroke="#ffd6e4" strokeWidth={4} fill="none" opacity={0.45} />)}
      {brain > 0 ? <ellipse cx={460} cy={400} rx={120} ry={70} fill="#ffffff" opacity={0.35 * brain} filter={`url(#hg${id})`} /> : null}
      {/* soft tissue */}
      <path d="M500 500 L500 1150 L640 1150 L640 960 L600 930 L590 720 L600 500 Z" fill={C.tissueD} opacity={0.35} />
      {/* nasal cavity (lumen) */}
      <path d="M590 500 L760 500 C790 520 820 580 846 660 C850 676 840 688 820 688 L600 688 C585 640 580 560 590 500 Z" fill="#3a0d2c" stroke={swell > 0 ? '#ff7a8c' : C.wall} strokeWidth={6 + 4 * swell} />
      {/* pharynx lumen + back wall */}
      <path d="M505 520 C560 500 590 505 595 520 L600 690 L560 770 C575 830 580 880 575 1150 L505 1150 C500 800 500 650 505 520 Z" fill="#3a0d2c" />
      <path d="M505 520 C500 650 500 800 505 1150" stroke={C.wall} strokeWidth={9} fill="none" />
      {/* turbinates (shelves in the nose) swell with a cold */}
      {[[690, 562, 70, 13], [700, 608, 76, 14], [708, 652, 68, 13]].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry * (1 + 1.25 * swell)} fill={swell > 0 ? interpolate(swell, [0, 1], [0, 1]) > 0.5 ? '#ff8fa3' : C.tissue : C.tissue} stroke="#ffd0d8" strokeWidth={3} />)}
      {/* cribriform plate + olfactory bulb */}
      <path d="M592 498 L770 498" stroke={C.bone} strokeWidth={7} />
      <ellipse cx={680} cy={480} rx={72} ry={13} fill="#ffe3a8" stroke="#fff3cf" strokeWidth={3} />
      <path d="M612 476 C580 468 560 462 540 456" stroke="#ffe3a8" strokeWidth={10} strokeLinecap="round" fill="none" />
      {/* smell sensors: a small patch high inside the nose */}
      <path d="M612 505 L752 505" stroke={C.cyan} strokeWidth={8} opacity={0.35 + 0.65 * sensors} />
      {new Array(10).fill(0).map((_, i) => {
        const sx = 620 + i * 14;
        const lit = sensors * (0.6 + 0.4 * Math.sin(f / 4 + i));
        return <g key={i}><line x1={sx} y1={506} x2={sx + (i % 2 ? 3 : -3)} y2={528} stroke={lit > 0.2 ? C.aroma : '#b7a6d9'} strokeWidth={3} /><circle cx={sx} cy={510} r={4} fill={lit > 0.2 ? C.aroma : '#8f84b8'} /></g>;
      })}
      {sensors > 0 ? <ellipse cx={682} cy={512} rx={86} ry={22} fill={C.aroma} opacity={0.45 * sensors} filter={`url(#hs${id})`} /> : null}
      {/* palate (hard + soft) */}
      <path d="M600 690 L825 690 C835 694 835 704 825 706 L600 706 Z" fill={C.bone} stroke="#fff6e0" strokeWidth={3} />
      <path d="M600 692 C580 700 566 730 560 770 C558 782 568 784 572 772 C580 740 592 718 604 706 Z" fill={C.tissue} stroke="#ffd0d8" strokeWidth={3} />
      {/* tongue with taste buds */}
      <path d="M830 790 C800 740 720 712 650 718 C600 724 575 760 572 820 C570 870 580 900 600 930 L760 930 C790 880 820 830 830 790 Z" fill={C.tissue} stroke="#ffc2cc" strokeWidth={4} />
      {new Array(9).fill(0).map((_, i) => { const [bx, by] = P([[812, 776], [740, 730], [660, 726], [600, 760], [585, 820]], i / 8); return <circle key={i} cx={bx} cy={by + 6} r={7} fill={tasteOn > 0 ? C.mint : '#ffd9df'} opacity={0.6 + 0.4 * tasteOn} />; })}
      {tasteOn > 0 ? <path d="M812 776 C740 730 660 720 600 760" stroke={C.mint} strokeWidth={14} fill="none" opacity={0.45 * tasteOn} filter={`url(#hs${id})`} /> : null}
      {/* chewed jelly-bean bits on the tongue */}
      {bits > 0 ? [[740, 735], [700, 728], [770, 748]].map(([bx, by], i) => <ellipse key={i} cx={bx} cy={by} rx={14} ry={9} fill={C.candy} opacity={bits} transform={`rotate(${i * 30 - 20} ${bx} ${by})`} />) : null}
      {/* mucus filling the nose and the space behind it */}
      {mucus > 0 ? new Array(16).fill(0).map((_, i) => {
        const bx = 560 + random(`mx${i}`) * 260, by = 540 + random(`my${i}`) * 140;
        const inBack = i < 5;
        const cx = inBack ? 548 + random(`mb${i}`) * 40 : bx, cy = inBack ? 560 + i * 26 : by;
        return <ellipse key={'m' + i} cx={cx} cy={cy + Math.sin(f / 12 + i) * 3} rx={(18 + 16 * random(`mr${i}`)) * mucus} ry={(14 + 10 * random(`ms${i}`)) * mucus} fill={i % 3 ? C.mucus : C.mucusD} opacity={0.92} />;
      }) : null}
      {/* route highlight */}
      {hiRoute > 0 ? <path d={'M' + ROUTE.map((p) => p.join(' ')).join(' L')} stroke={C.aroma} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={0.5 * hiRoute} filter={`url(#hs${id})`} /> : null}
      {/* exhaled air */}
      {air > 0 ? new Array(10).fill(0).map((_, i) => {
        const ph = ((f * 0.03 + i / 10) % 1) * (blocked > 0.5 ? 0.55 : 1);
        const [px, py] = P(AIR, ph);
        return <circle key={'a' + i} cx={px + (random(`ai${i}`) - 0.5) * 18} cy={py} r={7} fill="#d8f6ff" opacity={air * 0.8 * Math.sin(Math.PI * Math.min(1, ph / (blocked > 0.5 ? 0.55 : 1)))} />;
      }) : null}
      {/* aroma molecules riding the route */}
      {aroma > 0 ? new Array(14).fill(0).map((_, i) => {
        const ph = ((f * 0.022 + i / 14) % 1);
        const t = ph * reach;
        const [px, py] = P(ROUTE, t);
        const bounce = blocked > 0.5 && ph > 0.85 ? (ph - 0.85) / 0.15 : 0;
        return <g key={'r' + i}><circle cx={px + (random(`ra${i}`) - 0.5) * 22 - bounce * 30} cy={py + (random(`rb${i}`) - 0.5) * 16 + bounce * 40} r={9} fill={C.aroma} opacity={aroma * (0.95 - 0.9 * bounce)} /><circle cx={px} cy={py} r={18} fill={C.aroma} opacity={aroma * 0.25 * (1 - bounce)} filter={`url(#hs${id})`} /></g>;
      }) : null}
      {blocked > 0 ? (
        <g opacity={blocked}>
          <circle cx={555} cy={640} r={46} fill="none" stroke={C.coral} strokeWidth={8} />
          <path d="M525 610 L585 670 M585 610 L525 670" stroke={C.coral} strokeWidth={10} strokeLinecap="round" />
        </g>
      ) : null}
      {/* signals to the brain */}
      {smellSig > 0 ? new Array(4).fill(0).map((_, i) => { const [px, py] = P(SMELLPATH, ((f * 0.05 + i / 4) % 1)); return <circle key={'ss' + i} cx={px} cy={py} r={10} fill={C.aroma} opacity={smellSig} />; }) : null}
      {tasteSig > 0 ? new Array(4).fill(0).map((_, i) => { const [px, py] = P(TASTEPATH, ((f * 0.04 + i / 4) % 1)); return <circle key={'ts' + i} cx={px} cy={py} r={10} fill={C.mint} opacity={tasteSig} />; }) : null}
    </g>
  );
};
const HS = 1.2, HX = 540 - 590 * HS, HY = 840 - 620 * HS;
const hp = (x: number, y: number): [number, number] => [x * HS + HX, y * HS + HY];
const fullHead = (p: HeadState & {f: number; id: string}) => <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}><Head x={HX} y={HY} s={HS} {...p} /></svg>;
// circular x-ray lens
const Lens: React.FC<{cx: number; cy: number; R: number; id: string; ring?: string; children: React.ReactNode}> = ({cx, cy, R, id, ring = C.cyan, children}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <defs><clipPath id={`lc${id}`}><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
    <circle cx={cx} cy={cy} r={R + 24} fill={ring} opacity={0.3} style={{filter: 'blur(10px)'}} />
    <circle cx={cx} cy={cy} r={R} fill="#2a2466" />
    <g clipPath={`url(#lc${id})`}>{children}</g>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={ring} strokeWidth={Math.max(6, R * 0.025)} />
  </svg>
);
// face inset keeps orientation during the cutaway
const Inset: React.FC<{f: number; o: number; state: FaceState; ring?: string; nose?: number; blocked?: number; wisps?: number; flood?: number}> = ({f, o, state, ring = C.grape, nose = 1, blocked = 0, wisps = 0, flood = 0}) => (
  <div style={{position: 'absolute', left: 36, top: 196, width: 320, height: 320, borderRadius: 160, overflow: 'hidden', background: '#c9a6ff', border: `8px solid ${ring}`, boxSizing: 'border-box', opacity: o, boxShadow: `0 0 30px ${ring}`}}>
    <div style={{position: 'absolute', left: -380, top: -760}}>
      <Woman x={540} y={930} size={330} f={f} state={state} nose={nose} blocked={blocked} wisps={wisps} flood={flood} />
    </div>
  </div>
);

/* ===== 1. HOOK — symptom on a face: mid-chew, pizza at her mouth, aroma bouncing off a blocked red nose ===== */
const HF = {x: 540, y: 800, size: 720};
const HookShot: React.FC<{f: number; title?: boolean; cam?: Cam; blink?: boolean}> = ({f, title = true, cam, blink = true}) => (
  <AbsoluteFill>
    <RoomBg f={f} />
    <KeyLight cx={540} cy={760} strength={0.28} color="255,246,236" />
    <Hit f={f} at={0} amp={9} zoom={0.03}>
      <Focus {...(cam ?? camAt(f, [[0, {fx: 540, fy: 900, s: 1.0}], [70, {fx: 540, fy: 910, s: 1.05}]]))}>
        <Woman {...HF} f={f} state={{expression: 'calm', to: 'worry', t: lerp(f, [6, 30], [0, 1]), params: meh(f), yaw: 0, blink, tilt: -2 + Math.sin(f / 10) * 1.5, gaze: [0.15, 0.2]}} pizza={lerp(f, [0, 10], [1, 0.75])} wisps={1} blocked={lerp(f, [14, 24], [0, 1])} />
      </Focus>
    </Hit>
    <Flash f={f} at={0} color="#ffffff" peak={0.12} dur={4} />
    {title ? <HookTitle words={['TASTES', 'LIKE', 'NOTHING']} f={f} at={0} y={250} size={124} accent={C.candy} accentWords={[2]} /> : null}
  </AbsoluteFill>
);
export const HookShotQA = (p: {f: number; title?: boolean; cam?: Cam}) => <HookShot {...p} />;
const Hook: React.FC<{d: number}> = () => <HookShot f={useCurrentFrame()} />;

/* ===== 2. TONGUE — push to the mouth; an x-ray lens shows the tongue; sugar lands, taste buds light ===== */
const Tongue: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tg = wf('tongue', 'tongue');
  const su = wf('tongue', 'Sugar');
  const sw = wf('tongue', 'sweet.');
  const open = lerp(f, [tg - 6, tg + 6], [0, 1]);
  const R = 300 * open;
  const lit = lerp(f, [sw - 6, sw + 2], [0, 1]);
  return (
    <AbsoluteFill>
      <RoomBg f={f + 70} />
      <KeyLight cx={540} cy={760} strength={0.28} color="255,246,236" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 910, s: 1.05}], [tg + 4, {fx: 540, fy: 960, s: 1.45}], [d, {fx: 540, fy: 970, s: 1.5}]])}>
        <Woman {...HF} f={f + 70} state={{expression: 'worry', params: meh(f + 70), gaze: [0, 0.4]}} pizza={0.75} wisps={0.6} blocked={1} />
      </Focus>
      {R > 4 ? (
        <Lens cx={540} cy={1180} R={R} id="tg" ring={C.mint}>
          <svg x={0} y={0} width={W} height={H} style={{overflow: 'visible'}}>
            <g transform={`translate(540 1200)`}>
              <ellipse cx={0} cy={40} rx={230} ry={270} fill={C.tissue} stroke="#ffc2cc" strokeWidth={6} />
              <path d="M0 -220 L0 260" stroke={C.tissueD} strokeWidth={6} opacity={0.6} />
              {new Array(26).fill(0).map((_, i) => { const a = random(`ta${i}`) * Math.PI * 2, r = 40 + random(`tr${i}`) * 170; const bx = Math.cos(a) * r * 0.9, by = 40 + Math.sin(a) * r; return <circle key={i} cx={bx} cy={by} r={12} fill={lit > 0 ? C.mint : '#ffd9df'} opacity={0.5 + 0.5 * lit} stroke="#fff" strokeWidth={2} />; })}
              {lit > 0 ? <ellipse cx={0} cy={40} rx={200} ry={240} fill={C.mint} opacity={0.18 * lit} /> : null}
              {new Array(9).fill(0).map((_, i) => { const t0 = su - 4 + i * 1.5; const k = lerp(f, [t0, t0 + 10], [0, 1]); if (k <= 0) return null; const sx = (random(`sx${i}`) - 0.5) * 300, sy = -260 + k * (230 + random(`sy${i}`) * 120); return <rect key={'c' + i} x={sx - 11} y={sy - 11} width={22} height={22} rx={3} fill="#ffffff" stroke="#d6e9ff" strokeWidth={3} transform={`rotate(${i * 37} ${sx} ${sy})`} />; })}
            </g>
          </svg>
        </Lens>
      ) : null}
      <Tag y={1500} color={C.mint} text="SWEET ✓" o={lit} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 3. PINCH — try it: pinch your nose, chew a jelly bean: just sweet ===== */
const PF = {x: 540, y: 820, size: 640};
const Pinch: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pn = wf('pinch', 'pinch');
  const ch = wf('pinch', 'chew');
  const js = wf('pinch', 'Just');
  const pinch = lerp(f, [pn - 6, pn + 6], [0, 1]);
  const bean = lerp(f, [ch - 4, ch + 10], [0.01, 1], inOut);
  const chewing = f > ch + 8;
  return (
    <AbsoluteFill>
      <RoomBg f={f + 200} />
      <KeyLight cx={540} cy={760} strength={0.3} color="255,246,236" />
      <Hit f={f} at={0} amp={6} zoom={0.02}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 540, fy: 940, s: 1.08}]])}>
          <Woman {...PF} f={f} state={{expression: 'determined', to: chewing ? 'calm' : 'determined', t: lerp(f, [ch + 8, js], [0, 1]), params: chewing ? meh(f, {browY: 0.1, browTilt: 0.2, lid: 0.7, smile: 0.1}) : {mouthOpen: lerp(f, [ch - 6, ch + 4], [0, 0.5]) * lerp(f, [ch + 6, ch + 9], [1, 0])}, gaze: [0, 0.1]}} nose={0.5} pinch={pinch} bean={bean} />
        </Focus>
      </Hit>
      <Stamp f={f} at={2} text="TRY IT" color="#ffffff" y={210} size={112} until={js - 4} />
      <Tag y={1460} color={C.mint} text="JUST SWEET" o={lerp(f, [js - 4, js + 4], [0, 1])} size={72} />
    </AbsoluteFill>
  );
};

/* ===== 4. RELEASE — let go: the fruit flavor floods up into her nose (cause in motion before any terms) ===== */
const Release: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lg = wf('release', 'Let');
  const fl = wf('release', 'floods');
  const off = lerp(f, [lg, lg + 8], [1, 0], inOut);
  const flood = lerp(f, [lg + 4, lg + 14], [0, 1]);
  const wow = lerp(f, [lg + 8, fl + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <RoomBg f={f + 330} />
      <KeyLight cx={540} cy={760} strength={0.3} color="255,246,236" />
      <Hit f={f} at={fl} amp={8} zoom={0.04}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 940, s: 1.08}], [fl, {fx: 540, fy: 900, s: 1.3}], [d, {fx: 540, fy: 890, s: 1.36}]])}>
          <Woman {...PF} f={f} state={{expression: 'calm', to: 'joy', t: wow, params: {...meh(f, {}), lid: 0.62 + 0.38 * wow * (f < fl + 10 ? 1 : 0.5)}, gaze: [0, -0.1]}} nose={0.5} pinch={off} flood={flood} />
        </Focus>
      </Hit>
      <Flash f={f} at={fl} color="#ffb3d1" peak={0.25} dur={6} />
      <Stamp f={f} at={fl - 3} text="FLAVOR!" color={C.candy} y={1420} size={140} />
    </AbsoluteFill>
  );
};

/* ===== 5. ROUTE — person → inside: a lens grows from her nose to a side-view head; aroma rides the out-breath up into the nose ===== */
const Route: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = wf('route', 'breathe');
  const bk = wf('route', 'back');
  const ns = wf('route', 'nose.');
  const k = lerp(f, [0, 16], [0, 1], inOut);
  const [nx, ny] = L({x: 540, y: 820, size: 640 * 1.36}, 0, 20);
  const cx = interpolate(k, [0, 1], [540, 540]), cy = interpolate(k, [0, 1], [ny - 60, 900]), R = interpolate(k, [0, 1], [60, 1300]);
  return (
    <AbsoluteFill>
      <RoomBg f={f + 420} />
      {k < 1 ? <Focus fx={540} fy={890} s={1.36}><Woman {...PF} f={f} state={{expression: 'joy', params: meh(f, {smile: 0.8, lid: 0.6, lower: 0.6})}} nose={0.5} /></Focus> : null}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${R}px at ${cx}px ${cy}px)`}}>
        <LabBg tint="#5a3f9a" />
        <Focus {...camAt(f, [[0, {fx: hp(760, 640)[0], fy: hp(760, 640)[1], s: 1.5}], [br, {fx: hp(600, 660)[0], fy: hp(600, 660)[1], s: 1.0}], [d, {fx: hp(620, 660)[0], fy: hp(620, 660)[1], s: 1.06}]])} cy={900}>
          {fullHead({f, id: 'rh', air: lerp(f, [br - 4, br + 6], [0, 1]), aroma: lerp(f, [br, bk], [0, 1]), hiRoute: lerp(f, [bk - 2, bk + 8], [0, 1]) * lerp(f, [ns + 4, d], [1, 0.4])})}
        </Focus>
      </div>
      {k < 1 ? <svg width={W} height={H} style={{position: 'absolute'}}><circle cx={cx} cy={cy} r={R} fill="none" stroke={C.cyan} strokeWidth={10} /><circle cx={cx} cy={cy} r={R + 18} fill="none" stroke={C.cyan} strokeWidth={6} opacity={0.4} /></svg> : null}
      <Inset f={f} o={lerp(f, [12, 20], [0, 1])} state={{expression: 'joy', params: meh(f, {smile: 0.8, lid: 0.6, lower: 0.6})}} nose={0.5} />
      <Tag y={1420} color={C.aroma} text="UP THE BACK, INTO THE NOSE" o={lerp(f, [bk - 4, bk + 4], [0, 1])} size={50} />
    </AbsoluteFill>
  );
};

/* ===== 6. SENSORS — camera rises to the roof of the nose: sensors light, signals reach the brain, blended with taste ===== */
const Sensors: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const se = wf('sensors', 'sensors');
  const rd = wf('sensors', 'read');
  const bn = wf('sensors', 'brain');
  const bl = wf('sensors', 'blends');
  const lit = lerp(f, [se - 4, rd + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <LabBg tint="#5a3f9a" />
      <Focus {...camAt(f, [[0, {fx: hp(620, 660)[0], fy: hp(620, 660)[1], s: 1.06}], [se + 4, {fx: hp(690, 512)[0], fy: hp(690, 512)[1], s: 2.3}], [bn, {fx: hp(600, 470)[0], fy: hp(600, 470)[1], s: 1.5}], [d, {fx: hp(600, 640)[0], fy: hp(600, 640)[1], s: 1.02}]])} cy={900}>
        {fullHead({f, id: 'sh', aroma: 1, air: 0.6, sensors: lit, smellSig: lerp(f, [rd, rd + 8], [0, 1]), tasteSig: lerp(f, [bl - 6, bl + 4], [0, 1]), tasteOn: lerp(f, [bl - 6, bl + 4], [0, 1]), brain: lerp(f, [bl - 2, bl + 10], [0, 1])})}
      </Focus>
      <Inset f={f} o={1} state={{expression: 'joy', params: meh(f, {smile: 0.8, lid: 0.6, lower: 0.6})}} nose={0.5} />
      <Tag y={1420} color={C.aroma} text="SMELL SENSORS" o={lerp(f, [se - 4, se + 4], [0, 1]) * lerp(f, [bl - 8, bl - 2], [1, 0])} size={64} />
      <Tag y={1420} color="#ffffff" text="SMELL + TASTE = FLAVOR" o={lerp(f, [bl - 2, bl + 6], [0, 1])} size={56} />
    </AbsoluteFill>
  );
};

/* ===== 7. REVEAL (signature) — the FLAVOR tag peels off the tongue and flies up the route to the nose ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ta = wf('reveal', 'taste');
  const sm = wf('reveal', 'smell.');
  const fly = lerp(f, [ta + 2, sm + 2], [0, 1], inOut);
  const [tx, ty] = hp(...P([[740, 700], ...ROUTE.slice(2), [690, 470]], fly));
  return (
    <AbsoluteFill>
      <LabBg tint="#6a3f9a" />
      <Hit f={f} at={sm} amp={8} zoom={0.03}>
        <Focus fx={hp(600, 640)[0]} fy={hp(600, 640)[1]} s={1.02} cy={900}>
          {fullHead({f, id: 'vh', aroma: 1, air: 0.5, sensors: 1, hiRoute: lerp(f, [0, 8], [0, 1]), tasteOn: 1, brain: 1})}
          <div style={{position: 'absolute', left: tx - 160, top: ty - 44, width: 320, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 56, color: '#fff', background: 'rgba(255,61,110,0.92)', border: '5px solid #fff', borderRadius: 40, boxShadow: `0 0 30px ${C.candy}`, scale: String(1 + 0.15 * Math.sin(Math.PI * fly)), rotate: `${-8 * Math.sin(Math.PI * fly)}deg`}}>FLAVOR</div>
        </Focus>
      </Hit>
      <Inset f={f} o={1} state={{expression: 'joy', to: 'shock', t: lerp(f, [sm - 6, sm + 2], [0, 0.6]), params: meh(f, {smile: 0.6})}} nose={0.5} />
      <Stamp f={f} at={ta - 3} text="TASTE?" color={C.mint} y={1400} size={110} until={sm - 4} />
      <Stamp f={f} at={sm - 4} text="IT'S SMELL" color={C.candy} y={1400} size={124} />
    </AbsoluteFill>
  );
};

/* ===== 8. COLD — the lining swells and mucus floods the nose; her inset face turns sick ===== */
const Cold: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sw = wf('cold', 'swells');
  const fl = wf('cold', 'floods');
  const swell = lerp(f, [sw - 4, sw + 10], [0, 1]);
  const mucus = lerp(f, [fl - 4, fl + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <LabBg tint="#6a4a7a" />
      <Focus {...camAt(f, [[0, {fx: hp(600, 640)[0], fy: hp(600, 640)[1], s: 1.02}], [sw + 4, {fx: hp(680, 600)[0], fy: hp(680, 600)[1], s: 1.8}], [d, {fx: hp(650, 610)[0], fy: hp(650, 610)[1], s: 1.85}]])} cy={900}>
        {fullHead({f, id: 'ch', swell, mucus, aroma: lerp(f, [0, sw], [0.6, 0]), bits: 0.6})}
      </Focus>
      <Inset f={f} o={1} ring={C.coral} state={{expression: 'calm', to: 'worry', t: lerp(f, [0, sw], [0, 1]), params: {...chewFace, mouthOpen: 0.1}}} nose={lerp(f, [0, sw], [0.5, 1.2])} />
      <Tag y={1440} color={C.mucus} text="SWOLLEN + MUCUS" o={lerp(f, [fl - 4, fl + 4], [0, 1])} size={64} />
    </AbsoluteFill>
  );
};

/* ===== 9. BLOCK — aroma rises but stops at the mucus plug; the sensors stay dark; only plain taste is left ===== */
const Block: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rc = wf('block', 'reach');
  const pl = wf('block', 'plain');
  const bl = lerp(f, [rc - 6, rc + 2], [0, 1]);
  return (
    <AbsoluteFill>
      <LabBg tint="#6a3a5a" />
      <Hit f={f} at={rc} amp={9} zoom={0.03}>
        <Focus {...camAt(f, [[0, {fx: hp(650, 610)[0], fy: hp(650, 610)[1], s: 1.85}], [12, {fx: hp(600, 680)[0], fy: hp(600, 680)[1], s: 1.3}], [pl, {fx: hp(620, 700)[0], fy: hp(620, 700)[1], s: 1.25}], [d, {fx: hp(640, 720)[0], fy: hp(640, 720)[1], s: 1.3}]])} cy={900}>
          {fullHead({f, id: 'bh', swell: 1, mucus: 1, aroma: 1, air: 0.6, blocked: bl, sensors: 0, tasteOn: lerp(f, [pl - 6, pl + 2], [0, 1]), bits: 1})}
        </Focus>
      </Hit>
      <Flash f={f} at={rc} color="#ff8c9c" peak={0.18} dur={6} />
      <Inset f={f} o={1} ring={C.coral} state={{expression: 'worry', params: meh(f)}} nose={1.2} blocked={1} />
      <Stamp f={f} at={rc - 3} text="BLOCKED" color={C.coral} y={1380} size={130} until={pl - 4} />
      <Tag y={1420} color={C.mint} text="PLAIN TASTE ONLY" o={lerp(f, [pl - 4, pl + 4], [0, 1])} size={64} />
    </AbsoluteFill>
  );
};

/* ===== 10. PAYOFF — hard cut back to her face: the aroma is still all around the food; her nose can't catch it ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lo = wf('payoff', 'lost');
  const ca = wf('payoff', 'catch');
  return (
    <AbsoluteFill>
      <RoomBg f={f + 600} />
      <KeyLight cx={540} cy={760} strength={0.3} color="255,246,236" />
      <Hit f={f} at={0} amp={7} zoom={0.025}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 940, s: 1.12}], [d, {fx: 540, fy: 930, s: 1.18}]])}>
          <Woman {...HF} f={f} state={{expression: 'worry', to: 'relief', t: lerp(f, [ca, d], [0, 0.7]), params: meh(f), gaze: [0.2, 0.3]}} pizza={0.75} wisps={1} blocked={1} nose={1.2} />
        </Focus>
      </Hit>
      <Care o={lerp(f, [0, 8], [0, 1])} />
      <Stamp f={f} at={lo - 4} text="FLAVOR'S STILL THERE" color={C.candy} y={1400} size={74} until={ca - 4} />
      <Stamp f={f} at={ca - 4} text="NOSE CAN'T CATCH IT" color="#ffffff" y={1400} size={74} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — frame-0 framing again ===== */
const Loop: React.FC<{d: number}> = () => {
  const f = useCurrentFrame();
  const nt = wf('loop', 'nothing.');
  return (
    <AbsoluteFill>
      <HookShot f={f + 30} title={false} blink={false} cam={camAt(f, [[0, {fx: 540, fy: 930, s: 1.18}], [50, {fx: 540, fy: 905, s: 1.04}]])} />
      <Care o={1} />
      <Footer o={lerp(f, [nt, nt + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

/* scene sequencing with per-scene crossfade (0 = hard cut on action) */
const XF: Record<string, number> = {tongue: 0, pinch: 0, release: 0, route: 0, sensors: 4, reveal: 4, cold: 4, block: 4, payoff: 0, loop: 0};
const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, tongue: Tongue, pinch: Pinch, release: Release, route: Route, sensors: Sensors, reveal: Reveal, cold: Cold, block: Block, payoff: Payoff, loop: Loop};
const Seq: React.FC<{timing: Timing}> = ({timing: tm}) => {
  const sc = tm.scenes;
  return (
    <>
      {sc.map((s, i) => {
        const xf = XF[s.id] ?? 0;
        const from = i === 0 ? 0 : Math.round(Math.max(0, s.start - 0.12) * FPS);
        const nxt = i === sc.length - 1 ? null : sc[i + 1];
        const to = nxt ? Math.round(Math.max(0, nxt.start - 0.12) * FPS) + (XF[nxt.id] ?? 0) : Math.ceil(tm.duration * FPS) + 1;
        const Cmp = MAP[s.id];
        const d = to - from;
        return (
          <Sequence key={s.id} from={from} durationInFrames={d} name={s.id}>
            <Fade xf={i === 0 ? 0 : xf}>{Cmp ? <Cmp d={d} /> : null}</Fade>
          </Sequence>
        );
      })}
    </>
  );
};
const Fade: React.FC<{xf: number; children: React.ReactNode}> = ({xf, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: xf ? interpolate(f, [0, xf], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const TAIL = 0.9;
export const TasteVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Seq timing={{...timing, duration: timing.duration + TAIL}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#ece4ff" maxWords={3}
      emph={['nothing.', 'tongue', 'sweet.', 'pinch', 'jelly', 'flavor', 'floods', 'breathe', 'nose.', 'sensors', 'brain', 'smell.', 'swells', 'mucus.', "can't", 'plain', 'never', 'catch']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #120f33'}} />
    <Grain opacity={0.035} />
    <Vignette strength={0.14} />
  </AbsoluteFill>
);
export const tasteFrames = Math.ceil((timing.duration + TAIL) * FPS);
