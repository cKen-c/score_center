import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { footballApi } from '../../api';
import { STATUS_LABELS_SHORT, isLiveStatus, normalizeMatch } from '../../utils/matchConstants';
import Loader from '../common/Loader';
import s from './LeaguePreview.module.css';

function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

export default function LeaguePreview({ code }) {
  const [matches, setMatches] = useState([]);
  const [fallback, setFallback] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // 1. Try today's matches
        const res = await footballApi.getTodayMatches({ competitions: code });
        const today = (res.data.matches || []).slice(0, 4);

        if (today.length > 0) {
          setMatches(today);
          setFallback(false);
        } else {
          // 2. Fallback: recently finished matches (last 7 days)
          const now = new Date();
          const from = new Date(now);
          from.setDate(from.getDate() - 7);
          const recent = await footballApi.getMatches(code, {
            status: 'FINISHED',
            dateFrom: fmtDate(from),
            dateTo: fmtDate(now),
          });
          const finished = (recent.data.matches || [])
            .sort((a, b) => new Date(b.utcDate) - new Date(a.utcDate))
            .slice(0, 4);
          setMatches(finished);
          setFallback(finished.length > 0);
        }
      } catch {
        setMatches([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [code]);

  if (loading) return <Loader />;

  if (matches.length === 0) {
    return (
      <div className={s['lp-empty']}>
        <p>Aucun match recent</p>
        <Link to={`/football/${code}`} className={s['lp-browse']}>Voir plus</Link>
      </div>
    );
  }

  const live = matches.filter(m => isLiveStatus(m.status));
  const rest = matches.filter(m => !isLiveStatus(m.status));
  const ordered = [...live, ...rest];

  return (
    <div className={s['lp-list']}>
      {fallback && (
        <div className={s['lp-fallback-label']}>Derniers resultats</div>
      )}
      {ordered.map(m => {
        const { homeName, awayName, homeScore, awayScore, homeCrest, awayCrest, matchDate, isLive, isFinished } = normalizeMatch(m);

        return (
          <Link to={`/match/${m.id}`} key={m.id} className={`${s['lp-row']}${isLive ? ` ${s['lp-live']}` : ''}`}>
            <div className={`${s['lp-team']} ${s['lp-home']}`}>
              <span className={s['lp-name']}>{homeName}</span>
              {homeCrest && <img src={homeCrest} alt="" className={s['lp-crest']} />}
            </div>

            <div className={s['lp-center']}>
              {(isLive || isFinished) ? (
                <span className={`${s['lp-score']}${isLive ? ` ${s.live}` : ''}`}>
                  {homeScore ?? '-'} – {awayScore ?? '-'}
                </span>
              ) : (
                <span className={s['lp-time']}>
                  {matchDate
                    ? matchDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                    : '—'}
                </span>
              )}
              <span className={`${s['lp-status']}${isLive ? ` ${s.live}` : isFinished ? ` ${s.fin}` : ''}`}>
                {isLive && <span className={s['lp-dot']} />}
                {(fallback && isFinished && matchDate)
                  ? matchDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
                  : (STATUS_LABELS_SHORT[m.status] || m.status)}
              </span>
            </div>

            <div className={`${s['lp-team']} ${s['lp-away']}`}>
              {awayCrest && <img src={awayCrest} alt="" className={s['lp-crest']} />}
              <span className={s['lp-name']}>{awayName}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
