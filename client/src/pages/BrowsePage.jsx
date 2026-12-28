import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import SkeletonGrid from '../components/SkeletonGrid';

const CATEGORIES = [
  'all',
  'electronics',
  'computers',
  'phones',
  'furniture',
  'clothing',
  'books',
  'sports',
  'tools',
  'home',
  'accessories',
  'other',
];

export default function BrowsePage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [condition, setCondition] = useState('all');
  const [origin, setOrigin] = useState('all');
  const [location, setLocation] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/items', { params: { q, type, category, condition, location, origin } })
      .then((res) => setItems(res.data.items || []))
      .finally(() => setLoading(false));
  }, [q, type, category, condition, location, origin]);

  const handleToggleFavorite = async (itemId) => {
    if (!user) return navigate('/login');
    const res = await api.post(`/favorites/${itemId}`);
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, isFavorite: res.data.isFavorite } : i))
    );
  };

  const resetFilters = () => {
    setQ('');
    setType('all');
    setCategory('all');
    setCondition('all');
    setOrigin('all');
    setLocation('');
    setSearchParams({});
  };

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2>{t('nav_browse')}</h2>
            <p>{t('sections_subtitle')}</p>
          </div>
          <span className="badge" style={{ fontSize: '0.84rem', padding: '7px 14px' }}>
            {items.length} {t('hero_stat_items')}
          </span>
        </div>

        <div className="pill-strip">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {t(`cat_${cat}`)}
            </button>
          ))}
        </div>

        <div className="panel" style={{ marginBottom: 26 }}>
          <div className="filters-bar">
            <div className="field">
              <label>{t('search_placeholder')}</label>
              <div className="input-wrap">
                <span className="input-icon"><Search size={16} /></span>
                <input
                  className="input has-icon"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t('search_placeholder')}
                />
              </div>
            </div>

            <div className="field">
              <label>{t('filter_type')}</label>
              <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
                {['all', 'share', 'swap', 'borrow', 'rent', 'giveaway', 'lost', 'found'].map((k) => (
                  <option key={k} value={k}>
                    {t(`type_${k}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>{t('filter_condition')}</label>
              <select
                className="select"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                {['all', 'new', 'like_new', 'good', 'fair'].map((k) => (
                  <option key={k} value={k}>
                    {t(`cond_${k}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>{t('filter_origin')}</label>
              <select className="select" value={origin} onChange={(e) => setOrigin(e.target.value)}>
                <option value="all">{t('origin_all')}</option>
                <option value="community">{t('origin_community')}</option>
                <option value="demo">{t('origin_demo')}</option>
              </select>
            </div>

            <div className="field">
              <label>{t('filter_location')}</label>
              <input
                className="input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t('filter_location')}
              />
            </div>

            <button type="button" className="btn btn-outline" onClick={resetFilters}>
              <RotateCcw size={15} /> {t('filter_reset')}
            </button>
          </div>
        </div>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : items.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
            {t('empty_items')}
          </div>
        ) : (
          <div className="items-grid">
            {items.map((item, idx) => (
              <ItemCard key={item.id} item={item} index={idx} onToggleFavorite={handleToggleFavorite} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
