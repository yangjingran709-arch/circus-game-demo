import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { playCardFlight } from '../../components/cards/cardFlight';
import { animalCardSize } from '../../components/cards/cardLayout';
import type { Growth } from '../../data/animals';
import { treatmentPrice } from '../../data/economy';
import { canTreatAnimal } from '../../mechanics/animalHealth';
import { animalGrowth } from '../../mechanics/training';
import type { Session } from '../../state/session';
import { artwork } from '../art';
import { actOne } from '../config';
import { DialogueBox } from '../DialogueBox';
import { DialoguePortrait } from '../DialoguePortrait';
import { referenceScale } from '../layout';
import { SelectionCardList } from '../selection/SelectionCardList';
import type { SelectionCard } from '../selection/programSelection';
import { useSelectionDrag } from '../selection/useSelectionDrag';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { trainingArt, trainingLayout } from '../training/art';
import { useTrainingSceneMotion } from '../training/useTrainingSceneMotion';
import { useTypewriter } from '../useTypewriter';
import { doctorArt as art, dropArtwork } from './art';
import './doctor.css';

const greeting = '要找我看病吗？绝对灵验。';
const instructions = '将伤员拖到问诊台上，并购买药水为其治疗，或许这个奇怪的人真的有什么高超的医术。';
const dropZone = { left: 914 * referenceScale, top: 298 * referenceScale, width: 420 * referenceScale, height: 525 * referenceScale };
const cardWidth = 266 * referenceScale;
const cardHeight = cardWidth * animalCardSize.height / animalCardSize.width;
const cardAt = { left: 974 * referenceScale, top: 304 * referenceScale, width: cardWidth, height: cardHeight };

type Flight = { id: string; level: Growth; bounds: DOMRect };

function CuredCardFlight({ flight, onExit }: { flight: Flight; onExit: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const animation = playCardFlight(ref.current);
    animation.finished.then(onExit, () => {});
    return () => animation.cancel();
  }, [onExit]);
  const { left, top, width, height } = flight.bounds;
  return createPortal(<div ref={ref} className="offer-flight doctor-card-flight" aria-hidden="true" inert
    style={{ left, top, width, height }}>
    <AnimalCard animalId={flight.id} level={flight.level} inspectable={false} scale={width / animalCardSize.width} />
  </div>, document.body);
}

export function DoctorScene({ game, paused, leaving, onReturn, onExit, buy, heal }: {
  game: Session; paused: boolean; leaving: boolean;
  onReturn: () => void; onExit: () => void;
  buy: (id: string) => boolean; heal: (id: string) => boolean;
}) {
  const [ready, setReady] = useState(false);
  const [id, setId] = useState<string | null>(null);
  const [showBandage, setShowBandage] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [error, setError] = useState(false);
  const placedCard = useRef<HTMLDivElement>(null);
  const paid = game.pendingTreatment;
  const target = paid ?? id;
  const placed = target && canTreatAnimal(game, target) ? target : null;
  const phase = paid ? error ? 'retry' : showBandage ? 'bandage' : 'potion' : flight ? 'flight' : 'idle';
  const busy = phase !== 'idle';
  const locked = paused || leaving || busy;
  const { visibleText, complete, finish } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, !ready || paused || leaving);
  const cards = game.owned.filter(animal => animal !== placed && canTreatAnimal(game, animal)).map<SelectionCard>(animal => ({
    id: animal, status: '伤残', level: animalGrowth(game, animal),
  }));
  const choose = useCallback((_slot: number, animal: string) => setId(animal), []);
  const remove = useCallback(() => setId(null), []);
  const endFlight = useCallback(() => setFlight(null), []);
  const drag = useSelectionDrag([placed], choose, ready && !locked, remove, true);
  const finishExit = useTrainingSceneMotion({ paused, leaving, busy: busy || !!drag.floating, onReturn, onExit });

  function afterBandage() {
    if (!paid || !showBandage) return;
    const bounds = placedCard.current?.getBoundingClientRect();
    if (!heal(paid)) {
      setShowBandage(false);
      setError(true);
      return;
    }
    if (placed && bounds) setFlight({ id: paid, level: animalGrowth(game, paid), bounds });
    setShowBandage(false);
    setId(null);
    setError(false);
  }

  return <section aria-label="治疗界面" className="training-scene doctor-scene" ref={drag.root}
    data-doctor-ready={ready} data-doctor-phase={phase} data-training-leaving={leaving || undefined}
    data-doctor-paused={paused || undefined} inert={leaving}
    onPointerMove={drag.move} onPointerUp={event => drag.release(event)}
    onPointerCancel={event => drag.release(event, true)} onLostPointerCapture={event => drag.release(event, true)}>
    <div className="training-trainer" onAnimationEnd={finishExit}>
      <DialoguePortrait sprite={art.portrait} at={trainingLayout.portrait} paused={paused} animate={false} />
      <div className="story-sprite training-note" style={spriteStyle(trainingArt.note, trainingLayout.note)}>
        <SpriteImage sprite={trainingArt.note} /><p>{instructions}</p>
      </div>
      <DialogueBox speaker="奇怪的医生" text={visibleText} reply="" complete={complete} allowed advance={() => { if (!locked) finish(); }}
        dialogueAt={trainingLayout.dialogue} nameAt={trainingLayout.nameplate} dialogueArt={trainingArt.dialogue} nameArt={trainingArt.nameplate} />
    </div>
    <div className="training-work-area" onAnimationEnd={finishExit}>
      <div className="training-stage">
        <div className="story-sprite training-drop doctor-drop-zone" style={dropZone} data-program-slot="0"
          data-drop-target={drag.floating?.slot === 0 || undefined} aria-label="问诊台">
          <span data-drop-landing aria-hidden="true" style={{
            left: cardAt.left - dropZone.left, top: cardAt.top - dropZone.top, width: cardWidth, height: cardHeight,
          }} />
        </div>
        <SpriteFrame sprite={art.table} at={[850, 549, 520]} className="doctor-table" />
        {(placed || (paid && phase === 'bandage')) && <div ref={placedCard} className="doctor-patient" style={cardAt}
          onAnimationEnd={event => { if (event.animationName === 'doctor-bandage-release') afterBandage(); }}>
          {placed ? <AnimalCard animalId={placed} level={animalGrowth(game, placed)} status="伤残"
            className="training-placed-card" data-doctor-patient={placed} data-dragging={drag.floating?.card.id === placed || undefined}
            inspectable={false} scale={cardWidth / animalCardSize.width}
            onPointerDown={event => drag.grab(event, { id: placed, level: animalGrowth(game, placed), status: '伤残' })}
            onClick={() => { if (ready && !locked && !drag.floating) remove(); }} />
            : <span className="doctor-empty-bandage" />}
        </div>}
        <div className="story-sprite doctor-bottle" style={spriteStyle(art.bottle, [1521, 644, 67])}
          onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === 'doctor-bottle-travel') setShowBandage(true);
          }}>
          <SpriteImage sprite={art.bottle} />
        </div>
        {phase === 'potion' && <>
          <SpriteFrame sprite={art.tilted} at={[1135, 156, 87]} className="doctor-tilted" />
          {dropArtwork.map((drop, index) => <div key={index} className="story-sprite doctor-drop"
            style={{ ...spriteStyle(drop, [1133 - index * 5, 216, (drop.ink[2] - drop.ink[0]) * .28]),
              '--drop-delay': `${675 + 46 * index}ms` } as CSSProperties}>
            <SpriteImage sprite={drop} />
          </div>)}
        </>}
        <button type="button" className="story-sprite story-hit story-reply doctor-buy" aria-label={phase === 'retry' ? '重试保存治疗' : `购买药水，${treatmentPrice} 金币`}
          style={spriteStyle(artwork.reply, [1466, 733, 176])}
          disabled={phase === 'retry' ? paused || leaving : !ready || locked || !placed || !!drag.floating || game.gold < treatmentPrice}
          onClick={() => {
            if (phase === 'retry') {
              setShowBandage(true);
              setError(false);
            } else if (placed) setError(!buy(placed));
          }}>
          <SpriteImage sprite={artwork.reply} />
          <div className="doctor-price"><SpriteFrame sprite={artwork.coin} at={[0, 0, 34]} /><span>×{treatmentPrice}</span></div>
        </button>
        {error && <p className="doctor-error" role="status">无法保存治疗，请重试。</p>}
      </div>
      <div className="training-hand" data-card-return-zone
        onAnimationEnd={event => { if (event.target === event.currentTarget) setReady(true); }}>
        <SelectionCardList training cards={cards} carryLimit={cards.length} ready={ready}
          paused={locked} dragging={drag.floating?.card.id} onGrab={drag.grab} />
      </div>
    </div>
    {!leaving && drag.overlay}
    {flight && <CuredCardFlight flight={flight} onExit={endFlight} />}
  </section>;
}
