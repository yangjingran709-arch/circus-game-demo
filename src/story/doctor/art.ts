import table from '../../assets/story/doctor/table.webp';
import bottle from '../../assets/story/doctor/bottle.webp';
import pour from '../../assets/story/doctor/pour.webp';
import portrait from '../../assets/story/doctor/portrait.webp';
import type { Sprite } from '../art';
import { preloadTrainingArt } from '../training/art';

const pourCanvas = [723, 841] as const;
export const doctorArt = {
  table: { src: table, paper: "print", size: [1863, 1110], ink: [119, 109, 1753, 1001] },
  bottle: { src: bottle, paper: "print", size: [453, 564], ink: [120, 132, 346, 404] },
  tilted: { src: pour, size: pourCanvas, ink: [344, 159, 648, 413] },
  portrait: { src: portrait, size: [1200, 1214], ink: [40, 44, 1157, 1158] },
} satisfies Record<string, Sprite>;

// The supplied pouring image contains five separate drops under the bottle.
const dropBounds = [
  [300, 339, 351, 430], [195, 432, 244, 523], [264, 490, 313, 593],
  [163, 594, 212, 673], [280, 674, 321, 755],
] as const;
export const dropArtwork = dropBounds.map(ink => ({ src: pour, size: pourCanvas, ink }));

export async function preloadDoctorArt() {
  await Promise.all([preloadTrainingArt(), ...Object.values(doctorArt).map(({ src }) => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  })]);
}
