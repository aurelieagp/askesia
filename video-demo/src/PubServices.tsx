import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/700.css';

const NOIR = '#18130E';
const CREME = '#EEE9E5';
const OR = '#F7C83B';
const OR_CLAIR = '#FFF185';
const OR_FONCE = '#CE9C03';
const SERIF = "'Times New Roman', 'Liberation Serif', Tinos, serif";
const SANS = 'Montserrat';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const INTRO = 125; // 0–4,2 s de la story cartoon
const SERV = 66; // une scène service
const SERVICES = [
  {titre: 'Reels et vidéos', sous: 'À partir de vos images', imgs: ['phoenix', 'gwadrink']},
  {titre: 'Visuels et carrousels', sous: 'Pour vos réseaux, chaque mois', imgs: ['colibri', 'delight', 'azur']},
  {titre: 'Affiches et menus', sous: 'Prêts à imprimer', imgs: ['menu']},
  {titre: 'Trois langues', sous: 'Français, English, Español', imgs: []},
];
const FIN = 100;
export const PUB_SERVICES_DURATION = INTRO + SERV * SERVICES.length + FIN;

const useS = (delay = 0, damping = 14) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping}});
};

// Intro : la story cartoon, puis plongée dans l'écran de la tablette
const Intro = () => {
  const f = useCurrentFrame();
  const plonge = interpolate(f, [INTRO - 22, INTRO], [0, 1], clamp);
  const s = useS(30);
  return (
    <AbsoluteFill style={{background: NOIR}}>
      <AbsoluteFill style={{transform: `scale(${1 + plonge ** 2 * 5})`, transformOrigin: '640px 810px', opacity: 1 - plonge ** 3}}>
        <OffthreadVideo src={staticFile('story.mp4')} muted style={{transform: 'translateY(250px)'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 1330, width: '100%', textAlign: 'center', opacity: s * (1 - plonge), transform: `translateY(${(1 - s) * 40}px)`}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: CREME}}>Bienvenue dans <span style={{color: OR}}>mon atelier</span></div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 34, color: CREME, opacity: 0.8, marginTop: 14}}>Graphiste freelance · Guadeloupe</div>
      </div>
    </AbsoluteFill>
  );
};

// Une carte image qui pivote en 3D
const Carte: React.FC<{img: string; i: number; n: number}> = ({img, i, n}) => {
  const f = useCurrentFrame();
  const s = useS(4 + i * 5, 12);
  const angle = n === 1 ? 0 : (i - (n - 1) / 2) * 14;
  const x = n === 1 ? 0 : (i - (n - 1) / 2) * 170;
  const flotte = Math.sin((f + i * 20) / 18) * 6;
  return (
    <Img
      src={staticFile(`pf/${img}.jpg`)}
      style={{
        position: 'absolute', width: n === 1 ? 760 : 560, height: n === 1 ? 600 : 460, objectFit: 'cover', borderRadius: 36,
        border: `6px solid ${CREME}`, boxShadow: '0 50px 90px rgba(0,0,0,.6)',
        transform: `translateX(${x}px) translateY(${(1 - s) * 500 + flotte}px) rotateY(${(1 - s) * -70 + angle * 0.6 + Math.sin(f / 25) * 6}deg) rotateZ(${angle * 0.35}deg) translateZ(${-Math.abs(angle) * 6}px)`,
        opacity: Math.min(1, s * 2), zIndex: n - Math.abs(i - (n - 1) / 2) * 2,
      }}
    />
  );
};

const Bulles = () => {
  const f = useCurrentFrame();
  const mots: [string, number, number][] = [['Bonjour', -230, -170], ['Hello', 210, -10], ['¡Hola!', -150, 190]];
  return (
    <>
      {mots.map(([m, x, y], i) => {
        const s = useS(4 + i * 7, 10);
        return (
          <div key={m} style={{position: 'absolute', transform: `translate(${x}px, ${y + Math.sin((f + i * 25) / 14) * 10}px) scale(${s}) rotateY(${Math.sin((f + i * 30) / 20) * 18}deg)`, fontFamily: SERIF, fontWeight: 700, fontSize: 90, color: i === 1 ? NOIR : CREME, background: i === 1 ? OR : 'rgba(238,233,229,.08)', border: `4px solid ${i === 1 ? OR : CREME}`, padding: '24px 54px', borderRadius: '60px 60px 60px 10px', whiteSpace: 'nowrap', boxShadow: '0 30px 60px rgba(0,0,0,.5)'}}>{m}</div>
        );
      })}
    </>
  );
};

const Service: React.FC<{titre: string; sous: string; imgs: string[]; num: number}> = ({titre, sous, imgs, num}) => {
  const f = useCurrentFrame();
  const t = useS(0, 15);
  const st = useS(8, 15);
  const sortie = interpolate(f, [SERV - 10, SERV], [0, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', opacity: 1 - sortie, transform: `translateX(${-sortie * 200}px)`}}>
      <div style={{position: 'absolute', top: 300, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: OR_FONCE, opacity: t}}>0{num} / 04</div>
      <div style={{position: 'absolute', top: 360, width: 960, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 100, lineHeight: 1.05, color: CREME, opacity: t, transform: `translateY(${(1 - t) * 50}px)`, filter: `blur(${(1 - t) * 8}px)`}}>{titre}</div>
      <div style={{position: 'absolute', top: 980, left: 0, right: 0, height: 0, display: 'flex', justifyContent: 'center', perspective: 1400}}>
        <div style={{position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', transformStyle: 'preserve-3d'}}>
          {imgs.map((img, i) => <Carte key={img} img={img} i={i} n={imgs.length} />)}
          {imgs.length === 0 && <Bulles />}
        </div>
      </div>
      <div style={{position: 'absolute', top: 1450, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: NOIR, background: OR, padding: '20px 46px', borderRadius: 60, opacity: st, transform: `scale(${0.6 + st * 0.4})`}}>{sous}</div>
    </AbsoluteFill>
  );
};

const Fin = () => {
  const f = useCurrentFrame();
  const l = useS(0, 13);
  const a = useS(14, 15);
  const b = useS(24, 15);
  const c = useS(34, 10);
  const reflet = interpolate(f, [40, 70], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 46, paddingBottom: 60}}>
      <div style={{position: 'relative', opacity: l, transform: `scale(${0.7 + l * 0.3}) rotateX(${(1 - l) * 40}deg)`}}>
        <Img src={staticFile('logo-stack.png')} style={{width: 620}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, transparent ${reflet - 12}%, ${OR_CLAIR}66 ${reflet}%, transparent ${reflet + 12}%)`, mixBlendMode: 'screen'}} />
      </div>
      <div style={{fontFamily: SERIF, fontWeight: 700, fontStyle: 'italic', fontSize: 64, color: CREME, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>Des visuels qui donnent<br />envie de venir.</div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 32, color: CREME, opacity: b * 0.8, textAlign: 'center', width: 800}}>Hôtels, restaurants et activités touristiques en Guadeloupe</div>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: NOIR, background: OR, padding: '22px 54px', borderRadius: 60, transform: `scale(${c})`}}>@aurelieeagp</div>
    </AbsoluteFill>
  );
};

export const PubServices = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, rgba(119,85,55,.4), transparent 70%), ${NOIR}`}}>
    <Sequence durationInFrames={INTRO}><Intro /></Sequence>
    {SERVICES.map((s, i) => (
      <Sequence key={s.titre} from={INTRO + i * SERV} durationInFrames={SERV}><Service {...s} num={i + 1} /></Sequence>
    ))}
    <Sequence from={INTRO + SERV * SERVICES.length}><Fin /></Sequence>
  </AbsoluteFill>
);
