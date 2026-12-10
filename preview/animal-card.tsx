import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CardInspectionProvider } from '../src/components/cards/CardInspection';
import { AnimalCard } from '../src/components/cards/AnimalCard';
import { animalCardSize } from '../src/components/cards/cardLayout';
import type { AnimalStatus, Growth } from '../src/data/animals';
import '../src/story/scene.css';
import './animal-card-preview.css';

function Preview() {
  const [level, setLevel] = useState<Growth>(2);
  const [status, setStatus] = useState<AnimalStatus>('健康');
  const [flipped, setFlipped] = useState(false);
  return <main className="card-review">
    <header>
      <h1>仓鸮卡牌排版样卡</h1>
      <p>熟能生巧 · 变魔术 · 神技 ×2 · 炫目 ×1</p>
    </header>
    <div className="card-review-controls">
      <label>成长等级
        <select value={level} onChange={e => setLevel(Number(e.target.value) as Growth)}>
          <option value={1}>一阶</option><option value={2}>二阶</option><option value={3}>三阶</option>
        </select>
      </label>
      <label>状态
        <select value={status} onChange={e => setStatus(e.target.value as AnimalStatus)}>
          <option>健康</option><option>伤残</option><option>灵魂</option>
        </select>
      </label>
      <button type="button" onClick={() => setFlipped(!flipped)}>{flipped ? '查看正面' : '查看背面'}</button>
    </div>
    <div className="card-review-stage">
      <AnimalCard animalId="owl" level={level} status={status} flipped={flipped} />
    </div>
    <p className="card-review-size">卡面占位 {animalCardSize.width.toFixed(2)} × {animalCardSize.height.toFixed(2)} px</p>
  </main>;
}

createRoot(document.getElementById('root')!).render(<CardInspectionProvider><Preview /></CardInspectionProvider>);
