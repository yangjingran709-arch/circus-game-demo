import { animalPortraits } from '../../data/animalPortraits';
import background from '../../assets/story/selection/background.jpg';
import nameplate from '../../assets/story/selection/nameplate.png';
import slot from '../../assets/story/selection/slot.png';
import note from '../../assets/story/selection/note.png';
import vendor from '../../assets/story/selection/vendor.png';
import dialogue from '../../assets/story/selection/dialogue.png';
import finish from '../../assets/story/selection/finish.png';
import program from '../../assets/story/selection/program.png';
import type { Sprite } from '../art';

export const selectionArt = {
  background: { src: background, paper: "backdrop", size: [5086, 2862], ink: [0, 0, 5086, 2862] },
  nameplate: { src: nameplate, paper: "sheet", size: [736, 397], ink: [85, 94, 664, 289] },
  slot: { src: slot, size: [490, 480], ink: [65, 44, 439, 413] },
  note: { src: note, paper: "sheet", size: [1120, 630], ink: [22, 14, 1095, 609] },
  vendor: { src: vendor, paper: "print", size: [1120, 1109], ink: [24, 17, 1096, 1086] },
  dialogue: { src: dialogue, paper: "sheet", size: [1156, 616], ink: [120, 91, 1069, 525] },
  finish: { src: finish, paper: "sheet", size: [1062, 582], ink: [112, 142, 967, 423] },
  program: { src: program, paper: "sheet", size: [3260, 1593], ink: [42, 39, 3186, 1550] },
} satisfies Record<string, Sprite>;

export function preloadSelectionArt() {
  return Promise.all(Object.values(selectionArt).map(({ src }) => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  }));
}

const portraitLoads = new Map<string, Promise<void>>();
export function preloadProgramPortraits(ids: readonly string[]) {
  return Promise.all(ids.flatMap(id => {
    const src = animalPortraits[id];
    if (!src) return [];
    let decoded = portraitLoads.get(src);
    if (!decoded) {
      const image = new Image();
      image.src = src;
      decoded = image.decode().catch(() => { portraitLoads.delete(src); });
      portraitLoads.set(src, decoded);
    }
    return [decoded];
  }));
}
