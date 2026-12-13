import audiencePaper from '../../assets/story/performance/audience-paper.png';
import type { AudienceMember } from '../../mechanics/audiencePatience';
import { referenceScale } from '../layout';
import { performanceArt as art } from './art';
import { performancePanelAt } from './PerformanceClock';
import { patienceLimit } from './state';

const [panelX, panelY, panelWidth] = performancePanelAt;
const scale = panelWidth * referenceScale / (art.panel.ink[2] - art.panel.ink[0]);
const area = {
  left: panelX * referenceScale,
  top: panelY * referenceScale + (1100 - art.panel.ink[1]) * scale,
  width: panelWidth * referenceScale,
  minHeight: (art.panel.ink[3] - 1100) * scale,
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
  const preferences = profile.special === 'curiosity' ? '伤残演员的演出'
    : profile.special === 'spirits' ? '灵魂演员的演出' : profile.preferences.join(' · ');
  return <aside className="performance-audience-info" aria-label="观众信息" style={area}>
    <header><h2>{profile.name}</h2><p>{profile.group}观众</p></header>
    <section className="performance-audience-preferences">
      <h3>演出偏好</h3>
      <p>{preferences}</p>
      {profile.tagRequirements.length > 0 && <p>{profile.tagRequirements.map(({ tag, count }) => `${tag}×${count}`).join(' · ')}</p>}
    </section>
    <section>
      <h3>耐心</h3>
      <p>耐心总量：-{patienceLimit} ～ +{patienceLimit}</p>
    </section>
    {special && <section><h3>特殊习性</h3><p>{special}</p></section>}
  </aside>;
}
