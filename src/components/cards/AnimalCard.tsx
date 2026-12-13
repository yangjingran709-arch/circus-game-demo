import { PaperImage, type PaperSurface } from '../PaperImage';
import bandage from '../../assets/story/characters/injury-bandage.webp';
import type { CSSProperties, HTMLAttributes } from 'react';
import { tiers, type AnimalStatus, type Growth } from '../../data/animals';
import { getCardArtwork, growthArtwork, tagArtwork, type CardArt } from './cardArtwork';
import { animalCardLayout as layout, animalCardSize, boxStyle, foxBadgeLayout, portraitBox, type Box } from './cardLayout';
import { useCardInspection } from './CardInspection';
import { cardMotionStyle } from './cardArrangement';
import { frameHitContours, skillHitContours, tagHitContour } from './cardHitContours';
import { useCardDisplay } from './useCardDisplay';
import './animal-card-art.css';

function inkScale(art: CardArt, box: Box) {
  return Math.min(box[2] / (art.ink[2] - art.ink[0]), box[3] / (art.ink[3] - art.ink[1]));
}

function CardHit({ art, box, clipPath }: { art: CardArt; box: Box; clipPath: string }) {
  const scale = inkScale(art, box);
  const w = (art.ink[2] - art.ink[0]) * scale;
  const h = (art.ink[3] - art.ink[1]) * scale;
  return <span className="animal-card-hit" style={{
    ...boxStyle([box[0] + (box[2] - w) / 2, box[1] + (box[3] - h) / 2, w, h]), clipPath,
  }} />;
}

export function Art({ art, box, layer, growth, className = '', basis, paper = 'icon' }: { art: CardArt; box: Box; layer?: number; growth?: Growth; className?: string; basis?: [number, number]; paper?: PaperSurface }) {
  const [left, top, right, bottom] = art.ink;
  const fit = inkScale(art, box);
  const width = fit * (right - left);
  const height = fit * (bottom - top);
  const style = {
    '--art-left': `calc(50% - ${(width / 2 + left * fit) * 100 / box[2]}%)`,
    '--art-top': `calc(50% - ${(height / 2 + top * fit) * 100 / box[3]}%)`,
    '--art-width': `${art.canvas[0] * fit * 100 / box[2]}%`,
  } as CSSProperties;
  return <div className={`animal-art-layer ${className}`} style={{ ...boxStyle(box, layer, basis), ...style }} data-growth={growth}>
    <PaperImage className="animal-art-ink" src={art.src} paper={paper} />
  </div>;
}

const bandageArtwork = { src: bandage, canvas: [1200, 725], ink: [193, 184, 986, 572] } satisfies CardArt;

type AnimalCardProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  animalId: string;
  level: Growth;
  status?: AnimalStatus;
  skillLevel?: number;
  price?: number;
  flipped?: boolean;
  selected?: boolean;
  scale?: number;
  turnClassName?: string;
  inspectable?: boolean;
  liftOnHover?: boolean;
  preciseHit?: boolean;
};

export function AnimalCard({ animalId, level, status = '健康', skillLevel, price, flipped = false,
  selected = false, scale = 1, className = '', turnClassName = '', inspectable = true, liftOnHover = false, preciseHit = false, style, onPointerEnter, onPointerLeave, onPointerDown, ...events }: AnimalCardProps) {
  const inspection = useCardInspection(animalId, inspectable && !flipped, liftOnHover, !!onPointerDown, status);
  const display = useCardDisplay(liftOnHover && inspection.inspecting);
  const art = getCardArtwork(animalId, status);
  const soul = status === '灵魂';
  const badges = animalId === 'fox' ? foxBadgeLayout : layout;
  const label = soul && art ? `${art.animal.name}，灵魂` : art && `${art.animal.name}，${tiers[art.animal.tier]}，${level}阶，${status}，${art.animal.skill}，${art.animal.tags.join('、')}`;
  return <article {...events} onPointerDown={onPointerDown}
    onPointerEnter={event => { onPointerEnter?.(event); inspection.enter(event, previewScale => <AnimalCard animalId={animalId} level={level} status={status}
      skillLevel={skillLevel} price={price} selected={selected} scale={previewScale} inspectable={false} preciseHit={preciseHit} />); }}
    onPointerLeave={event => { onPointerLeave?.(event); inspection.leave(event); }}
    aria-label={label ?? animalId} data-status={status} data-selected={selected}
    data-precise-hit={preciseHit || undefined}
    data-inspection-source={inspection.inspecting || undefined}
    data-card-display={liftOnHover ? display : undefined}
    data-card-lift={liftOnHover ? inspection.inspecting : undefined}
    className={`animal-art-card ${className}`}
    style={{ ...(liftOnHover ? cardMotionStyle : undefined), ...style, width: animalCardSize.width * scale, aspectRatio: animalCardSize.width / animalCardSize.height }}>
    {art && preciseHit && <div className="animal-card-hit-pose" aria-hidden="true">
      <CardHit art={art.tier.frame} box={layout.frame.box} clipPath={frameHitContours[soul ? 2 : art.animal.tier]} />
      {!soul && <CardHit art={art.tier.skillPlate} box={badges.skillPlate.box} clipPath={skillHitContours[art.animal.tier]} />}
      {art.attributes.slice(0, badges.tagRows.length).map(({ tag }, index) =>
        <CardHit key={tag} art={tagArtwork} box={badges.tagRows[index]} clipPath={tagHitContour} />)}
    </div>}
    {art && <div className={liftOnHover ? 'card-lift-motion' : 'card-face-wrapper'}>
      <div className="card-layout-pose">
        <div className={`animal-art-turn ${turnClassName}`} data-flipped={flipped}>
          <div className="animal-art-face" aria-hidden={flipped}>
            <Art art={art.tier.frame} paper="card" {...layout.frame} />
            {art.portrait && <Art art={art.portrait} paper="print" box={portraitBox(animalId)} layer={layout.portrait.layer} className="animal-art-portrait" />}
            {status === '伤残' && <div className="animal-bandage-window" style={boxStyle(layout.frame.box, 2)}>
              <Art art={bandageArtwork} paper="card" box={[0, 375, 562, 275]} basis={[562, 786]} className="animal-bandage" />
            </div>}
            {!soul && <>
              <Art art={growthArtwork[level]} {...layout.growth} growth={level} />
              <Art art={art.tier.skillPlate} {...badges.skillPlate} />
              <Art art={art.skill} {...badges.skill} />
              {skillLevel !== undefined && <span className="animal-art-layer animal-art-skill-level" style={boxStyle(badges.skillLevel.box, badges.skillLevel.layer)}>{skillLevel}</span>}
              {art.attributes.slice(0, badges.tagRows.length).map(({ tag, count, art: icon }, i) => {
                const [x, y, w, h] = badges.tagRows[i];
                const [ix, iy, iw, ih] = layout.tagIcon;
                const [tx, ty, tw, th] = badges.tagCount;
                return <div key={tag}>
                  <Art art={tagArtwork} box={[x, y, w, h]} layer={layout.tagLayer} />
                  {icon && <Art art={icon} box={[x + ix, y + iy, iw, ih]} layer={layout.tagLayer} />}
                  <span className="animal-art-layer animal-art-quantity" style={boxStyle([x + tx, y + ty, tw, th], layout.tagLayer)}>×{count}</span>
                </div>;
              })}
              {price !== undefined && <span className="animal-art-layer animal-art-price" style={boxStyle(layout.price.box, layout.price.layer)}>{price} 金币</span>}
            </>}
          </div>
          <div className="animal-art-face animal-art-back" aria-hidden={!flipped}>
            <Art art={art.tier.back} paper="card" {...layout.back} />
          </div>
        </div>
      </div>
    </div>}
  </article>;
}
