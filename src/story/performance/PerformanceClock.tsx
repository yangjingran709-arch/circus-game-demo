import { PaperImage } from '../../components/PaperImage';
import { useEffect, useRef } from 'react';
import { nightPhaseAt, nightPhaseRatios, type NightPhase } from '../../data/nightPhases';
import { useShowClock } from '../../mechanics/useShowClock';
import { referenceScale } from '../layout';
import { performanceArt as art } from './art';

export const performancePanelAt = [1709, 161, 264] as const;
const dial = { x: 164, y: 210, width: 406, height: 412 };
const panelScale = performancePanelAt[2] * referenceScale / (art.panel.ink[2] - art.panel.ink[0]);
const palette = [[86, 178, 191], [244, 205, 111], [238, 81, 70]];
const handHeading = Math.atan2(165 - 118, 173 - 43) * 180 / Math.PI;

function paintSectors(canvas: HTMLCanvasElement, image: HTMLImageElement, night: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(image, dial.x, dial.y, dial.width, dial.height, 0, 0, dial.width, dial.height);
  const pixels = ctx.getImageData(0, 0, dial.width, dial.height);
  const { data } = pixels;
  const [early, middle] = nightPhaseRatios(night);
  for (let y = 0; y < dial.height; y++) {
    let left = dial.width;
    let right = -1;
    for (let x = 0; x < dial.width; x++) {
      const i = (y * dial.width + x) * 4;
      if (palette.some(color => color.every((value, channel) => Math.abs(data[i + channel] - value) < 14))) {
        left = Math.min(left, x);
        right = x;
      }
    }
    for (let x = 0; x < dial.width; x++) {
      const i = (y * dial.width + x) * 4;
      // Fill across the old sector joins, stopping inside the original outline.
      if (x < left || x > right) {
        data[i + 3] = 0;
        continue;
      }
      const turn = (Math.atan2(x + .5 - dial.width / 2, dial.height / 2 - y - .5) / (2 * Math.PI) + 1) % 1;
      const color = palette[turn < early ? 0 : turn < early + middle ? 1 : 2];
      data[i] = color[0];
      data[i + 1] = color[1];
      data[i + 2] = color[2];
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

export function PerformanceClock({ night, seconds, paused, onTick, startElapsedMs = 0 }: {
  night: number;
  seconds: number;
  paused: boolean;
  startElapsedMs?: number;
  onTick: (elapsedMs: number, phase: NightPhase, finished: boolean) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { secondsLeft, progress, elapsedMs } = useShowClock(seconds, paused, true, startElapsedMs);
  const phase = nightPhaseAt(night, progress);

  useEffect(() => {
    let cancelled = false;
    const source = new Image();
    source.src = art.panel.src;
    const paint = () => {
      if (!cancelled && canvas.current) paintSectors(canvas.current, source, night);
    };
    if (source.complete && source.naturalWidth) paint();
    else void source.decode().then(paint, () => {});
    return () => { cancelled = true; };
  }, [night]);

  useEffect(() => {
    if (!paused) onTick(elapsedMs, phase, elapsedMs >= seconds * 1000);
  }, [elapsedMs, phase, seconds, paused, onTick]);

  return <div className="performance-clock" role="timer" aria-label={`${phase}，剩余 ${secondsLeft} 秒`}
    data-night-phase={phase} data-seconds-left={secondsLeft}
    style={{
      left: referenceScale * performancePanelAt[0] + (dial.x - art.panel.ink[0]) * panelScale,
      top: referenceScale * performancePanelAt[1] + (dial.y - art.panel.ink[1]) * panelScale,
      width: dial.width * panelScale,
      height: dial.height * panelScale,
    }}>
    <canvas ref={canvas} width={dial.width} height={dial.height} aria-hidden="true" />
    <div className="performance-clock-hand" style={{ rotate: `${progress * 360}deg` }} aria-hidden="true">
      <PaperImage className="performance-clock-pointer" paper="icon" src={art.clockHand.src} style={{ rotate: `${-90 - handHeading}deg` }} />
    </div>
  </div>;
}
