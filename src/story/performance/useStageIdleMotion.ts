import { useEffect, useRef, type RefObject } from 'react';

const sway = [
  { transform: 'translateY(0) rotate(0deg)' },
  { transform: 'translateY(-4px) rotate(-1.2deg)', offset: .36 },
  { transform: 'translateY(-1px) rotate(.6deg)', offset: .7 },
  { transform: 'translateY(0) rotate(0deg)' },
];
const flip = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }];
const flipDuration = 1040;
const swayDuration = 640;
const rippleStep = 175;
const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export function useStageIdleMotion(root: RefObject<HTMLDivElement | null>, enabled: boolean, stage: readonly (string | null)[]) {
  const active = useRef(new Map<HTMLElement, Animation>());
  const cancelCard = (card: HTMLElement) => {
    active.current.get(card)?.cancel();
    active.current.delete(card);
  };

  useEffect(() => {
    if (!enabled || !stage.some(Boolean)) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const timers = new Set<number>();
    const running = active.current;
    let nextRound: 'wave' | 'flip' = 'wave';

    function later(delay: number, callback: () => void) {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        callback();
      }, delay);
      timers.add(timer);
    }

    function eligible(card: HTMLElement) {
      return card.isConnected && !card.matches(':hover, :active, [data-dragging], [data-injury-hit], [data-death-flip]');
    }

    function play(card: HTMLElement | undefined, turning: boolean) {
      if (!card || !eligible(card)) return;
      const layer = card.querySelector(turning ? '.animal-art-turn' : '.card-face-wrapper');
      if (!layer) return;
      const animation = layer.animate(turning ? flip : sway, {
        duration: turning ? flipDuration : swayDuration,
        easing: turning ? 'cubic-bezier(.4,0,.6,1)' : 'ease-in-out',
      });
      running.set(card, animation);
      const release = () => { if (running.get(card) === animation) running.delete(card); };
      void animation.finished.then(release, release);
    }

    function round() {
      const cards = Array.from(root.current?.querySelectorAll<HTMLElement>(
        '[data-stage-animal] > .animal-art-card',
      ) ?? []).filter(eligible);
      if (nextRound === 'wave') {
        cards.forEach((card, index) => later(index * rippleStep, () => play(card, false)));
        nextRound = 'flip';
        later(swayDuration + Math.max(0, cards.length - 1) * rippleStep + between(5200, 8500), round);
      } else {
        const first = pick(cards);
        play(first, true);
        const paired = cards.length > 1 && Math.random() < .3;
        if (paired) later(flipDuration / 2, () => play(pick(cards.filter(card => card !== first && eligible(card))), true));
        nextRound = 'wave';
        later(flipDuration * (paired ? 1.5 : 1) + between(3500, 5600), round);
      }
    }

    function stop() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      for (const animation of running.values()) animation.cancel();
      running.clear();
    }

    function reset() {
      stop();
      if (!reduced.matches) later(between(3000, 4800), round);
    }

    reset();
    reduced.addEventListener('change', reset);
    return () => {
      reduced.removeEventListener('change', reset);
      stop();
    };
  }, [enabled, root, stage]);

  return cancelCard;
}
