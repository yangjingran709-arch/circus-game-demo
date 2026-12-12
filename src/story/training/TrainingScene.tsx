import { useCallback, useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from 'react';
import type { Growth } from '../../data/animals';
import { AnimalCard, Art } from '../../components/cards/AnimalCard';
import { growthArtwork } from '../../components/cards/cardArtwork';
import { animalCardLayout, animalCardSize, boxStyle } from '../../components/cards/cardLayout';
import { animalGrowth, trainingPrice } from '../../mechanics/training';
import type { Session } from '../../state/session';
import { artwork } from '../art';
import { actOne } from '../config';
import { DialogueBox } from '../DialogueBox';
import { DialoguePortrait } from '../DialoguePortrait';
import { referenceScale } from '../layout';
import { SelectionCardList } from '../selection/SelectionCardList';
import type { SelectionCard } from '../selection/programSelection';
import { selectionLayout } from '../selection/layout';
import { useSelectionDrag } from '../selection/useSelectionDrag';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { useTypewriter } from '../useTypewriter';
import { trainingArt as art, trainingLayout as layout } from './art';
import './training.css';

const instructions = '拖动你的演员到舞台上进行训练升级，当然，这需要一些小小的报酬...';
const greeting = '我保证让他们服服帖帖，尊敬的老板。';
const cardScale = selectionLayout.cards.width * referenceScale / animalCardSize.width;
const [cardX, cardY] = layout.placedCard;
const placedCardStyle = {
  left: cardX * referenceScale, top: cardY * referenceScale,
};
const placedCardWidth = animalCardSize.width * cardScale;
const placedCardHeight = animalCardSize.height * cardScale;
// Figure 1 uses the 2048 × 1152 reference frame. Figure 3 is the card's own badge box.
const upgradeStart = { centerX: 1088, centerY: 294, width: 300 };

function UpgradeBadge({ level, onLand }: { level: Growth; onLand: () => void }) {
  const badge = growthArtwork[level];
  const [left, top, right, bottom] = badge.ink;
  const box = animalCardLayout.growth.box;
  const percent = boxStyle(box);
  const badgeWidth = placedCardWidth * parseFloat(percent.width as string) / 100;
  const badgeHeight = placedCardHeight * parseFloat(percent.height as string) / 100;
  const centerX = placedCardWidth * parseFloat(percent.left as string) / 100 + badgeWidth / 2;
  const centerY = placedCardHeight * parseFloat(percent.top as string) / 100 + badgeHeight / 2;
  const inkWidth = Math.min(badgeWidth, badgeHeight * (right - left) / (bottom - top));
  return <div className="training-upgrade-badge" aria-hidden="true" data-upgrade-level={level}
    style={{
      ...placedCardStyle, width: placedCardWidth, height: placedCardHeight,
      transformOrigin: `${centerX}px ${centerY}px`,
      '--upgrade-x': `${upgradeStart.centerX * referenceScale - placedCardStyle.left - centerX}px`,
      '--upgrade-y': `${upgradeStart.centerY * referenceScale - placedCardStyle.top - centerY}px`,
      '--upgrade-scale': upgradeStart.width * referenceScale / inkWidth,
    } as CSSProperties}
    onAnimationEnd={event => { if (event.target === event.currentTarget) onLand(); }}>
    <Art art={badge} {...animalCardLayout.growth} />
  </div>;
}


export function TrainingScene({ game, paused, train, leaving, onReturn, onExit }: {
  leaving: boolean; onReturn: () => void; onExit: () => void;
  game: Session; paused: boolean; train: (id: string, expectedGrowth: Growth) => boolean;
}) {
  const [id, setId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [upgrade, setUpgrade] = useState<{ from: Growth; to: Growth; price: number } | null>(null);
  const locked = paused || leaving || upgrade !== null;
  const exits = useRef(new Set<string>());

  useEffect(() => {
    if (paused || leaving) return;
    function returnOnSpace(event: KeyboardEvent) {
      if (event.code !== 'Space') return;
      event.preventDefault();
      if (!event.repeat) onReturn();
    }
    window.addEventListener('keydown', returnOnSpace);
    return () => window.removeEventListener('keydown', returnOnSpace);
  }, [leaving, onReturn, paused]);

  function finishExit(event: AnimationEvent<HTMLDivElement>) {
    if (!leaving || event.target !== event.currentTarget ||
        !['training-exit-left', 'training-exit-right'].includes(event.animationName)) return;
    exits.current.add(event.animationName);
    if (exits.current.size === 2) onExit();
  }
  const { visibleText, complete, finish } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, !ready || paused || leaving);
  const cards = [...new Set(game.owned)].flatMap<SelectionCard>(animalId =>
    trainingPrice(game, animalId) === null ? [] : [{ id: animalId, level: animalGrowth(game, animalId), status: '健康' }]);
  const placed: SelectionCard | undefined = id && game.owned.includes(id)
    ? { id, level: upgrade?.from ?? animalGrowth(game, id), status: '健康' } : undefined;
  const price = upgrade?.price ?? (placed ? trainingPrice(game, placed.id) : null);

  function confirmTraining() {
    if (!placed || price === null || locked || !train(placed.id, placed.level)) return;
    setUpgrade({ from: placed.level, to: placed.level === 1 ? 2 : 3, price });
  }
  const choose = useCallback((_slot: number, animalId: string) => setId(animalId), []);
  const remove = useCallback(() => setId(null), []);
  const drag = useSelectionDrag([placed?.id ?? null], choose, ready && !locked, remove, true);
  const stage = spriteStyle(art.stage, layout.stage);
  return <section aria-label="训练界面" className="training-scene" ref={drag.root} data-training-ready={ready} data-training-leaving={leaving || undefined} inert={leaving}
    onPointerMove={drag.move} onPointerUp={event => drag.release(event)} onPointerCancel={event => drag.release(event, true)}
    onLostPointerCapture={event => drag.release(event, true)}>
    <div className="training-trainer" onAnimationEnd={finishExit}>
      <DialoguePortrait sprite={art.portrait} at={layout.portrait} paused={paused} animate={false} />
      <div className="story-sprite training-note" style={spriteStyle(art.note, layout.note)}>
        <SpriteImage sprite={art.note} />
        <p>{instructions}</p>
      </div>
      <DialogueBox speaker="驯兽师" text={visibleText} reply="" complete={complete} allowed advance={() => { if (!paused) finish(); }}
        dialogueAt={layout.dialogue} nameAt={layout.nameplate} dialogueArt={art.dialogue} nameArt={art.nameplate} />
    </div>
    <div className="training-work-area" onAnimationEnd={finishExit}>
      <div className="training-stage">
        <div className="story-sprite training-drop" style={stage} data-program-slot="0" data-drop-shape="rounded-stage" data-occupant={placed?.id}
          data-drop-target={drag.floating?.slot === 0 || undefined} aria-label="训练戏台">
          <SpriteImage sprite={art.stage} />
          <span data-drop-landing aria-hidden="true" style={{
            left: placedCardStyle.left - Number(stage.left), top: placedCardStyle.top - Number(stage.top),
            width: placedCardWidth, height: placedCardHeight,
          }} />
        </div>
        {placed && <AnimalCard animalId={placed.id} level={placed.level} scale={cardScale} inspectable={false}
          className="training-placed-card" data-training-card={placed.id} data-dragging={drag.floating?.card.id === placed.id || undefined}
          style={placedCardStyle}
          onPointerDown={event => drag.grab(event, placed)}
          onClick={() => { if (ready && !locked && !drag.floating) remove(); }} />}
        {placed && price !== null && <div className="training-controls" key={placed.id}>
          <div className="story-sprite training-price" style={spriteStyle(art.price, layout.price)} aria-label={`训练费用 ${price} 金币`}>
            <SpriteImage sprite={art.price} />
            <SpriteFrame sprite={artwork.coin} at={[19, 20, 65]} />
            <span>×{price}</span>
          </div>
          <button className="story-sprite story-hit story-reply" type="button" style={spriteStyle(artwork.reply, layout.confirm)}
            disabled={game.gold < price || !ready || locked || !!drag.floating}
            onClick={confirmTraining}>
            <SpriteImage sprite={artwork.reply} /><span>训练</span>
          </button>
        </div>}
        <button type="button" className="story-sprite story-hit story-reply training-return"
          style={spriteStyle(artwork.reply, layout.returnButton)} disabled={!ready || paused || leaving} onClick={onReturn}>
          <SpriteImage sprite={artwork.reply} /><span>返回地图</span>
        </button>
        {upgrade && <UpgradeBadge level={upgrade.to} onLand={() => setUpgrade(null)} />}
      </div>
      <div className="training-hand" data-card-return-zone
        onAnimationEnd={event => { if (event.target === event.currentTarget) setReady(true); }}>
        <SelectionCardList cards={cards.filter(card => card.id !== placed?.id)} carryLimit={cards.length} ready={ready}
          paused={locked} dragging={drag.floating?.card.id} onGrab={drag.grab} onArrive={() => {}} origin={{ left: 712, top: 847 }} />
      </div>
    </div>
    {!leaving && drag.overlay}
  </section>;
}
