import { audienceReceipt } from '../../data/economy';
import { levels } from '../../data/levels';
import { audienceSeatIds } from '../../data/audienceSeats';
import { createNightAudience, type NightAudience } from '../../mechanics/nightAudience';
import { atTagThreshold, patienceRate, type AudienceMember, type PatienceStage } from '../../mechanics/audiencePatience';
import type { NightPhase } from '../../data/nightPhases';
import type { Session } from '../../state/session';

export const patienceStepMs = 100;
export const curtainDurationMs = 2000;

type AudienceSeat = {
  planned: AudienceMember | null;
  status: 'waiting' | 'seated' | 'leaving' | 'departed';
  patience: number | null;
  arrival: number;
  readyAt: number;
  refresh: number;
};
type PerformanceState = {
  phase: 'ready' | 'performing' | 'complete';
  seats: AudienceSeat[];
  income: number;
  ledger: { admission: number; reward: number; theft: number; highReward: number };
};

export type PerformanceEvent =
  | { type: 'audience-enter'; seat: number; profile: AudienceMember; at: number; upgraded: boolean; night: number }
  | { type: 'tick'; at: number; stage: PatienceStage; game: Session; spentIncome: number; phase: NightPhase }
  | { type: 'complete' };

export function createPerformance({ audience, seatCount }: { audience: NightAudience; seatCount: number }): PerformanceState {
  return {
    phase: 'ready',
    seats: Array.from({ length: seatCount }, (_, index) => ({
      planned: audience.members[index]?.profile ?? null,
      status: 'waiting', patience: null, arrival: 0, readyAt: 0, refresh: 0,
    })),
    income: 0,
    ledger: { admission: 0, reward: 0, theft: 0, highReward: 0 },
  };
}

function admit(seat: AudienceSeat, profile: AudienceMember, at: number, upgraded: boolean): AudienceSeat {
  return {
    planned: profile, status: 'seated', patience: Math.min(100, profile.patience + (upgraded ? 15 : 0)),
    arrival: seat.arrival + 1, readyAt: at + curtainDurationMs, refresh: 0,
  };
}

export function updatePerformance(state: PerformanceState, event: PerformanceEvent): PerformanceState {
  if (state.phase === 'complete') return state;
  if (event.type === 'complete') {
    return { ...state, phase: 'complete', seats: state.seats.map(seat => ({
      ...seat, planned: null, status: 'departed', patience: null,
    })) };
  }
  if (event.type === 'audience-enter') {
    const seat = state.seats[event.seat];
    if (seat?.status !== 'waiting' || !seat.planned) return state;
    const admission = audienceReceipt(event.profile.admission, state.income,
      levels[event.night - 1].target, event.night, 'admission');
    return { ...state, income: state.income + admission,
      ledger: { ...state.ledger, admission: state.ledger.admission + admission }, seats: state.seats.map((item, index) =>
      index === event.seat ? admit(item, event.profile, event.at, event.upgraded) : item) };
  }

  let income = state.income;
  const ledger = { ...state.ledger };
  const { at, stage, game, spentIncome, phase } = event;
  const target = levels[game.night - 1].target;
  const interval = atTagThreshold(stage.totals.势众, 5000, 4000, 3000);
  const seats = state.seats.map((seat, index): AudienceSeat => {
    if (seat.status === 'leaving') {
      return at < seat.readyAt ? seat : { ...seat, status: 'departed', planned: null, patience: null };
    }
    if (seat.status === 'departed') {
      const refresh = seat.refresh + patienceStepMs / interval;
      if (refresh < 1 - 1e-9) return { ...seat, refresh };
      const audienceSeed = (game.audienceSeed ?? 0) ^ Math.imul(index + 1, 0x517cc1b7) ^ Math.imul(seat.arrival, 0x9e3779b9);
      const incoming = createNightAudience({ ...game, audienceSeed }, phase).members;
      const profile = incoming[index % incoming.length].profile;
      const receipt = audienceReceipt(profile.admission, income, target, game.night, 'admission');
      income += receipt;
      ledger.admission += receipt;
      return admit(seat, profile, at, game.seats.includes(audienceSeatIds[index]));
    }
    const profile = seat.planned;
    if (seat.status !== 'seated' || !profile || seat.patience === null || at <= seat.readyAt) return seat;

    const rate = patienceRate(profile, stage, game.seats.includes(audienceSeatIds[index]));
    const value = seat.patience + rate * patienceStepMs / 1000;
    const patience = value >= 100 - 1e-9 ? 100 : value <= -100 + 1e-9 ? -100 : value;
    if (Math.abs(patience) < 100) {
      if (profile.id === '小偷' && Math.floor((at - seat.readyAt) / 8000) >
        Math.floor((at - patienceStepMs - seat.readyAt) / 8000)) {
        const stolen = Math.min(10, Math.max(0, game.gold + income - spentIncome));
        income -= stolen;
        ledger.theft += stolen;
      }
      return { ...seat, patience };
    }
    if (patience === 100) {
      const demanding = profile.group !== '儿童' && profile.group !== '低苛刻';
      const amount = Math.round(profile.reward * (profile.special && stage.totals.怪诞 >= 4 ? 1.2 : 1));
      const receipt = audienceReceipt(amount, income, target, game.night, demanding ? 'demanding' : 'ordinary');
      income += receipt;
      ledger.reward += receipt;
      if (demanding) ledger.highReward += receipt;
    }
    return { ...seat, status: 'leaving', patience, readyAt: at + curtainDurationMs };
  });
  return { phase: 'performing', seats, income, ledger };
}
