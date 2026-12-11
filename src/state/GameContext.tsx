import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { createNightAudience, type NightAudience } from '../mechanics/nightAudience';
import { levels } from '../data/levels';
import { loadSession, newSession, saveSession, type Session } from './session';

type GameContextValue = {
  game: Session;
  audience: NightAudience;
  hasSave: boolean;
  storageAvailable: boolean;
  update: (session: Session) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(loadSession);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [blank] = useState(newSession);
  const game = saved ?? blank;
  const { night, popular, owned, audienceSeed, mothBurn } = game;
  const audience = useMemo(() => createNightAudience({ night, popular, owned, audienceSeed, mothBurn }),
    [night, popular, owned, audienceSeed, mothBurn]);
  return <GameContext.Provider value={{
    game,
    audience,
    hasSave: saved !== null,
    storageAvailable,
    update(session) {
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
