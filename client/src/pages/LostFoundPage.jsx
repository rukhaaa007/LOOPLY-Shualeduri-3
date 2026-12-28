import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, PlusCircle, Search, Sparkles } from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import SkeletonGrid from '../components/SkeletonGrid';

export default function LostFoundPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') || 'matches');
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/items', { params: { type: 'lost' } }),
      api.get('/items', { params: { type: 'found' } }),
      api.get('/matches'),
    ])
      .then(([lostRes, foundRes, matchRes]) => {
        setLostItems(lostRes.data.items || []);
        setFoundItems(foundRes.data.items || []);
        setMatches(matchRes.data.matches || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleFavorite = async (itemId) => {
    if (!user) return navigate('/login');
    const res = await api.post(`/favorites/${itemId}`);
    const patch = (list) =>
      list.map((i) => (i.id === itemId ? { ...i, isFavorite: res.data.isFavorite } : i));
    setLostItems(patch);
    setFoundItems(patch);
  };

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2>{t('nav_lost_found')}</h2>
            <p>{t('smart_match_subtitle')}</p>
          </div>
          <Link to="/add" className="btn btn-primary">
            <PlusCircle size={17} /> {t('nav_add_item')}
          </Link>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'matches' ? 'active' : ''}`}
            onClick={() => setTab('matches')}
          >
            <Sparkles size={15} /> {t('sec_matches')} ({matches.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'lost' ? 'active' : ''}`}
            onClick={() => setTab('lost')}
          >
            <Search size={15} /> {t('sec_lost')} ({lostItems.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'found' ? 'active' : ''}`}
            onClick={() => setTab('found')}
          >
            <CheckCircle2 size={15} /> {t('sec_found')} ({foundItems.length})
          </button>
        </div>

        {loading ? (
          <SkeletonGrid count={3} />
        ) : (
          <>
            {tab === 'matches' && (
              <div style={{ display: 'grid', gap: 18 }}>
                {matches.length === 0 ? (
                  <div className="panel" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
                    {t('match_none')}
                  </div>
                ) : (
                  matches.map((m) => (
                    <div key={m.id} className="match-card">
                      <Link to={`/items/${m.lostItem.id}`} className="match-mini">
                        <img src={m.lostItem.images?.[0]} alt={m.lostItem.title} />
                        <div>
                          <span className="badge">{t('type_lost')}</span>
                          <h4>{m.lostItem.title}</h4>
                          <p>{m.lostItem.location}</p>
                        </div>
                      </Link>

                      <div className="match-score-pill">
                        <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{t('match_found')}</div>
                        <strong>{m.probability}%</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                          {t('match_probability', { percent: m.probability })}
                        </div>
                        <div>
                          {m.reasons.map((r) => (
                            <span key={r} className="reason-chip">
                              {t(`match_reason_${r}`)}
                            </span>
                          ))}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 6 }}>
                          {t('match_contact_author')}
                        </div>
                      </div>

                      <Link to={`/items/${m.foundItem.id}`} className="match-mini">
                        <img src={m.foundItem.images?.[0]} alt={m.foundItem.title} />
                        <div>
                          <span className="badge">{t('type_found')}</span>
                          <h4>{m.foundItem.title}</h4>
                          <p>{m.foundItem.location}</p>
                        </div>
                      </Link>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'lost' && (
              <div className="items-grid">
                {lostItems.map((item, idx) => (
                  <ItemCard key={item.id} item={item} index={idx} onToggleFavorite={handleToggleFavorite} />
                ))}
              </div>
            )}

            {tab === 'found' && (
              <div className="items-grid">
                {foundItems.map((item, idx) => (
                  <ItemCard key={item.id} item={item} index={idx} onToggleFavorite={handleToggleFavorite} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
