import { useCallback, useState } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { animalCardSize } from '../../components/cards/cardLayout';
import { cardHealth, isSummonedSoul } from '../../mechanics/animalHealth';
import { animalGrowth } from '../../mechanics/training';
import type { Session } from '../../state/session';
import { actOne } from '../config';
import { DialogueBox } from '../DialogueBox';
import { DialoguePortrait } from '../DialoguePortrait';
import { referenceScale } from '../layout';
import type { SelectionCard } from '../selection/programSelection';
import { SelectionCardList } from '../selection/SelectionCardList';
import { useSelectionDrag } from '../selection/useSelectionDrag';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { trainingArt, trainingLayout } from '../training/art';
import { useTrainingSceneMotion } from '../training/useTrainingSceneMotion';
import { useTypewriter } from '../useTypewriter';
import { ritualArt as art } from './art';
import './ritual.css';

const greeting = '想要死者复生？那就要付出代价！';
const instructions = '将灵魂拖入召唤阵中并点击一只健康演员，将它的生命力献祭给恶魔！只是让它受点小伤而已。';
const circleStyle = spriteStyle(art.circle, [1003, 607, 421]);
const cardWidth = 258 * referenceScale;
const cardHeight = cardWidth * animalCardSize.height / animalCardSize.width;
const cardStyle = { left: 1213.5 * referenceScale - cardWidth / 2, top: 244 * referenceScale, width: cardWidth, height: cardHeight };

export function RitualScene({ game, paused, leaving, onReturn, onExit, wound, sacrifice }: {
  game: Session; paused: boolean; leaving: boolean;
  onReturn: () => void; onExit: () => void;
  wound: (target: string, donor: string) => boolean; sacrifice: (target: string) => boolean;
}) {
  const [ready, setReady] = useState(false);
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [hit, setHit] = useState<string | null>(null);
  const [wounded, setWounded] = useState<string[]>([]);
  const [performing, setPerforming] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const pending = game.pendingSacrifice;
  const target = pending?.target ?? placedId;
  const placed = target && isSummonedSoul(game, target) ? target : null;
  const locked = paused || leaving || !!hit || performing;
  const { visibleText, complete, finish } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, !ready || paused || leaving);
  const place = useCallback((_slot: number, id: string) => setPlacedId(id), []);
  const remove = useCallback(() => setPlacedId(null), []);
  const drag = useSelectionDrag([placed], place, ready && !locked && !pending, remove, true);
  const finishExit = useTrainingSceneMotion({ paused, leaving, busy: !!hit || performing || !!drag.floating, onReturn, onExit });

  const soulCards = (game.souls ?? []).filter(id => id !== placed && isSummonedSoul(game, id))
    .map<SelectionCard>(id => ({ id, status: '灵魂', level: 1 }));
  const ordinaryCards = game.owned.filter(id => !game.souls?.includes(id) && game.injuries?.[id]?.state !== 'dead' &&
    (!game.injuries?.[id] || wounded.includes(id) || pending?.donor === id));
  const cards = [...soulCards, ...ordinaryCards.map<SelectionCard>(id => ({
    id, status: cardHealth(game, id), level: animalGrowth(game, id),
  }))];

  function woundDonor(id: string) {
    if (!placed || !ready || locked || pending || drag.moving || game.injuries?.[id] || !ordinaryCards.includes(id)) return;
    const paid = wound(placed, id);
    setSaveError(!paid);
    if (paid) {
      setWounded(current => [...current, id]);
      setHit(id);
    }
  }

  function finishRitual() {
    if (!placed || !performing) return;
    const saved = sacrifice(placed);
    setSaveError(!saved);
    if (saved) setPlacedId(null);
    setPerforming(false);
  }

  return <section aria-label="灵魂献祭" className="training-scene ritual-scene" ref={drag.root}
    data-ritual-ready={ready} data-ritual-performing={performing || undefined} data-training-leaving={leaving || undefined} inert={leaving}
    onPointerMove={drag.move} onPointerUp={event => drag.release(event)}
    onPointerCancel={event => drag.release(event, true)} onLostPointerCapture={event => drag.release(event, true)}>
    <div className="training-trainer" onAnimationEnd={finishExit}>
      <DialoguePortrait sprite={art.portrait} at={trainingLayout.portrait} paused={paused} animate={false} />
      <div className="story-sprite training-note" style={spriteStyle(trainingArt.note, trainingLayout.note)}>
        <SpriteImage sprite={trainingArt.note} /><p>{instructions}</p>
      </div>
      <DialogueBox speaker="恶魔" text={visibleText} reply="" complete={complete} allowed advance={() => { if (!locked) finish(); }}
        dialogueAt={trainingLayout.dialogue} nameAt={trainingLayout.nameplate} dialogueArt={trainingArt.dialogue} nameArt={trainingArt.nameplate} />
    </div>
    <div className="training-work-area" onAnimationEnd={finishExit}>
      <div className="training-stage ritual-stage">
        <div className="story-sprite training-drop ritual-circle" style={circleStyle} data-program-slot="0" data-drop-shape="rounded-stage"
          data-drop-target={drag.floating?.slot === 0 || undefined} aria-label="献祭召唤阵">
          <SpriteImage sprite={art.circle} />
          <span data-drop-landing aria-hidden="true" style={{
            left: cardStyle.left - Number(circleStyle.left), top: cardStyle.top - Number(circleStyle.top),
            width: cardWidth, height: cardHeight,
          }} />
        </div>
        {placed && <div className="ritual-offering" style={cardStyle}>
          <AnimalCard animalId={placed} level={1} status="灵魂" inspectable={false} scale={cardWidth / animalCardSize.width}
            className="training-placed-card" data-ritual-soul={placed} data-dragging={drag.floating?.card.id === placed || undefined}
            onPointerDown={event => drag.grab(event, { id: placed, level: 1, status: '灵魂' })}
            onClick={() => { if (ready && !locked && pending && !drag.floating) setPerforming(true); }} />
        </div>}
        <div className="story-sprite ritual-hand ritual-hand-left" style={spriteStyle(art.left, [718, 338, 320])}
          onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'ritual-clasp') finishRitual(); }}>
          <SpriteImage sprite={art.left} />
        </div>
        <SpriteFrame sprite={art.right} at={[1389, 338, 320]} className="ritual-hand ritual-hand-right" />
        {saveError && <p className="ritual-error" role="status">无法保存献祭，请重试。</p>}
      </div>
      <div className="training-hand" data-card-return-zone onAnimationEnd={event => {
        if (event.target === event.currentTarget) setReady(true);
        if (event.animationName === 'animal-bandage-in') setHit(null);
      }}>
        <SelectionCardList training cards={cards} carryLimit={cards.length} ready={ready} paused={locked}
          hits={hit ? new Set([hit]) : undefined} onActivate={woundDonor} dragging={drag.moving ? drag.floating?.card.id : undefined}
          onGrab={(event, card) => { if (card.status === '灵魂') drag.grab(event, card); }} />
      </div>
    </div>
    {!leaving && drag.overlay}
  </section>;
}
