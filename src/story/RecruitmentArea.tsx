import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimalCard } from '../components/cards/AnimalCard';
import { animalCardSize } from '../components/cards/cardLayout';
import { cardMotionStyle, cardPresentation } from '../components/cards/cardArrangement';
import { useCardInspection } from '../components/cards/CardInspection';
import { useCardSelectionFlight } from '../components/cards/useCardSelectionFlight';
import { useCardDisplay } from '../components/cards/useCardDisplay';
import { starters, type Animal } from '../data/animals';
import { tierPrices } from '../data/economy';
import { artwork } from './art';
import { storyLayout as layout, referenceScale } from './layout';
import { SpriteFrame, spriteStyle } from './SpriteFrame';
import './recruitment.css';

const tagTop = animalCardSize.height / referenceScale - layout.tagUnderlap;
const tagAt = [layout.tagLeftOffset, tagTop, layout.tagWidth] as const;
const merchantCardSlots: Readonly<Record<number, readonly number[]>> = {
  1: [1219],
  2: [1100, 1338],
  3: [981, 1219, 1457],
  4: layout.cardLeft,
  5: [831, 1025, 1219, 1413, 1607],
};

export function RecruitmentArea({ choosing, selected, onSelect, offers, offerCapacity, onPurchase, balance = 0, onReady, onFlight }: {
  choosing: boolean; selected: string[]; onSelect?: (id: string) => void;
  offers?: Animal[]; offerCapacity?: number; onPurchase?: (id: string) => boolean; balance?: number; onReady?: () => void; onFlight?: (active: boolean) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [departed, setDeparted] = useState<string[]>([]);

  const paid = offers !== undefined;
  const animals = offers ?? starters;
  const positions = paid ? merchantCardSlots[offerCapacity ?? animals.length] ?? layout.cardLeft : layout.cardLeft;
  // The flight outlives its card, which leaves the merchant row as soon as the purchase commits.
  const { launch, flying } = useCardSelectionFlight();
  useEffect(() => { onFlight?.(flying.length > 0); }, [flying.length, onFlight]);

  return <div className="story-recruitment" aria-label="招募区域" data-layout="row"
    data-merchant={paid || undefined} data-revealed={revealed}
    onAnimationEnd={event => {
      if (paid && event.target === event.currentTarget) {
        setRevealed(true);
        onReady?.();
      }
    }}>
    <SpriteFrame sprite={artwork.rack} at={layout.rack} />
    {animals.filter(animal => !departed.includes(animal.id)).map((animal, slot) => {
      const price = paid ? tierPrices[animal.tier].recruit : 0;
      return <RecruitmentCard key={animal.id} animal={animal} slot={slot} selected={selected}
        paid={paid} priceAmount={price} count={animals.length} left={positions[slot]} launch={launch}
        choosing={choosing && (!paid || balance >= price)} revealed={revealed}
        onPurchase={onPurchase} onSelect={onSelect}
        onExit={() => { if (!paid) setDeparted(ids => [...ids, animal.id]); }}
        onReveal={() => setRevealed(true)} />;
    })}
  </div>;
}

function RecruitmentCard({ animal, slot, choosing, revealed, selected, onPurchase, onSelect, onReveal, onExit, paid, priceAmount, count, left, launch }: {
  paid: boolean; priceAmount: number; count: number; left: number;
  animal: Animal; slot: number; choosing: boolean; revealed: boolean; selected: string[];
  launch: ReturnType<typeof useCardSelectionFlight>['launch'];
  onPurchase?: (id: string) => boolean; onSelect?: (id: string) => void; onReveal: () => void; onExit: () => void;
}) {
  const [entering] = useState(() => paid && revealed);
  const motion = useRef<HTMLDivElement>(null);
  const price = useRef<HTMLDivElement>(null);
  const active = selected.includes(animal.id);
  const inspection = useCardInspection(animal.id, revealed && !active, true);
  const display = useCardDisplay(inspection.inspecting);
  const label = paid ? `招募${animal.name}，${priceAmount} 金币` : animal.name;

  function choose(anchor: HTMLElement) {
    if (!choosing || !revealed || active || (!paid && selected.length >= 3) || !motion.current || !price.current) return;
    if (paid && !onPurchase?.(animal.id)) return;
    launch(animal.id, anchor, { group: motion.current, tail: price.current, onExit });
    if (!paid) onSelect?.(animal.id);
  }

  return <div className="story-card" data-replacement={entering || undefined} data-offer={paid ? animal.id : undefined} data-claimed={active || undefined} data-inspection-source={inspection.inspecting || undefined} data-card-lift={inspection.inspecting} data-card-display={display}
    onPointerEnter={event => inspection.enter(event, scale => <AnimalCard animalId={animal.id} level={1} selected={active} scale={scale} inspectable={false} />)} onPointerLeave={inspection.leave}
    onClick={event => choose(event.currentTarget)}
    style={{
      ...cardMotionStyle,
      left: left * referenceScale,
      top: layout.cardTop * referenceScale,
      width: animalCardSize.width,
      height: animalCardSize.height,
      '--gift-reflow-duration': `${cardPresentation.purchaseReflowMs}ms`,
      '--gift-reflow-easing': cardPresentation.purchaseReflowEasing,
      '--card-rest-layer': count - slot,
      '--card-display-layer': count + 1,
    } as CSSProperties}>
    <div className="card-lift-motion" ref={motion}>
      <AnimalCard animalId={animal.id} level={1} selected={active} inspectable={false}
        className="story-recruitment-card" turnClassName={paid ? undefined : 'story-card-turn'}
        onAnimationEnd={event => {
          if (slot === 0 && event.animationName === 'story-card-reveal') onReveal();
        }} />
      <SpriteFrame sprite={artwork.tag} at={tagAt} />
      <SpriteFrame sprite={artwork.coin} at={[layout.tagLeftOffset + 28, tagTop + layout.tagCoinTopOffset, 42]} />
      <div ref={price} className="story-sprite story-card-price" style={spriteStyle(artwork.tag, tagAt)} aria-label={paid ? `${priceAmount} 金币` : "见面礼，0 金币"}>
        <span>×{priceAmount}</span>
      </div>
      {revealed && !active && (paid || choosing) && <button className="story-sprite story-hit story-card-choice"
        style={spriteStyle(artwork.tag, tagAt)}
        aria-label={label} disabled={!choosing || (!paid && selected.length >= 3)} />}
    </div>
  </div>;
}
