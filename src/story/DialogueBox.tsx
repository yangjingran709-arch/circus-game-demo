import { artwork, type Sprite } from './art';
import type { Placement } from './layout';
import { SpriteFrame, SpriteImage, spriteStyle } from './SpriteFrame';

export function DialogueBox({ speaker, text, reply, complete, allowed, advance, immediate = false, dialogueAt, nameAt, replyAt, dialogueArt = artwork.dialogue, nameArt = artwork.nameplate }: {
  speaker: string; text: string; reply: string; complete: boolean; allowed: boolean; advance: () => void;
  immediate?: boolean;
  dialogueAt: Placement; nameAt: Placement; replyAt?: Placement; dialogueArt?: Sprite; nameArt?: Sprite;
}) {
  return <div className="story-dialogue-layer">
    <SpriteFrame sprite={dialogueArt} at={dialogueAt} />
    <div className="story-sprite story-name" style={spriteStyle(nameArt, nameAt)}>
      <SpriteImage sprite={nameArt} paper="sheet" /><strong>{speaker}</strong>
    </div>
    {immediate ? <div className="story-sprite story-dialogue" style={spriteStyle(dialogueArt, dialogueAt)}>
      <span>{text}</span>
    </div> : <button className="story-sprite story-hit story-dialogue"
      style={spriteStyle(dialogueArt, dialogueAt)} onClick={event => { if (event.detail <= 1 && !complete) advance(); }}
      aria-label={complete ? text : '显示完整对话'}>
      <span>{text}</span>
    </button>}
    {replyAt && <button className="story-sprite story-hit story-reply" data-story-reply
      style={spriteStyle(artwork.reply, replyAt)} disabled={(complete || immediate) && !allowed} onClick={event => { if (event.detail <= 1) advance(); }}
      aria-label={complete || immediate ? reply : '显示完整对话'}>
      <SpriteImage sprite={artwork.reply} /><span>{complete || immediate ? reply : ''}</span>
    </button>}
    {complete && <span className="story-sr-only" role="status">{text}</span>}
  </div>;
}
