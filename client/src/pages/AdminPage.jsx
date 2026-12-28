import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Flag, Package, Search, ShieldAlert, Trash2, Users, XCircle } from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';

export default function AdminPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('items');
  const [search, setSearch] = useState('');

  const loadOverview = () => {
    api.get('/admin/overview').then((res) => setData(res.data));
  };

  useEffect(() => {
    if (user?.role === 'admin') loadOverview();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <main className="section">
        <div className="container">
          <div className="panel" style={{ textAlign: 'center', color: 'var(--danger)', padding: 48 }}>
            <ShieldAlert size={32} />
            <p>{t('admin_forbidden')}</p>
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="section">
        <div className="container">
          <div className="skeleton" style={{ height: 320, borderRadius: 20 }} />
        </div>
      </main>
    );
  }

  const deleteUser = async (id) => {
    await api.delete(`/admin/users/${id}`);
    loadOverview();
  };

  const toggleRole = async (u) => {
    await api.patch(`/admin/users/${u.id}/role`, {
      role: u.role === 'admin' ? 'user' : 'admin',
    });
    loadOverview();
  };

  const deleteItem = async (id) => {
    await api.delete(`/items/${id}`);
    loadOverview();
  };

  const updateReport = async (id, status) => {
    await api.patch(`/admin/reports/${id}`, { status });
    loadOverview();
  };

  const q = search.trim().toLowerCase();
  const filteredUsers = q
    ? data.users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    : data.users;
  const filteredItems = q
    ? data.items.filter((it) => it.title.toLowerCase().includes(q) || (it.location || '').toLowerCase().includes(q))
    : data.items;

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2>{t('admin_title')}</h2>
            <p>{t('admin_subtitle')}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="origin-badge demo">{t('origin_demo')}: {data.stats.demoItems}</span>
            <span className="origin-badge community">{t('origin_community')}: {data.stats.communityItems}</span>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card"><strong>{data.stats.totalUsers}</strong><span>{t('stat_users')}</span></div>
          <div className="stat-card"><strong>{data.stats.totalItems}</strong><span>{t('stat_items')}</span></div>
          <div className="stat-card"><strong>{data.stats.lostCount}</strong><span>{t('stat_lost')}</span></div>
          <div className="stat-card"><strong>{data.stats.foundCount}</strong><span>{t('stat_found')}</span></div>
          <div className="stat-card"><strong>{data.stats.openReports}</strong><span>{t('stat_reports')}</span></div>
          <div className="stat-card"><strong>{data.stats.smartMatches}</strong><span>{t('stat_matches')}</span></div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 18 }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button type="button" className={`tab-btn ${tab === 'items' ? 'active' : ''}`} onClick={() => setTab('items')}>
              <Package size={15} /> {t('admin_tab_items')} ({data.items.length})
            </button>
            <button type="button" className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
              <Users size={15} /> {t('admin_tab_users')} ({data.users.length})
            </button>
            <button type="button" className={`tab-btn ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
              <Flag size={15} /> {t('admin_tab_reports')} ({data.reports.length})
            </button>
            <button type="button" className={`tab-btn ${tab === 'activity' ? 'active' : ''}`} onClick={() => setTab('activity')}>
              <Activity size={15} /> {t('admin_tab_activity')}
            </button>
          </div>

          {(tab === 'users' || tab === 'items') && (
            <div className="input-wrap" style={{ minWidth: 260 }}>
              <span className="input-icon"><Search size={15} /></span>
              <input
                className="input has-icon"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('search_placeholder')}
              />
            </div>
          )}
        </div>

        <div className="panel table-wrap">
          {tab === 'users' && (
            <table>
              <thead>
                <tr>
                  <th>{t('field_name')}</th>
                  <th>{t('field_email')}</th>
                  <th>{t('filter_location')}</th>
                  <th>{t('role_admin')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar src={u.avatar} alt={u.name} size="sm" />
                      {u.name}
                    </td>
                    <td>{u.email}</td>
                    <td>{u.location}</td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleRole(u)}>
                        {u.role === 'admin' ? t('role_admin') : t('role_user')}
                      </button>
                    </td>
                    <td>
                      {u.id !== user.id && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>
                          <Trash2 size={14} /> {t('delete_btn')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'items' && (
            <table>
              <thead>
                <tr>
                  <th>{t('field_title')}</th>
                  <th>{t('filter_origin')}</th>
                  <th>{t('field_type')}</th>
                  <th>{t('field_category')}</th>
                  <th>{t('field_location')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((it) => (
                  <tr key={it.id}>
                    <td style={{ fontWeight: 600 }}>{it.title}</td>
                    <td>
                      <span className={`origin-badge ${it.isDemo ? 'demo' : 'community'}`}>
                        {it.isDemo ? t('origin_demo') : t('origin_community')}
                      </span>
                    </td>
                    <td><span className="badge">{t(`type_${it.type}`)}</span></td>
                    <td>{t(`cat_${it.category}`)}</td>
                    <td>{it.location}</td>
                    <td>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteItem(it.id)}>
                        <Trash2 size={14} /> {t('delete_btn')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'reports' && (
            <table>
              <thead>
                <tr>
                  <th>{t('field_title')}</th>
                  <th>{t('report_item')}</th>
                  <th>{t('status_open')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.reports.map((r) => (
                  <tr key={r.id}>
                    <td>{r.item?.title || r.itemId}</td>
                    <td>{r.reason}</td>
                    <td><span className={`badge badge-${r.status}`}>{t(`status_${r.status}`)}</span></td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-success btn-sm" onClick={() => updateReport(r.id, 'resolved')}>
                        <CheckCircle2 size={14} /> {t('resolve_btn')}
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => updateReport(r.id, 'dismissed')}>
                        <XCircle size={14} /> {t('dismiss_btn')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'activity' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.activity.map((a) => (
                <div key={a.id} style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 13 }}>
                  <div style={{ fontWeight: 600 }}>{a.text}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    {new Date(a.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
