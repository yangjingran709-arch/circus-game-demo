import { useState } from 'react';
import { seatPrice } from '../../data/economy';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { performanceArt as art } from './art';

export function SeatUpgrade({ x, y, number, upgraded, eligible, balance, onUpgrade }: {
  x: number; y: number; number: number; upgraded: boolean; eligible: boolean;
  balance: number; onUpgrade: () => boolean;
}) {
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
      onClick={() => { if (onUpgrade()) setAnimating(true); }}>
      <SpriteImage sprite={icon} />
      {upgraded && <span aria-hidden="true">MAX</span>}
    </button>
  </>;
}
