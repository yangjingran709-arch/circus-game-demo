import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { selectionArt as art } from './art';
import { selectionLayout as layout } from './layout';

export function ProgramBoard({ slots }: { slots: (string | null)[] }) {
  return <section className="selection-panel selection-program" aria-label="节目单">
    <SpriteFrame sprite={art.program} at={layout.program} />
    {slots.map((id, index) => {
      const columns = layout.slotColumns.length;
      const x = layout.slotColumns[index % columns];
      const y = layout.slotRows[Math.floor(index / columns)];
      return <div key={index} data-program-slot={index} data-occupant={id ?? undefined}
        className="story-sprite" style={spriteStyle(art.slot, [x, y, layout.slotWidth])}>
        <SpriteImage sprite={art.slot} />
      </div>;
    })}
    <button type="button" disabled className="story-sprite story-reply selection-finish"
      style={spriteStyle(art.finish, layout.finish)}>
      <SpriteImage sprite={art.finish} /><span>选好了</span>
    </button>
  </section>;
}
