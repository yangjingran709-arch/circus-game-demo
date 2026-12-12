import { useEffect, useRef } from 'react';
import cellMask from '../../assets/story/map/route-cells.png';
import { spriteStyle } from '../SpriteFrame';
import { referenceScale } from '../layout';
import { mapArt, mapLayout } from './mapArt';
import { routeCells } from './routeCells';

const [left, top, right, bottom] = mapArt.route.ink;
const width = right - left;
const height = bottom - top;
const scale = mapLayout.route[2] * referenceScale / width;
const red = [238, 81, 70];
const cream = [254, 249, 239];

async function decode(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

let routePixels: Promise<{ art: ImageData; mask: Uint8ClampedArray }> | undefined;
function loadRoute() {
  return routePixels ??= Promise.all([decode(mapArt.route.src), decode(cellMask)]).then(([image, mask]) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, left, top, width, height, 0, 0, width, height);
    const art = ctx.getImageData(0, 0, width, height);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(mask, 0, 0);
    return { art, mask: ctx.getImageData(0, 0, width, height).data };
  });
}

export function MapRoute({ night, canSelect, onSelect }: {
  night: number; canSelect: boolean; onSelect: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cell = routeCells[night - 1];
  const [x, y, w, h] = cell.bounds;

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    let active = true;
    void loadRoute().then(({ art, mask }) => {
      if (!active) return;
      if (night === 1) {
        ctx.putImageData(art, 0, 0);
        return;
      }
      const pixels = new ImageData(new Uint8ClampedArray(art.data), width, height);
      for (let offset = 0; offset < mask.length; offset += 4) {
        const cellId = mask[offset];
        if (cellId !== 1 && cellId !== night) continue;
        const from = cellId === 1 ? red : cream;
        const to = cellId === 1 ? cream : red;
        for (let channel = 0; channel < 3; channel++) {
          pixels.data[offset + channel] += to[channel] - from[channel];
        }
      }
      ctx.putImageData(pixels, 0, 0);
    });
    return () => { active = false; };
  }, [night]);

  return <>
    <canvas ref={canvas} className="story-sprite" data-map-route width={width} height={height}
      style={spriteStyle(mapArt.route, mapLayout.route)} aria-hidden="true" />
    <button type="button" className="story-sprite story-hit map-current-location"
      style={{ left: mapLayout.route[0] * referenceScale + x * scale, top: mapLayout.route[1] * referenceScale + y * scale,
        width: w * scale, height: h * scale, clipPath: cell.hit }}
      aria-label="当前位置" data-current-night={night} disabled={!canSelect} onClick={onSelect} />
  </>;
}
