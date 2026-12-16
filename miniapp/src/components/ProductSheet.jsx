import { useEffect, useRef, useState } from 'react';
import { X, Minus, Plus, Clock, Flame } from 'lucide-react';
import { useApp } from '../AppContext';
import { trList } from '../i18n';

export default function ProductSheet({ product, onClose }) {
  const { t, lang, fmt, name, addToCart } = useApp();
  const [qty, setQty] = useState(1);
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState(0);
  const startY = useRef(null);
  const ingredients = trList(product.ingredients, lang);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const close = () => {
    setClosing(true);
    setTimeout(onClose, 220);
  };

  const add = () => {
    addToCart(product, qty);
    close();
  };

  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e) => {
    if (startY.current === null) return;
    setDragY(Math.max(0, e.touches[0].clientY - startY.current));
  };
  const onTouchEnd = () => {
    if (dragY > 110) close();
    setDragY(0);
    startY.current = null;
  };

  return (
    <div className={closing ? 'sheet-backdrop closing' : 'sheet-backdrop'} onClick={close} role="presentation">
      <div
        className={closing ? 'sheet closing' : 'sheet'}
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="sheet-drag" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
          <div className="grabber" />
        </div>
        <div className="sheet-scroll">
          <div className="sheet-image">
            <img src={product.imageUrl} alt="" />
            <button type="button" className="circle-btn light sheet-close" onClick={close} aria-label="close">
              <X size={18} />
            </button>
          </div>
          <div className="sheet-body">
            <div className="sheet-title-row">
              <div>
                <h2 className="serif">{name(product.name)}</h2>
                <div className="kicker dark">{t.categories[product.category]}</div>
              </div>
            </div>
            <div className="sheet-price-row">
              <div className="sheet-price">
                <span className="price-new big">{fmt(product.price)}</span>
                {product.oldPrice > product.price && <s>{fmt(product.oldPrice)}</s>}
              </div>
              <div className="stepper">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-"><Minus size={16} /></button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty(Math.min(50, qty + 1))} aria-label="+"><Plus size={16} /></button>
              </div>
            </div>
            <div className="meta-row">
              <span><Clock size={15} /> {t.prepTime}</span>
              <span><Flame size={15} /> {t.grilled}</span>
            </div>
            {name(product.description) && <p className="desc">{name(product.description)}</p>}
            {ingredients.length > 0 && (
              <>
                <h3 className="sub-title">{t.ingredients}</h3>
                <ul className="bullets">
                  {ingredients.map((ing) => (
                    <li key={ing}>{ing}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
        <div className="sheet-cta">
          <button type="button" className="btn btn-dark btn-block" onClick={add}>
            <span>{t.addToCart}</span>
            <span className="divider" />
            <span>{fmt(product.price * qty)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
