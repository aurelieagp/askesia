import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';

// Charte Auré'Visuals
const NOIR = '#18130E';
const CREME = '#EEE9E5';
const SABLE = '#E2DDD3'; // fond clair du site ("Un aperçu de mon univers")
const BRUN = '#775537';
const OR_CLAIR = '#FFF185';
const OR = '#F7C83B';
const OR_FONCE = '#CE9C03';
const SERIF = "'Times New Roman', 'Liberation Serif', Tinos, serif";
const SANS = 'Montserrat';

const S = 90; // durée d'une scène (3 s)

const useSpring = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping}});
};

// Titre mot par mot. *mot* = doré et souligné.
const Words: React.FC<{text: string; color: string; size?: number; delay?: number}> = ({text, color, size = 120, delay = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  let group = false;
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 30px', padding: '0 70px', fontFamily: SERIF, fontSize: size, fontWeight: 700, color, letterSpacing: -2, lineHeight: 1.08, textAlign: 'center'}}>
      {words.map((w, i) => {
        if (w.startsWith('*')) group = true;
        const accent = group;
        if (w.endsWith('*')) group = false;
        const word = w.replace(/\*/g, '');
        const s = spring({frame: frame - delay - i * 5, fps, config: {damping: 15}});
        const line = interpolate(frame - delay - i * 5, [8, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <span key={i} style={{position: 'relative', opacity: s, transform: `translateY(${(1 - s) * 40}px)`, filter: `blur(${(1 - s) * 8}px)`, color: accent ? OR : undefined}}>
            {word}
            {accent && <span style={{position: 'absolute', left: 0, bottom: 2, height: 8, borderRadius: 8, background: OR_FONCE, width: `${line * 100}%`}} />}
          </span>
        );
      })}
    </div>
  );
};

const SlideUp: React.FC<{delay?: number; rotate?: number; children: React.ReactNode}> = ({delay = 0, rotate = -2, children}) => {
  const s = useSpring(delay, 13);
  return <div style={{opacity: s, transform: `translateY(${(1 - s) * 300}px) rotate(${(1 - s) * rotate * 4 + rotate}deg)`}}>{children}</div>;
};

const card: React.CSSProperties = {background: CREME, borderRadius: 44, boxShadow: '0 40px 90px rgba(0,0,0,.45)', overflow: 'hidden', fontFamily: SANS};

const Scene: React.FC<{title: React.ReactNode; children?: React.ReactNode; gap?: number}> = ({title, children, gap = 150}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 280, gap}}>
    {title}
    {children}
  </AbsoluteFill>
);

// 1. Devanture aux couleurs de la marque
const Storefront = () => (
  <SlideUp delay={18}>
    <div style={{...card, width: 860, height: 640, position: 'relative'}}>
      <div style={{display: 'flex', height: 200}}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} style={{flex: 1, background: i % 2 ? CREME : OR, borderRadius: '0 0 50px 50px'}} />
        ))}
      </div>
      <div style={{position: 'absolute', top: 225, left: '50%', transform: 'translateX(-50%)', background: NOIR, color: OR, padding: '22px 46px', borderRadius: 22, fontSize: 38, fontWeight: 800, letterSpacing: 7, whiteSpace: 'nowrap'}}>
        VOTRE ENTREPRISE
      </div>
      <div style={{position: 'absolute', left: 60, top: 360, width: 440, height: 200, borderRadius: 24, background: `linear-gradient(135deg, ${OR_CLAIR}, #FFF8D6)`}} />
      <div style={{position: 'absolute', right: 70, top: 340, width: 200, height: 300, borderRadius: '24px 24px 0 0', background: BRUN}}>
        <div style={{position: 'absolute', left: 30, top: 140, width: 22, height: 22, borderRadius: '50%', background: OR}} />
      </div>
    </div>
  </SlideUp>
);

// 2. Carte d'identité réseaux (exemple : Gwadrink, ton projet du portfolio)
const IdCard = () => {
  const frame = useCurrentFrame();
  const mrz = 'IDFRA<<GWADRINK<<<<<<<<<<<<<<971';
  const shown = Math.max(0, Math.floor((frame - 40) * 1.2));
  return (
    <SlideUp delay={14} rotate={-1.5}>
      <div style={{...card, width: 900}}>
        <div style={{background: BRUN, color: CREME, display: 'flex', justifyContent: 'space-between', padding: '34px 46px', fontSize: 30, fontWeight: 800, letterSpacing: 5}}>
          <span>CARTE D'IDENTITÉ</span>
          <span style={{color: OR}}>RÉSEAUX</span>
        </div>
        <div style={{display: 'flex', gap: 46, padding: 46, alignItems: 'center', color: NOIR}}>
          <Img src={staticFile('pf/gwadrink.jpg')} style={{width: 200, height: 200, borderRadius: '50%', border: `8px solid ${OR}`, objectFit: 'cover'}} />
          <div>
            <div style={{fontSize: 24, letterSpacing: 4, color: BRUN, fontWeight: 700}}>NOM</div>
            <div style={{fontSize: 60, fontWeight: 700, fontFamily: SERIF}}>Gwadrink</div>
            <div style={{fontSize: 24, letterSpacing: 4, color: BRUN, fontWeight: 700, marginTop: 18}}>PROFESSION</div>
            <div style={{fontSize: 32, fontWeight: 700}}>Boisson locale · Guadeloupe</div>
          </div>
        </div>
        <div style={{padding: '0 46px 46px', fontSize: 28, letterSpacing: 6, color: '#A8998A', fontFamily: 'monospace'}}>{mrz.slice(0, shown)}</div>
      </div>
    </SlideUp>
  );
};

// Logo générique "vite fait"
const BlandLogo: React.FC<{broken?: number}> = ({broken = 0}) => {
  const frame = useCurrentFrame();
  const shake = broken > 0 ? Math.sin(frame * 2.3) * 14 * broken : 0;
  return (
    <div style={{width: 760, padding: 40, borderRadius: 50, border: `2px solid ${BRUN}`, transform: `translateX(${shake}px)`, filter: `grayscale(${broken}) blur(${broken * 4}px)`, opacity: 1 - broken * 0.5}}>
      <div style={{background: '#FFFFFF', borderRadius: 34, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontFamily: 'Arial, sans-serif', fontSize: 100, color: '#2557C9'}}>
        <span style={{fontSize: 110}}>⭐</span>LOGO
      </div>
      <div style={{display: 'flex', gap: 40, marginTop: 40}}>
        <div style={{flex: 1, height: 220, borderRadius: 24, background: '#3A302A'}} />
        <div style={{flex: 1, height: 220, borderRadius: 24, background: '#4A3D33'}} />
      </div>
    </div>
  );
};

// 3. Barre IA qui tape toute seule
const AiBar = () => {
  const frame = useCurrentFrame();
  const prompt = 'fais-moi un logo vite fait';
  const typed = prompt.slice(0, Math.max(0, Math.floor((frame - 14) / 1.6)));
  const cursor = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 60}}>
      <SlideUp delay={6} rotate={0}>
        <div style={{...card, width: 860, padding: '40px 50px', borderRadius: 80, fontSize: 42, display: 'flex', gap: 24, color: NOIR, fontWeight: 500}}>
          <span style={{color: OR_FONCE, fontWeight: 800}}>✦ IA</span>
          <span>{typed}<span style={{opacity: cursor ? 1 : 0, color: OR_FONCE}}>|</span></span>
        </div>
      </SlideUp>
      <SlideUp delay={52} rotate={0}><BlandLogo /></SlideUp>
    </div>
  );
};

// 4. ...le logo générique se casse
const Doubt = () => {
  const frame = useCurrentFrame();
  return <BlandLogo broken={interpolate(frame, [25, 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />;
};

// 5. Grille de tes vraies réalisations
const Grid = () => {
  const frame = useCurrentFrame();
  const items = [
    ['colibri', 'Logo'],
    ['phoenix', 'Identité'],
    ['gwadrink', 'Packaging'],
    ['azur', 'Logo'],
    ['delight', 'Identité'],
    ['max', 'Logo'],
  ];
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 440px)', gap: 34}}>
      {items.map(([img, tag], i) => {
        const local = frame - 12 - i * 5;
        const glitch = interpolate(local, [0, 14], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const jitter = glitch > 0 ? Math.sin(local * 7) * 30 * glitch : 0;
        return (
          <div key={img} style={{position: 'relative', opacity: local < 0 ? 0 : 1, transform: `translateX(${jitter}px)`, filter: `blur(${glitch * 10}px) saturate(${1 + glitch * 2})`}}>
            <Img src={staticFile(`pf/${img}.jpg`)} style={{width: 440, height: 330, objectFit: 'cover', borderRadius: 30, boxShadow: '0 20px 40px rgba(24,19,14,.25)'}} />
            <span style={{position: 'absolute', left: 20, bottom: 20, background: CREME, color: NOIR, fontFamily: SANS, fontWeight: 700, fontSize: 26, padding: '10px 24px', borderRadius: 30}}>{tag}</span>
          </div>
        );
      })}
    </div>
  );
};

// 6. Services + fin
const Services = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const icons = ['🖋️', '💎', '🎬', '📷', '🌴'];
  const end = spring({frame: frame - 55, fps, config: {damping: 13}});
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 70}}>
      <div style={{display: 'flex', gap: 40}}>
        {icons.map((ic, i) => {
          const s = spring({frame: frame - 20 - i * 4, fps, config: {damping: 9}});
          return <span key={i} style={{fontSize: 110, transform: `scale(${s}) translateY(${Math.sin((frame + i * 10) / 10) * 8}px)`}}>{ic}</span>;
        })}
      </div>
      <div style={{opacity: end, transform: `translateY(${(1 - end) * 80}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
        <Img src={staticFile('logo-stack.png')} style={{width: 560}} />
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: CREME, textAlign: 'center'}}>Des contenus qui donnent<br />envie d'agir !</div>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: NOIR, background: OR, padding: '22px 50px', borderRadius: 60}}>Pack dès 200€/mois · @aurelieeagp</div>
      </div>
    </div>
  );
};

export const AURE_DURATION = S * 6 + 60;

export const AureVisuals = () => {
  const frame = useCurrentFrame();
  // noir → sable pour la grille (comme le site) → noir
  const t = [S * 4 - 12, S * 4 + 6, S * 5 - 12, S * 5 + 6];
  const bg = interpolateColors(frame, t, [NOIR, SABLE, SABLE, NOIR]);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, rgba(119,85,55,.35), transparent 70%), ${bg}`}}>
      <Sequence durationInFrames={S}>
        <Scene title={<Words text="Vous avez une *entreprise,* ou un projet" color={CREME} />}><Storefront /></Scene>
      </Sequence>
      <Sequence from={S} durationInFrames={S}>
        <Scene title={<Words text="Sur les réseaux," color={CREME} />}><IdCard /></Scene>
      </Sequence>
      <Sequence from={S * 2} durationInFrames={S}>
        <Scene title={<Words text="Mais vos visuels" color={CREME} />} gap={110}><AiBar /></Scene>
      </Sequence>
      <Sequence from={S * 3} durationInFrames={S}>
        <Scene title={<Words text="donnent-ils vraiment *envie d'agir* ?" color={CREME} />}><Doubt /></Scene>
      </Sequence>
      <Sequence from={S * 4} durationInFrames={S}>
        <Scene title={<Words text="Résultat :" color={NOIR} size={130} />} gap={110}><Grid /></Scene>
      </Sequence>
      <Sequence from={S * 5}>
        <Scene title={<Words text="Logo, contenu *cinématique,* direction artistique." color={CREME} size={100} />} gap={90}><Services /></Scene>
      </Sequence>
    </AbsoluteFill>
  );
};
