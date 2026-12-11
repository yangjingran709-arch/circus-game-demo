import { actOne } from '../config';
import { useTypewriter } from '../useTypewriter';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { selectionArt as art } from './art';
import { selectionLayout as layout } from './layout';

const greeting = '在你完成节目单前，我可以为你透露一点点信息，嘿嘿。';

export function IntelVendorPanel({ paused }: { paused: boolean }) {
  const { visibleText } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, paused);
  return <section className="selection-panel selection-vendor" aria-label="情报贩子">
    <SpriteFrame sprite={art.vendor} at={layout.vendor} />
    <SpriteFrame sprite={art.note} at={layout.note} />
    <div className="story-sprite story-dialogue" style={spriteStyle(art.dialogue, layout.dialogue)}>
      <SpriteImage sprite={art.dialogue} />
      <span>{visibleText}</span>
    </div>
    <div className="story-sprite story-name" style={spriteStyle(art.nameplate, layout.nameplate)}>
      <SpriteImage sprite={art.nameplate} /><strong>情报贩子</strong>
    </div>
  </section>;
}
