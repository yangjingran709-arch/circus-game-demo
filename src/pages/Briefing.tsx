import { useNavigate } from 'react-router-dom';
import { Screen } from '../components/Layout';
import { ActionLink, Button, Panel, Placeholder } from '../components/UI';
import { generateAudienceIntel } from '../mechanics/audienceIntel';
import { audienceGroups } from '../data/audience';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Briefing() {
  const { game, level, audience, update } = useGame();
  const navigate = useNavigate();
  return <Screen title={`第 ${level.night} 夜 · 关卡情报`} subtitle="查看本夜目标、时长与基础观众构成。"
    footer={<><ActionLink to={paths.home}>返回主页</ActionLink><ActionLink to={paths.animals}>动物管理</ActionLink>
      <Button primary onClick={() => { update({ ...game, checkpoint: paths.prep }); navigate(paths.prep); }}>演出准备 →</Button></>}>
    <div className="split">
      <Panel title="本夜目标">
        <div className="stat-number">{level.target.toLocaleString('zh-CN')}<small>金币收入参考，通关以右侧演出目标为准</small></div>
        <dl className="facts"><div><dt>演出时长</dt><dd>{level.seconds} 秒</dd></div><div><dt>通关奖励</dt><dd>{level.reward} 金币</dd></div>
          <div><dt>开放场地</dt><dd>{level.stage.length} 个演出位 / {level.seats} 个观众席</dd></div>
          <div><dt>流行技能</dt><dd>{game.popular.join(' · ') || '暂无'}</dd></div></dl>
      </Panel>
      <Panel title="基础观众构成">
        <div className="audience-mix">{audienceGroups.map((name, index) =>
          <div key={name}><span>{name}</span><meter min={0} max={100} value={level.composition[index]} aria-label={name} /><strong>{level.composition[index]}%</strong></div>)}</div>
        <h2>情报贩子</h2>
        <ul>{generateAudienceIntel(audience).map(hint => <li key={hint}>{hint}</li>)}</ul>
        <Placeholder label="本夜场地背景美术" />
      </Panel>
    </div>
  </Screen>;
}
