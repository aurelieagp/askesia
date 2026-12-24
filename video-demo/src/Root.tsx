import {Composition} from 'remotion';
import {Pub} from './Pub';
import {AURE_DURATION, AureVisuals} from './AureVisuals';
import {AVENTURE_DURATION, AventureCetaces} from './AventureCetaces';
import {JOURNEE_DURATION, JourneeEssai} from './JourneeEssai';
import {PUB_SERVICES_DURATION, PubServices} from './PubServices';

export const Root = () => (
  <>
    <Composition id="AureVisuals" component={AureVisuals} durationInFrames={AURE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="AventureCetaces" component={AventureCetaces} durationInFrames={AVENTURE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PubServices" component={PubServices} durationInFrames={PUB_SERVICES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="JourneeEssai" component={JourneeEssai} durationInFrames={JOURNEE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Pub"component={Pub} durationInFrames={450} fps={30} width={1080} height={1920} />
  </>
);
