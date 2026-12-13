import { useGame } from '../state/GameContext';
import { artwork, type Sprite } from './art';
import { storyLayout as layout, type Placement } from './layout';
import { SpriteFrame, SpriteImage, spriteStyle } from './SpriteFrame';

export type StoryMenu = 'pause' | 'collection';

function IconButton({ sprite, at, label, onClick }: {
  sprite: Sprite; at: Placement; label: string; onClick: () => void;
}) {
  return <button type="button" className="story-sprite story-hit" style={spriteStyle(sprite, at)} aria-label={label} onClick={onClick}>
    <SpriteImage sprite={sprite} />
  </button>;
}

export function GameHeaderMenu({ onMenu, newGamePreview = false }: { onMenu: (menu: StoryMenu) => void; newGamePreview?: boolean }) {
  return <div className="game-header-menu" role="group" aria-label="游戏菜单">
    <IconButton sprite={artwork.collection} at={layout.collection} label="查看已得卡牌" onClick={() => onMenu('collection')} />
    <IconButton sprite={artwork.pause} at={layout.pause} label="暂停剧情" onClick={() => onMenu('pause')} />
  </div>;
}

export function StoryHud({ onMenu, newGamePreview = false }: { onMenu: (menu: StoryMenu) => void; newGamePreview?: boolean }) {
  const { game, initialGame } = useGame();
  const { gold } = newGamePreview ? initialGame : game;
  return (
    <div className="story-hud">
      <div className="story-sprite story-gold" style={spriteStyle(artwork.gold, layout.gold)} aria-label={`金币 ${gold}`}>
        <SpriteImage sprite={artwork.gold} /><span>{gold}</span>
      </div>
      <SpriteFrame sprite={artwork.coin} at={layout.goldCoin} />
      <GameHeaderMenu onMenu={onMenu} />
    </div>
  );
}
