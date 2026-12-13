import { useRef, useState, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '../routes/paths';
import './home-transition.css';

export type HomeTransitionContext = {
  homeTransitionActive: boolean;
  homeTransitionError: string;
  enterFromHome: (prepare: () => string) => void;
};

const openRadius = '72vmax';
const closedRadius = '0px';
const wait = (duration: number) => new Promise<void>(resolve => window.setTimeout(resolve, duration));

export function useHomeTransition(pathname: string, canvas: RefObject<HTMLDivElement | null>) {
  const navigate = useNavigate();
  const path = useRef(pathname);
  path.current = pathname;
  const mask = useRef<HTMLDivElement>(null);
  const locked = useRef(false);
  const [homeTransitionActive, setActive] = useState(false);
  const [homeTransitionError, setError] = useState('');

  async function enterFromHome(prepare: () => string) {
    const overlay = mask.current;
    if (locked.current || !overlay) return;
    locked.current = true;
    setActive(true);
    setError('');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    async function iris(from: string, to: string, duration: number, easing: string) {
      const key = '--home-iris-radius';
      const animation = overlay!.animate([{ [key]: from }, { [key]: to }], {
        duration: reduced ? 1 : duration, easing, fill: 'forwards',
      });
      try { await animation.finished; }
      finally {
        overlay!.style.setProperty(key, to);
        animation.cancel();
      }
    }

    async function ready(destination: string) {
      const deadline = performance.now() + 1400;
      while (path.current !== destination || !canvas.current?.querySelector('main')) {
        if (performance.now() >= deadline) throw new Error('场景暂时无法打开，请重试。');
        await wait(16);
      }
      // Let route effects mount their first scene before collecting the visible assets.
      await wait(32);
      const images = Array.from(canvas.current?.querySelectorAll<HTMLImageElement>('main img') ?? []);
      await Promise.race([
        Promise.all([document.fonts.ready, ...images.map(image => image.decode().catch(() => undefined))]),
        wait(900),
      ]);
      const backdrop = canvas.current?.querySelector<HTMLImageElement>('main .story-background img');
      if (backdrop && (!backdrop.complete || backdrop.naturalWidth === 0)) {
        throw new Error('场景背景暂时无法加载，请重试。');
      }
    }

    try {
      await iris(openRadius, closedRadius, 400, 'cubic-bezier(.55,.05,.65,.35)');
      const hold = wait(650);
      try {
        const destination = prepare();
        navigate(destination);
        await ready(destination);
      } catch (error) {
        setError(error instanceof Error ? error.message : '场景暂时无法打开，请重试。');
        if (path.current !== paths.home) {
          navigate(paths.home, { replace: true });
          await ready(paths.home).catch(() => {});
        }
      }
      await hold;
      await iris(closedRadius, openRadius, 460, 'cubic-bezier(.42,0,.25,1)');
    } catch {
      setError('场景暂时无法打开，请重试。');
    } finally {
      overlay.style.removeProperty('--home-iris-radius');
      locked.current = false;
      setActive(false);
      requestAnimationFrame(() => canvas.current?.querySelector<HTMLElement>('main')?.focus({ preventScroll: true }));
    }
  }

  return { mask, homeTransitionActive, homeTransitionError, enterFromHome };
}
