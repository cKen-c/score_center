/**
 * Source unique pour les données des ligues.
 * Importé par Home.jsx, Football.jsx, LeagueDetail.jsx.
 */
export const LEAGUES = [
  { code: 'PL', name: 'Premier League', country: 'Angleterre', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { code: 'PD', name: 'La Liga', country: 'Espagne', flag: '🇪🇸' },
  { code: 'FL1', name: 'Ligue 1', country: 'France', flag: '🇫🇷' },
];

export const LEAGUE_NAMES = Object.fromEntries(LEAGUES.map(l => [l.code, l.name]));
