import { useRef, type CSSProperties } from 'react';
import { referenceScale } from '../layout';
import { performanceArt as art } from './art';
import { performancePanelAt } from './PerformanceClock';
import type { NightObjective } from './objectives';

const [panelX, panelY, panelWidth] = performancePanelAt;
const scale = panelWidth * referenceScale / (art.panel.ink[2] - art.panel.ink[0]);
// Inner bounds of the cyan band in the original panel art.
const area = {
  left: panelX * referenceScale,
  top: panelY * referenceScale + (728 - art.panel.ink[1]) * scale,
  width: panelWidth * referenceScale,
  height: (1100 - 728) * scale,
};

function objectiveText(goal: NightObjective) {
  if (goal.kind === 'calm') {
    const status = goal.failed ? '未达成' : `${Math.floor(goal.progress)}/${goal.target}`;
    return `末${goal.target}秒无不满离场 ${status}`;
  }
  const label = goal.kind === 'gold' ? '累计获得金币' : goal.kind === 'admitted' ? '招待观众' : '满意离场';
  return `${label} ${goal.progress}/${goal.target}`;
}

export function ObjectivePanel({ objectives }: { objectives: NightObjective[] }) {
  const initial = useRef(new Set(objectives.filter(goal => goal.complete).map(goal => goal.kind)));
  return <ul aria-label="本夜目标" className="performance-objectives" style={area}>
    {objectives.map(goal => {
      const text = objectiveText(goal);
      const animate = goal.complete && !initial.current.has(goal.kind);
      const characters = Array.from(text);
      return <li key={goal.kind} data-objective={goal.kind} data-complete={goal.complete} data-sweep={animate || undefined}>
        <span className="story-sr-only">{text}{goal.complete ? '，已完成' : ''}</span>
        <span aria-hidden="true">
          {animate ? characters.map((char, index) => <span key={index}
            style={{ '--sweep-delay': `${index * 260 / characters.length}ms` } as CSSProperties}>{char}</span>) : text}
        </span>
      </li>;
    })}
  </ul>;
}
