import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FontFaces} from '../lib';
import {Face, Expression} from './Face';
import {Figure, poses, mixPose} from './Cast';
import {HookTitle, ChoiceBeat} from './Hook';
import {KeyLight, SpeedLines, Hit, Flash} from './fx';

/* Preview compositions for the v5 kit (QA only; register them in Root.tsx while testing, then remove).
   v5-faces: every expression · v5-cast: rig + poses · v5-ws: WonderSynapse frame-0 · v5-sff: SecretFootFiles frame-0 · v5-choice · v5-reel: all of them in 11 s (330 frames). */

const EXPR: Expression[] = ['calm', 'joy', 'shock', 'fear', 'pain', 'sad', 'determined', 'dizzy', 'relief', 'worry'];

export const V5Faces: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#f4efe6, #e3dccf)'}}>
      <FontFaces />
      {EXPR.map((e, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 290 + col * 500, y = 230 + row * 352;
        return (
          <React.Fragment key={e}>
            <Face x={x} y={y} size={230} expression={e} hair={(['short', 'curly', 'swept', 'buzz', 'afro', 'long', 'bun', 'short', 'curly', 'swept'] as const)[i]} skin={['#f1c9a5', '#8d5524', '#c68642', '#e0ac69', '#6b4423', '#f6d3b3', '#a0663a', '#d9a07a', '#5c3a21', '#c98f65'][i]} hairColor={['#2b1a10', '#111', '#5a3a1a', '#1b1209', '#111', '#8a5a2b', '#1b1209', '#3a2614', '#111', '#2b1a10'][i]} blink={false} seed={i} shirt={['#3a6ea5', '#c0392b', '#16a085', '#8e44ad', '#2c3e50', '#d35400', '#27ae60', '#2980b9', '#7f8c8d', '#e67e22'][i]} />
            <div style={{position: 'absolute', left: x - 200, width: 400, top: y + 128, textAlign: 'center', fontFamily: 'Bebas', fontSize: 44, color: '#222'}}>{e.toUpperCase()}</div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', top: 22, width: '100%', textAlign: 'center', fontFamily: 'Bebas', fontSize: 50, color: '#333'}}>v5 Face · {f}</div>
    </AbsoluteFill>
  );
};

export const V5Cast: React.FC = () => {
  const f = useCurrentFrame();
  const kit = {kind: 'kit' as const, top: '#d4202c', trim: '#ffffff', bottom: '#ffffff', socks: '#d4202c', shoes: '#111214', number: '9'};
  const kit2 = {kind: 'kit' as const, top: '#ffd200', trim: '#111111', bottom: '#111111', socks: '#ffd200', shoes: '#111214'};
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0d2a1a, #134d2c 60%, #1d6b3c)'}}>
      <FontFaces />
      <KeyLight cy={700} strength={0.25} />
      <Figure x={260} y={760} s={1.1} pose={poses.stand(f)} outfit={kit} look={{skin: '#c68642', hair: 'short', hairColor: '#1b1209', rim: '#ffd27a'}} face={{expression: 'determined'}} glow="rgba(255,214,120,0.35)" />
      <Figure x={780} y={760} s={1.1} dir={-1} pose={poses.run(f / 2.6, 0.9)} outfit={kit2} look={{skin: '#8d5524', hair: 'buzz', hairColor: '#111', rim: '#ffd27a'}} face={{expression: 'joy'}} glow="rgba(255,214,120,0.35)" />
      <Figure x={230} y={1360} s={1.0} pose={poses.kick(((f % 40) / 40))} outfit={kit} look={{skin: '#e0ac69', hair: 'swept', hairColor: '#3a2614'}} face={{expression: 'determined'}} />
      <Figure x={560} y={1360} s={1.0} pose={poses.celebrate(f)} outfit={kit2} look={{skin: '#6b4423', hair: 'afro', hairColor: '#111'}} face={{expression: 'joy'}} />
      <Figure x={880} y={1360} s={1.0} dir={-1} pose={poses.bend(0.8)} outfit={kit} look={{skin: '#f1c27d', hair: 'curly', hairColor: '#5a3a1a'}} face={{expression: 'sad'}} />
      <Figure x={300} y={1860} s={0.85} pose={poses.holdHead(1)} outfit={{kind: 'tee', top: '#3a6ea5', bottom: '#2a2f3a', shoes: '#eeeeee'}} look={{skin: '#d9a07a', hair: 'short', hairColor: '#2b1a10'}} face={{expression: 'dizzy'}} />
      <Figure x={760} y={1860} s={0.85} dir={-1} pose={mixPose(poses.stand(f), poses.shrug(1), 1)} outfit={{kind: 'shirt', top: '#f5f5f5', bottom: '#1f2a44', shoes: '#3a2a1a'}} look={{skin: '#c98f65', hair: 'buzz', hairColor: '#111', beard: 'stubble'}} face={{expression: 'worry'}} />
    </AbsoluteFill>
  );
};

/* WonderSynapse frame 0 (v5): the symptom on a face, lit, ≤4 words. */
export const V5Ws: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #e9fbff 0%, #9fdcec 38%, #2c7c93 100%)'}}>
      <FontFaces />
      <SpeedLines f={f} cx={540} cy={860} color="#ffffff" opacity={0.28} inner={420} />
      <Hit f={f} at={0} amp={10} zoom={0.06}>
        <Face x={540} y={860} size={760} expression="dizzy" hair="short" skin="#e0ac69" hairColor="#2b1a10" shirt="#ff6b6b" rim="#38e1ff" yaw={Math.sin(f / 6) * 0.25} tilt={Math.sin(f / 8) * 5} talk={f > 6 && f < 50 ? 0.7 : 0} />
      </Hit>
      <HookTitle words={['WATCH', 'HIS', 'EYES']} f={f} at={0} y={250} size={150} accentWords={[2]} accent="#ff6b6b" font="Bebas" />
    </AbsoluteFill>
  );
};

/* SecretFootFiles frame 0 (v5): floodlit, a face with a feeling, the name first. */
export const V5Sff: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0b0f17, #1a2433 55%, #0b0f17)'}}>
      <FontFaces />
      <KeyLight cx={540} cy={980} r={820} color="255,214,140" strength={0.5} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 560, height: 300, background: '#111', border: '6px solid #d4a017', borderRadius: 14, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 34px', boxShadow: '0 0 60px rgba(212,160,23,0.35)'}}>
        <div style={{fontFamily: 'Bebas', fontSize: 54, color: '#d4a017', letterSpacing: 3}}>DEPARTURES · POZNAŃ</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Bebas', fontSize: 86, color: '#fff'}}>
          <span>09:15 ENGLAND</span>
          <span style={{color: '#ff4d4d'}}>CANCELLED</span>
        </div>
      </div>
      <Flash f={f} at={0} color="#ff4d4d" peak={0.3} />
      <Figure x={560} y={2050} s={2.6} pose={mixPose(poses.stand(f), poses.slump(1), Math.min(1, 0.35 + f / 24))} outfit={{kind: 'tee', top: '#2c3e50', bottom: '#1f2a44', shoes: '#eee'}} look={{skin: '#f1c9a5', hair: 'short', hairColor: '#3a2614', rim: '#ffd27a'}} face={{expression: 'shock', to: 'sad', t: Math.max(0, (f - 30) / 20), gaze: [-0.4, -0.6]}} ambient={0.9} glow="rgba(255,214,120,0.45)" shadow={false} />
      <HookTitle words={['LEWANDOWSKI', 'TO', 'BLACKBURN?']} f={f} at={0} y={250} size={120} accentWords={[0]} accent="#d4a017" font="Bebas" />
    </AbsoluteFill>
  );
};

export const V5Choice: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#141a24, #0b0f17)'}}>
      <FontFaces />
      <HookTitle words={['GUESS', 'BLACKBURN\u2019S', 'FATE']} f={f} at={0} y={330} size={110} accentWords={[1]} accent="#d4a017" />
      <ChoiceBeat f={f} at={6} a="CHAMPIONS" b="RELEGATED" answer="b" y={820} />
    </AbsoluteFill>
  );
};

/* 11 s preview of the whole kit: two v5 frame-0 hooks, the cast in motion, the choice beat. */
export const V5Reel: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence from={0} durationInFrames={75}><V5Ws /></Sequence>
    <Sequence from={75} durationInFrames={75}><V5Sff /></Sequence>
    <Sequence from={150} durationInFrames={90}><V5Cast /></Sequence>
    <Sequence from={240} durationInFrames={90}><V5Choice /></Sequence>
  </AbsoluteFill>
);
