import type { NightAudience } from '../../mechanics/nightAudience';
import type { Session } from '../../state/session';

type PerformancePhase = 'ready' | 'performing' | 'intermission' | 'complete';
type AudienceSeat = {
  planned: NightAudience['members'][number]['profile'] | null;
  status: 'waiting' | 'seated' | 'departed';
  patience: number | null;
  arrival: number;
};
type PerformanceState = {
  phase: PerformancePhase;
  seats: AudienceSeat[];
  result: Session['result'];
};

export type PerformanceEvent =
  | { type: 'phase'; phase: PerformancePhase }
  | { type: 'audience-enter'; seat: number; profile: NonNullable<AudienceSeat['planned']> }
  | { type: 'audience-state'; seat: number; status: 'seated' | 'departed'; patience: number }
  | { type: 'result'; result: NonNullable<Session['result']> };

export function createPerformance({ audience, seatCount }: { audience: NightAudience; seatCount: number }): PerformanceState {
  return {
    phase: 'ready',
    seats: Array.from({ length: seatCount }, (_, index) => ({
      planned: audience.members[index]?.profile ?? null,
      status: 'waiting',
      patience: null,
      arrival: 0,
    })),
    result: null,
  };
}

export function updatePerformance(state: PerformanceState, event: PerformanceEvent): PerformanceState {
  if (event.type === 'phase') return { ...state, phase: event.phase };
  if (event.type === 'result') return { ...state, phase: 'complete', result: event.result };
  const seat = state.seats[event.seat];
  if (!seat?.planned) return state;
  if (event.type === 'audience-enter' && seat.status === 'seated') return state;
  if (event.type === 'audience-state' && seat.status !== 'seated') return state;
  const next: AudienceSeat = event.type === 'audience-enter'
    ? { planned: event.profile, status: 'seated', patience: event.profile.patience, arrival: seat.arrival + 1 }
    : { ...seat, status: event.status, patience: event.patience };
  return { ...state, seats: state.seats.map((item, index) => index === event.seat ? next : item) };
}
