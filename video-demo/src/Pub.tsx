import React from 'react';
import {AbsoluteFill, Sequence, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/outfit/800.css';
import '@fontsource/outfit/900.css';

const fontFamily = 'Outfit';

// Palette : change ces valeurs pour ta marque
const BEIGE = '#F3EEE8';
const DARK = '#2E2520';
const ORANGE = '#D9663A';
const INK = '#2A221E';

const useSpring = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping}});
};

// Texte qui apparaît mot par mot. Mot entouré de *étoiles* = orange + souligné.
const Words: React.FC<{text: string; color?: string; size?: number; delay?: number}> = ({text, color = INK, size = 104, delay = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', padding: '0 60px', fontSize: size, fontWeight: 800, color, letterSpacing: -3, lineHeight: 1.15}}>
      {text.split(' ').map((w, i) => {
        const accent = w.startsWith('*');
        const word = w.replace(/\*/g, '');
        const s = spring({frame: frame - delay - i * 5, fps, config: {damping: 15}});
        const line = interpolate(frame - delay - i * 5, [8, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <span key={i} style={{position: 'relative', opacity: s, transform: `translateY(${(1 - s) * 40}px)`, filter: `blur(${(1 - s) * 8}px)`, color: accent ? ORANGE : undefined}}>
            {word}
            {accent && <span style={{position: 'absolute', left: 0, bottom: 4, height: 9, borderRadius: 9, background: ORANGE, width: `${line * 100}%`}} />}
          </span>
        );
      })}
    </div>
  );
};

const SlideUp: React.FC<{delay?: number; children: React.ReactNode; rotate?: number}> = ({delay = 0, children, rotate = -2}) => {
  const s = useSpring(delay, 13);
  return <div style={{opacity: s, transform: `translateY(${(1 - s) * 300}px) rotate(${(1 - s) * rotate * 4 + rotate}deg)`}}>{children}</div>;
};

const card: React.CSSProperties = {background: '#FBF8F4', borderRadius: 44, boxShadow: '0 40px 80px rgba(60,40,30,.18)', overflow: 'hidden'};

const Scene: React.FC<{title: React.ReactNode; children?: React.ReactNode}> = ({title, children}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 300, gap: 160}}>
    {title}
    {children}
  </AbsoluteFill>
);

// Scène 1 : devanture
const Storefront = () => (
  <SlideUp delay={18}>
    <div style={{...card, width: 860, height: 620, position: 'relative'}}>
      <div style={{display: 'flex', justifyContent: 'space-around', height: 190}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{width: 110, background: ORANGE, borderRadius: '0 0 40px 40px'}} />
        ))}
      </div>
      <div style={{position: 'absolute', top: 210, left: '50%', transform: 'translateX(-50%)', background: INK, color: 'white', padding: '22px 46px', borderRadius: 22, fontSize: 40, fontWeight: 700, letterSpacing: 6, whiteSpace: 'nowrap'}}>
        VOTRE ENTREPRISE
      </div>
      <div style={{position: 'absolute', left: 60, top: 340, width: 440, height: 200, borderRadius: 24, background: '#D6E6F2'}} />
      <div style={{position: 'absolute', right: 70, top: 320, width: 200, height: 300, borderRadius: '24px 24px 0 0', background: '#B8A48C'}} />
    </div>
  </SlideUp>
);

// Scène 2 : carte d'identité
const IdCard = () => {
  const frame = useCurrentFrame();
  const mrz = 'IDFRA<<MAISON<BELLE<ANSE<<<<<<<<971';
  const shown = Math.max(0, Math.floor((frame - 40) * 1.2));
  return (
    <SlideUp delay={14} rotate={-1.5}>
      <div style={{...card, width: 900}}>
        <div style={{background: '#3A302B', color: 'white', display: 'flex', justifyContent: 'space-between', padding: '34px 46px', fontSize: 30, fontWeight: 700, letterSpacing: 5}}>
          <span>CARTE D'IDENTITÉ</span>
          <span style={{color: ORANGE}}>RÉSEAUX</span>
        </div>
        <div style={{display: 'flex', gap: 46, padding: 46, alignItems: 'center'}}>
          <div style={{width: 190, height: 190, borderRadius: '50%', border: `8px solid ${ORANGE}`, background: 'radial-gradient(circle at 40% 40%, #F2B544, #A0521D)'}} />
          <div style={{color: INK}}>
            <div style={{fontSize: 24, letterSpacing: 4, opacity: 0.6}}>NOM</div>
            <div style={{fontSize: 50, fontWeight: 800}}>Maison Belle-Anse</div>
            <div style={{fontSize: 24, letterSpacing: 4, opacity: 0.6, marginTop: 20}}>PROFESSION</div>
            <div style={{fontSize: 34, fontWeight: 600}}>Restaurant · Le Gosier</div>
          </div>
        </div>
        <div style={{padding: '0 46px 46px', fontSize: 28, letterSpacing: 6, color: '#B9ADA3', fontFamily: 'monospace'}}>{mrz.slice(0, shown)}</div>
      </div>
    </SlideUp>
  );
};

// Affiche dessinée en CSS. Remplace-la par <Img src={staticFile('affiche.jpg')} /> avec tes vraies affiches dans public/
const Poster: React.FC<{bg: string; title: string; price: string; w?: number}> = ({bg, title, price, w = 260}) => (
  <div style={{width: w, height: w * 1.45, borderRadius: 22, background: bg, position: 'relative', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', top: '8%', width: '100%', textAlign: 'center', color: 'white', fontWeight: 900, fontSize: w * 0.15, lineHeight: 1, textShadow: '0 4px 0 rgba(0,0,0,.3)'}}>{title}</div>
    <div style={{position: 'absolute', top: '45%', left: '50%', transform: 'translateX(-50%) rotate(-8deg)', background: '#E8322A', color: 'white', fontWeight: 900, fontSize: w * 0.2, padding: `${w * 0.04}px ${w * 0.08}px`, borderRadius: 14, border: '4px solid white'}}>{price}</div>
  </div>
);

// Scène 3 : barre IA qui écrit toute seule
const AiBar = () => {
  const frame = useCurrentFrame();
  const prompt = 'affiche promo écouteurs 59€';
  const typed = prompt.slice(0, Math.max(0, Math.floor((frame - 20) / 2)));
  const cursor = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <SlideUp delay={8} rotate={0}>
        <div style={{...card, width: 860, padding: '40px 50px', borderRadius: 80, fontSize: 44, display: 'flex', gap: 24, color: INK, zIndex: 2, position: 'relative'}}>
          <span style={{color: '#6C4CE0', fontWeight: 800}}>✦ IA</span>
          <span>{typed}<span style={{opacity: cursor ? 1 : 0, color: '#6C4CE0'}}>|</span></span>
        </div>
      </SlideUp>
      <SlideUp delay={50} rotate={0}>
        <div style={{marginTop: -30, padding: 18, background: INK, borderRadius: 70}}>
          <Poster bg="linear-gradient(160deg,#2B5BD7,#E8322A)" title="SONIX STORE" price="59€" w={480} />
        </div>
      </SlideUp>
    </div>
  );
};

// Scène 4 : grille d'affiches avec entrée glitch
const Grid = () => {
  const frame = useCurrentFrame();
  const posters = [
    ['linear-gradient(160deg,#2B5BD7,#E8322A)', 'SONIX', '59€'],
    ['linear-gradient(160deg,#F5C518,#E2552B)', 'BURGER', '12€'],
    ['linear-gradient(160deg,#111,#C8102E)', 'DROP 04', '45€'],
    ['linear-gradient(160deg,#1F7A5A,#E89A2B)', 'SMASH', '9€'],
    ['linear-gradient(160deg,#B3122E,#2B1B1B)', 'DRIP', '35€'],
    ['linear-gradient(160deg,#5B2BD7,#D72BB0)', 'BASS', '65€'],
  ] as const;
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 280px)', gap: 30}}>
      {posters.map(([bg, t, p], i) => {
        const local = frame - 15 - i * 4;
        const glitch = interpolate(local, [0, 14], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const jitter = glitch > 0 ? Math.sin(local * 7) * 30 * glitch : 0;
        return (
          <div key={i} style={{opacity: local < 0 ? 0 : 1, transform: `translateX(${jitter}px)`, filter: `blur(${glitch * 10}px) saturate(${1 + glitch * 2}) hue-rotate(${glitch * 90}deg)`}}>
            <Poster bg={bg} title={t} price={p} w={280} />
          </div>
        );
      })}
    </div>
  );
};

// Scène 5 : fin
const EndCard = () => {
  const s = useSpring(25, 12);
  return (
    <div style={{display: 'flex', gap: 40, transform: `scale(${0.8 + s * 0.2})`, opacity: s}}>
      <div style={{...card, width: 400, height: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 800, color: ORANGE}}>Logo</div>
      <Poster bg="linear-gradient(160deg,#E2338C,#F5C518)" title="LE BOKIT" price="8€" w={360} />
    </div>
  );
};

export const Pub = () => {
  const frame = useCurrentFrame();
  const bg = interpolateColors(frame, [255, 275, 355, 375], [BEIGE, DARK, DARK, BEIGE]);
  const fg = interpolateColors(frame, [255, 275, 355, 375], [INK, '#FFFFFF', '#FFFFFF', INK]);
  return (
    <AbsoluteFill style={{background: bg, fontFamily}}>
      <Sequence durationInFrames={90}>
        <Scene title={<Words text="Vous avez une *entreprise,* ou un projet" />}><Storefront /></Scene>
      </Sequence>
      <Sequence from={90} durationInFrames={90}>
        <Scene title={<Words text="Sur les réseaux," />}><IdCard /></Scene>
      </Sequence>
      <Sequence from={180} durationInFrames={90}>
        <Scene title={<Words text="Mais vos affiches..." />}><AiBar /></Scene>
      </Sequence>
      <Sequence from={270} durationInFrames={90}>
        <Scene title={<Words text="Résultat :" color={fg} />}><Grid /></Scene>
      </Sequence>
      <Sequence from={360}>
        <Scene title={<Words text="Logo, affiches, *vidéos,* on s'en occupe." size={92} />}><EndCard /></Scene>
      </Sequence>
    </AbsoluteFill>
  );
};
