import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ImagePlus, Save, Sparkles } from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';

const ITEM_CATEGORIES = [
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

export default function AddItemPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'electronics',
    type: 'share',
    condition: 'good',
    color: 'black',
    location: user?.location || '',
    price: 0,
    description: '',
    imageUrl: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (isEdit) {
      api.get(`/items/${id}`).then((res) => {
        const it = res.data.item;
        setForm({
          title: it.title || '',
          category: it.category || 'electronics',
          type: it.type || 'share',
          condition: it.condition || 'good',
          color: it.color || 'black',
          location: it.location || '',
          price: it.price || 0,
          description: it.description || '',
          imageUrl: it.images?.[0] || '',
        });
      });
    }
  }, [id, isEdit, navigate, user]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!form.title.trim() || !form.description.trim()) {
      setError(t('validation_required'));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        category: form.category,
        type: form.type,
        condition: form.condition,
        color: form.color,
        location: form.location,
        price: form.type === 'rent' ? Number(form.price) || 0 : 0,
        description: form.description,
        images: form.imageUrl ? [form.imageUrl] : [],
      };
      if (isEdit) {
        await api.put(`/items/${id}`, payload);
        navigate(`/items/${id}`);
      } else {
        const res = await api.post('/items', payload);
        setMessage(t('item_saved'));
        navigate(`/items/${res.data.item.id}`);
      }
    } catch (_err) {
      setError(t('auth_error'));
    } finally {
      setSaving(false);
    }
  };

  const previewItem = {
    id: 'preview',
    title: form.title || t('field_title'),
    category: form.category,
    type: form.type,
    condition: form.condition,
    location: form.location || t('field_location'),
    price: form.type === 'rent' ? Number(form.price) || 0 : 0,
    description: form.description || t('field_description'),
    images: form.imageUrl
      ? [form.imageUrl]
      : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
    isDemo: false,
  };

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2>{isEdit ? t('edit_item_title') : t('add_item_title')}</h2>
            <p>{t('sections_subtitle')}</p>
          </div>
        </div>

        <div className="studio-grid">
          <div className="panel">
            {message && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} /> <span>{message}</span>
              </div>
            )}
            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} /> <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
              <div className="field">
                <label>{t('field_title')}</label>
                <input
                  className="input"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>{t('field_type')}</label>
                  <select
                    className="select"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    {['share', 'swap', 'borrow', 'rent', 'giveaway', 'lost', 'found'].map((k) => (
                      <option key={k} value={k}>
                        {t(`type_${k}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>{t('field_category')}</label>
                  <select
                    className="select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {ITEM_CATEGORIES.map((k) => (
                      <option key={k} value={k}>
                        {t(`cat_${k}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>{t('field_condition')}</label>
                  <select
                    className="select"
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                  >
                    {['new', 'like_new', 'good', 'fair'].map((k) => (
                      <option key={k} value={k}>
                        {t(`cond_${k}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>{t('field_color')}</label>
                  <select
                    className="select"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                  >
                    {['black', 'white', 'blue', 'green', 'red', 'beige', 'gray', 'brown'].map((k) => (
                      <option key={k} value={k}>
                        {t(`color_${k}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>{t('field_location')}</label>
                  <input
                    className="input"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>

                {form.type === 'rent' && (
                  <div className="field">
                    <label>{t('field_price')}</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div className="field">
                <label>{t('field_photos')}</label>
                <input
                  className="input"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                />
                <label className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start', marginTop: 6 }}>
                  <ImagePlus size={15} /> {t('field_upload_photo')}
                  <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
                </label>
              </div>

              <div className="field">
                <label>{t('field_description')}</label>
                <textarea
                  className="textarea"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving ? <span className="spinner" /> : <Save size={17} />}
                {isEdit ? t('save_btn') : t('submit_item')}
              </button>
            </form>
          </div>

          <div style={{ position: 'sticky', top: 96 }}>
            <div className="panel" style={{ padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontWeight: 700, fontSize: '0.92rem' }}>
                <Sparkles size={16} color="var(--primary)" /> {t('live_preview')}
              </div>
              <ItemCard item={previewItem} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
