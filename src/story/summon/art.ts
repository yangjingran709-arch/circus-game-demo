import { getCardArtwork } from '../../components/cards/cardArtwork';
import { soulEligibleAnimals } from '../../data/animalFears';
import type { Session } from '../../state/session';
import portrait from '../../assets/story/summon/mage.webp';
import book from '../../assets/story/summon/book.webp';
import slot from '../../assets/story/summon/slot.webp';
import button from '../../assets/story/summon/collect.webp';
import note from '../../assets/story/summon/coin-note.webp';
import type { Sprite } from '../art';
import { preloadTrainingArt } from '../training/art';

export const summonArt = {
  portrait: { src: portrait, size: [1250, 1299], ink: [93, 96, 1210, 1210] },
  book: { src: book, paper: "sheet", size: [2048, 1427], ink: [126, 63, 1932, 1294] },
  slot: { src: slot, size: [490, 480], ink: [65, 44, 439, 413] },
  button: { src: button, paper: "sheet", size: [1062, 582], ink: [112, 142, 967, 423] },
  note: { src: note, paper: "sheet", size: [869, 682], ink: [218, 146, 662, 477] },
} satisfies Record<string, Sprite>;

export async function preloadSummonArt(game: Session) {
  const cardImages = [...soulEligibleAnimals].flatMap(id => {
    if (game.injuries?.[id]?.state !== 'dead' || game.souls?.includes(id)) return [];
    const card = getCardArtwork(id, '灵魂');
    return card?.portrait ? [card.tier.frame.src, card.portrait.src, card.tier.back.src] : [];
  });
  const sources = new Set([...Object.values(summonArt).map(({ src }) => src), ...cardImages]);
  await Promise.all([preloadTrainingArt(), ...Array.from(sources, src => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  })]);
}
