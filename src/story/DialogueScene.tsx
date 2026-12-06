import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { SceneConfig, DialogueLine } from './config';
import { DialogueBox } from './DialogueBox';
import { SpriteFrame } from './SpriteFrame';
import { DialoguePortrait } from './DialoguePortrait';
import { useTypewriter } from './useTypewriter';
import './scene.css';

export function DialogueScene({ scene, paused, canAdvance, onFinish, renderExtras, replyMotion, style }: {
  scene: SceneConfig;
  paused: boolean;
  canAdvance?: (action: string) => boolean;
  onFinish: (path: string) => void;
  renderExtras?: (line: DialogueLine, complete: boolean, index: number) => ReactNode;
  replyMotion?: { before: SceneConfig['layout']['reply']; firstLineIndex: number };
  style?: CSSProperties;
}) {
  const sceneElement = useRef<HTMLElement>(null);
  useEffect(() => { sceneElement.current?.focus({ preventScroll: true }); }, []);

  const [index, setIndex] = useState(0);
  const line = scene.lines[index];
  const speaker = scene.people[line.speaker];
  const { complete, finish, visibleText } = useTypewriter(index, line.text, scene.millisecondsPerCharacter, paused);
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

  const movingReply = replyMotion !== undefined && index >= replyMotion.firstLineIndex;

  return <main className="story-scene" style={style} aria-label={scene.title} onKeyDown={event => {
    if (paused || (event.key !== ' ' && event.key !== 'Enter')) return;
    const target = event.target as HTMLElement;
    if (!event.repeat && target.closest('button:not([data-story-reply]):not(.story-dialogue)')) return;
    event.preventDefault();
    if (!event.repeat) advance();
  }} tabIndex={-1} ref={sceneElement}>
    <SpriteFrame className="story-background" sprite={scene.background} at={scene.layout.background} />
    <DialoguePortrait sprite={speaker.portrait} at={scene.layout.portrait} motion={speaker.motion} paused={paused} />
    {renderExtras?.(line, complete, index)}
    <DialogueBox speaker={speaker.name} text={visibleText} reply={line.reply} complete={complete}
      allowed={allowed} advance={advance} dialogueAt={scene.layout.dialogue}
      nameAt={scene.layout.nameplate} replyAt={!movingReply && replyMotion ? replyMotion.before : scene.layout.reply}
      movingReply={movingReply} />
  </main>;
}
