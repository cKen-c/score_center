import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LEAGUES } from '../../utils/leagues';
import s from './Navbar.module.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [openLeague, setOpenLeague] = useState(null);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleLeague = (code) => {
    setOpenLeague(prev => (prev === code ? null : code));
  };

  const closeDropdown = useCallback(() => setOpenLeague(null), []);

  // Close dropdown on outside click
  const handleMouseLeave = () => {
    setOpenLeague(null);
  };

  return (
    <nav className={s.navbar}>
      <div className={s['navbar-container']}>
        <Link to="/" className={s['navbar-brand']}>
          <span className={s['brand-icon']}>SC</span>
          <span className={s['brand-text']}>ScoreCenter</span>
        </Link>

        <div className={s['navbar-links']}>
          <Link to="/" className={s['nav-link']}>Accueil</Link>

          {user && LEAGUES.map(league => (
            <div
              key={league.code}
              className={s['nav-dropdown']}
              onMouseEnter={() => setOpenLeague(league.code)}
              onMouseLeave={handleMouseLeave}
            >
              <button
                className={`${s['nav-link']} ${s['nav-link-btn']}${openLeague === league.code ? ` ${s.active}` : ''}`}
                onClick={() => navigate(`/football/${league.code}`)}
              >
                {league.name}
                <span className={s['nav-chevron']}>&#9662;</span>
              </button>

              <div className={`${s['nav-dropdown-menu']}${openLeague === league.code ? ` ${s.open}` : ''}`}>
                <Link to={`/football/${league.code}?tab=matches`} className={s['dropdown-item']} onClick={closeDropdown}>
                  Matchs
                </Link>
                <Link to={`/football/${league.code}?tab=standings`} className={s['dropdown-item']} onClick={closeDropdown}>
                  Classement
                </Link>
                <Link to={`/football/${league.code}?tab=scorers`} className={s['dropdown-item']} onClick={closeDropdown}>
                  Buteurs
                </Link>
              </div>
            </div>
          ))}

          {user && (
            <Link to="/favorites" className={`${s['nav-link']} ${s['nav-favorites']}`}>★ Favoris</Link>
          )}

          {user ? (
            <div className={s['nav-user']}>
              <Link to="/profile" className={`${s['nav-link']} ${s['nav-username']}`}>{user.username}</Link>
              {isAdmin && <Link to="/admin" className={`${s['nav-link']} ${s['nav-admin']}`}>Admin</Link>}
              <button onClick={handleLogout} className={s['btn-logout']}>Déconnexion</button>
            </div>
          ) : (
            <div className={s['nav-auth']}>
              <Link to="/login" className={s['btn-login']}>Connexion</Link>
              <Link to="/register" className={s['btn-register']}>Inscription</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
