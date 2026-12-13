import { recordAcquisition } from '../state/runStatistics';
import { levels } from '../data/levels';
import { popularSkills } from '../mechanics/demo';
import { newSession } from '../state/session';

export function createStarterSession(selected: string[]) {
  const session = newSession();
  levels[0].stage.forEach((slot, index) => { session.stage[slot] = selected[index]; });
  return { ...session, statistics: recordAcquisition(session, selected), owned: selected, carried: selected, popular: popularSkills(1, selected) };
}
