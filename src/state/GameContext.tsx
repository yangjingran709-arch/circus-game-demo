import { changeGold } from '../mechanics/gold';
import { beginTreatment, finishTreatment } from '../mechanics/animalHealth';
import { beginSacrifice, finishSacrifice, summonSoul } from '../mechanics/animalRitual';
import { paths } from '../routes/paths';
import type { Growth } from '../data/animals';
import { animalGrowth, trainAnimal as applyTraining } from '../mechanics/training';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { purchaseRecruitmentOffer } from '../mechanics/nightProgression';
import { createNightAudience, type NightAudience } from '../mechanics/nightAudience';
import { seatUpgradePrice } from '../data/economy';
import { audienceSeatIds, type AudienceSeatId } from '../data/audienceSeats';
import { levels } from '../data/levels';
import { loadSession, newSession, saveSession, type Session } from './session';

type GameContextValue = {
  game: Session;
  initialGame: Session;
  audience: NightAudience;
  hasSave: boolean;
  storageAvailable: boolean;
  upgradeSeat: (id: AudienceSeatId, runId?: string) => boolean;
  transact: (apply: (session: Session) => Session | null) => Session | null;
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
  const transact = useCallback((apply: (session: Session) => Session | null) => {
    const next = apply(current.current);
    if (!next || next === current.current) return null;
    const written = saveSession(next);
    setStorageAvailable(written);
    if (!written) return null;
    current.current = next;
    setSaved(next);
    return next;
  }, []);
  return <GameContext.Provider value={{
    game,
    initialGame: blank,
    audience,
    hasSave: saved !== null,
    storageAvailable,
    transact,
    upgradeSeat(id, runId) {
      return !!transact(session => {
        if (runId) {
          if (session.checkpoint !== paths.performance || session.performanceRunId !== runId ||
              session.performance?.state?.phase === 'complete') return null;
        } else if (session.checkpoint !== paths.prep) return null;
        const index = audienceSeatIds.indexOf(id);
        if (index < 0 || index >= levels[session.night - 1].seats || session.seats.includes(id)) return null;
        const price = seatUpgradePrice(session.seats.length);
        const paid = changeGold(session, -price);
        if (!paid) return null;
        const performance = session.performance;
        return {
          ...paid, seats: [...session.seats, id],
          performance: runId ? { ...performance, seatSpending: (performance?.seatSpending ?? 0) + price } : undefined,
        };
      });
    },
    woundSacrificeDonor(target, donor) {
      if (current.current.checkpoint !== paths.map && current.current.checkpoint !== paths.prep) return false;
      return !!transact(session => beginSacrifice(session, target, donor));
    },
    completeSacrifice(target) {
      if (current.current.checkpoint !== paths.map && current.current.checkpoint !== paths.prep) return false;
      return !!transact(session => finishSacrifice(session, target));
    },
    buyTreatment(id) {
      if (current.current.checkpoint !== paths.map) return false;
      return !!transact(session => beginTreatment(session, id));
    },
    completeTreatment(id) {
      if (current.current.checkpoint !== paths.map) return false;
      return !!transact(session => finishTreatment(session, id));
    },
    collectSoul(id) {
      const session = current.current;
      if (session.checkpoint !== paths.map && session.checkpoint !== paths.prep) return false;
      return !!transact(latest => summonSoul(latest, id));
    },
    trainAnimal(id, expectedGrowth) {
      if (current.current.checkpoint !== paths.map || animalGrowth(current.current, id) !== expectedGrowth) return false;
      return !!transact(session => applyTraining(session, id));
    },
    buyRecruitmentOffer(id) {
      return !!transact(session => purchaseRecruitmentOffer(session, id));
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
