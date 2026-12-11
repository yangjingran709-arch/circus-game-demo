import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { selectionArt as art } from './art';
import { selectionLayout as layout } from './layout';

export function IntelVendorPanel() {
  return <section className="selection-panel selection-vendor" aria-label="情报贩子">
    <SpriteFrame sprite={art.vendor} at={layout.vendor} />
    <SpriteFrame sprite={art.note} at={layout.note} />
    <div className="story-sprite selection-vendor-dialogue" style={spriteStyle(art.dialogue, layout.dialogue)}>
      <SpriteImage sprite={art.dialogue} />
      <p>我可以为你透露一点点信息，嘿嘿</p>
    </div>
    <div className="story-sprite story-name selection-vendor-name" style={spriteStyle(art.nameplate, layout.nameplate)}>
      <SpriteImage sprite={art.nameplate} /><strong>情报贩子</strong>
    </div>
  </section>;
}
