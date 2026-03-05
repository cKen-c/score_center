import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { footballApi } from '../api';
import { LEAGUE_NAMES } from '../utils/leagues';
import useFavorites from '../hooks/useFavorites';
import MatchCard from '../components/match/MatchCard';
import Loader from '../components/common/Loader';
import s from './LeagueDetail.module.css';

export default function LeagueDetail() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'matches';
  const [tab, setTab] = useState(initialTab);
  const [matches, setMatches] = useState([]);
  const [standings, setStandings] = useState([]);
  const [scorers, setScorers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchday, setMatchday] = useState(null);
  const [maxMatchday, setMaxMatchday] = useState(38);
  const [error, setError] = useState(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  // Sync tab with URL query param when navigating from navbar
  useEffect(() => {
    const urlTab = searchParams.get('tab');
    if (urlTab && ['matches', 'standings', 'scorers'].includes(urlTab)) {
      setTab(urlTab);
    }
  }, [searchParams]);

  // Charger la journée en cours au montage
  useEffect(() => {
    const fetchCurrentMatchday = async () => {
      try {
        const res = await footballApi.getCompetition(code);
        const current = res.data.currentSeason?.currentMatchday || 1;
        setMatchday(current);
        // Estimer le nombre max de journées
        const totalTeams = res.data.currentSeason?.stages?.[0]?.numberOfTeams;
        if (totalTeams) setMaxMatchday((totalTeams - 1) * 2);
      } catch {
        setMatchday(1);
      }
    };
    fetchCurrentMatchday();
  }, [code]);

  useEffect(() => {
    if (matchday !== null) fetchData();
  }, [code, tab, matchday]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === 'matches') {
        const res = await footballApi.getMatches(code, { matchday });
        setMatches(res.data.matches || []);
      } else if (tab === 'standings') {
        const res = await footballApi.getStandings(code);
        setStandings(res.data.standings?.[0]?.table || []);
      } else if (tab === 'scorers') {
        const res = await footballApi.getScorers(code, { limit: 20 });
        setScorers(res.data.scorers || []);
      }
    } catch (err) {
      setError('Erreur lors du chargement des données.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const goToMatchday = (delta) => {
    setMatchday(prev => Math.max(1, Math.min(maxMatchday, prev + delta)));
  };

  return (
    <div className={s['league-detail']}>
      <div className={s['league-header']}>
        <button className="back-btn" onClick={() => navigate('/football')}>← Retour</button>
        <h1>{LEAGUE_NAMES[code] || code}</h1>
      </div>

      <div className={s.tabs}>
        <button className={`${s.tab} ${tab === 'matches' ? s.active : ''}`} onClick={() => setTab('matches')}>
          Matchs
        </button>
        <button className={`${s.tab} ${tab === 'standings' ? s.active : ''}`} onClick={() => setTab('standings')}>
          Classement
        </button>
        <button className={`${s.tab} ${tab === 'scorers' ? s.active : ''}`} onClick={() => setTab('scorers')}>
          Buteurs
        </button>
      </div>

      {loading && <Loader />}
      {error && <div className={s['error-message']}>{error}</div>}

      {!loading && !error && tab === 'matches' && (
        <div>
          <div className={s['matchday-nav']}>
            <button
              className={s['matchday-arrow']}
              onClick={() => goToMatchday(-1)}
              disabled={matchday <= 1}
              aria-label="Journée précédente"
            >‹</button>
            <span className={s['matchday-current']}>Journée {matchday}</span>
            <button
              className={s['matchday-arrow']}
              onClick={() => goToMatchday(1)}
              disabled={matchday >= maxMatchday}
              aria-label="Journée suivante"
            >›</button>
          </div>
          {matches.length === 0 && <p className={s.empty}>Aucun match trouvé.</p>}
          {matches.length > 0 && (() => {
            // Regrouper les matchs par jour
            const grouped = matches.reduce((acc, m) => {
              const dateKey = m.utcDate
                ? new Date(m.utcDate).toLocaleDateString('fr-FR', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                  })
                : 'Date inconnue';
              if (!acc[dateKey]) acc[dateKey] = [];
              acc[dateKey].push(m);
              return acc;
            }, {});

            return Object.entries(grouped).map(([date, dayMatches]) => (
              <div key={date} className={s['match-day-group']}>
                <div className={s['match-day-header']}>
                  <span className={s['match-day-label']}>{date}</span>
                  <span className={s['match-day-count']}>{dayMatches.length} match{dayMatches.length > 1 ? 's' : ''}</span>
                </div>
                <div className={s['matches-grid']}>
                  {dayMatches.map(m => (
                    <MatchCard
                      key={m.id}
                      match={m}
                      onClick={() => navigate(`/match/${m.id}`)}
                    />
                  ))}
                </div>
              </div>
            ));
          })()}
        </div>
      )}

      {!loading && !error && tab === 'standings' && (
        <div className={s['standings-table-container']}>
          <table className={s['standings-table']}>
            <thead>
              <tr>
                <th>#</th>
                <th>Équipe</th>
                <th>Pts</th>
                <th>J</th>
                <th>V</th>
                <th>N</th>
                <th>D</th>
                <th>BP</th>
                <th>BC</th>
                <th>Diff</th>
              </tr>
            </thead>
            <tbody>
              {standings.map(row => (
                <tr key={row.team.id}>
                  <td className={s.pos}>{row.position}</td>
                  <td className={s['team-cell']}>
                    <button
                      className={`star-btn ${isFavorite(row.team.id) ? 'favorited' : ''}`}
                      title={isFavorite(row.team.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                      onClick={() => toggleFavorite(row.team)}
                    >
                      {isFavorite(row.team.id) ? '★' : '☆'}
                    </button>
                    <img src={row.team.crest} alt="" className={s['table-crest']} />
                    <span>{row.team.shortName || row.team.name}</span>
                  </td>
                  <td className={s.pts}>{row.points}</td>
                  <td>{row.playedGames}</td>
                  <td>{row.won}</td>
                  <td>{row.draw}</td>
                  <td>{row.lost}</td>
                  <td>{row.goalsFor}</td>
                  <td>{row.goalsAgainst}</td>
                  <td className={s.diff}>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && tab === 'scorers' && (
        <div className={s['scorers-list']}>
          {scorers.map((sc, i) => (
            <div key={i} className={s['scorer-row']}>
              <span className={s['scorer-rank']}>{i + 1}</span>
              <div className={s['scorer-info']}>
                <span className={s['scorer-name']}>{sc.player?.name}</span>
                <span className={s['scorer-team']}>{sc.team?.name}</span>
              </div>
              <div className={s['scorer-stats']}>
                <span className={s['scorer-goals']}>{sc.goals} buts</span>
                {sc.assists > 0 && <span className={s['scorer-assists']}>{sc.assists} passes</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
