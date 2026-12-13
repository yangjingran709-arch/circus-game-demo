import { beginTreatment, finishTreatment } from '../mechanics/animalHealth';
import { beginSacrifice, finishSacrifice, summonSoul } from '../mechanics/animalRitual';
import { paths } from '../routes/paths';
import type { Growth } from '../data/animals';
import { animalGrowth, trainAnimal as applyTraining } from '../mechanics/training';
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { purchaseRecruitmentOffer } from '../mechanics/nightProgression';
import { createNightAudience, type NightAudience } from '../mechanics/nightAudience';
import { seatUpgradePrice } from '../data/economy';
import { audienceSeatIds, type AudienceSeatId } from '../data/audienceSeats';
import { levels } from '../data/levels';
import { loadSession, newSession, saveSession, type Session } from './session';

type GameContextValue = {
  game: Session;
  audience: NightAudience;
  hasSave: boolean;
  storageAvailable: boolean;
  upgradeSeat: (id: AudienceSeatId, availableIncome?: number) => number | null;
  woundSacrificeDonor: (target: string, donor: string) => boolean;
  completeSacrifice: (target: string) => boolean;
  buyTreatment: (id: string) => boolean;
  completeTreatment: (id: string) => boolean;
  collectSoul: (id: string) => boolean;
  trainAnimal: (id: string, expectedGrowth: Growth) => boolean;
  buyRecruitmentOffer: (id: string) => boolean;
  update: (session: Session) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(loadSession);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [blank] = useState(newSession);
  const game = saved ?? blank;
  const current = useRef(game);
  const { night, popular, owned, audienceSeed } = game;
  const audience = useMemo(() => createNightAudience({ night, popular, owned, audienceSeed }),
    [night, popular, owned, audienceSeed]);
  function commitWorkshop(next: Session) {
    if (next === current.current) return false;
    const written = saveSession(next);
    setStorageAvailable(written);
    if (!written) return false;
    current.current = next;
    setSaved(next);
    return true;
  }
  return <GameContext.Provider value={{
    game,
    audience,
    hasSave: saved !== null,
    storageAvailable,
    upgradeSeat(id, availableIncome = 0) {
      const session = current.current;
      const index = audienceSeatIds.indexOf(id);
      const seatPrice = seatUpgradePrice(session.seats.length);
      if (index < 0 || index >= levels[session.night - 1].seats || session.seats.includes(id) ||
        session.gold + availableIncome < seatPrice) return null;
      const advance = Math.max(0, seatPrice - session.gold);
      const next = { ...session, gold: session.gold + advance - seatPrice, seats: [...session.seats, id] };
      const written = saveSession(next);
      setStorageAvailable(written);
      if (!written) return null;
      current.current = next;
      setSaved(next);
      return advance;
    },
    woundSacrificeDonor(target, donor) {
      if (current.current.checkpoint !== paths.map && current.current.checkpoint !== paths.prep) return false;
      return commitWorkshop(beginSacrifice(current.current, target, donor));
    },
    completeSacrifice(target) {
      if (current.current.checkpoint !== paths.map && current.current.checkpoint !== paths.prep) return false;
      return commitWorkshop(finishSacrifice(current.current, target));
    },
    buyTreatment(id) {
      if (current.current.checkpoint !== paths.map) return false;
      return commitWorkshop(beginTreatment(current.current, id));
    },
    completeTreatment(id) {
      if (current.current.checkpoint !== paths.map) return false;
      return commitWorkshop(finishTreatment(current.current, id));
    },
    collectSoul(id) {
      const session = current.current;
      if (session.checkpoint !== paths.map) return false;
      return commitWorkshop(summonSoul(session, id));
    },
    trainAnimal(id, expectedGrowth) {
      if (current.current.checkpoint !== paths.map || animalGrowth(current.current, id) !== expectedGrowth) return false;
      const next = applyTraining(current.current, id);
      if (next === current.current) return false;
      const written = saveSession(next);
      setStorageAvailable(written);
      if (!written) return false;
      current.current = next;
      setSaved(next);
      return true;
    },
    buyRecruitmentOffer(id) {
      const next = purchaseRecruitmentOffer(current.current, id);
      if (next === current.current) return false;
      const written = saveSession(next);
      setStorageAvailable(written);
      if (!written) return false;
      current.current = next;
      setSaved(next);
      return true;
    },
    update(session) {
      current.current = session;
      setSaved(session);
      setStorageAvailable(saveSession(session));
    },
  }}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('GameProvider is required');
  return { ...context, level: levels[context.game.night - 1] };
}
