import {Composition} from 'remotion';
import {Pub} from './Pub';

export const Root = () => (
  <Composition id="Pub" component={Pub} durationInFrames={450} fps={30} width={1080} height={1920} />
);
