import { PaperImage } from '../../components/PaperImage';
import { useRef, useState } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { animalCardLayout, animalCardSize, boxStyle } from '../../components/cards/cardLayout';
import { animalsById } from '../../data/animals';
import { soulEligibleAnimals } from '../../data/animalFears';
import { animalPortraits } from '../../data/animalPortraits';
import { tierPrices } from '../../data/economy';
import { summonSoul } from '../../mechanics/animalRitual';
import type { Session } from '../../state/session';
import { artwork } from '../art';
import { actOne } from '../config';
import { DialogueBox } from '../DialogueBox';
import { DialoguePortrait } from '../DialoguePortrait';
import { referenceScale, type Placement } from '../layout';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { trainingArt, trainingLayout } from '../training/art';
import { useTrainingSceneMotion } from '../training/useTrainingSceneMotion';
import { useTypewriter } from '../useTypewriter';
import { summonArt as art } from './art';
import './summon.css';

const greeting = '咒语是什么来着？让我好好想想...';
const bookAt = [812, 310, 985] as const;
// Anchor the visible card frame on the right page, excluding the room for badges.
const bookFactor = bookAt[2] * referenceScale / (art.book.ink[2] - art.book.ink[0]);
const cardOnPage = { centerX: 1484, top: 292, height: 592 };
const frame = boxStyle(animalCardLayout.frame.box);
const frameTop = parseFloat(frame.top as string) / 100;
const frameHeight = parseFloat(frame.height as string) / 100;
const frameWidth = parseFloat(frame.width as string) / 100;
const cardHeight = cardOnPage.height * bookFactor - 2;
const scale = cardHeight / (animalCardSize.height * frameHeight);
const cardWidth = animalCardSize.width * scale * frameWidth;
const cardCenter = bookAt[0] * referenceScale + (cardOnPage.centerX - art.book.ink[0]) * bookFactor;
const cardTop = bookAt[1] * referenceScale + (cardOnPage.top - art.book.ink[1]) * bookFactor + 1;
const dock = {
  left: cardCenter - cardWidth / 2,
  top: cardTop - animalCardSize.height * scale * frameTop,
};
// Match the reference's button width and gap relative to the visible card.
const buttonWidth = cardWidth * .69;
const collectAt: Placement = [
  (cardCenter - buttonWidth / 2) / referenceScale,
  (cardTop + cardHeight * 1.15) / referenceScale,
  buttonWidth / referenceScale,
];
const positions: Placement[] = [
  [1165, 428, 103], [852, 610, 103], [1007, 610, 103], [1165, 610, 103],
  [852, 790, 103], [1007, 790, 103], [1165, 790, 103],
];
const priceOf = (id: string) => tierPrices[animalsById[id].tier].summon;

type CardState = { id: string; phase: 'entering' | 'docked' | 'collecting' };

export function SummonScene({ game, paused, leaving, onReturn, onExit, collect }: {
  game: Session; paused: boolean; leaving: boolean;
  onReturn: () => void; onExit: () => void; collect: (id: string) => boolean;
}) {
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<string>();
  const [card, setCard] = useState<CardState | null>(null);
  const [message, setMessage] = useState('');
  const pending = useRef<CardState | null>(null);
  const busy = card?.phase === 'entering' || card?.phase === 'collecting';
  const finishExit = useTrainingSceneMotion({ paused, leaving, busy, onReturn, onExit });
  const { visibleText, complete, finish } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, !ready || paused || leaving);

  function changeCard(next: CardState | null) {
    pending.current = next;
    setCard(next);
  }

  function select(id: string) {
    if (!ready || paused || leaving || pending.current) return;
    if (summonSoul(game, id) === game) {
      setMessage(game.injuries?.[id]?.state !== 'dead' ? '该动物尚未死亡。'
        : (game.souls?.length ?? 0) >= 2 ? '已达到灵魂数量上限。' : '金币不足，无法召唤。');
      return;
    }
    setMessage('');
    setHover(undefined);
    changeCard({ id, phase: 'entering' });
  }

  function finishFlight(name: string) {
    const current = pending.current;
    if (current?.phase === 'entering' && name === 'summon-card-enter') {
      changeCard({ ...current, phase: 'docked' });
    } else if (current?.phase === 'collecting' && name === 'summon-card-collect') {
      changeCard(null);
      if (!collect(current.id)) setMessage('无法收集灵魂，请检查余额和存档后重试。');
    }
  }

  return <section className="training-scene summon-scene" aria-label="灵魂召唤"
    data-training-leaving={leaving || undefined} data-summon-ready={ready} inert={leaving}>
    <div className="training-trainer" onAnimationEnd={finishExit}>
      <DialoguePortrait sprite={art.portrait} at={trainingLayout.portrait} paused={paused} animate={false} />
      <div className="story-sprite training-note" style={spriteStyle(trainingArt.note, trainingLayout.note)}>
        <SpriteImage sprite={trainingArt.note} />
        <p>点击想要召唤的动物头像，神通广大的法师会帮你唤醒它们的灵魂。</p>
      </div>
      <DialogueBox speaker="健忘的法师" text={visibleText} reply="" complete={complete} allowed advance={() => { if (!paused) finish(); }}
        dialogueAt={trainingLayout.dialogue} nameAt={trainingLayout.nameplate} dialogueArt={trainingArt.dialogue} nameArt={trainingArt.nameplate} />
    </div>
    <div className="training-work-area" onAnimationEnd={finishExit}>
      <div className="training-stage" onAnimationEnd={event => { if (event.currentTarget === event.target) setReady(true); }}>
        <SpriteFrame sprite={art.book} at={bookAt} />
        <div className="story-sprite summon-coin-note" style={spriteStyle(art.note, [820, 368, 275])}>
          <div className="summon-coin-note-art" aria-hidden="true"><SpriteImage sprite={art.note} /></div>
          {hover && game.injuries?.[hover]?.state === 'dead' && !game.souls?.includes(hover) && !card && !paused &&
            <div className="summon-price">
              <span className="summon-price-label">召唤所需金币</span>
              <div className="summon-price-amount">
                <SpriteFrame sprite={artwork.coin} at={[0, 0, 32]} />
                <span>×{priceOf(hover)}</span>
              </div>
            </div>}
        </div>
        {[...soulEligibleAnimals].map((id, index) => {
          const at = positions[index];
          const portrait = animalPortraits[id];
          const dead = game.injuries?.[id]?.state === 'dead';
          const summoned = game.souls?.includes(id);
          return <div key={id} className="summon-slot" data-summon-slot={id}>
            {!dead || summoned || !portrait ? <SpriteFrame sprite={art.slot} at={at} /> : <button type="button" className="story-sprite story-hit summon-avatar"
              aria-label={animalsById[id].name} data-summon-animal={id} disabled={!ready || paused || !!card}
              style={spriteStyle(art.slot, at)}
              onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(current => current === id ? undefined : current)}
              onFocus={() => setHover(id)} onBlur={() => setHover(current => current === id ? undefined : current)}
              onClick={() => select(id)}>
              <PaperImage paper="print" className="summon-avatar-art" src={portrait} fit="contain" />
            </button>}
          </div>;
        })}
        {card && <div className="summon-card-flight" style={dock} data-summon-phase={card.phase} data-paused={paused || undefined}
          onAnimationEnd={event => { if (event.currentTarget === event.target) finishFlight(event.animationName); }}>
          <AnimalCard animalId={card.id} status="灵魂" level={1} scale={scale} inspectable={false} />
        </div>}
        <button type="button" className="story-sprite story-hit story-reply summon-collect" style={spriteStyle(art.button, collectAt)}
          disabled={card?.phase !== 'docked' || paused} onClick={() => {
            const current = pending.current;
            if (current?.phase !== 'docked' || summonSoul(game, current.id) === game) return;
            changeCard({ ...current, phase: 'collecting' });
          }}><SpriteImage sprite={art.button} /><span>收集灵魂</span></button>
        {message && <p className="summon-message" role="status">{message}</p>}
      </div>
    </div>
  </section>;
}
