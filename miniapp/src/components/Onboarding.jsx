import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../AppContext';
import { haptic } from '../telegram';

const IMAGES = ['/uploads/seed/mangal-set.svg', '/uploads/seed/lamb-shashlik.svg', '/uploads/seed/chicken-shashlik.svg'];

export default function Onboarding({ onDone }) {
  const { t } = useApp();
  const [i, setI] = useState(0);
  const slides = t.onboarding;
  const last = i === slides.length - 1;

  const next = () => {
    haptic.tap();
    if (last) onDone();
    else setI(i + 1);
  };

  return (
    <div className="onb">
      <button type="button" className="onb-skip" onClick={onDone}>{t.skip}</button>
      <div className="onb-brand">
        <img src="/logo.svg" alt="" width="40" height="40" />
        <div>
          <div className="brand-name">AHSAN <span>KEBAB</span></div>
          <div className="brand-tag">AUTHENTIC UZBEK MANGAL</div>
        </div>
      </div>
      <div className="onb-visual" key={i}>
        <div className="onb-ring" />
        <img src={IMAGES[i]} alt="" />
      </div>
      <div className="onb-text" key={`t${i}`}>
        <div className="onb-step" dir="ltr">0{i + 1} / 0{slides.length}</div>
        <h1>{slides[i].title}</h1>
        <p>{slides[i].text}</p>
      </div>
      <div className="onb-footer">
        <div className="dots">
          {slides.map((_, k) => (
            <button type="button" key={k} aria-label={`${k + 1}`} className={k === i ? 'dot active' : 'dot'} onClick={() => setI(k)} />
          ))}
        </div>
        <button type="button" className={last ? 'btn btn-yellow btn-xl' : 'btn btn-yellow'} onClick={next}>
          {last ? t.start : t.next}
          <span className="btn-arrow"><ArrowRight size={18} className="flip" /></span>
        </button>
      </div>
    </div>
  );
}
