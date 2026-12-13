import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { SceneConfig, DialogueLine } from './config';
import { DialogueBox } from './DialogueBox';
import { SpriteFrame } from './SpriteFrame';
import { DialoguePortrait } from './DialoguePortrait';
import { useTypewriter } from './useTypewriter';
import './scene.css';
import './transition.css';

export function DialogueScene({ scene, paused, canAdvance, onFinish, renderExtras, overlay, map, training, selection, performance, merchant, phase, onExitLayer, style }: {
  scene: SceneConfig;
  paused: boolean;
  canAdvance?: (action: string) => boolean;
  onFinish: (path: string) => void;
  renderExtras?: (line: DialogueLine, complete: boolean, index: number) => ReactNode;
  overlay?: ReactNode;
  map?: ReactNode;
  training?: ReactNode;
  selection?: ReactNode;
  performance?: ReactNode;
  merchant?: ReactNode;
  phase: 'dialogue' | 'exiting' | 'map' | 'selection' | 'performance' | 'merchant' | 'training' | 'summon' | 'ritual' | 'doctor';
  onExitLayer: (layer: 'portrait' | 'recruitment') => void;
  style?: CSSProperties;
}) {
  const sceneElement = useRef<HTMLElement>(null);
  useEffect(() => { sceneElement.current?.focus({ preventScroll: true }); }, []);

  const [index, setIndex] = useState(0);
  const line = scene.lines[index];
  const speaker = scene.people[line.speaker];
  const { complete, finish, visibleText } = useTypewriter(index, line.text, scene.millisecondsPerCharacter, paused || phase !== 'dialogue');
  const allowed = !line.action || canAdvance?.(line.action) === true;

  useEffect(() => {
    if (line.sound) {
      const audio = new Audio(line.sound);
      void audio.play().catch(() => {});
      return () => audio.pause();
    }
  }, [index, line.sound]);

  function advance() {
    if (paused) return;
    if (!complete) {
      finish();
      return;
    }
    if (!allowed) return;
    if (index === scene.lines.length - 1) onFinish(scene.nextPath);
    else setIndex(index + 1);
  }

  return <main className="story-scene" style={style} aria-label={phase === 'merchant' ? '奇珍商人招募' : phase === 'performance' ? '演出场景' : phase === 'selection' ? '选人界面' : phase === 'doctor' ? '治疗界面' : phase === 'ritual' ? '灵魂献祭界面' : phase === 'summon' ? '灵魂召唤界面' : phase === 'training' ? '训练界面' : phase === 'map' ? '第二幕 · 地图' : scene.title} onKeyDown={event => {
    if (phase !== 'dialogue' || paused || (event.key !== ' ' && event.key !== 'Enter')) return;
    const target = event.target as HTMLElement;
    if (!event.repeat && target.closest('button:not([data-story-reply]):not(.story-dialogue)')) return;
    event.preventDefault();
    if (!event.repeat) advance();
  }} tabIndex={-1} ref={sceneElement}>
    {phase !== 'selection' && phase !== 'performance' && phase !== 'merchant' && <SpriteFrame className="story-background" sprite={scene.background} at={scene.layout.background} />}
    {(phase === 'dialogue' || phase === 'exiting') && <>
      <div className="story-exit-layer" data-exit={phase === 'exiting' ? 'portrait' : undefined}
        onAnimationEnd={event => { if (event.target === event.currentTarget) onExitLayer('portrait'); }}>
        <DialoguePortrait sprite={speaker.portrait} at={scene.layout.portrait} motion={speaker.motion} paused={paused} />
      </div>
      <div className="story-exit-layer" data-exit={phase === 'exiting' ? 'recruitment' : undefined}
        onAnimationEnd={event => { if (event.target === event.currentTarget) onExitLayer('recruitment'); }}>
        {renderExtras?.(line, complete, index)}
      </div>
      {phase === 'dialogue' && <DialogueBox speaker={speaker.name} text={visibleText} reply={line.reply} complete={complete}
        allowed={allowed} advance={advance} dialogueAt={scene.layout.dialogue}
        nameAt={scene.layout.nameplate} replyAt={scene.layout.reply} />}
    </>}
    {phase === 'map' && map}
    {(phase === 'training' || phase === 'summon' || phase === 'ritual' || phase === 'doctor') && training}
    {phase === 'selection' && selection}
    {phase === 'performance' && performance}
    {phase === 'merchant' && merchant}
    {overlay}
  </main>;
}
