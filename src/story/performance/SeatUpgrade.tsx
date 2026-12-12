import { useState } from 'react';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { artwork } from '../art';
import { performanceArt as art } from './art';

export function SeatUpgrade({ x, y, rowLeft, number, upgraded, eligible, balance, seatPrice, onUpgrade }: {
  x: number; y: number; rowLeft: number; number: number; upgraded: boolean; eligible: boolean;
  balance: number; seatPrice: number; onUpgrade: () => boolean;
}) {
  const [mouseOver, setMouseOver] = useState(false);
  const [animating, setAnimating] = useState(false);
  const affordable = eligible && balance >= seatPrice;
  const status = upgraded ? 'max' : affordable ? 'available' : 'unavailable';
  const icon = upgraded ? art.upgradedBadge : affordable ? art.availableArrow : art.lockedArrow;
  return <>
    <SpriteFrame sprite={upgraded && !animating ? art.upgradedSeat : art.seat} at={[x, y, 190]} />
    {upgraded && animating && <div className="story-sprite performance-seat-reveal"
      style={spriteStyle(art.upgradedSeat, [x, y, 190])} aria-hidden="true"
      onAnimationEnd={() => setAnimating(false)}>
      <SpriteImage sprite={art.upgradedSeat} />
    </div>}
    <button type="button" className="story-sprite performance-seat-badge" data-upgrade={status}
      style={spriteStyle(icon, [x + 138, y + 122, 79])}
      aria-label={upgraded ? `观众席 ${number} 已升级` : `升级观众席 ${number}，${seatPrice} 金币`}
      disabled={upgraded || !affordable || animating}
      data-price-hover={mouseOver || undefined}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setMouseOver(true); }}
      onPointerLeave={() => setMouseOver(false)}
      onPointerCancel={() => setMouseOver(false)}
      onClick={() => { if (onUpgrade()) setAnimating(true); }}>
      <SpriteImage sprite={icon} />
      {upgraded && <span aria-hidden="true">MAX</span>}
    </button>
    {/* Both seats in the row use the clear lane on the left, outside the portraits. */}
    <div className="story-sprite performance-seat-price" aria-hidden="true"
      style={spriteStyle(art.seatUpgradePaper, [rowLeft - 200, Math.min(y, 700), 190])}>
      <div className="performance-seat-price-reveal">
        <SpriteImage sprite={art.seatUpgradePaper} />
      </div>
      <div className="performance-seat-price-text">
        <strong>座椅升级</strong>
        <span className="performance-seat-price-amount">
          <span className="performance-seat-price-coin"><SpriteFrame sprite={artwork.coin} at={[0, 0, 31]} /></span>
          ×{seatPrice}
        </span>
      </div>
    </div>
  </>;
}
