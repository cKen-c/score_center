import { Link } from 'react-router-dom';
import { LEAGUES } from '../utils/leagues';
import s from './Football.module.css';

export default function Football() {
  return (
    <div className={s['football-page']}>
      <h1>Football</h1>
      <p className={s.subtitle}>Choisissez une compétition</p>

      <div className={s['leagues-grid']}>
        {LEAGUES.map(league => (
          <Link key={league.code} to={`/football/${league.code}`} className={s['league-card']}>
            <span className={s['league-flag']}>{league.flag}</span>
            <div className={s['league-info']}>
              <h3>{league.name}</h3>
              <p>{league.country}</p>
            </div>
            <div className={s['league-actions']}>
              <span>Matchs</span>
              <span>Classement</span>
              <span>Buteurs</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
