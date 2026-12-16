import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const DURATION = 5000;

export default function StoryViewer({ stories, start, onClose, onCta, ctaLabel }) {
  const [i, setI] = useState(start);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (i < stories.length - 1) setI(i + 1);
      else onClose();
    }, DURATION);
    return () => clearTimeout(timer);
  }, [i, stories.length, onClose]);

  const s = stories[i];
  const rtl = document.documentElement.dir === 'rtl';
  const tap = (e) => {
    const x = e.clientX / window.innerWidth;
    const forward = rtl ? x < 0.35 : x > 0.35;
    if (forward) {
      if (i < stories.length - 1) setI(i + 1);
      else onClose();
    } else if (i > 0) setI(i - 1);
  };

  return (
    <div className="story-viewer" onClick={tap} role="presentation">
      <div className="story-bars">
        {stories.map((_, k) => (
          <span key={k} className="story-bar">
            <span className={k < i ? 'fill done' : k === i ? 'fill run' : 'fill'} key={`${k}-${i}`} style={{ animationDuration: `${DURATION}ms` }} />
          </span>
        ))}
      </div>
      <button type="button" className="story-close" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="close">
        <X size={22} />
      </button>
      <img className="story-image" src={s.image} alt="" key={s.image} />
      <div className="story-content">
        <span className="kicker">AHSAN KEBAB</span>
        <h2>{s.title}</h2>
        <p>{s.text}</p>
        <button type="button" className="btn btn-yellow btn-lg" onClick={(e) => { e.stopPropagation(); onCta(); }}>
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}
