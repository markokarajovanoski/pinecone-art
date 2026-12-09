import { useLanguage } from '../../i18n/languageContext';
import { priceLabel } from '../../lib/catalog';
import PieceActions from '../PieceActions';
import { BADGE_STATUSES } from './PieceCard.props';
import './style.css';

/** @param {import('./PieceCard.props').PieceCardViewProps} props */
export default function PieceCardView({ piece, currency, onOpen, onOrder, onShare }) {
  const { lang, t } = useLanguage();
  const cover = piece.photos[0];

  return (
    <div className="gallery-item reveal">
      <div className="gallery-card">
        <button
          type="button"
          className="gallery-img-wrapper"
          onClick={onOpen}
          aria-label={t('gallery.viewPiece', { title: piece.title })}
        >
          <img src={cover.src} alt={cover.alt} loading="lazy" />
          {BADGE_STATUSES.includes(piece.status) && (
            <span className={`status-badge status-${piece.status}`}>
              {t(`status.${piece.status}`)}
            </span>
          )}
          {/* Tells visitors the viewer has more photos of this piece. */}
          {piece.photos.length > 1 && (
            <span className="photo-count" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="7" y="7" width="14" height="14" rx="2" />
                <path d="M3 17V5a2 2 0 0 1 2-2h12" />
              </svg>
              {piece.photos.length}
            </span>
          )}
          <span className="gallery-overlay" aria-hidden="true">
            <span className="view-btn">{t('gallery.view')}</span>
          </span>
        </button>
        <div className="gallery-info">
          <h3>{piece.title}</h3>
          <p>{piece.description}</p>
          <p className="gallery-price">{priceLabel(piece, currency, t, lang)}</p>
          <PieceActions piece={piece} onOrder={onOrder} onShare={onShare} />
        </div>
      </div>
    </div>
  );
}
