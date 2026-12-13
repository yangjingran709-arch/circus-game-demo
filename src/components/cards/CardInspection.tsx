import { PaperImage } from '../PaperImage';
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState,
  type CSSProperties, type PointerEvent, type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import panelArt from '../../assets/animal-cards/inspection-panel.png';
import { animalsById, tiers, type AnimalStatus } from '../../data/animals';
import { animalFear } from '../../data/animalFears';
import { cardPresentation } from './cardArrangement';
import { animalCardFrameRight, animalCardSize } from './cardLayout';
import './card-inspection.css';
import './card-presentation.css';

// Visible bounds within the original PNG's transparent canvas.
const panelArtwork = { width: 1410, left: 142, top: 127, visibleWidth: 1180, visibleHeight: 1669 };
const panelAspectRatio = panelArtwork.visibleWidth / panelArtwork.visibleHeight;

const panelWidthRatio = .70;
const frameGap = 10;
const viewportInset = 8;

type CardPreview = (scale: number) => ReactNode;
type Inspection = { animalId: string; status: AnimalStatus; anchor: HTMLElement; lift: boolean; draggable: boolean; closing?: boolean; renderCard: CardPreview };
type InspectionControl = {
  active: Inspection | null;
  open: (entry: Inspection) => void;
  keep: () => void;
  closeSoon: (anchor: HTMLElement) => void;
  dismiss: (anchor: HTMLElement) => void;
};

const CardInspectionContext = createContext<InspectionControl | null>(null);

export function CardInspectionProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Inspection | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const panel = useRef<HTMLElement>(null);

  const keep = useCallback(() => window.clearTimeout(timer.current), []);
  const open = useCallback((entry: Inspection) => {
    keep();
    setActive(current => current?.anchor === entry.anchor && current.animalId === entry.animalId && !current.closing ? current : entry);
  }, [keep]);
  const dismiss = useCallback((anchor: HTMLElement) => {
    setActive(current => current?.anchor === anchor ? null : current);
  }, []);
  const closeSoon = useCallback((anchor: HTMLElement) => {
    keep();
    timer.current = window.setTimeout(() => {
      if (anchor.matches(':hover') || panel.current?.matches(':hover')) return;
      setActive(current => current?.anchor === anchor ? { ...current, closing: true } : current);
      timer.current = window.setTimeout(() => dismiss(anchor), cardPresentation.riseMs);
    }, 115);
  }, [dismiss, keep]);

  useEffect(() => keep, [keep]);

  return <CardInspectionContext.Provider value={{ active, open, keep, closeSoon, dismiss }}>
    {children}
    {active && createPortal(<InspectionPanel panel={panel} entry={active} keep={keep} closeSoon={closeSoon} dismiss={dismiss} />, document.body)}
  </CardInspectionContext.Provider>;
}

export function useDismissCardInspection() {
  return useContext(CardInspectionContext)?.dismiss;
}

export function useCardInspection(animalId: string, enabled = true, lift = false, draggable = false, status: AnimalStatus = '健康') {
  const control = useContext(CardInspectionContext);
  const anchor = useRef<HTMLElement | null>(null);
  const dismiss = control?.dismiss;

  useEffect(() => {
    if (!enabled && anchor.current) dismiss?.(anchor.current);
    return () => {
      if (anchor.current) dismiss?.(anchor.current);
    };
  }, [animalId, enabled, dismiss]);

  return {
    inspecting: enabled && control?.active?.animalId === animalId && control.active.anchor === anchor.current,
    enter(event: PointerEvent<HTMLElement>, renderCard: CardPreview) {
      if (!enabled || event.pointerType !== 'mouse') return;
      anchor.current = event.currentTarget;
      control?.open({ animalId, status, anchor: event.currentTarget, lift, draggable, renderCard });
    },
    leave(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'mouse' && anchor.current) control?.closeSoon(anchor.current);
    },
  };
}

function InspectionPanel({ panel, entry, keep, closeSoon, dismiss }: Pick<InspectionControl, 'keep' | 'closeSoon' | 'dismiss'> & {
  panel: { current: HTMLElement | null };
  entry: Inspection;
}) {
  const animal = animalsById[entry.animalId];
  const [position, setPosition] = useState({
    left: 0, top: 0, width: 0, height: 0, paperOffset: 0, paperWidth: 0, shift: 0, rise: 0, angle: '0deg',
  });
  const { anchor } = entry;
  useLayoutEffect(() => {
    let frame = 0;
    let last: typeof position | undefined;
    function place() {
      if (!anchor.isConnected) {
        dismiss(anchor);
        return;
      }

      const rect = anchor.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth) {
        dismiss(anchor);
        return;
      }
      const { left, width, height } = rect;
      const liftedTop = entry.lift ? Math.min(rect.top, Math.max(viewportInset, rect.top - height * cardPresentation.lift)) : rect.top;
      const angle = getComputedStyle(anchor).getPropertyValue('--card-rest-angle').trim() || '0deg';
      const canvasInset = Number(anchor.dataset.inspectionCanvasInset);
      const canvas = canvasInset > 0 ? anchor.closest('.canvas')?.getBoundingClientRect() : undefined;
      const canvasScale = canvas ? canvas.width / 1920 : 1;
      const paperOffset = width * animalCardFrameRight + frameGap * canvasScale;
      const rightEdge = canvas ? canvas.right - canvasInset * canvasScale : window.innerWidth - viewportInset;
      const paperWidth = Math.min(Math.max(width * 1.18, 205) * panelWidthRatio, 415 * panelWidthRatio);
      const shift = Math.max(0, left + paperOffset + paperWidth - rightEdge);
      const paperHeight = height * .069 + paperWidth / panelAspectRatio;
      const top = Math.max(viewportInset, Math.min(liftedTop, window.innerHeight - height, window.innerHeight - viewportInset - paperHeight));
      const next = { left, top: rect.top, width, height, paperOffset, paperWidth, shift, rise: rect.top - top, angle };
      if (!last || Object.keys(next).some(key => next[key as keyof typeof next] !== last?.[key as keyof typeof next])) {
        last = next;
        setPosition(next);
      }
      // The anchor stays in its hover slot, but a shop reflow can translate that slot.
      frame = requestAnimationFrame(place);
    }

    place();
    return () => cancelAnimationFrame(frame);
  }, [anchor, dismiss, entry.lift]);

  if (!animal) return null;
  return <aside ref={panel} className="card-inspection" role="tooltip" data-draggable={entry.draggable || undefined} data-closing={entry.closing || undefined} style={{
    left: position.left,
    top: position.top,
    '--inspection-card-width': `${position.width}px`,
    '--inspection-panel-width': `${position.paperWidth}px`,
    '--inspection-paper-offset': `${position.paperOffset}px`,
    '--inspection-paper-top': `${position.height * .069}px`,
    '--inspection-rise': `${-position.rise}px`,
    '--inspection-shift': `${-position.shift}px`,
    '--inspection-rise-duration': entry.lift ? `${cardPresentation.riseMs}ms` : '120ms',
    '--inspection-easing': cardPresentation.easing,
  } as CSSProperties}>
    {position.width > 0 && <div className="card-inspection-composition" key={entry.animalId}>
      <div className="card-inspection-card" aria-hidden="true"
        data-straighten={anchor.dataset.inspectionStraighten}
        style={{ '--inspection-rest-angle': position.angle } as CSSProperties}
        data-shifted={position.shift > 0 || undefined}
        onPointerEnter={keep} onPointerLeave={() => closeSoon(anchor)}
        onPointerDown={event => {
          event.stopPropagation();
          anchor.dispatchEvent(new PointerEvent('pointerdown', event.nativeEvent));
          if (anchor.hasPointerCapture(event.pointerId)) event.preventDefault();
        }}
        onClick={event => {
          event.stopPropagation();
          anchor.dispatchEvent(new MouseEvent('click', event.nativeEvent));
        }}>{entry.renderCard(position.width / animalCardSize.width)}</div>
      <div className="card-inspection-paper" style={{ aspectRatio: panelAspectRatio }}
        onPointerEnter={keep} onPointerLeave={() => closeSoon(anchor)}>
        <PaperImage className="card-inspection-stock" paper="sheet" src={panelArt} style={{
          width: `${panelArtwork.width / panelArtwork.visibleWidth * 100}%`,
          left: `${-panelArtwork.left / panelArtwork.visibleWidth * 100}%`,
          top: `${-panelArtwork.top / panelArtwork.visibleHeight * 100}%`,
        }} />
        <div className="card-inspection-details">
          <strong>{animal.name}</strong>
          <p className="card-inspection-tier">{entry.status === '灵魂' ? '灵魂' : tiers[animal.tier]}</p>
          {entry.status !== '灵魂' &&
          <dl>
            <dt>演出技能：</dt><dd>{animal.skill}</dd>
            <dt>辅助特长：</dt><dd>{animal.tags.map(tag => tag.includes('×') ? tag.replace('×', ' ×') : `${tag} ×1`).join('、')}</dd>
          </dl>}
        </div>
        {entry.status !== '灵魂' && <div className="card-inspection-fear">
          <p>{animalFear(animal.id)}</p>
        </div>}
      </div>
    </div>}
  </aside>;
}
