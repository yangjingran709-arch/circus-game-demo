import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { selectionArt as art } from './art';
import { selectionLayout as layout } from './layout';

export function ProgramBoard() {
  return <section className="selection-panel selection-program" aria-label="节目单">
    <SpriteFrame sprite={art.program} at={layout.program} />
    {layout.slotRows.flatMap((y, row) => layout.slotColumns.map((x, column) =>
      <div key={`${x}-${y}`} data-program-slot={row * layout.slotColumns.length + column}
        className="story-sprite" style={spriteStyle(art.slot, [x, y, layout.slotWidth])}>
        <SpriteImage sprite={art.slot} />
      </div>,
    ))}
    <button type="button" disabled className="story-sprite story-reply selection-finish"
      style={spriteStyle(art.finish, layout.finish)}>
      <SpriteImage sprite={art.finish} /><span>选好了</span>
    </button>
  </section>;
}
