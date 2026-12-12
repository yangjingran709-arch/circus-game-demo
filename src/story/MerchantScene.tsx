import { useEffect, useRef, useState, type ReactNode } from 'react';
import portrait from '../assets/story/characters/merchant_portrait.png';
import { levels } from '../data/levels';
import { animalsById } from '../data/animals';
import type { Session } from '../state/session';
import { RecruitmentArea } from './RecruitmentArea';
import { artwork, type Sprite } from './art';
import { actOne } from './config';
import { DialogueBox } from './DialogueBox';
import { DialoguePortrait } from './DialoguePortrait';
import { SpriteFrame } from './SpriteFrame';
import { useTypewriter } from './useTypewriter';
import './merchant.css';

const speaker = '奇珍商人';
const greeting = '我这里可有不少好货，就看你有没有眼光了。';
const reply = '选好了';
const merchantPortrait = { src: portrait, size: [1492, 1553], ink: [91, 96, 1394, 1399] } satisfies Sprite;
const [portraitX, portraitY, portraitFrameWidth] = actOne.layout.portrait;
// Keep the square artwork centered inside the previous portrait's visible frame.
const portraitWidth = portraitFrameWidth * 516 / 526;
const portraitAt = [portraitX + (portraitFrameWidth - portraitWidth) / 2, portraitY, portraitWidth] as const;

export function preloadMerchantArt() {
  return Promise.all([document.fonts.load('28px "Act One KuaiLe"', speaker + greeting + reply),
    ...[portrait, actOne.background.src, artwork.dialogue.src, artwork.nameplate.src, artwork.reply.src, artwork.rack.src, artwork.tag.src].map(src => {
      const image = new Image();
      image.src = src;
      return image.decode().catch(() => {});
    })]).catch(() => {});
}

export function MerchantScene({ hud, arriving, revealed, paused, game, onBuy, onFinish }: {
  hud: ReactNode; arriving: boolean; revealed: boolean; paused: boolean;
  game: Session; onBuy: (id: string) => boolean; onFinish: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [dialogueArrived, setDialogueArrived] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cardsArrived, setCardsArrived] = useState(false);
  const [flightsActive, setFlightsActive] = useState(false);
  const offers = game.offers.filter(id => !game.owned.includes(id)).map(id => animalsById[id]);
  const finished = useRef(false);
  const canFinish = dialogueArrived && cardsArrived && !flightsActive && !paused;
  const { visibleText, complete } = useTypewriter(0, greeting, actOne.millisecondsPerCharacter, !visible || paused);

  useEffect(() => {
    let active = true;
    void preloadMerchantArt().then(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || !revealed || paused || visible) return;
    const timer = window.setTimeout(() => setVisible(true), 1000);
    return () => window.clearTimeout(timer);
  }, [ready, revealed, paused, visible]);

  function advance() {
    if (!canFinish || finished.current) return;
    finished.current = true;
    onFinish();
  }

  useEffect(() => {
    if (!canFinish) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      if (event.target instanceof HTMLElement &&
          event.target.closest('button:not([data-story-reply]):not(.story-dialogue), a')) return;
      event.preventDefault();
      if (!event.repeat) advance();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return <section className="merchant-scene" aria-label="奇珍商人招募">
    <div className="merchant-background" data-visible={ready && arriving}>
      <SpriteFrame className="story-background" sprite={actOne.background} at={actOne.layout.background} />
      {hud}
    </div>
    {dialogueArrived && <div inert={paused || !cardsArrived}>
      <RecruitmentArea choosing={!paused} selected={game.owned} offers={offers} balance={game.gold}
        offerCapacity={levels[game.night - 1].shopSize} onPurchase={onBuy} onReady={() => setCardsArrived(true)} onFlight={setFlightsActive} />
    </div>}
    {visible && <div className="merchant-dialogue" inert={!dialogueArrived} onAnimationEnd={event => {
      if (event.target === event.currentTarget) setDialogueArrived(true);
    }}>
      <DialoguePortrait sprite={merchantPortrait} at={portraitAt}
        paused={paused} animate={false} keepNativeSize />
      <DialogueBox speaker={speaker} text={visibleText} reply={reply} complete={complete} allowed={canFinish} immediate advance={advance}
        dialogueAt={actOne.layout.dialogue} nameAt={actOne.layout.nameplate} replyAt={actOne.layout.reply} />
    </div>}
  </section>;
}
