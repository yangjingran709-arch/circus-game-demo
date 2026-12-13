import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { animalsById } from '../data/animals';
import { GameHeaderMenu, type StoryMenu } from '../story/StoryHud';
import { levels } from '../data/levels';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import { useHomeTransition } from './useHomeTransition';
import { Button, Modal } from './UI';

export function Layout() {
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [openMenu, setOpenMenu] = useState<{ path: string; menu: StoryMenu } | null>(null);
  const [settings, setSettings] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [message, setMessage] = useState('');
  const { game, storageAvailable } = useGame();
  const { pathname } = useLocation();
  const { mask, ...homeTransition } = useHomeTransition(pathname, canvas);
  const menu = openMenu?.path === pathname ? openMenu.menu : null;
  const closeMenu = () => setOpenMenu(null);
  const showStatus = pathname !== paths.home && pathname !== paths.start;

  useEffect(() => {
    const container = viewport.current;
    if (!container) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setScale(Math.min(contentRect.width / 1920, contentRect.height / 1080));
    });
    observer.observe(container);
    const syncFullscreen = () => setFullscreen(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setMessage('');
    } catch {
      setMessage('当前浏览器未能切换全屏。');
    }
  }

  return <div className="viewport" ref={viewport}>
    <div className="canvas" ref={canvas} style={{ scale }} inert={homeTransition.homeTransitionActive}>
      {pathname === paths.home || pathname === paths.final || pathname === paths.actOne || pathname === paths.map || pathname === paths.training || pathname === paths.doctor || pathname === paths.summon || pathname === paths.ritual || pathname === paths.selection || pathname === paths.performance || pathname === paths.merchant ? <Outlet context={homeTransition} /> : <>
      <header className="topbar">
        <Link className="brand" to={paths.home}><i className="brand-icon" aria-hidden="true" />夜幕马戏团</Link>
        <div className="top-controls">
          {showStatus && <span className="hud">第 {game.night} / {levels.length} 夜 <span>金币 {game.gold.toLocaleString('zh-CN')}</span></span>}
          <Button className="top-settings" onClick={() => { setMessage(''); setSettings(true); }}>设置</Button>
        </div>
      </header>
      <Outlet context={{ settings, menuPaused: menu === 'pause', closeMenu }} />
      <GameHeaderMenu onMenu={next => setOpenMenu({ path: pathname, menu: next })} />
      {menu === 'collection' && <Modal title="已得卡牌" close={closeMenu}>
        <p>{game.owned.length ? game.owned.map(id => animalsById[id].name).join('、') : '尚未选择演员。'}</p>
        <Button onClick={closeMenu}>关闭</Button>
      </Modal>}
      {menu === 'pause' && pathname !== paths.show && <Modal title="游戏已暂停" close={closeMenu}>
        <div className="actions"><Button primary onClick={closeMenu}>继续游戏</Button>
          <Link className="button" to={paths.home} onClick={closeMenu}>返回主页</Link></div>
      </Modal>}
      <footer className="statusbar">
        <span>马戏团经营 Demo</span>
        {!storageAvailable && <span role="status">浏览器本地存档不可用，进度仅保留在当前页面会话。</span>}
        <span>第一阶段 · 线框原型</span>
      </footer>
      </>}
      {settings && <Modal title="设置" close={() => setSettings(false)}>
        <p>画布 1920 × 1080 · 16:9 等比例缩放</p>
        <div className="actions">
          <Button primary onClick={toggleFullscreen}>{fullscreen ? '退出全屏' : '进入全屏'}</Button>
          <Button onClick={() => setSettings(false)}>关闭设置</Button>
        </div>
        {message && <p role="status">{message}</p>}
      </Modal>}
    </div>
    <div ref={mask} className="home-iris" hidden={!homeTransition.homeTransitionActive} aria-hidden="true" />
  </div>;
}

export function Screen({ title, subtitle, children, footer }: {
  title: string; subtitle?: string; children: ReactNode; footer?: ReactNode;
}) {
  return <main className="screen">
    <div className="screen-heading"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    <div className="screen-content">{children}</div>
    {footer && <div className="screen-actions">{footer}</div>}
  </main>;
}
