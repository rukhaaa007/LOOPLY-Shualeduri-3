import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Heart } from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import SkeletonGrid from '../components/SkeletonGrid';

export default function FavoritesPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    api
      .get('/favorites')
      .then((res) => setItems(res.data.items || []))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleToggleFavorite = async (itemId) => {
    await api.post(`/favorites/${itemId}`);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2><Heart size={24} style={{ verticalAlign: 'middle', color: 'var(--danger)', marginInlineEnd: 8 }} />{t('favorites_title')}</h2>
            <p>{t('favorites_subtitle')}</p>
          </div>
        </div>
        {loading ? (
          <SkeletonGrid count={3} />
        ) : items.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
            <p style={{ marginBottom: 18 }}>{t('no_favorites')}</p>
            <Link to="/browse" className="btn btn-primary">
              <Compass size={16} /> {t('nav_browse')}
            </Link>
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
