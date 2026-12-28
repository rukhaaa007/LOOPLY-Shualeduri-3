import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  HandHelping,
  KeyRound,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
} from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import Reveal from '../components/Reveal';
import SkeletonGrid from '../components/SkeletonGrid';

export default function HomePage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroQuery, setHeroQuery] = useState('');

  useEffect(() => {
    Promise.all([api.get('/items'), api.get('/matches')])
      .then(([itemsRes, matchesRes]) => {
        setItems(itemsRes.data.items || []);
        setMatches(matchesRes.data.matches || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleFavorite = async (itemId) => {
    if (!user) return navigate('/login');
    const res = await api.post(`/favorites/${itemId}`);
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, isFavorite: res.data.isFavorite } : i))
    );
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(heroQuery.trim() ? `/browse?q=${encodeURIComponent(heroQuery.trim())}` : '/browse');
  };

  const sections = [
    { to: '/browse?type=share', icon: Share2, title: t('sec_share'), desc: t('sec_share_desc'), color: '#5b54f0', bg: 'rgba(91, 84, 240, 0.12)' },
    { to: '/browse?type=swap', icon: RefreshCw, title: t('sec_swap'), desc: t('sec_swap_desc'), color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)' },
    { to: '/browse?type=borrow', icon: HandHelping, title: t('sec_borrow'), desc: t('sec_borrow_desc'), color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.12)' },
    { to: '/browse?type=rent', icon: KeyRound, title: t('sec_rent'), desc: t('sec_rent_desc'), color: '#0fb9b1', bg: 'rgba(15, 185, 177, 0.12)' },
    { to: '/browse?type=giveaway', icon: Gift, title: t('sec_giveaway'), desc: t('sec_giveaway_desc'), color: '#059669', bg: 'rgba(5, 150, 105, 0.12)' },
    { to: '/lost-found?tab=lost', icon: Search, title: t('sec_lost'), desc: t('sec_lost_desc'), color: '#e11d48', bg: 'rgba(225, 29, 72, 0.12)' },
    { to: '/lost-found?tab=found', icon: CheckCircle2, title: t('sec_found'), desc: t('sec_found_desc'), color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
    { to: '/lost-found?tab=matches', icon: Sparkles, title: t('sec_matches'), desc: t('sec_matches_desc'), color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)' },
  ];

  return (
    <main>
      <section className="hero">
        <div className="container">
          <div className="hero-card">
            <div>
              <span className="hero-badge">
                <Sparkles size={15} /> {t('hero_badge')}
              </span>
              <h1>{t('hero_title')}</h1>
              <p>{t('hero_subtitle')}</p>

              <form className="hero-search" onSubmit={handleHeroSearch}>
                <Search size={18} style={{ marginInlineStart: 10, opacity: 0.8 }} />
                <input
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={t('search_placeholder')}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  {t('nav_browse')}
                </button>
              </form>

              <div className="hero-cta">
                <Link to="/browse" className="btn btn-primary btn-lg">
                  {t('hero_cta_browse')} <ArrowRight size={17} />
                </Link>
                <Link to="/add" className="btn btn-outline btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.24)' }}>
                  {t('hero_cta_add')}
                </Link>
              </div>
            </div>

            <div className="hero-stats">
              <div className="hero-stat-box">
                <span>{t('hero_stat_items')}</span>
                <strong>{items.length}</strong>
              </div>
              <div className="hero-stat-box">
                <span>{t('hero_stat_matches')}</span>
                <strong>{matches.length}</strong>
              </div>
              <div className="hero-stat-box">
                <span>{t('hero_stat_langs')}</span>
                <strong>5</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reveal>
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2>{t('sections_title')}</h2>
                <p>{t('sections_subtitle')}</p>
              </div>
            </div>
            <div className="category-grid">
              {sections.map((s) => {
                const Icon = s.icon;
                return (
                  <Link key={s.to} to={s.to} className="category-card">
                    <div className="icon-pill" style={{ background: s.bg, color: s.color }}>
                      <Icon size={22} />
                    </div>
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>

      {matches.length > 0 && (
        <Reveal delay={80}>
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <h2>{t('smart_match_title')}</h2>
                  <p>{t('smart_match_subtitle')}</p>
                </div>
                <Link to="/lost-found?tab=matches" className="btn btn-outline btn-sm">
                  {t('view_all')} <ArrowRight size={15} />
                </Link>
              </div>
              <div style={{ display: 'grid', gap: 16 }}>
                {matches.slice(0, 2).map((m) => (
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
                      <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{t('match_found')}</div>
                      <strong>{m.probability}%</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {t('match_probability', { percent: m.probability })}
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
                ))}
              </div>
            </div>
          </section>
        </Reveal>
      )}

      <Reveal delay={120}>
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2>{t('featured_title')}</h2>
                <p>{t('featured_subtitle')}</p>
              </div>
              <Link to="/browse" className="btn btn-outline btn-sm">
                {t('view_all')} <ArrowRight size={15} />
              </Link>
            </div>
            {loading ? (
              <SkeletonGrid count={6} />
            ) : (
              <div className="items-grid">
                {items.slice(0, 9).map((item, idx) => (
                  <ItemCard key={item.id} item={item} index={idx} onToggleFavorite={handleToggleFavorite} />
                ))}
              </div>
            )}
          </div>
        </section>
      </Reveal>
    </main>
  );
}
