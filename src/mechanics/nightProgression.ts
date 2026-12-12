import { animals, animalsById } from '../data/animals';
import { tierPrices } from '../data/economy';
import { levels } from '../data/levels';
import { paths } from '../routes/paths';
import type { Session } from '../state/session';
import { popularSkills } from './demo';

const recruitmentWeights = [
  [30, 55, 15, 0, 0], [20, 45, 30, 5, 0], [10, 30, 40, 18, 2],
  [8, 22, 35, 28, 7], [5, 15, 30, 35, 15], [5, 10, 25, 35, 25], [5, 10, 20, 30, 35],
];

export function recruitForNight(game: Session, random = Math.random): string[] {
  return fillOffers(game, [], random, true);
}

function fillOffers(game: Session, remaining: string[], random: () => number, initial: boolean): string[] {
  if (game.night >= levels.length) return [];
  const weights = recruitmentWeights[Math.floor((game.night - 1) / 2)];
  const ownedSkills = new Set(game.owned.map(id => animalsById[id]?.skill));
  const pool = animals.filter(animal => !game.owned.includes(animal.id) && !remaining.includes(animal.id) &&
    game.injuries?.[animal.id]?.state !== 'dead');
  const offers = [...remaining];
  const count = initial ? levels[game.night - 1].shopSize : remaining.length + 1;

  function draw(candidates: typeof animals) {
    const tiers = weights.flatMap((weight, tier) =>
      weight > 0 && candidates.some(animal => animal.tier === tier) ? [{ tier, weight }] : []);
    let roll = tiers.length ? random() * tiers.reduce((sum, tier) => sum + tier.weight, 0) : 0;
    const selected = tiers.find(tier => (roll -= tier.weight) < 0) ?? tiers[tiers.length - 1];
    const options = selected ? candidates.filter(animal => animal.tier === selected.tier) : candidates;
    const animal = options[Math.floor(random() * options.length)];
    offers.push(animal.id);
    pool.splice(pool.indexOf(animal), 1);
  }

  const newSkills = pool.filter(animal => weights[animal.tier] > 0 && !ownedSkills.has(animal.skill));
  if (initial && game.night <= 3 && newSkills.length) draw(newSkills);
  while (offers.length < count && pool.length) draw(pool);
  return offers;
}

export function purchaseRecruitmentOffer(game: Session, id: string, random = Math.random): Session {
  if (game.checkpoint !== paths.merchant || !game.recruitmentPending || !game.offers.includes(id) ||
      game.owned.includes(id) || game.injuries?.[id]?.state === 'dead' || !animalsById[id]) return game;
  const price = tierPrices[animalsById[id].tier].recruit;
  if (game.gold < price) return game;

  const next = { ...game, gold: game.gold - price, owned: [...game.owned, id] };
  const remaining = game.offers.filter(offer => !next.owned.includes(offer) && game.injuries?.[offer]?.state !== 'dead');
  return { ...next, offers: fillOffers(next, remaining, random, false) };
}

export function settleNight(game: Session, income: number, success: boolean, spentIncome = 0): Session {
  const level = levels[game.night - 1];
  const result = { success, income, actual: true } as const;
  if (!success) return { ...game, result, offers: [], checkpoint: paths.map };

  const final = game.night === levels.length;
  return {
    ...game, result,
    gold: game.gold + income - spentIncome + level.reward,
    completedNight: game.night,
    recruitmentPending: !final,
    offers: final ? [] : recruitForNight(game),
    checkpoint: final ? paths.final : paths.merchant,
  };
}

export function closeRecruitment(game: Session): Session {
  if (!game.recruitmentPending || game.night >= levels.length) return game;
  const night = game.night + 1;
  return {
    ...game, night, recruitmentPending: false,
    popular: popularSkills(night, game.owned), result: null, offers: [],
    carried: [], stage: game.stage.map(() => null), checkpoint: paths.map,
  };
}
