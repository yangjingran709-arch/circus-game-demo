import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CardInspectionProvider } from '../src/components/cards/CardInspection';
import { AnimalCard } from '../src/components/cards/AnimalCard';
import { getCardArtwork } from '../src/components/cards/cardArtwork';
import { animals, tiers, type AnimalStatus, type Growth } from '../src/data/animals';
import '../src/story/scene.css';
import './animal-card-preview.css';
import './animal-cards-gallery.css';

function Gallery() {
  const [level, setLevel] = useState<Growth>(1);
  const [status, setStatus] = useState<AnimalStatus>('健康');
  const [flipped, setFlipped] = useState(false);

  return <main className="card-gallery">
    <header>
      <h1>动物卡牌 · 分档检查</h1>
      <p>{animals.length} 张卡牌，按档位排列。</p>
      <div className="card-review-controls">
        <label>成长等级
          <select value={level} onChange={event => setLevel(Number(event.target.value) as Growth)}>
            <option value={1}>一阶</option><option value={2}>二阶</option><option value={3}>三阶</option>
          </select>
        </label>
        <label>状态
          <select value={status} onChange={event => setStatus(event.target.value as AnimalStatus)}>
            <option>健康</option><option>伤残</option><option>灵魂</option>
          </select>
        </label>
        <button type="button" onClick={() => setFlipped(!flipped)}>{flipped ? '查看正面' : '查看背面'}</button>
      </div>
    </header>
    <nav aria-label="按档位跳转">
      {tiers.map((tier, index) => <a key={tier} href={`#tier-${index}`}>{tier}</a>)}
    </nav>
    {tiers.map((tier, index) => <section key={tier} id={`tier-${index}`}>
      <h2>{tier}</h2>
      <div className="card-gallery-grid">
        {animals.filter(animal => animal.tier === index).map(animal => <figure key={animal.id}>
          <AnimalCard animalId={animal.id} level={level} status={status} flipped={flipped} scale={0.72} />
          <figcaption>
            <strong>{animal.name}</strong>
            <span>{animal.skill} · {animal.tags.join(' / ')}</span>
            {!getCardArtwork(animal.id, status)?.portrait && <small>立绘待补</small>}
          </figcaption>
        </figure>)}
      </div>
    </section>)}
  </main>;
}

createRoot(document.getElementById('root')!).render(<CardInspectionProvider><Gallery /></CardInspectionProvider>);
