import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { cardPresentation } from '../../components/cards/cardArrangement';
import { animalCardSize } from '../../components/cards/cardLayout';
import { placeInProgram, type ProgramSlots, type SelectionCard } from '../selection/programSelection';
import { stageCardPose } from './stageCardLayout';

type Pose = { x: number; y: number; width: number; angle: number };
type StageTarget = { index: number; rect: DOMRect };
type Grab = { card: SelectionCard; source: HTMLElement; pointer: number; x: number; y: number; fromStage: boolean; slots: StageTarget[] };
type Flight = {
  card: SelectionCard;
  pose: Pose;
  fromStage: boolean;
  target?: { slot: number } | { hand: true } | { home: Pose };
};

function measure(card: HTMLElement, hover = false): Pose {
  const rect = card.getBoundingClientRect();
  const angle = parseFloat(getComputedStyle(card).getPropertyValue('--card-rest-angle')) || 0;
  const preview = hover && card.hasAttribute('data-inspection-source') &&
    document.querySelector<HTMLElement>('.card-inspection-card');
  const visual = hover && (preview || card.querySelector<HTMLElement>('.card-lift-motion'));
  const box = visual ? visual.getBoundingClientRect() : rect;
  const poseAngle = visual && !preview
    ? parseFloat(getComputedStyle(card.querySelector('.card-layout-pose') ?? card).rotate) || angle
    : angle;
  return { x: (box.left + box.right - rect.width) / 2, y: (box.top + box.bottom - rect.height) / 2, width: rect.width, angle: poseAngle };
}

function contains(rect: DOMRect, x: number, y: number) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

export function usePerformanceCards(limit: number, enabled: boolean, stage: ProgramSlots, onStage: (stage: ProgramSlots) => void) {
  const stageCommit = useRef(onStage);
  useLayoutEffect(() => { stageCommit.current = onStage; }, [onStage]);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [targetSlot, setTargetSlot] = useState<number | null>(null);
  const current = useRef<Flight | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab | null>(null);
  const liveOffset = useRef<{ x: number; y: number } | null>(null);

  function show(next: Flight | null) {
    current.current = next;
    setFlight(next);
  }

  function measureSlots(): StageTarget[] {
    return Array.from(root.current?.querySelectorAll<HTMLElement>('[data-stage-slot]') ?? [], element => ({
      index: Number(element.dataset.stageSlot), rect: element.getBoundingClientRect(),
    }));
  }

  const stageFull = stage.filter(id => id !== null).length >= limit;

  function validSlot(targets: StageTarget[], x: number, y: number, fromStage: boolean) {
    if (!fromStage && stageFull) return null;
    return targets.find(({ index, rect }) => (fromStage || stage[index] === null) && contains(rect, x, y))?.index ?? null;
  }

  function moveOverlay(x: number, y: number) {
    if (overlay.current) overlay.current.style.translate = `${x}px ${y}px`;
  }

  function start(event: PointerEvent<HTMLElement>, card: SelectionCard, fromStage = false) {
    if (!enabled || event.button !== 0 || grab.current || current.current) return;
    event.preventDefault();
    const source = event.currentTarget;
    grab.current = { card, source, pointer: event.pointerId, x: event.clientX, y: event.clientY, fromStage, slots: measureSlots() };
    liveOffset.current = null;
    source.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const grip = grab.current;
    if (!grip || grip.pointer !== event.pointerId) return;
    const dx = event.clientX - grip.x;
    const dy = event.clientY - grip.y;
    if (!liveOffset.current) {
      if (Math.hypot(dx, dy) < cardPresentation.dragThreshold) return;
      const pose = measure(grip.source, true);
      liveOffset.current = { x: pose.x, y: pose.y };
      show({ card: grip.card, pose, fromStage: grip.fromStage });
    }
    const active = current.current;
    if (!active) return;
    current.current = { ...active, pose: { ...active.pose, x: liveOffset.current.x + dx, y: liveOffset.current.y + dy } };
    moveOverlay(dx, dy);
    const nextSlot = validSlot(grip.slots, event.clientX, event.clientY, grip.fromStage);
    if (targetSlot !== nextSlot) setTargetSlot(nextSlot);
  }

  function withdraw(card: SelectionCard, element: HTMLElement) {
    if (!enabled || current.current || grab.current) return;
    show({ card, pose: measure(element), fromStage: true, target: { hand: true } });
    onStage(stage.map(id => id === card.id ? null : id));
  }

  function finish(event: PointerEvent<HTMLDivElement>, cancel = false) {
    const grip = grab.current;
    if (!grip || event.pointerId !== grip.pointer) return;
    grab.current = null;
    if (grip.source.hasPointerCapture(event.pointerId)) grip.source.releasePointerCapture(event.pointerId);
    const active = current.current;
    if (!active) return;
    setTargetSlot(null);
    const success = !cancel && enabled;
    const slot = success ? validSlot(measureSlots(), event.clientX, event.clientY, grip.fromStage) : null;
    const returnZone = root.current?.querySelector('[data-card-return-zone]')?.getBoundingClientRect();
    const returnToHand = grip.fromStage && success && returnZone && contains(returnZone, event.clientX, event.clientY);
    if (returnToHand && slot === null) onStage(stage.map(id => id === grip.card.id ? null : id));
    const offset = liveOffset.current;
    show({
      ...active,
      pose: offset && !cancel ? { ...active.pose, x: offset.x + event.clientX - grip.x, y: offset.y + event.clientY - grip.y } : active.pose,
      target: slot !== null ? { slot } : grip.fromStage && !returnToHand ? { home: measure(grip.source) } : { hand: true },
    });
  }

  useLayoutEffect(() => {
    const active = flight;
    const flyer = overlay.current;
    if (!active || !flyer) return;
    if (!active.target) {
      const pose = current.current?.pose ?? active.pose;
      moveOverlay(pose.x - active.pose.x, pose.y - active.pose.y);
      return;
    }
    flyer.style.translate = 'none';
    const target = active.target;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animation: Animation | undefined;
    let cancelled = false;

    async function settle() {
      let destination: Pose;
      if ('hand' in target) {
        // Reserve the card's original sorted position before bringing it back.
        const hand = root.current?.querySelector('.animal-card-fan');
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        await Promise.allSettled(hand?.getAnimations({ subtree: true }).filter(item =>
          item instanceof CSSTransition && ['left', 'top', 'rotate'].includes(item.transitionProperty),
        ).map(item => item.finished) ?? []);
        if (cancelled) return;
        const original = hand?.querySelector<HTMLElement>(`[data-fan-card="${CSS.escape(active!.card.id)}"]`);
        if (!original) { show(null); return; }
        destination = measure(original);
      } else if ('slot' in target) {
        const slot = root.current?.querySelector<HTMLElement>(`[data-stage-slot="${target.slot}"]`);
        if (!slot) { show(null); return; }
        destination = stageCardPose(slot);
      } else {
        destination = target.home;
      }
      const { pose } = active!;
      const transform = (point: Pose) => {
        const centerDelta = (point.width - pose.width) / 2;
        const dy = point.y - pose.y + centerDelta * animalCardSize.height / animalCardSize.width;
        return `translate(${point.x - pose.x + centerDelta}px, ${dy}px) scale(${point.width / pose.width}) rotate(${point.angle}deg)`;
      };
      const keys: Keyframe[] = [{ transform: transform(pose) }, { transform: transform(destination) }];
      if ('slot' in target && !reduced) {
        keys.splice(1, 0, { transform: transform({ ...destination, y: destination.y + 3 }), offset: .85 });
      }
      animation = flyer!.animate(keys, {
        duration: reduced ? 1 : 'slot' in target ? 260 : 245,
        easing: cardPresentation.easing,
        fill: 'forwards',
      });
      await animation.finished.catch(() => {});
      if (cancelled) return;
      if ('slot' in target) {
        if (active!.fromStage) {
          const slots = [...stage];
          const from = slots.indexOf(active!.card.id);
          if (from >= 0) {
            [slots[from], slots[target.slot]] = [slots[target.slot], slots[from]];
            stageCommit.current(slots);
          }
        } else if (stage.filter(Boolean).length < limit) {
          stageCommit.current(placeInProgram(stage, target.slot, active!.card.id));
        }
      }
      show(null);
    }

    void settle();
    return () => { cancelled = true; animation?.cancel(); };
  }, [flight, limit]);

  const image = useMemo(() => flight && createPortal(
    <div ref={overlay} className="selection-drag-preview"
      style={{ left: flight.pose.x, top: flight.pose.y, width: flight.pose.width, transform: `rotate(${flight.pose.angle}deg)` }}
      aria-hidden="true">
      <AnimalCard animalId={flight.card.id} level={flight.card.level} status={flight.card.status}
        scale={flight.pose.width / animalCardSize.width} inspectable={false} />
    </div>, document.body,
  ), [flight]);

  return { stage, stageFull, root, flight, targetSlot, start, move, finish, withdraw, image };
}
