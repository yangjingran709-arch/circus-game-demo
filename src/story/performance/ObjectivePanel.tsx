import { useRef, type CSSProperties } from 'react';
import { referenceScale } from '../layout';
import { performanceArt as art } from './art';
import { performancePanelAt } from './PerformanceClock';
import { objectiveKey, objectiveText, type NightObjective } from './objectives';

const [panelX, panelY, panelWidth] = performancePanelAt;
const scale = panelWidth * referenceScale / (art.panel.ink[2] - art.panel.ink[0]);
// Inner bounds of the cyan band in the original panel art.
const area = {
  left: panelX * referenceScale,
  top: panelY * referenceScale + (728 - art.panel.ink[1]) * scale,
  width: panelWidth * referenceScale,
  height: (1100 - 728) * scale,
};

export function ObjectivePanel({ objectives }: { objectives: NightObjective[] }) {
  const initial = useRef(new Set(objectives.filter(goal => goal.complete).map(objectiveKey)));
  return <ul aria-label="本夜目标" className="performance-objectives" style={area}>
    {objectives.map(goal => {
      const key = objectiveKey(goal);
      const text = objectiveText(goal);
      const animate = goal.complete && !initial.current.has(key);
      const characters = Array.from(text);
      return <li key={key} data-objective={goal.kind} data-complete={goal.complete} data-sweep={animate || undefined}>
        <span className="story-sr-only">{text}{goal.complete ? '，已完成' : ''}</span>
        <span aria-hidden="true">
          {animate ? characters.map((char, index) => <span key={index}
            style={{ '--sweep-delay': `${index * 260 / characters.length}ms` } as CSSProperties}>{char}</span>) : text}
        </span>
      </li>;
    })}
  </ul>;
}
