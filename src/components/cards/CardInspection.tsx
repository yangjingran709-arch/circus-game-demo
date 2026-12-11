import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState,
  type PointerEvent, type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import panelArt from '../../assets/animal-cards/inspection-panel.png';
import { animalsById } from '../../data/animals';
import { animalFear } from '../../data/animalFears';
import { cardPresentation } from './cardArrangement';
import './card-inspection.css';
import './card-presentation.css';

// Visible bounds within the original PNG's transparent canvas.
const panelArtwork = { width: 1410, left: 142, top: 127, visibleWidth: 1180, visibleHeight: 1669 };
const panelAspectRatio = panelArtwork.visibleWidth / panelArtwork.visibleHeight;

type Inspection = { animalId: string; anchor: HTMLElement; lift: boolean };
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

  const keep = useCallback(() => window.clearTimeout(timer.current), []);
  const open = useCallback((entry: Inspection) => {
    keep();
    setActive(current => current?.anchor === entry.anchor && current.animalId === entry.animalId ? current : entry);
  }, [keep]);
  const dismiss = useCallback((anchor: HTMLElement) => {
    setActive(current => current?.anchor === anchor ? null : current);
  }, []);
  const closeSoon = useCallback((anchor: HTMLElement) => {
    keep();
    timer.current = window.setTimeout(() => dismiss(anchor), 115);
  }, [dismiss, keep]);

  useEffect(() => keep, [keep]);

  return <CardInspectionContext.Provider value={{ active, open, keep, closeSoon, dismiss }}>
    {children}
    {active && createPortal(<InspectionPanel entry={active} keep={keep} closeSoon={closeSoon} dismiss={dismiss} />, document.body)}
  </CardInspectionContext.Provider>;
}

export function useCardInspection(animalId: string, enabled = true, lift = false) {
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
    enter(event: PointerEvent<HTMLElement>, card = event.currentTarget) {
      if (!enabled || event.pointerType !== 'mouse') return;
      anchor.current = card;
      control?.open({ animalId, anchor: card, lift });
    },
    leave(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'mouse' && anchor.current) control?.closeSoon(anchor.current);
    },
  };
}

function InspectionPanel({ entry, keep, closeSoon, dismiss }: Pick<InspectionControl, 'keep' | 'closeSoon' | 'dismiss'> & {
  entry: Inspection;
}) {
  const animal = animalsById[entry.animalId];
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0 });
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
      const width = Math.min(Math.max(rect.width * .74, 168), cardPresentation.panelMaxWidth, window.innerWidth - 16, (window.innerHeight - 16) * panelAspectRatio);
      const height = width / panelAspectRatio;
      const left = Math.min(Math.max(rect.right - 4, 8), window.innerWidth - width - 8);
      const liftOffset = entry.lift ? rect.height * cardPresentation.lift + height * cardPresentation.panelOffsetY : 0;
      const preferredTop = rect.top + rect.height * .068 - liftOffset;
      const top = Math.min(Math.max(preferredTop, 8), window.innerHeight - height - 8);
      if (!last || last.left !== left || last.top !== top || last.width !== width) {
        last = { left, top, width };
        setPosition(last);
      }
      // The anchor stays in its hover slot, but a shop reflow can translate that slot.
      frame = requestAnimationFrame(place);
    }

    place();
    return () => cancelAnimationFrame(frame);
  }, [anchor, dismiss, entry.lift]);

  if (!animal) return null;
  return <aside className="card-inspection" style={{ ...position, aspectRatio: panelAspectRatio }} role="tooltip"
    onPointerEnter={keep} onPointerLeave={() => closeSoon(anchor)}>
    <div className="card-inspection-paper" key={entry.animalId}>
      <img src={panelArt} alt="" draggable={false} style={{
        width: `${panelArtwork.width / panelArtwork.visibleWidth * 100}%`,
        left: `${-panelArtwork.left / panelArtwork.visibleWidth * 100}%`,
        top: `${-panelArtwork.top / panelArtwork.visibleHeight * 100}%`,
      }} />
      <div className="card-inspection-details">
        <strong>{animal.name}</strong>
        <dl>
          <dt>演出技能：</dt><dd>{animal.skill}</dd>
          <dt>标签：</dt><dd>{animal.tags.map(tag => tag.includes('×') ? tag.replace('×', ' ×') : `${tag} ×1`).join('、')}</dd>
        </dl>
      </div>
      <div className="card-inspection-fear">
        <p>{animalFear(animal.id)}</p>
      </div>
    </div>
  </aside>;
}
