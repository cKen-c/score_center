/**
 * Constantes partagées pour les matchs.
 */

export const LIVE_STATUSES = ['LIVE', 'IN_PLAY', 'PAUSED'];

export const isLiveStatus = (status) => LIVE_STATUSES.includes(status);

/** Labels complets (MatchCard, MatchDetail, etc.) */
export const STATUS_LABELS = {
  SCHEDULED: 'Programmé',
  TIMED: 'Programmé',
  LIVE: 'EN DIRECT',
  IN_PLAY: 'EN COURS',
  PAUSED: 'MI-TEMPS',
  FINISHED: 'Terminé',
  POSTPONED: 'Reporté',
  SUSPENDED: 'Suspendu',
  CANCELLED: 'Annulé',
};

/** Labels courts (LeaguePreview) */
export const STATUS_LABELS_SHORT = {
  SCHEDULED: 'Prog.',
  TIMED: 'Prog.',
  LIVE: 'LIVE',
  IN_PLAY: 'LIVE',
  PAUSED: 'MT',
  FINISHED: 'Fin',
  POSTPONED: 'Rep.',
  CANCELLED: 'Ann.',
};

/**
 * Normalise les données d'un match (API football-data).
 * Utilisé par MatchCard et LeaguePreview.
 */
export function normalizeMatch(m) {
  return {
    homeScore: m.score?.fullTime?.home ?? m.homeScore,
    awayScore: m.score?.fullTime?.away ?? m.awayScore,
    homeName: m.homeTeam?.shortName || m.homeTeam?.name || m.homeTeam || '—',
    awayName: m.awayTeam?.shortName || m.awayTeam?.name || m.awayTeam || '—',
    homeCrest: m.homeTeam?.crest || m.homeTeamCrest,
    awayCrest: m.awayTeam?.crest || m.awayTeamCrest,
    matchDate: m.utcDate ? new Date(m.utcDate) : null,
    isLive: isLiveStatus(m.status),
    isFinished: m.status === 'FINISHED',
  };
}
