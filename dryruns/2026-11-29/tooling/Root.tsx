import React from 'react';
import {Composition} from 'remotion';
import {DryWonderVideo, dryWonderFrames} from './DryWonder';
import {DryHistVideo, dryHistFrames} from './DryHist';
import {DryFootVideo, dryFootFrames} from './DryFoot';
import {DryNoorVideo, dryNoorFrames} from './DryNoor';
// Pilot compositions (wonder/foot/hist/noor) import scene JSON that is not shipped in kit-v3.tgz, so only
// the compositions made in this run are registered here.
export const Root: React.FC = () => (
  <>
    <Composition id="dws" component={DryWonderVideo} durationInFrames={dryWonderFrames} fps={30} width={1080} height={1920} />
    <Composition id="dhm" component={DryHistVideo} durationInFrames={dryHistFrames} fps={30} width={1080} height={1920} />
    <Composition id="dsf" component={DryFootVideo} durationInFrames={dryFootFrames} fps={30} width={1080} height={1920} />
    <Composition id="dnoor" component={DryNoorVideo} durationInFrames={dryNoorFrames} fps={30} width={1080} height={1920} />
  </>
);
