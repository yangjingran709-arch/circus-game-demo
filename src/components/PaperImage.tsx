import type { CSSProperties } from 'react';
import fibres from '../assets/paper/fibres.webp';

export type PaperSurface = 'backdrop' | 'sheet' | 'print' | 'card' | 'icon' | 'title';

export function PaperResource() {
  return <style>{`:root { --paper-fibres: url("${fibres}"); }`}</style>;
}

export function PaperImage({ src, paper, className = '', style, fit }: {
  src: string;
  paper: PaperSurface;
  className?: string;
  style?: CSSProperties;
  fit?: 'contain' | 'cover';
}) {
  return <picture className={`paper-image ${className}`} data-paper={paper} data-fit={fit}
    style={{ ...style, '--paper-ink': `url("${src}")` } as CSSProperties}>
    <img src={src} alt="" draggable={false} />
  </picture>;
}
