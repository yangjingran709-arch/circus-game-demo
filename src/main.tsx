import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GameRoutes } from './routes/GameRoutes';
import { GameProvider } from './state/GameContext';
import './styles/game.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><GameProvider><GameRoutes /></GameProvider></StrictMode>,
);
