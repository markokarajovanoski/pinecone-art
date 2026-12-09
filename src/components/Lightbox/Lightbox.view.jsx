import { useLanguage } from '../../i18n/languageContext';
import { priceLabel } from '../../lib/catalog';
import PieceActions from '../PieceActions';
import './style.css';

/** @param {import('./Lightbox.props').LightboxViewProps} props */
export default function LightboxView({
  piece,
  photoIndex,
  onSelectPhoto,
  hasNavigation,
  currency,
  onClose,
  onNext,
  onPrev,
  onOrder,
  onShare,
  onBackdropClick,
}) {
  const { lang, t } = useLanguage();
  const photo = piece.photos[photoIndex];
  const hasMorePhotos = piece.photos.length > 1;

  return (
    <div className="lightbox active" onClick={onBackdropClick}>
      <button className="lightbox-close" onClick={onClose} aria-label={t('lightbox.close')}>&times;</button>
      {hasNavigation && (
        <>
          <button className="lightbox-nav lightbox-prev" onClick={onPrev} aria-label={t('lightbox.previous')}>&#10094;</button>
          <button className="lightbox-nav lightbox-next" onClick={onNext} aria-label={t('lightbox.next')}>&#10095;</button>
        </>
      )}
      <div className={`lightbox-content${hasMorePhotos ? ' has-thumbs' : ''}`}>
        <img className="lightbox-photo" src={photo.src} alt={photo.alt} />
        {/* The piece's other photos; the arrows and arrow keys still move between pieces. */}
        {hasMorePhotos && (
          <div className="lightbox-thumbs">
            {piece.photos.map((thumb, index) => (
              <button
                key={index}
                type="button"
                className={`lightbox-thumb${index === photoIndex ? ' active' : ''}`}
                onClick={() => onSelectPhoto(index)}
                aria-label={t('lightbox.photo', { number: index + 1, count: piece.photos.length })}
                aria-current={index === photoIndex ? 'true' : undefined}
              >
                <img src={thumb.src} alt="" />
              </button>
            ))}
          </div>
        )}
        <div className="lightbox-caption">
          <span>{piece.title}</span>
          <span className="lightbox-price">{priceLabel(piece, currency, t, lang)}</span>
        </div>
        <PieceActions piece={piece} onOrder={onOrder} onShare={onShare} className="lightbox-actions" />
      </div>
    </div>
  );
}
