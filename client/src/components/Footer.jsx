import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useI18n } from '../i18n/I18nContext';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p style={{ margin: '12px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem', maxWidth: 340, lineHeight: 1.6 }}>
              {t('footer_tagline')}
            </p>
          </div>

          <div className="footer-links">
            <strong style={{ color: 'var(--text)', marginBottom: 4 }}>{t('sections_title')}</strong>
            <Link to="/browse?type=share">{t('sec_share')}</Link>
            <Link to="/browse?type=swap">{t('sec_swap')}</Link>
            <Link to="/browse?type=borrow">{t('sec_borrow')}</Link>
            <Link to="/browse?type=rent">{t('sec_rent')}</Link>
            <Link to="/browse?type=giveaway">{t('sec_giveaway')}</Link>
          </div>

          <div className="footer-links">
            <strong style={{ color: 'var(--text)', marginBottom: 4 }}>{t('nav_lost_found')}</strong>
            <Link to="/lost-found?tab=matches">{t('sec_matches')}</Link>
            <Link to="/lost-found?tab=lost">{t('sec_lost')}</Link>
            <Link to="/lost-found?tab=found">{t('sec_found')}</Link>
            <Link to="/add">{t('nav_add_item')}</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t('footer_rights')}</span>
          <span>LOOPLY · 5 Languages · Dark & Light</span>
        </div>
      </div>
    </footer>
  );
}
