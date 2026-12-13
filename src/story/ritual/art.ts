import devil from '../../assets/story/ritual/devil.webp';
import left from '../../assets/story/ritual/left-hand.webp';
import right from '../../assets/story/ritual/right-hand.webp';
import circle from '../../assets/story/ritual/circle.webp';
import type { Sprite } from '../art';
import { preloadTrainingArt } from '../training/art';

export const ritualArt = {
  portrait: { src: devil, size: [1268, 1343], ink: [94, 117, 1211, 1231] },
  left: { src: left, paper: "print", size: [1500, 1637], ink: [355, 236, 1182, 1437] },
  right: { src: right, paper: "print", size: [1500, 1637], ink: [318, 236, 1146, 1437] },
  circle: { src: circle, paper: "print", size: [1624, 991], ink: [152, 114, 1463, 787] },
} satisfies Record<string, Sprite>;

export async function preloadRitualArt() {
  await Promise.all([preloadTrainingArt(), ...Object.values(ritualArt).map(({ src }) => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  })]);
}
