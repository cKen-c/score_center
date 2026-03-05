import { STATUS_LABELS, normalizeMatch } from '../../utils/matchConstants';
import s from './MatchCard.module.css';

export default function MatchCard({ match, onClick }) {
  const { homeName, awayName, homeScore, awayScore, homeCrest, awayCrest, matchDate, isLive, isFinished } = normalizeMatch(match);

  return (
    <div className={`${s['match-card']} ${isLive ? s['match-live'] : ''}`} onClick={onClick}>
      <div className={s['match-status']}>
        <span className={`${s['status-badge']} ${isLive ? s.live : isFinished ? s.finished : ''}`}>
          {STATUS_LABELS[match.status] || match.status}
        </span>
        {match.matchday && <span className={s.matchday}>J{match.matchday}</span>}
      </div>

      <div className={s['match-teams']}>
        <div className={`${s.team} ${s.home}`}>
          <span className={s['team-name']}>{homeName}</span>
          {homeCrest && <img src={homeCrest} alt="" className={s['team-crest']} />}
        </div>

        <div className={s['match-center']}>
          {(isLive || isFinished) ? (
            <span className={`${s.score} ${isLive ? s['score-live'] : ''}`}>
              {homeScore ?? '-'} - {awayScore ?? '-'}
            </span>
          ) : (
            <span className={s['match-time']}>
              {matchDate ? matchDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—'}
            </span>
          )}
          {matchDate && !isLive && !isFinished && (
            <span className={s['match-date']}>
              {matchDate.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
          )}
        </div>

        <div className={`${s.team} ${s.away}`}>
          {awayCrest && <img src={awayCrest} alt="" className={s['team-crest']} />}
          <span className={s['team-name']}>{awayName}</span>
        </div>
      </div>
    </div>
  );
}
