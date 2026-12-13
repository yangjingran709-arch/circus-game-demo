import type { ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ritualNight } from '../data/levels';
import { ActOne } from '../pages/ActOne';
import { Animals } from '../pages/Animals';
import { Briefing } from '../pages/Briefing';
import { Final } from '../pages/Final';
import { Home } from '../pages/Home';
import { Prepare } from '../pages/Prepare';
import { Result } from '../pages/Result';
import { Ritual } from '../pages/Ritual';
import { Show } from '../pages/Show';
import { Starter } from '../pages/Starter';
import { useGame } from '../state/GameContext';
import { pageSession, paths } from './paths';

function Guard({ children }: { children: ReactNode }) {
  const { game, hasSave } = useGame();
  const location = useLocation();
  if (!hasSave) return <Navigate to={paths.home} replace />;

  const checkpoint = game.checkpoint;
  const preparing = checkpoint === paths.prep;
  const allowed =
    location.pathname === checkpoint ||
    (preparing && location.pathname === paths.briefing) ||
    ((preparing || checkpoint === paths.briefing || checkpoint === paths.map || checkpoint === paths.selection) && location.pathname === paths.animals) ||
    ((preparing || checkpoint === paths.map) && game.night >= ritualNight && location.pathname === paths.ritual) ||
    (preparing && location.pathname === paths.show && location.state?.pageSession === pageSession);

  return allowed ? children : <Navigate to={checkpoint} replace />;
}

export function GameRoutes() {
  return <HashRouter><Routes><Route element={<Layout />}>
    <Route path={paths.home} element={<Home />} />
    <Route element={<ActOne />}>
      <Route path={`${paths.actOne}/:scene?`} element={<></>} />
      <Route path={paths.training} element={<></>} />
      <Route path={paths.summon} element={<></>} />
      <Route path={paths.selection} element={<></>} />
      <Route path={paths.merchant} element={<></>} />
      <Route path={paths.performance} element={<></>} />
    </Route>
    <Route path={paths.start} element={<Starter />} />
    <Route path={paths.briefing} element={<Guard><Briefing /></Guard>} />
    <Route path={paths.animals} element={<Guard><Animals /></Guard>} />
    <Route path={paths.prep} element={<Guard><Prepare /></Guard>} />
    <Route path={paths.show} element={<Guard><Show /></Guard>} />
    <Route path={paths.result} element={<Guard><Result /></Guard>} />
    <Route path={paths.recruit} element={<Navigate to={paths.merchant} replace />} />
    <Route path={paths.ritual} element={<Guard><Ritual /></Guard>} />
    <Route path={paths.final} element={<Guard><Final /></Guard>} />
    <Route path="*" element={<Navigate to={paths.home} replace />} />
  </Route></Routes></HashRouter>;
}
