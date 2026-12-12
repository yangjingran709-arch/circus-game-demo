import { useCallback, useReducer, useState } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { CardFan } from '../../components/cards/CardFan';
import { animalCardSize } from '../../components/cards/cardLayout';
import { mothSelfBurn } from '../../data/animalFears';
import type { AnimalStatus } from '../../data/animals';
import { levels, seatCount } from '../../data/levels';
import type { NightAudience } from '../../mechanics/nightAudience';
import type { Session } from '../../state/session';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { referenceScale } from '../layout';
import { selectionLayout } from '../selection/layout';
import { placeInProgram, programTagTotals, type ProgramSlots, type SelectionCard } from '../selection/programSelection';
import { useSelectionDrag } from '../selection/useSelectionDrag';
import { performanceArt as art } from './art';
import { createPerformance, updatePerformance } from './state';
import './performance.css';

const stageColumns = [370, 624];
const stageRows = [71, 377, 685];
const seatColumns = [1168, 1429];
const seatRows = [76, 297, 517, 738];
const badges = [
  { tag: '强力', sprite: art.power },
  { tag: '神技', sprite: art.divine },
  { tag: '炫目', sprite: art.dazzling },
  { tag: '势众', sprite: art.crowd },
  { tag: '怪诞', sprite: art.oddity },
] as const;
const handCurve = { spread: 1.02, arc: 14, angle: 10 };
const handHeight = selectionLayout.cards.width * referenceScale * animalCardSize.height / animalCardSize.width;

export function PerformanceScene({ game, audience, interactive }: { game: Session; audience: NightAudience; interactive: boolean }) {
  const [performance] = useReducer(updatePerformance, { audience, seatCount }, createPerformance);
  const level = levels[game.night - 1];
  const cards = game.carried.map<SelectionCard>(id => {
    const injuries = id === mothSelfBurn.animalId ? game.mothBurn?.injuries ?? 0 : 0;
    const status: AnimalStatus = injuries >= mothSelfBurn.injuriesBeforeDeath ? '灵魂' : injuries ? '伤残' : '健康';
    return { id, status, level: 1 };
  });
  const [stage, setStage] = useState<ProgramSlots>(() => game.stage.map(() => null));
  const place = useCallback((slot: number, id: string) => setStage(current => placeInProgram(current, slot, id)), []);
  const remove = useCallback((id: string) => setStage(current => current.map(item => item === id ? null : item)), []);
  const drag = useSelectionDrag(stage, place, interactive, remove);
  const cardsById = new Map(cards.map(card => [card.id, card]));
  const totals = programTagTotals(stage, cardsById);
  const waiting = cards.filter(card => !stage.includes(card.id));

  return <div className="performance-scene" ref={drag.root} data-performance-phase={performance.phase}
    onPointerMove={drag.move} onPointerUp={event => drag.release(event)}
    onPointerCancel={event => drag.release(event, true)} onLostPointerCapture={event => drag.release(event, true)}>
    <SpriteFrame className="story-background" sprite={art.background} at={[0, 0, 2048]} />
    <section aria-label="登台动物的辅助特长">
      {badges.map(({ tag, sprite }, index) => {
        const width = 96;
        const [left, top, right, bottom] = sprite.ink;
        const height = width * (bottom - top) / (right - left);
        return <div key={tag} className="story-sprite performance-badge"
          style={spriteStyle(sprite, [72, 245 + index * 103 - height / 2, width])} aria-label={`${tag} ×${totals[tag]}`}>
          <SpriteImage sprite={sprite} /><span aria-hidden="true">×{totals[tag]}</span>
        </div>;
      })}
    </section>
    <section aria-label="演出位置">
      {stage.map((id, index) => {
        const card = id ? cardsById.get(id) : undefined;
        const x = stageColumns[index % 2];
        const y = stageRows[Math.floor(index / 2)];
        return <div key={index} className="story-sprite performance-stage-slot" data-stage-slot={index}
          style={spriteStyle(art.stageSlot, [x, y, 212])}
          data-program-slot={level.stage.includes(index) ? index : undefined}
          data-stage-animal={card?.id} data-drop-target={drag.floating?.slot === index || undefined}
          aria-label={`演出位 ${index + 1}`}>
          <SpriteImage sprite={art.stageSlot} />
          {card && <AnimalCard animalId={card.id} status={card.status} level={card.level}
            scale={212 * referenceScale / animalCardSize.width} inspectable={false}
            data-dragging={drag.floating?.card.id === card.id || undefined}
            onPointerDown={event => drag.grab(event, card)} />}
        </div>;
      })}
    </section>
    <section aria-label="观众席">
      {seatRows.flatMap((y, row) => seatColumns.map((x, column) => {
        const index = row * seatColumns.length + column;
        const upgraded = game.seats.includes(index);
        const seat = performance.seats[index];
        return <div key={index} className="performance-seat" data-audience-seat={index} data-status={seat.status}
          aria-label={`观众席 ${index + 1}${upgraded ? ' · 已升级' : index >= level.seats ? ' · 未解锁' : ''}`}>
          <SpriteFrame sprite={upgraded ? art.upgradedSeat : art.seat} at={[x, y, 190]} />
          <SpriteFrame sprite={upgraded ? art.upgradedBadge : art.lockedArrow} at={[x + 138, y + 122, 79]} />
          {seat.status === 'seated' && <output className="story-sprite" style={spriteStyle(art.seat, [x, y, 190])}>
            {seat.planned?.name}
          </output>}
        </div>;
      }))}
    </section>
    <section aria-label="演出统计和信息">
      <SpriteFrame sprite={art.panel} at={[1709, 161, 264]} />
    </section>
    <div className="performance-hand" inert={!interactive}>
      <div className="performance-return-zone" data-card-return-zone />
      <CardFan animals={waiting} height={handHeight} curve={handCurve} exposure={.59} leftInFront
        dragging={drag.floating?.card.id} onGrab={(event, id) => {
          const card = cardsById.get(id);
          if (card) drag.grab(event, card);
        }} />
    </div>
    {drag.overlay}
  </div>;
}
