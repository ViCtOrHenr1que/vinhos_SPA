import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useFavorites } from '../context/useFavorites';
import { BAR } from '../data/bar';
import { CloseIcon, GlassIcon, HeartIcon, MenuIcon } from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Início', end: true },
  { to: '/carta', label: 'Carta de vinhos' },
  { to: '/harmonizacao', label: 'Harmonização' },
  { to: '/eventos', label: 'Agenda' },
  { to: '/reservas', label: 'Reservas' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { favorites } = useFavorites();
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label={`${BAR.name}, página inicial`} onClick={close}>
          <span className="brand__mark">
            <GlassIcon size={20} />
          </span>
          <span className="brand__name">{BAR.name}</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="menu-principal"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>

        <nav id="menu-principal" className={`site-nav${open ? ' is-open' : ''}`} aria-label="Principal">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className="site-nav__link" onClick={close}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/favoritos" className="site-nav__link site-nav__fav" onClick={close}>
                <HeartIcon size={18} filled={favorites.length > 0} />
                <span>Favoritos</span>
                {favorites.length > 0 && (
                  <span className="count-badge" aria-label={`${favorites.length} salvos`}>
                    {favorites.length}
                  </span>
                )}
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
