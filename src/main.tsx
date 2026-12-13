import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CardInspectionProvider } from './components/cards/CardInspection';
import { GameRoutes } from './routes/GameRoutes';
import { GameProvider } from './state/GameContext';
import './styles/game.css';
import './styles/paper.css';
import { PaperResource } from './components/PaperImage';

createRoot(document.getElementById('root')!).render(
  <StrictMode><PaperResource /><GameProvider><CardInspectionProvider><GameRoutes /></CardInspectionProvider></GameProvider></StrictMode>,
);
