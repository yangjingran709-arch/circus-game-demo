import { useState } from 'react';
import { Screen } from '../components/Layout';
import { ActionLink, Button, Modal, Panel, Placeholder } from '../components/UI';
import { paths } from '../routes/paths';

export function Ritual() {
  const [action, setAction] = useState<'召唤' | '献祭' | null>(null);

  return <Screen title="召唤与献祭" subtitle="第 5 夜开放此界面 · 召唤与献祭为操作预览。"
    footer={<ActionLink to={paths.prep}>返回演出准备</ActionLink>}>
    <div className="split ritual-grid">
      <Panel title="死亡动物"><Placeholder label="死亡动物卡牌区 · 当前为空" /></Panel>
      <Panel title="灵魂动物"><Placeholder label="灵魂动物卡牌区 · 当前为空" /></Panel>
      <Panel title="操作区" className="ritual-actions"><div className="actions">
        <Button onClick={() => setAction('召唤')}>预览召唤</Button>
        <Button onClick={() => setAction('献祭')}>预览献祭</Button>
      </div></Panel>
    </div>
    {action && <Modal title={`${action}预览`} close={() => setAction(null)}>
      <p>{action === '召唤' ? '此处将用于选择至多两只死亡动物并召唤为灵魂。' : '此处将用于选择献祭对象并查看金币回报。'}</p>
      <p>该操作当前为界面占位。</p><Button onClick={() => setAction(null)}>关闭预览</Button>
    </Modal>}
  </Screen>;
}
