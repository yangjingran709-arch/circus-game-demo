import soulFrame from '../../assets/animal-cards/souls/frame.webp';
import soul_aardvark from '../../assets/animal-cards/souls/aardvark.webp';
import soul_aye_aye from '../../assets/animal-cards/souls/aye-aye.webp';
import soul_bushbaby from '../../assets/animal-cards/souls/bushbaby.webp';
import soul_firefly from '../../assets/animal-cards/souls/firefly.webp';
import soul_frog from '../../assets/animal-cards/souls/frog.webp';
import soul_moth from '../../assets/animal-cards/souls/moth.webp';
import soul_wombat from '../../assets/animal-cards/souls/wombat.webp';
import entryFrame from '../../assets/animal-cards/entry-frame.png';
import entryBack from '../../assets/animal-cards/entry-back.png';
import entrySkillPlate from '../../assets/animal-cards/entry-skill-plate.png';
import ordinaryFrame from '../../assets/animal-cards/ordinary-frame.png';
import ordinaryBack from '../../assets/animal-cards/ordinary-back.png';
import ordinarySkillPlate from '../../assets/animal-cards/ordinary-skill-plate.png';
import skilledFrame from '../../assets/animal-cards/skilled-frame.png';
import skilledBack from '../../assets/animal-cards/skilled-back.png';
import skilledSkillPlate from '../../assets/animal-cards/skilled-skill-plate.png';
import expertFrame from '../../assets/animal-cards/expert-frame.png';
import expertBack from '../../assets/animal-cards/expert-back.png';
import expertSkillPlate from '../../assets/animal-cards/expert-skill-plate.png';
import giftedFrame from '../../assets/animal-cards/gifted-frame.png';
import giftedBack from '../../assets/animal-cards/gifted-back.png';
import giftedSkillPlate from '../../assets/animal-cards/gifted-skill-plate.png';
import fire from '../../assets/animal-cards/fire.png';
import stack from '../../assets/animal-cards/stack.png';
import juggle from '../../assets/animal-cards/juggle.png';
import clown from '../../assets/animal-cards/clown.png';
import balance from '../../assets/animal-cards/balance.png';
import aerialHoop from '../../assets/animal-cards/aerial-hoop.png';
import magic from '../../assets/animal-cards/magic.png';
import cute from '../../assets/animal-cards/cute.png';
import crowd from '../../assets/animal-cards/crowd.png';
import divine from '../../assets/animal-cards/divine.png';
import power from '../../assets/animal-cards/power.png';
import dazzling from '../../assets/animal-cards/dazzling.png';
import oddity from '../../assets/animal-cards/oddity.png';
import firefly from '../../assets/animal-cards/firefly.png';
import bushbaby from '../../assets/animal-cards/bushbaby.png';
import fox from '../../assets/animal-cards/fox.png';
import beetle from '../../assets/animal-cards/beetle.png';
import aardvark from '../../assets/animal-cards/aardvark.png';
import frog from '../../assets/animal-cards/frog.png';
import salamander from '../../assets/animal-cards/salamander.png';
import nightjar from '../../assets/animal-cards/nightjar.png';
import raccoon from '../../assets/animal-cards/raccoon.png';
import kiwi from '../../assets/animal-cards/kiwi.png';
import viper from '../../assets/animal-cards/viper.png';
import leopardCat from '../../assets/animal-cards/leopard-cat.png';
import moth from '../../assets/animal-cards/moth.png';
import porcupine from '../../assets/animal-cards/porcupine.png';
import owl from '../../assets/animal-cards/owl.png';
import ayeAye from '../../assets/animal-cards/aye-aye.png';
import wolf from '../../assets/animal-cards/wolf.png';
import bat from '../../assets/animal-cards/bat.png';
import kakapo from '../../assets/animal-cards/kakapo.png';
import panther from '../../assets/animal-cards/panther.png';
import wombat from '../../assets/animal-cards/wombat.png';
import tagPlate from '../../assets/animal-cards/tag-plate.png';
import growth1 from '../../assets/animal-cards/growth-1.png';
import growth2 from '../../assets/animal-cards/growth-2.png';
import growth3 from '../../assets/animal-cards/growth-3.png';
import { animalsById, type AnimalStatus, type Growth } from '../../data/animals';
import type { Tag } from '../../data/tags';
import type { Skill } from '../../data/skills';

export type CardArt = {
  src: string;
  canvas: readonly [number, number];
  ink: readonly [number, number, number, number];
};

type Portraits = Partial<Record<AnimalStatus, CardArt>> & { 健康: CardArt };
type TierArt = { frame: CardArt; back: CardArt; skillPlate: CardArt };

// Keep original artwork mappings keyed by the existing animal IDs.
const portraits: Partial<Record<string, Portraits>> = {
  firefly: { 健康: { src: firefly, canvas: [1450, 2084], ink: [88, 357, 1207, 1820] } },
  bushbaby: { 健康: { src: bushbaby, canvas: [1715, 1893], ink: [224, 240, 1492, 1730] } },
  fox: { 健康: { src: fox, canvas: [1519, 2063], ink: [238, 274, 1347, 1866] } },
  beetle: { 健康: { src: beetle, canvas: [1429, 1963], ink: [160, 225, 1083, 1680] } },
  aardvark: { 健康: { src: aardvark, canvas: [1394, 2062], ink: [174, 300, 1239, 1946] } },
  frog: { 健康: { src: frog, canvas: [1610, 2077], ink: [316, 180, 1391, 1783] } },
  salamander: { 健康: { src: salamander, canvas: [1751, 2182], ink: [237, 293, 1328, 1867] } },
  nightjar: { 健康: { src: nightjar, canvas: [1680, 2137], ink: [277, 295, 1454, 1862] } },
  raccoon: { 健康: { src: raccoon, canvas: [1585, 1945], ink: [204, 119, 1408, 1768] } },
  kiwi: { 健康: { src: kiwi, canvas: [1532, 1915], ink: [271, 114, 1289, 1739] } },
  viper: { 健康: { src: viper, canvas: [1443, 1927], ink: [187, 174, 1181, 1713] } },
  "leopard-cat": { 健康: { src: leopardCat, canvas: [1434, 2110], ink: [167, 158, 1320, 1736] } },
  moth: { 健康: { src: moth, canvas: [1583, 1890], ink: [219, 213, 1405, 1645] } },
  porcupine: { 健康: { src: porcupine, canvas: [1414, 1806], ink: [169, 226, 1223, 1638] } },
  owl: { 健康: { src: owl, canvas: [1514, 2073], ink: [273, 220, 1269, 1712] } },
  "aye-aye": { 健康: { src: ayeAye, canvas: [1687, 1913], ink: [290, 164, 1361, 1698] } },
  wolf: { 健康: { src: wolf, canvas: [1497, 1907], ink: [164, 192, 1307, 1717] } },
  bat: { 健康: { src: bat, canvas: [1608, 1841], ink: [193, 212, 1351, 1668] } },
  kakapo: { 健康: { src: kakapo, canvas: [1550, 1851], ink: [294, 131, 1378, 1704] } },
  panther: { 健康: { src: panther, canvas: [1498, 1944], ink: [205, 276, 1305, 1746] } },
  wombat: { 健康: { src: wombat, canvas: [1388, 1778], ink: [128, 115, 1147, 1566] } },
};

const tierArt: Record<number, TierArt> = {
  0: {
    frame: { src: entryFrame, canvas: [1782, 2358], ink: [99, 99, 1645, 2258] },
    back: { src: entryBack, canvas: [1678, 2362], ink: [89, 87, 1635, 2247] },
    skillPlate: { src: entrySkillPlate, canvas: [582, 600], ink: [45, 22, 543, 524] },
  },
  1: {
    frame: { src: ordinaryFrame, canvas: [1799, 2358], ink: [115, 113, 1661, 2273] },
    back: { src: ordinaryBack, canvas: [1698, 2360], ink: [65, 86, 1611, 2246] },
    skillPlate: { src: ordinarySkillPlate, canvas: [635, 611], ink: [57, 54, 556, 555] },
  },
  2: {
    frame: { src: skilledFrame, canvas: [1782, 2357], ink: [138, 98, 1684, 2258] },
    back: { src: skilledBack, canvas: [1696, 2362], ink: [82, 86, 1628, 2247] },
    skillPlate: { src: skilledSkillPlate, canvas: [604, 600], ink: [52, 65, 551, 567] },
  },
  3: {
    frame: { src: expertFrame, canvas: [1724, 2357], ink: [83, 99, 1629, 2258] },
    back: { src: expertBack, canvas: [1740, 2362], ink: [110, 86, 1656, 2246] },
    skillPlate: { src: expertSkillPlate, canvas: [699, 717], ink: [122, 142, 621, 644] },
  },
  4: {
    frame: { src: giftedFrame, canvas: [1805, 2357], ink: [98, 98, 1644, 2258] },
    back: { src: giftedBack, canvas: [1711, 2362], ink: [94, 86, 1639, 2247] },
    skillPlate: { src: giftedSkillPlate, canvas: [709, 719], ink: [96, 127, 595, 629] },
  },
};

const skills: Record<Skill, CardArt> = {
  火技: { src: fire, canvas: [448, 378], ink: [101, 86, 331, 294] },
  叠罗汉: { src: stack, canvas: [303, 342], ink: [50, 69, 223, 297] },
  接抛球: { src: juggle, canvas: [448, 418], ink: [111, 94, 346, 328] },
  小丑: { src: clown, canvas: [385, 380], ink: [92, 66, 320, 303] },
  平衡: { src: balance, canvas: [331, 387], ink: [80, 80, 266, 288] },
  空中吊环: { src: aerialHoop, canvas: [411, 456], ink: [84, 90, 302, 338] },
  变魔术: { src: magic, canvas: [327, 376], ink: [72, 64, 263, 310] },
  可爱: { src: cute, canvas: [396, 370], ink: [70, 102, 318, 279] },
};

export const tagIcons: Record<Tag, CardArt> = {
  势众: { src: crowd, canvas: [746, 672], ink: [144, 152, 607, 535] },
  神技: { src: divine, canvas: [720, 625], ink: [141, 105, 557, 508] },
  强力: { src: power, canvas: [860, 685], ink: [203, 114, 651, 542] },
  炫目: { src: dazzling, canvas: [882, 754], ink: [157, 154, 710, 590] },
  怪诞: { src: oddity, canvas: [864, 942], ink: [167, 270, 707, 686] },
};

export const tagArtwork: CardArt = { src: tagPlate, canvas: [504, 312], ink: [65, 48, 449, 264] };

export const growthArtwork: Record<Growth, CardArt> = {
  1: { src: growth1, canvas: [498, 489], ink: [122, 94, 408, 390] },
  2: { src: growth2, canvas: [471, 426], ink: [92, 64, 378, 361] },
  3: { src: growth3, canvas: [446, 455], ink: [69, 72, 355, 369] },
};

const soulPortraits: Record<string, string> = {
  aardvark: soul_aardvark, 'aye-aye': soul_aye_aye, bushbaby: soul_bushbaby, firefly: soul_firefly,
  frog: soul_frog, moth: soul_moth, wombat: soul_wombat,
};

export function getCardArtwork(animalId: string, status: AnimalStatus) {
  const animal = animalsById[animalId];
  const portrait = portraits[animalId];
  const tier = animal && tierArt[animal.tier];
  const skill = animal && skills[animal.skill];
  if (!animal || !tier || !skill) return;

  const attributes = animal.tags.map(value => {
    const [tag, count] = value.split('×') as [Tag, string?];
    return { tag, count: Number(count ?? 1), art: tagIcons[tag] };
  });
  if (status === '灵魂' && Object.hasOwn(soulPortraits, animalId) && portrait) {
    return {
      animal, portrait: { ...portrait.健康, src: soulPortraits[animalId] },
      tier: { ...tier, frame: { ...tierArt[2].frame, src: soulFrame } }, skill, attributes: [],
    };
  }
  return { animal, portrait: portrait?.[status] ?? portrait?.健康, tier, skill, attributes };
}
