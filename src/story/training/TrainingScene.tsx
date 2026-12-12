import { useCallback, useState } from 'react';
import type { Growth } from '../../data/animals';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { animalCardSize } from '../../components/cards/cardLayout';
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

const greeting = '我保证让他们服服帖帖，尊敬的老板。';
const cardScale = selectionLayout.cards.width * referenceScale / animalCardSize.width;

function handPosition(index: number, count: number) {
  const startingX = count >= 4 ? 712 : 840 + (3 - count) * 116;
  const interval = count > 1 ? Math.min(238, (1465 - startingX) / (count - 1)) : 0;
  return { left: (startingX + index * interval) * referenceScale, top: 847 * referenceScale };
}

export function TrainingScene({ game, paused, train }: {
  game: Session; paused: boolean; train: (id: string, expectedGrowth: Growth) => boolean;
}) {
  const [id, setId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const { visibleText, complete, finish } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, !ready || paused);
  const cards = [...new Set(game.owned)].flatMap<SelectionCard>(animalId =>
    trainingPrice(game, animalId) === null ? [] : [{ id: animalId, level: animalGrowth(game, animalId), status: '健康' }]);
  const placed = cards.find(card => card.id === id);
  const price = placed ? trainingPrice(game, placed.id) : null;
  const choose = useCallback((_slot: number, animalId: string) => setId(animalId), []);
  const remove = useCallback(() => setId(null), []);
  const drag = useSelectionDrag([placed?.id ?? null], choose, ready && !paused, remove, true);
  const stage = spriteStyle(art.stage, layout.stage);
  const [x, y] = layout.placedCard;
  return <section aria-label="训练界面" className="training-scene" ref={drag.root} data-training-ready={ready}
    onPointerMove={drag.move} onPointerUp={event => drag.release(event)} onPointerCancel={event => drag.release(event, true)}
    onLostPointerCapture={event => drag.release(event, true)}>
    <div className="training-trainer">
      <DialoguePortrait sprite={art.portrait} at={layout.portrait} paused={paused} animate={false} />
      <SpriteFrame sprite={art.note} at={layout.note} />
      <DialogueBox speaker="驯兽师" text={visibleText} reply="" complete={complete} allowed advance={() => { if (!paused) finish(); }}
        dialogueAt={layout.dialogue} nameAt={layout.nameplate} dialogueArt={art.dialogue} nameArt={art.nameplate} />
    </div>
    <div className="training-stage">
      <div className="story-sprite training-drop" style={stage} data-program-slot="0" data-drop-shape="rounded-stage" data-occupant={placed?.id}
        data-drop-target={drag.floating?.slot === 0 || undefined} aria-label="训练戏台">
        <SpriteImage sprite={art.stage} />
        <span data-drop-landing aria-hidden="true" style={{
          left: x * referenceScale - Number(stage.left), top: y * referenceScale - Number(stage.top),
          width: animalCardSize.width * cardScale, height: animalCardSize.height * cardScale,
        }} />
      </div>
      {placed && <AnimalCard animalId={placed.id} level={placed.level} scale={cardScale} inspectable={false}
        className="training-placed-card" data-training-card={placed.id} data-dragging={drag.floating?.card.id === placed.id || undefined}
        style={{ left: x * referenceScale, top: y * referenceScale }}
        onPointerDown={event => drag.grab(event, placed)}
        onClick={() => { if (ready && !paused && !drag.floating) remove(); }} />}
      {placed && price !== null && <div className="training-controls" key={placed.id}>
        <div className="story-sprite training-price" style={spriteStyle(art.price, layout.price)} aria-label={`训练费用 ${price} 金币`}>
          <SpriteImage sprite={art.price} />
          <SpriteFrame sprite={artwork.coin} at={[19, 20, 65]} />
          <span>×{price}</span>
        </div>
        <button className="story-sprite story-hit story-reply" type="button" style={spriteStyle(artwork.reply, layout.confirm)}
          disabled={game.gold < price || !ready || paused || !!drag.floating}
          onClick={() => { if (train(placed.id, placed.level)) remove(); }}>
          <SpriteImage sprite={artwork.reply} /><span>训练</span>
        </button>
      </div>}
    </div>
    <div className="training-hand" data-card-return-zone
      onAnimationEnd={event => { if (event.target === event.currentTarget) setReady(true); }}>
      <SelectionCardList cards={cards.filter(card => card.id !== placed?.id)} carryLimit={cards.length} ready={ready}
        paused={paused} dragging={drag.floating?.card.id} onGrab={drag.grab} onArrive={() => {}} position={handPosition} />
    </div>
    {drag.overlay}
  </section>;
}
