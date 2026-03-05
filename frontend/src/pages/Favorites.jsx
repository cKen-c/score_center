import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { favoritesApi, footballApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { STATUS_LABELS_SHORT, normalizeMatch } from '../utils/matchConstants';
import Loader from '../components/common/Loader';
import s from './Favorites.module.css';
import lp from '../components/previews/LeaguePreview.module.css';

/* ── Carte d'une équipe favorite ── */
function FavoriteCard({ team, isActive, onSelect, onRemove }) {
  return (
    <div
      className={`${s['favorite-card']} ${isActive ? s.active : ''}`}
      onClick={() => onSelect(team)}
    >
      <button
        className={s['favorite-remove']}
        title="Retirer des favoris"
        onClick={(e) => { e.stopPropagation(); onRemove(team); }}
      >
        ★
      </button>
      {team.teamCrest && <img src={team.teamCrest} alt="" className={s['favorite-crest']} />}
      <span className={s['favorite-name']}>{team.teamTla || team.teamName}</span>
    </div>
  );
}

/* ── Ligne de match (même style que LeaguePreview) ── */
function MatchRow({ match }) {
  const { homeName, awayName, homeScore, awayScore, homeCrest, awayCrest, matchDate, isLive, isFinished } = normalizeMatch(match);

  return (
    <Link to={`/match/${match.id}`} className={`${lp['lp-row']}${isLive ? ` ${lp['lp-live']}` : ''}`}>
      <div className={`${lp['lp-team']} ${lp['lp-home']}`}>
        <span className={lp['lp-name']}>{homeName}</span>
        {homeCrest && <img src={homeCrest} alt="" className={lp['lp-crest']} />}
      </div>
      <div className={lp['lp-center']}>
        {(isLive || isFinished) ? (
          <span className={`${lp['lp-score']}${isLive ? ` ${lp.live}` : ''}`}>
            {homeScore ?? '-'} – {awayScore ?? '-'}
          </span>
        ) : (
          <span className={lp['lp-time']}>
            {matchDate ? matchDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—'}
          </span>
        )}
        <span className={`${lp['lp-status']}${isLive ? ` ${lp.live}` : isFinished ? ` ${lp.fin}` : ''}`}>
          {isLive && <span className={lp['lp-dot']} />}
          {matchDate && !isLive
            ? matchDate.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
            : (STATUS_LABELS_SHORT[match.status] || match.status)}
        </span>
      </div>
      <div className={`${lp['lp-team']} ${lp['lp-away']}`}>
        {awayCrest && <img src={awayCrest} alt="" className={lp['lp-crest']} />}
        <span className={lp['lp-name']}>{awayName}</span>
      </div>
    </Link>
  );
}

/* ── Page Favoris ── */
export default function Favorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchesLoading, setMatchesLoading] = useState(false);

  useEffect(() => {
    favoritesApi.list()
      .then((res) => setFavorites(res.data))
      .catch((err) => console.error('Erreur favoris:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (team) => {
    try {
      await favoritesApi.toggle({ teamApiId: team.teamApiId, teamName: team.teamName });
      setFavorites(prev => prev.filter(f => f.teamApiId !== team.teamApiId));
      if (selectedTeam?.teamApiId === team.teamApiId) {
        setSelectedTeam(null);
        setMatches([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectTeam = async (team) => {
    if (selectedTeam?.teamApiId === team.teamApiId) {
      setSelectedTeam(null);
      setMatches([]);
      return;
    }
    setSelectedTeam(team);
    setMatchesLoading(true);
    try {
      const res = await footballApi.getTeamMatches(team.teamApiId, { limit: 15 });
      setMatches(res.data.matches || []);
    } catch (err) {
      console.error('Erreur matchs:', err);
      setMatches([]);
    } finally {
      setMatchesLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={s['favorites-page']}>
      <button className="back-btn" onClick={() => navigate(-1)}>← Retour</button>
      <h1 className={s['favorites-title']}>★ Mes équipes favorites</h1>

      {favorites.length === 0 ? (
        <div className={s['favorites-empty']}>
          <p>Aucune équipe favorite pour le moment.</p>
          <p className={s['favorites-hint']}>
            Ajoutez des équipes en cliquant sur l'étoile ☆ dans le classement ou sur la page d'un match.
          </p>
        </div>
      ) : (
        <div className={s['favorites-grid']}>
          {favorites.map(team => (
            <FavoriteCard
              key={team.teamApiId}
              team={team}
              isActive={selectedTeam?.teamApiId === team.teamApiId}
              onSelect={handleSelectTeam}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}

      {selectedTeam && (
        <div className={s['favorites-matches']}>
          <h2 className={s['favorites-matches-title']}>Calendrier — {selectedTeam.teamName}</h2>
          {matchesLoading ? (
            <Loader />
          ) : matches.length === 0 ? (
            <p className={s['no-matches']}>Aucun match trouvé.</p>
          ) : (
            <div className={s['fav-match-list']}>
              {matches.map(m => <MatchRow key={m.id} match={m} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
