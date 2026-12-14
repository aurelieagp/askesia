import React from 'react';
import {AbsoluteFill, Img, Sequence, getStaticFiles, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';

// Charte et animations reprises de AureVisuals.tsx (copiées pour ne pas toucher ce fichier)
const NOIR = '#18130E';
const CREME = '#EEE9E5';
const BRUN = '#775537';
const OR = '#F7C83B';
const OR_FONCE = '#CE9C03';
const SERIF = "'Times New Roman', 'Liberation Serif', Tinos, serif";
const SANS = 'Montserrat';

// Couleurs d'Aventure Cétacés (relevées sur leur logo Instagram), pour le début de la vidéo
const BLEU = '#3B85E6';
const OCEAN = '#0A2342';

const S = 90; // 3 s par scène
export const AVENTURE_DURATION = 450; // 15 s

// Cercle en % de l'écran du téléphone. La capture ne montre pas de date : il entoure le dernier post (1re case de la grille).
const DATE_CIRCLE = {x: 17, y: 77, w: 31, h: 22};

const IG_FILE = 'aventure-cetaces-ig.png';

const useSpring = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping}});
};

// Titre mot par mot. *mot* = doré et souligné.
const Words: React.FC<{text: string; color: string; size?: number; delay?: number; accent?: string; underline?: string}> = ({text, color, size = 120, delay = 0, accent: accentColor = OR, underline = OR_FONCE}) => {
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
          <span key={i} style={{position: 'relative', opacity: s, transform: `translateY(${(1 - s) * 40}px)`, filter: `blur(${(1 - s) * 8}px)`, color: accent ? accentColor : undefined}}>
            {word}
            {accent && <span style={{position: 'absolute', left: 0, bottom: 2, height: 8, borderRadius: 8, background: underline, width: `${line * 100}%`}} />}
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

const Scene: React.FC<{title: React.ReactNode; children?: React.ReactNode; gap?: number}> = ({title, children, gap = 110}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 280, gap}}>
    {title}
    {children}
  </AbsoluteFill>
);

// 1. Étoiles + avis
const Reviews: React.FC<{star: string}> = ({star}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const label = useSpring(40, 14);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
      <div style={{display: 'flex', gap: 18}}>
        {[0, 1, 2, 3, 4].map((i) => {
          const s = spring({frame: frame - 22 - i * 4, fps, config: {damping: 9}});
          return <span key={i} style={{fontSize: 96, color: star, transform: `scale(${s})`, display: 'inline-block'}}>★</span>;
        })}
      </div>
      <div style={{opacity: label, transform: `translateY(${(1 - label) * 30}px)`, fontFamily: SANS, fontWeight: 700, fontSize: 44, color: CREME}}>
        119 avis parlent de cachalots
      </div>
    </div>
  );
};

// 2. Téléphone avec la capture Instagram, zoom avant léger + cercle autour de la date
const Phone: React.FC<{ring: string}> = ({ring}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, S], [1, 1.08]);
  const draw = interpolate(frame, [40, 65], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const hasShot = getStaticFiles().some((f) => f.name === IG_FILE);
  const c = DATE_CIRCLE;
  return (
    <SlideUp delay={12} rotate={0}>
      <div style={{padding: 18, background: '#000', borderRadius: 70, border: `3px solid ${BRUN}`, boxShadow: '0 40px 90px rgba(0,0,0,.45)'}}>
        <div style={{width: 440, height: 860, borderRadius: 54, overflow: 'hidden', position: 'relative', background: CREME}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`}}>
            {hasShot ? (
              <Img src={staticFile(IG_FILE)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
            ) : (
              <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: BRUN, textAlign: 'center'}}>
                {IG_FILE}
                <br />
                manquante
              </div>
            )}
            <svg viewBox="0 0 440 860" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
              <ellipse cx={(c.x / 100) * 440} cy={(c.y / 100) * 860} rx={(c.w / 200) * 440} ry={(c.h / 200) * 860} fill="none" stroke={ring} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </SlideUp>
  );
};

// 3. Cadre de Reel vide (concept), sans photo de l'entreprise
const ReelConcept = () => {
  const frame = useCurrentFrame();
  const badge = spring({frame: frame - 34, fps: 30, config: {damping: 9}});
  const line = `2px solid rgba(238,233,229,.55)`;
  return (
    <SlideUp delay={12} rotate={-1.5}>
      <div style={{width: 480, height: 853, borderRadius: 44, border: line, position: 'relative', fontFamily: SANS}}>
        <div style={{position: 'absolute', top: 30, left: 30, transform: `scale(${badge})`, transformOrigin: 'left top', background: OR, color: NOIR, fontWeight: 800, fontSize: 40, letterSpacing: 4, padding: '14px 30px', borderRadius: 40}}>
          CONCEPT
        </div>
        <div style={{position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%,-50%)', width: 150, height: 150, borderRadius: '50%', border: line, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 0, height: 0, marginLeft: 14, borderTop: '30px solid transparent', borderBottom: '30px solid transparent', borderLeft: '48px solid rgba(238,233,229,.75)'}} />
        </div>
        <div style={{position: 'absolute', right: 30, bottom: 150, display: 'flex', flexDirection: 'column', gap: 34}}>
          {[0, 1, 2].map((i) => <div key={i} style={{width: 54, height: 54, borderRadius: '50%', border: line}} />)}
        </div>
        <div style={{position: 'absolute', left: 30, right: 110, bottom: 40, color: CREME, fontWeight: 700, fontSize: 34, lineHeight: 1.25}}>
          <span style={{color: OR}}>Reel :</span> la rencontre avec les cachalots
        </div>
      </div>
    </SlideUp>
  );
};

// 4. Fin : logo, question, @
const End = () => {
  const logo = useSpring(0, 13);
  const at = useSpring(40, 14);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 60}}>
      <Img src={staticFile('logo-stack.png')} style={{width: 620, opacity: logo, transform: `translateY(${(1 - logo) * 80}px)`}} />
      <Words text="On en parle *avant janvier* ?" color={CREME} size={110} delay={14} />
      <div style={{opacity: at, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: OR}}>@aurelieeagp</div>
    </AbsoluteFill>
  );
};

// 5. Cadeau : mini audit offert
const Gift = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: frame - 4, fps, config: {damping: 8}});
  const badge = spring({frame: frame - 40, fps, config: {damping: 9}});
  const cta = useSpring(55, 14);
  const bar = (w: number) => <div style={{height: 18, width: `${w}%`, borderRadius: 9, background: 'rgba(119,85,55,.22)'}} />;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50}}>
      <SlideUp delay={14} rotate={-1.5}>
        <div style={{position: 'relative', width: 820, background: CREME, borderRadius: 44, boxShadow: '0 40px 90px rgba(0,0,0,.45)', fontFamily: SANS, color: NOIR}}>
          <span style={{position: 'absolute', top: -105, right: -35, fontSize: 125, transform: `scale(${pop}) rotate(${(1 - pop) * -30 + 8}deg)`}}>🎁</span>
          <div style={{background: BRUN, color: CREME, padding: '34px 46px', fontSize: 27, fontWeight: 800, letterSpacing: 3, borderRadius: '44px 44px 0 0'}}>MINI AUDIT DE COMMUNICATION</div>
          <div style={{padding: 46, display: 'flex', flexDirection: 'column', gap: 22}}>
            <div style={{fontSize: 24, letterSpacing: 4, color: BRUN, fontWeight: 700}}>PRÉPARÉ POUR</div>
            <div style={{fontFamily: SERIF, fontSize: 64, fontWeight: 700, marginBottom: 10}}>Aventure Cétacés</div>
            {bar(92)}{bar(78)}{bar(85)}{bar(60)}
            <div style={{alignSelf: 'flex-start', marginTop: 16, transform: `scale(${badge})`, transformOrigin: 'left center', background: OR, fontWeight: 800, fontSize: 32, letterSpacing: 2, padding: '16px 34px', borderRadius: 40}}>
              GRATUIT · SANS ENGAGEMENT
            </div>
          </div>
        </div>
      </SlideUp>
      <div style={{opacity: cta, transform: `translateY(${(1 - cta) * 30}px)`, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: CREME, textAlign: 'center'}}>
        Répondez <span style={{color: OR}}>« AUDIT »</span> et je vous l'envoie
      </div>
    </div>
  );
};

export const AventureCetaces = () => {
  const frame = useCurrentFrame();
  // Scène 1 aux couleurs d'Aventure Cétacés, glissement pendant la scène 2, puis Auré'Visuals
  const t = [S - 10, S * 2 + 10];
  const bg = interpolateColors(frame, t, [OCEAN, NOIR]);
  const halo = interpolateColors(frame, t, ['rgba(59,133,230,.35)', 'rgba(119,85,55,.35)']);
  // passer par le blanc évite la teinte grise entre bleu et or
  const accent = interpolateColors(frame, [t[0], (t[0] + t[1]) / 2, t[1]], [BLEU, '#FFFFFF', OR]);
  const underline = interpolateColors(frame, t, ['#FFFFFF', OR_FONCE]);
  const text = interpolateColors(frame, t, ['#FFFFFF', CREME]);
  const w = {color: text, accent, underline};
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${halo}, transparent 70%), ${bg}`}}>
      <Sequence durationInFrames={S}>
        <Scene title={<><Words text="*Aventure Cétacés* :" size={150} {...w} /><Words text="les cachalots fascinent" size={100} delay={12} {...w} /></>} gap={90}>
          <Reviews star={accent} />
        </Scene>
      </Sequence>
      <Sequence from={S} durationInFrames={S}>
        <Scene title={<Words text="Dernier post : *novembre 2024*" {...w} />} gap={70}><Phone ring={accent} /></Scene>
      </Sequence>
      <Sequence from={S * 2} durationInFrames={S}>
        <Scene title={<Words text="La saison commence en *janvier*" size={104} {...w} />} gap={70}><ReelConcept /></Scene>
      </Sequence>
      <Sequence from={S * 3} durationInFrames={75}>
        <End />
      </Sequence>
      <Sequence from={S * 3 + 75}>
        <Scene title={<Words text="J'ai un *cadeau* pour vous" {...w} />} gap={130}><Gift /></Scene>
      </Sequence>
    </AbsoluteFill>
  );
};
