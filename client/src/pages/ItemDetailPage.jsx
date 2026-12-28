import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Flag,
  Heart,
  MapPin,
  Maximize2,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';

export default function ItemDetailPage() {
  const { id } = useParams();
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [reportText, setReportText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    api
      .get(`/items/${id}`)
      .then((res) => {
        setItem(res.data.item);
        setMatches(res.data.matches || []);
      })
      .catch(() => navigate('/browse'));
  }, [id, navigate]);

  if (!item) {
    return (
      <main className="section">
        <div className="container">
          <div className="skeleton" style={{ height: 420, borderRadius: 20 }} />
        </div>
      </main>
    );
  }

  const canManage = user && (user.id === item.ownerId || user.role === 'admin');

  const toggleFavorite = async () => {
    if (!user) return navigate('/login');
    const res = await api.post(`/favorites/${item.id}`);
    setItem((prev) => ({ ...prev, isFavorite: res.data.isFavorite }));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!messageText.trim()) return;
    setSending(true);
    try {
      await api.post('/messages', {
        toId: item.ownerId,
        itemId: item.id,
        text: messageText,
      });
      setMessageText('');
      setStatusMsg(t('message_sent'));
    } finally {
      setSending(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!reportText.trim()) return;
    setSending(true);
    try {
      await api.post('/reports', { itemId: item.id, reason: reportText });
      setReportText('');
      setShowReportModal(false);
      setStatusMsg(t('report_sent'));
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    setSending(true);
    try {
      await api.delete(`/items/${item.id}`);
      navigate('/browse');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="section">
      <div className="container">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> {t('back_btn')}
        </button>

        {statusMsg && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} /> <span>{statusMsg}</span>
          </div>
        )}

        <div className="detail-grid">
          <div>
            <div style={{ position: 'relative' }}>
              <img className="detail-image" src={item.images?.[0]} alt={item.title} />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ position: 'absolute', bottom: 14, insetInlineEnd: 14 }}
                onClick={() => setShowImageModal(true)}
              >
                <Maximize2 size={15} />
              </button>
            </div>

            {matches.length > 0 && (
              <div className="panel" style={{ marginTop: 22, background: 'var(--primary-soft)' }}>
                <h3 style={{ margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={19} color="var(--primary)" /> {t('match_found')}
                </h3>
                <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {t('match_similar_found')} {t('match_contact_author')}
                </p>
                <div style={{ display: 'grid', gap: 10 }}>
                  {matches.map((m) => (
                    <Link key={m.item.id} to={`/items/${m.item.id}`} className="match-mini">
                      <img src={m.item.images?.[0]} alt={m.item.title} />
                      <div style={{ flex: 1 }}>
                        <h4>{m.item.title}</h4>
                        <p>{m.item.location}</p>
                        <div>
                          {m.reasons.map((r) => (
                            <span key={r} className="reason-chip">
                              {t(`match_reason_${r}`)}
                            </span>
                          ))}
                        </div>
                      </div>
                      <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>
                        {m.probability}%
                      </strong>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge">{t(`type_${item.type}`)}</span>
                <span className={`origin-badge ${item.isDemo ? 'demo' : 'community'}`}>
                  {item.isDemo ? t('origin_demo') : t('origin_community')}
                </span>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={toggleFavorite}>
                <Heart
                  size={16}
                  fill={item.isFavorite ? 'var(--danger)' : 'none'}
                  color={item.isFavorite ? 'var(--danger)' : 'currentColor'}
                />
                {t('nav_favorites')}
              </button>
            </div>

            <h1 style={{ margin: '16px 0 8px', fontSize: '1.8rem', lineHeight: 1.25 }}>{item.title}</h1>

            <div className="price-tag" style={{ fontSize: '1.3rem', marginBottom: 18 }}>
              {item.type === 'rent' && item.price > 0
                ? `${item.price} ₾ / ${t('per_day')}`
                : t('free_label')}
            </div>

            <div className="specs-grid">
              <div className="spec-box">
                <span>{t('filter_category')}</span>
                <strong>{t(`cat_${item.category}`)}</strong>
              </div>
              <div className="spec-box">
                <span>{t('filter_condition')}</span>
                <strong>{t(`cond_${item.condition}`)}</strong>
              </div>
              {item.color && (
                <div className="spec-box">
                  <span>{t('field_color')}</span>
                  <strong>{t(`color_${item.color}`)}</strong>
                </div>
              )}
              {item.location && (
                <div className="spec-box">
                  <span>{t('filter_location')}</span>
                  <strong><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {item.location}</strong>
                </div>
              )}
            </div>

            <p style={{ lineHeight: 1.72, color: 'var(--text-secondary)', marginBottom: 22 }}>
              {item.description}
            </p>

            {item.owner && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--surface-soft)', borderRadius: 14, marginBottom: 20 }}>
                <Avatar src={item.owner.avatar} alt={item.owner.name} size="sm" />
                <div>
                  <div style={{ fontWeight: 700 }}>{item.owner.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.owner.location}</div>
                </div>
              </div>
            )}

            {canManage ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <Link to={`/edit/${item.id}`} className="btn btn-outline" style={{ flex: 1 }}>
                  <Edit3 size={16} /> {t('edit_btn')}
                </Link>
                <button type="button" className="btn btn-danger" onClick={() => setShowDeleteModal(true)}>
                  <Trash2 size={16} /> {t('delete_btn')}
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleSendMessage} style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
                  <label style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t('contact_owner')}</label>
                  <textarea
                    className="textarea"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={user ? t('message_placeholder') : t('login_to_contact')}
                  />
                  <button type="submit" className="btn btn-primary" disabled={sending}>
                    {sending ? <span className="spinner" /> : <Send size={16} />}
                    {t('send_message')}
                  </button>
                </form>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => (user ? setShowReportModal(true) : navigate('/login'))}
                >
                  <Flag size={15} /> {t('report_item')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <Modal open={showImageModal} onClose={() => setShowImageModal(false)} title={item.title} maxWidth={820}>
        <img
          src={item.images?.[0]}
          alt={item.title}
          style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 14 }}
        />
      </Modal>

      <Modal open={showReportModal} onClose={() => setShowReportModal(false)} title={t('report_item')}>
        <form onSubmit={handleReport} style={{ display: 'grid', gap: 14 }}>
          <textarea
            className="textarea"
            required
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder={t('report_placeholder')}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setShowReportModal(false)}>
              {t('cancel_btn')}
            </button>
            <button type="submit" className="btn btn-danger" disabled={sending}>
              {sending ? <span className="spinner" /> : <Flag size={15} />}
              {t('report_item')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title={t('confirm_delete_title')}>
        <p style={{ margin: '0 0 18px', color: 'var(--text-muted)' }}>{t('confirm_delete_desc')}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline" onClick={() => setShowDeleteModal(false)}>
            {t('cancel_btn')}
          </button>
          <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={sending}>
            {sending ? <span className="spinner" /> : <Trash2 size={15} />}
            {t('delete_btn')}
          </button>
        </div>
      </Modal>
    </main>
  );
}
