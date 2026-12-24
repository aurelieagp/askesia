import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/montserrat/700.css';

// Style « Série épisode » : un mot à la fois, cartes jaune pastel, titre calligraphié.
const S = 30;
const OR = '#F7C83C';
const serif = '"Playfair Display", serif';

type Mot = [string, number, number, boolean?]; // texte, début (s), fin (s), mot-clé

const Mots = ({mots}: {mots: Mot[]}) => {
  const t = useCurrentFrame() / S;
  const m = mots.find(([, a, b]) => t >= a && t < b);
  if (!m) return null;
  const [txt, , , cle] = m;
  return (
    <div style={{position: 'absolute', top: '58%', width: '100%', textAlign: 'center', transform: 'translateY(-50%)',
      fontFamily: serif, fontSize: cle ? 84 : 64, color: cle ? OR : '#fff', textShadow: '0 2px 6px rgba(0,0,0,.6)'}}>
      {txt}
    </div>
  );
};

// Plan horizontal recadré en 9:16 avec une légère poussée.
const Plan = ({src, from, dur, rate = 1, x = '50%'}: {src: string; from: number; dur: number; rate?: number; x?: string}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * S], [1.0, 1.08]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * S)} playbackRate={rate} volume={0.4}
        style={{height: '100%', width: 'auto', position: 'absolute', left: x, top: 0,
          transform: `translateX(-50%) scale(${z})`, filter: 'saturate(1.1) contrast(1.04)'}} />
    </AbsoluteFill>
  );
};

const Carte = ({txt, italic, couleur = '#C9A227'}: {txt: string; italic?: boolean; couleur?: string}) => (
  <AbsoluteFill style={{background: '#EEE0AB', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontFamily: serif, fontStyle: italic ? 'italic' : 'normal', fontSize: 110, color: couleur}}>{txt}</div>
  </AbsoluteFill>
);

const Titre = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, 36, 44], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
  const y = interpolate(f, [0, 10], [20, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${y}px)`,
      textShadow: '0 3px 10px rgba(0,0,0,.55)'}}>
      <div style={{display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: '"Great Vibes", cursive', fontSize: 230, color: OR, lineHeight: 1}}>U</span>
        <span style={{fontFamily: '"Times New Roman", serif', fontWeight: 700, fontSize: 92, color: '#fff', letterSpacing: '-0.04em'}}>ne journée</span>
      </div>
      <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 96, color: OR, marginTop: -10}}>AVEC MOI</div>
      <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color: '#fff', letterSpacing: '0.3em', marginTop: 14}}>ÉPISODE 01</div>
    </AbsoluteFill>
  );
};

const Fin = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 1000, height: 562, borderRadius: 40, overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile('journee/titre.mp4')} startFrom={15} muted style={{width: '100%'}} />
      </div>
      <div style={{position: 'absolute', top: '58%', fontFamily: serif, fontSize: 64, color: '#fff',
        opacity: interpolate(f, [20, 30], [0, 1], {extrapolateRight: 'clamp'})}}>
        à demain
      </div>
      <div style={{position: 'absolute', bottom: 300, fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color: OR,
        letterSpacing: '0.15em', opacity: interpolate(f, [40, 50], [0, 1], {extrapolateRight: 'clamp'})}}>
        @AURELIEEAGP
      </div>
    </AbsoluteFill>
  );
};

// Timeline (secondes)
const T = {carte1: [0, 0.6], route: [0.6, 4.6], salle: [4.6, 6.6], carte2: [6.6, 7.2], fin: [7.2, 10.2]} as const;
const seq = ([a, b]: readonly [number, number]) => ({from: Math.round(a * S), durationInFrames: Math.round((b - a) * S)});
export const JOURNEE_DURATION = Math.round(T.fin[1] * S);

export const JourneeEssai = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence {...seq(T.carte1)}><Carte txt="lundi" italic /></Sequence>
    <Sequence {...seq(T.route)}><Plan src="journee/route.mp4" from={2.7} dur={4} x="55%" /></Sequence>
    <Sequence from={Math.round(0.7 * S)} durationInFrames={45}><Titre /></Sequence>
    <Sequence {...seq(T.salle)}><Plan src="journee/salle.mp4" from={0} dur={2} rate={0.75} x="42%" /></Sequence>
    <Sequence {...seq(T.carte2)}><Carte txt="la suite…" italic /></Sequence>
    <Sequence {...seq(T.fin)}><Fin /></Sequence>
    <Mots mots={[
      ['on', 2.3, 2.6], ['démarre', 2.6, 3.1, true], ['direction', 3.1, 3.7], ['la', 3.7, 3.95], ['salle', 3.95, 4.6, true],
      ['objectif', 4.6, 5.2, true], ['se', 5.2, 5.5], ['dépasser', 5.5, 6.6, true],
    ]} />
  </AbsoluteFill>
);
