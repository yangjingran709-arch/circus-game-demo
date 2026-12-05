import { createContext, useContext, useState, type ReactNode } from 'react';
import { levels } from '../data/levels';
import { loadSession, newSession, saveSession, type Session } from './session';

type GameContextValue = {
  game: Session;
  hasSave: boolean;
  storageAvailable: boolean;
  update: (session: Session) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(loadSession);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [blank] = useState(newSession);
  return <GameContext.Provider value={{
    game: saved ?? blank,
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
