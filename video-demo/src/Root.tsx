import {Composition} from 'remotion';
import {Pub} from './Pub';
import {AURE_DURATION, AureVisuals} from './AureVisuals';

export const Root = () => (
  <>
    <Composition id="AureVisuals" component={AureVisuals} durationInFrames={AURE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Pub" component={Pub} durationInFrames={450} fps={30} width={1080} height={1920} />
  </>
);
