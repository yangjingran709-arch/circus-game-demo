import { audienceIntel as lines } from '../data/audienceIntel';
import type { AudienceProfile } from '../data/audienceProfiles';
import type { NightAudience } from './nightAudience';

type Topic = 'overall' | 'skills' | 'special' | 'patience' | 'gold';
type Hint = { text: string; topics: Topic[]; priority: number };

export function generateAudienceIntel({ night, members, popular }: NightAudience) {
  const share = (test: (profile: AudienceProfile) => boolean) =>
    members.reduce((sum, item) => sum + (test(item.profile) ? item.share : 0), 0);
  const average = (value: (profile: AudienceProfile) => number) =>
    members.reduce((sum, item) => sum + item.share * value(item.profile), 0);
  const easy = share(profile => profile.group === '儿童' || profile.group === '低苛刻');
  const discerning = share(profile => profile.group === '中苛刻');
  const extreme = share(profile => profile.group === '极度苛刻');
  const harsh = discerning + extreme;
  const curiosity = share(profile => profile.special === 'curiosity');
  const spirits = share(profile => profile.special === 'spirits');
  const special = curiosity + spirits;
  const startPatience = average(profile => profile.patience);
  const gain = average(profile => profile.gain);
  const loss = average(profile => profile.loss);
  const earning = average(profile => profile.admission + profile.reward);
  const short = startPatience <= -5;
  const rich = earning >= 115;
  const poor = earning <= 45;

  const overall = easy >= .65 ? lines.A.easy
    : harsh >= .62 ? lines.A.harsh
      : extreme >= .12 ? lines.A.extreme
        : discerning >= .4 ? lines.A.discerning
          : easy >= .3 && harsh >= .3 && special >= .05 ? lines.A.mixed
            : lines.A.ordinary;

  const hints: Hint[] = [];
  function add(text: string, priority: number, ...topics: Topic[]) {
    hints.push({ text, topics, priority });
  }

  const rankedSkills = (Object.keys(lines.B) as (keyof typeof lines.B)[]).map(skill => ({
    skill,
    preference: share(profile => profile.preferences.includes(skill)),
  })).sort((a, b) => b.preference - a.preference || Number(popular.includes(b.skill)) - Number(popular.includes(a.skill)));
  const strongest = rankedSkills[0].preference;
  const scattered = rankedSkills.filter(item => item.preference > 0 && item.preference >= strongest * .8).length >= 3;
  if (scattered) add(lines.F.scattered, night >= 5 ? 80 : 65, 'skills');
  else for (const item of rankedSkills.slice(0, night >= 11 ? 1 : 2)) {
    if (item.preference >= (night >= 11 ? .42 : .32)) {
      // One topic per revealed skill lets a clear early-night profile supply two distinct hints.
      hints.push({ text: lines.B[item.skill], topics: [], priority: 62 + item.preference * 45 });
    }
  }

  if (special >= .22) add(lines.C.elevated, 91, 'special');
  else if (curiosity >= .03 && spirits >= .03) add(lines.C.both, 79, 'special');
  else if (curiosity > 0) add(lines.C.curiosity, 79 + curiosity * 40, 'special');
  else if (spirits > 0) add(lines.C.spirits, 79 + spirits * 40, 'special');

  if (short) add(lines.D.short, 86, 'patience');
  else if (loss >= 8.5) add(lines.D.fastLoss, 69, 'patience');
  else if (gain >= 8.5) add(lines.D.fastGain, 66, 'patience');
  else if (startPatience >= 14) add(lines.D.long, 65, 'patience');

  if (rich) add(lines.E.high, 87, 'gold');
  else if (poor) add(lines.E.low, 65, 'gold');

  const compounds: Pick<Hint, 'text' | 'topics'>[] = [];
  if (harsh >= .5 && special >= .18) compounds.push({ text: lines.F.harshSpecial, topics: ['overall', 'special'] });
  if (harsh >= .5 && short) compounds.push({ text: lines.F.harshImpatient, topics: ['overall', 'patience'] });
  if (harsh >= .5 && rich) compounds.push({ text: lines.F.harshRich, topics: ['overall', 'gold'] });
  if (easy >= .65 && poor) compounds.push({ text: lines.F.easyPoor, topics: ['overall', 'gold'] });

  const first = night >= 5 && compounds.length ? compounds[0] : { text: overall, topics: ['overall'] as Topic[] };
  const selected = [first.text];
  const included = new Set(first.topics);
  const limit = hints.length >= 3 || night >= 5 ? 3 : 2;
  for (const hint of hints.sort((a, b) => b.priority - a.priority)) {
    if (selected.length >= limit) break;
    if (hint.topics.some(topic => included.has(topic)) || selected.includes(hint.text)) continue;
    selected.push(hint.text);
    for (const topic of hint.topics) included.add(topic);
  }
  if (selected.length === 1) {
    const skill = rankedSkills.find(item => item.preference > 0);
    selected.push(skill ? lines.B[skill.skill] : lines.F.balanced);
  }
  return selected;
}
