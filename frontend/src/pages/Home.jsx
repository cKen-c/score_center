import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import LeaguePreview from '../components/previews/LeaguePreview';
import s from './Home.module.css';


export default function Home() {
  const { user } = useAuth();
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchLeagues() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/leagues');
        if (!res.ok) throw new Error('Erreur API');
        const data = await res.json();
        setLeagues(data);
      } catch (e) {
        setError('Impossible de charger les ligues');
      } finally {
        setLoading(false);
      }
    }
    fetchLeagues();
  }, []);

  return (
    <div className={s.home}>
      <section className={s.hero}>
        <div className={s['hero-content']}>
          <h1 className={s['hero-title']}>
            <span className={s.highlight}>ScoreCenter</span>
          </h1>
          <p className={s['hero-subtitle']}>
            Football<br />
            Scores, classements et statistiques en temps réel.
          </p>

          {!user && (
            <div className={s['hero-actions']}>
              <Link to="/register" className={`${s.btn} ${s['btn-primary']} ${s['btn-lg']}`}>
                Créer un compte
              </Link>
              <Link to="/login" className={`${s.btn} ${s['btn-secondary']} ${s['btn-lg']}`}>
                Se connecter
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Sport previews — logged-in users */}
      {user && (
        <section className={s['home-previews']}>
          {loading && <div>Chargement des ligues...</div>}
          {error && <div style={{ color: 'red' }}>{error}</div>}
          {!loading && !error && leagues.map((l) => (
            <div key={l.code} className={s['home-sport-section']}>
              <div className={s['hss-header']}>
                <div>
                  <h2 className={s['hss-title']}>{l.name}</h2>
                  <p className={s['hss-subtitle']}>{l.country}</p>
                </div>
                <Link to={`/football/${l.code}`} className={s['hss-link']}>
                  Voir plus <ArrowRight size={14} strokeWidth={2} />
                </Link>
              </div>
              <LeaguePreview code={l.code} />
            </div>
          ))}
        </section>
      )}

      {/* Features for non-logged users */}
      {!user && (
        <section className={s.features}>
          <h2 className={s['section-title']}>Pourquoi ScoreCenter ?</h2>
          <div className={s['features-grid']}>
            <div className={s['feature-card']}>
              <h3>Football mondial</h3>
              <p>Premier League, LaLiga et Ligue 1.</p>
            </div>
            <div className={s['feature-card']}>
              <h3>Live & Résultats</h3>
              <p>Suivi des matchs en cours, résultats récents et calendrier.</p>
            </div>
            <div className={s['feature-card']}>
              <h3>Classements & Stats</h3>
              <p>Classements, buteurs, passeurs, compositions et statistiques détaillées.</p>
            </div>
            <div className={s['feature-card']}>
              <h3>Favoris & Communauté</h3>
              <p>Équipes favorites, commentaires, likes et interactions entre utilisateurs.</p>
            </div>
          </div>
        </section>
      )}

      {!user && (
        <section className={s.cta}>
          <h2>Prêt à suivre vos matchs ?</h2>
          <p>Créez un compte gratuitement pour accéder à tous les résultats et scores.</p>
          <Link to="/register" className={`${s.btn} ${s['btn-primary']} ${s['btn-lg']}`}>
            S'inscrire maintenant
          </Link>
        </section>
      )}
    </div>
  );
}
