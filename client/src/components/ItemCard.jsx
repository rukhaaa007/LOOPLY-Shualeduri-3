import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, MapPin, Tag } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export default function ItemCard({ item, onToggleFavorite, index = 0 }) {
  const { t } = useI18n();

  return (
    <article className="item-card" style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}>
      <div className="item-image-wrap">
        <Link to={`/items/${item.id}`}>
          <img
            src={
              item.images?.[0] ||
              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'
            }
            alt={item.title}
            loading="lazy"
          />
        </Link>
        <div className="item-badges-top">
          <span className={`item-type-badge type-${item.type}`}>
            {t(`type_${item.type}`)}
          </span>
          <span className={`origin-badge ${item.isDemo ? 'demo' : 'community'}`}>
            {item.isDemo ? t('origin_demo') : t('origin_community')}
          </span>
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            className={`fav-btn ${item.isFavorite ? 'active' : ''}`}
            onClick={() => onToggleFavorite(item.id)}
            aria-label={t('nav_favorites')}
          >
            <Heart size={17} fill={item.isFavorite ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="item-body">
        <Link to={`/items/${item.id}`}>
          <h3 className="item-title">{item.title}</h3>
        </Link>

        {item.description && <p className="item-desc-clamp">{item.description}</p>}

        <div className="item-meta">
          <span>
            <Tag size={13} /> {t(`cat_${item.category}`)}
          </span>
          {item.condition && (
            <span className="badge">{t(`cond_${item.condition}`)}</span>
          )}
          {item.location && (
            <span>
              <MapPin size={13} /> {item.location}
            </span>
          )}
        </div>

        <div className="item-footer">
          <span className="price-tag">
            {item.type === 'rent' && item.price > 0
              ? `${item.price} ₾ / ${t('per_day')}`
              : t('free_label')}
          </span>
          <Link to={`/items/${item.id}`} className="btn btn-secondary btn-sm">
            {t('details_btn')} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
