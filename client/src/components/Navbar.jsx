import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Moon,
  PlusCircle,
  Search,
  Shield,
  Sun,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { t, lang, setLang, languages } = useI18n();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" onClick={close} aria-label="LOOPLY">
          <Logo />
        </Link>

        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className="nav-icon-btn"
            data-tooltip={t('nav_home')}
            aria-label={t('nav_home')}
            onClick={close}
          >
            <Home size={20} strokeWidth={1.9} />
          </NavLink>

          <NavLink
            to="/browse"
            className="nav-icon-btn"
            data-tooltip={t('nav_browse')}
            aria-label={t('nav_browse')}
            onClick={close}
          >
            <Search size={20} strokeWidth={1.9} />
          </NavLink>

          <NavLink
            to="/lost-found"
            className="nav-icon-btn"
            data-tooltip={t('nav_lost_found')}
            aria-label={t('nav_lost_found')}
            onClick={close}
          >
            <MapPin size={20} strokeWidth={1.9} />
          </NavLink>

          <NavLink
            to="/add"
            className="nav-icon-btn"
            data-tooltip={t('nav_add_item')}
            aria-label={t('nav_add_item')}
            onClick={close}
          >
            <PlusCircle size={20} strokeWidth={1.9} />
          </NavLink>

          <NavLink
            to="/favorites"
            className="nav-icon-btn"
            data-tooltip={t('nav_favorites')}
            aria-label={t('nav_favorites')}
            onClick={close}
          >
            <Heart size={20} strokeWidth={1.9} />
          </NavLink>

          {user && (
            <NavLink
              to="/profile"
              className="nav-icon-btn"
              data-tooltip={t('nav_profile')}
              aria-label={t('nav_profile')}
              onClick={close}
            >
              <User size={20} strokeWidth={1.9} />
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className="nav-icon-btn"
              data-tooltip={t('nav_admin')}
              aria-label={t('nav_admin')}
              onClick={close}
            >
              <Shield size={20} strokeWidth={1.9} />
            </NavLink>
          )}

          <span className="nav-divider" aria-hidden="true" />

          {!user ? (
            <>
              <NavLink
                to="/login"
                className="nav-icon-btn"
                data-tooltip={t('nav_login')}
                aria-label={t('nav_login')}
                onClick={close}
              >
                <LogIn size={20} strokeWidth={1.9} />
              </NavLink>
              <NavLink
                to="/register"
                className="nav-icon-btn nav-icon-accent"
                data-tooltip={t('nav_register')}
                aria-label={t('nav_register')}
                onClick={close}
              >
                <UserPlus size={20} strokeWidth={1.9} />
              </NavLink>
            </>
          ) : (
            <button
              type="button"
              className="nav-icon-btn"
              data-tooltip={t('nav_logout')}
              aria-label={t('nav_logout')}
              onClick={handleLogout}
            >
              <LogOut size={20} strokeWidth={1.9} />
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            data-tooltip={theme === 'dark' ? t('theme_light') : t('theme_dark')}
            aria-label={theme === 'dark' ? t('theme_light') : t('theme_dark')}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <select
            className="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            aria-label="Language"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.short} · {l.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
