import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Edit3, Heart, ImagePlus, MessageSquare, Package, PlusCircle, Save, Send, Settings, Trash2 } from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';

export default function ProfilePage() {
  const { t } = useI18n();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('items');
  const [myItems, setMyItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState(user?.location || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setName(user.name || '');
    setLocation(user.location || '');
    setAvatar(user.avatar || '');
    api.get('/items', { params: { mine: 'true' } }).then((res) => setMyItems(res.data.items || []));
    api.get('/favorites').then((res) => setFavorites(res.data.items || []));
    api.get('/messages').then((res) => setMessages(res.data.messages || []));
  }, [user, navigate]);

  if (!user) return null;

  const deleteItem = async (id) => {
    await api.delete(`/items/${id}`);
    setMyItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/me', { name, location, avatar });
      updateUser(res.data.user);
      setNotice(t('profile_updated'));
    } finally {
      setSaving(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    const toId = replyTarget.fromId === user.id ? replyTarget.toId : replyTarget.fromId;
    await api.post('/messages', {
      toId,
      itemId: replyTarget.itemId,
      text: replyText,
    });
    setReplyText('');
    setReplyTarget(null);
    const res = await api.get('/messages');
    setMessages(res.data.messages || []);
  };

  return (
    <main className="section">
      <div className="container">
        <div
          className="panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 18,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Avatar src={user.avatar} alt={user.name} size="lg" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0 }}>{user.name}</h2>
                <span className="badge">{user.role === 'admin' ? t('role_admin') : t('role_user')}</span>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: 4 }}>
                {user.email} · {user.location}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline" onClick={() => setTab('settings')}>
              <Edit3 size={16} /> {t('tab_settings')}
            </button>
            <Link to="/add" className="btn btn-primary">
              <PlusCircle size={17} /> {t('nav_add_item')}
            </Link>
          </div>
        </div>

        <div className="tabs">
          <button type="button" className={`tab-btn ${tab === 'items' ? 'active' : ''}`} onClick={() => setTab('items')}>
            <Package size={15} /> {t('tab_my_items')} ({myItems.length})
          </button>
          <button type="button" className={`tab-btn ${tab === 'favorites' ? 'active' : ''}`} onClick={() => setTab('favorites')}>
            <Heart size={15} /> {t('tab_favorites')} ({favorites.length})
          </button>
          <button type="button" className={`tab-btn ${tab === 'messages' ? 'active' : ''}`} onClick={() => setTab('messages')}>
            <MessageSquare size={15} /> {t('tab_messages')} ({messages.length})
          </button>
          <button type="button" className={`tab-btn ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
            <Settings size={15} /> {t('tab_settings')}
          </button>
        </div>

        {tab === 'items' && (
          myItems.length === 0 ? (
            <div className="panel" style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 48 }}>
              {t('no_my_items')}
            </div>
          ) : (
            <div className="items-grid">
              {myItems.map((item, idx) => (
                <div key={item.id} style={{ display: 'grid', gap: 10 }}>
                  <ItemCard item={item} index={idx} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/edit/${item.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                      <Edit3 size={14} /> {t('edit_btn')}
                    </Link>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteItem(item.id)}>
                      <Trash2 size={14} /> {t('delete_btn')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'favorites' && (
          favorites.length === 0 ? (
            <div className="panel" style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 48 }}>
              {t('no_favorites')}
            </div>
          ) : (
            <div className="items-grid">
              {favorites.map((item, idx) => (
                <ItemCard key={item.id} item={item} index={idx} />
              ))}
            </div>
          )
        )}

        {tab === 'messages' && (
          <div className="panel" style={{ display: 'grid', gap: 12 }}>
            {messages.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 28 }}>{t('no_messages')}</div>
            ) : (
              messages.map((m) => (
                <div key={m.id} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>
                      {m.from?.name || ''} → {m.to?.name || ''} {m.item ? `· ${m.item.title}` : ''}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{m.text}</div>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReplyTarget(m)}>
                    <Send size={14} /> {t('reply_btn')}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="panel" style={{ maxWidth: 540 }}>
            {notice && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} /> <span>{notice}</span>
              </div>
            )}
            <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 16 }}>
              <div className="field">
                <label>{t('field_avatar')}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <Avatar src={avatar} alt={name} size="lg" />
                  <label className="btn btn-outline btn-sm">
                    <ImagePlus size={15} /> {t('field_upload_photo')}
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} hidden />
                  </label>
                  {avatar && (
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setAvatar('')}>
                      <Trash2 size={14} /> {t('remove_photo')}
                    </button>
                  )}
                </div>
              </div>
              <div className="field">
                <label>{t('field_photo_url')}</label>
                <input
                  className="input"
                  value={avatar.startsWith('data:') ? '' : avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="field">
                <label>{t('field_name')}</label>
                <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>{t('field_location')}</label>
                <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : <Save size={16} />}
                {t('save_btn')}
              </button>
            </form>
          </div>
        )}
      </div>

      <Modal open={Boolean(replyTarget)} onClose={() => setReplyTarget(null)} title={t('reply_btn')}>
        <form onSubmit={handleSendReply} style={{ display: 'grid', gap: 14 }}>
          <textarea
            className="textarea"
            required
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={t('message_placeholder')}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setReplyTarget(null)}>
              {t('cancel_btn')}
            </button>
            <button type="submit" className="btn btn-primary">
              <Send size={15} /> {t('send_message')}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
