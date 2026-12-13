import type { Session } from '../state/session';

export function changeGold(game: Session, amount: number): Session | null {
  const gold = game.gold + amount;
  if (!Number.isSafeInteger(gold) || gold < 0) return null;
  return amount === 0 ? game : { ...game, gold };
}
