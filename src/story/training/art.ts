import { growthArtwork } from '../../components/cards/cardArtwork';
import portrait from '../../assets/story/training/trainer.webp';
import stage from '../../assets/story/training/stage.webp';
import note from '../../assets/story/training/note.webp';
import nameplate from '../../assets/story/training/nameplate.webp';
import dialogue from '../../assets/story/training/dialogue.webp';
import price from '../../assets/story/training/price.webp';
import type { Sprite } from '../art';
import type { Placement } from '../layout';

export const trainingArt = {
  portrait: { src: portrait, size: [1234, 1233], ink: [36, 50, 1153, 1164] },
  stage: { src: stage, paper: "print", size: [1172, 870], ink: [82, 92, 1077, 822] },
  note: { src: note, paper: "sheet", size: [1120, 630], ink: [22, 14, 1095, 609] },
  nameplate: { src: nameplate, paper: "sheet", size: [736, 397], ink: [85, 94, 664, 289] },
  dialogue: { src: dialogue, paper: "sheet", size: [1156, 616], ink: [120, 91, 1069, 525] },
  price: { src: price, paper: "sheet", size: [504, 312], ink: [65, 48, 449, 264] },
} satisfies Record<string, Sprite>;

export const trainingLayout = {
  portrait: [77, 285, 448],
  stage: [966, 413, 525],
  note: [77, 739, 448],
  nameplate: [374, 176, 176],
  dialogue: [422, 198, 410],
  price: [977, 711, 182],
  confirm: [1201, 713, 305],
  placedCard: [1070, 202, 306],
} satisfies Record<string, Placement>;

export async function preloadTrainingArt() {
  await Promise.all([...Object.values(trainingArt), growthArtwork[2], growthArtwork[3]].map(async ({ src }) => {
    const img = new Image();
    img.src = src;
    await img.decode().catch(() => {});
  }));
}
