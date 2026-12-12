import { useNavigate } from 'react-router-dom';
import { Screen } from '../components/Layout';
import { Button, Panel, Placeholder } from '../components/UI';
import { levels } from '../data/levels';
import { paths } from '../routes/paths';
import { objectiveText } from '../story/performance/objectives';
import { useGame } from '../state/GameContext';

export function Result() {
  const { game, update, level } = useGame();
  const navigate = useNavigate();
  if (!game.result) return null;

  const { success, income, actual, objectiveFailure } = game.result;
  if (objectiveFailure) {
    const objectives = game.nightObjectives?.[game.night] ?? [];
    return <Screen title="演出失败" subtitle={`第 ${game.night} 夜 · 关卡目标未全部完成`}
      footer={<Button primary onClick={() => {
        update({ ...game, checkpoint: paths.selection });
        navigate(paths.selection, { replace: true });
      }}>重试本夜</Button>}>
      <Panel title="本夜目标">
        <ul>{objectives.map(goal => <li key={goal.kind}>{objectiveText(goal)} · {goal.complete ? '已完成' : '未完成'}</li>)}</ul>
        <p>重试时保留本夜的目标和已完成的进度。</p>
      </Panel>
    </Screen>;
  }
  const target = success ? level.night === levels.length ? paths.final : paths.merchant : paths.prep;
  const label = success ? target === paths.final ? '最终结算 →' : '动物招募 →' : '重新准备';
  return <Screen title={success ? '演出成功' : '演出失败'} subtitle={`第 ${level.night} 夜 · ${actual ? '演出结算' : '演示结算'}`}
    footer={<Button primary onClick={() => { update({ ...game, checkpoint: target, recruitmentPending: target === paths.merchant }); navigate(target, { replace: true }); }}>{label}</Button>}>
    <div className="split">
      <Panel title="当夜经营净收入">
        <div className="stat-number">{income.toLocaleString('zh-CN')}<small>{actual ? '金币' : '金币 · 演示值'}</small></div>
        <dl className="facts"><div><dt>收入目标</dt><dd>{level.target} 金币</dd></div>
          <div><dt>任务完成情况</dt><dd>{success ? '已达标' : '未达标'}</dd></div>
          <div><dt>通关奖励（配置值）</dt><dd>{success ? level.reward : 0} 金币</dd></div></dl>
        {!actual && <p>演示收入与奖励仅供查看，招募与座椅体验使用当前余额。</p>}
      </Panel>
      <Panel><Placeholder label="关卡结算背景美术" className="fill-placeholder" /></Panel>
    </div>
  </Screen>;
}
