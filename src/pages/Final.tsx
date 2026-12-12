import { Screen } from '../components/Layout';
import { ActionLink, Panel, Placeholder } from '../components/UI';
import { levels } from '../data/levels';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Final() {
  const { game } = useGame();
  return <Screen title="最终结算" subtitle="十五夜演出已结束。确认新的初始阵容后将开启新档。"
    footer={<><ActionLink to={paths.home}>返回主页</ActionLink><ActionLink primary to={paths.start}>重新开始 →</ActionLink></>}>
    <div className="split">
      <Panel title="马戏团谢幕">
        <div className="stat-number">{levels.length}<small>夜已通关</small></div>
        <dl className="facts"><div><dt>剩余金币</dt><dd>{game.gold}</dd></div><div><dt>已升级座椅</dt><dd>{game.seats.length} 席</dd></div><div><dt>已拥有动物</dt><dd>{game.owned.length} 只</dd></div></dl>
      </Panel>
      <Panel><Placeholder label="最终谢幕背景美术" className="fill-placeholder" /></Panel>
    </div>
  </Screen>;
}
