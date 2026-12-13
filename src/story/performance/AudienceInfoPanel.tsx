import audiencePaper from '../../assets/story/performance/audience-paper.png';
import { skills } from '../../data/skills';
import type { AudienceMember } from '../../mechanics/audiencePatience';
import { referenceScale } from '../layout';
import { performanceArt as art } from './art';
import { performancePanelAt } from './PerformanceClock';
import { patienceLimit, type PerformanceState } from './state';

const [panelX, panelY, panelWidth] = performancePanelAt;
const scale = panelWidth * referenceScale / (art.panel.ink[2] - art.panel.ink[0]);
const paperBounds = {
  left: panelX * referenceScale,
  top: panelY * referenceScale + (1100 - art.panel.ink[1]) * scale,
  width: panelWidth * referenceScale,
  minHeight: (art.panel.ink[3] - 1100) * scale,
};
const area = {
  ...paperBounds,
  // Keep the side notch and folded bottom corners at their original scale.
  borderImageSource: `url("${audiencePaper}")`,
  borderImageSlice: '192 0 110 0 fill',
  borderImageWidth: `${192 * scale}px 0 ${110 * scale}px 0`,
};

function specialHabit(profile: AudienceMember) {
  if (profile.special === 'curiosity') return '正向耐心由伤残演员的表演能力决定。';
  if (profile.special === 'spirits') return '正向耐心由灵魂演员的表演能力决定。';
  if (profile.id === '主教') return '灵魂演员上台时，负向耐心消耗更快。';
  if (profile.id === '小偷') return '入场后每隔一段时间会偷取金币。';
}

export function AudienceInfoPanel({ profile }: { profile: AudienceMember }) {
  const special = specialHabit(profile);
  return <aside className="performance-audience-info" aria-label="观众信息" style={area}>
    <header><h2>{profile.name}</h2><p>{profile.group}观众</p></header>
    <section className="performance-audience-preferences">
      <h3>演出偏好</h3>
      <p>{showPreferences(profile).join(' · ')}</p>
      {profile.tagRequirements.length > 0 && <p>{profile.tagRequirements.map(({ tag, count }) => `${tag}×${count}`).join(' · ')}</p>}
    </section>
    <section>
      <h3>耐心</h3>
      <p>耐心总量：-{patienceLimit} ～ +{patienceLimit}</p>
    </section>
    {special && <section><h3>特殊习性</h3><p>{special}</p></section>}
  </aside>;
}

const specialPreferences = ['伤残演员的演出', '灵魂演员的演出'] as const;

function showPreferences(profile: AudienceMember): readonly string[] {
  if (profile.special === 'curiosity') return [specialPreferences[0]];
  if (profile.special === 'spirits') return [specialPreferences[1]];
  return profile.preferences;
}

export function AudiencePreferenceSummary({ seats, elapsedMs }: Pick<PerformanceState, 'seats' | 'elapsedMs'>) {
  const counts = new Map<string, number>();
  for (const seat of seats) {
    if (seat.status !== 'seated' || !seat.planned || seat.patience === null || elapsedMs < seat.readyAt) continue;
    for (const preference of new Set(showPreferences(seat.planned))) {
      counts.set(preference, (counts.get(preference) ?? 0) + 1);
    }
  }

  return <aside className="performance-audience-summary" aria-label="在场观众偏好" style={paperBounds}>
    <h2>在场观众偏好</h2>
    {counts.size > 0
      ? <ul>{[...skills, '可爱', ...specialPreferences].map(preference => {
        const count = counts.get(preference);
        return count ? <li key={preference}>{preference} ×{count}</li> : null;
      })}</ul>
      : <p>暂无在场观众</p>}
  </aside>;
}
