import { useState, useEffect, useCallback } from 'react';
import { favoritesApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function useFavorites() {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState([]);

  useEffect(() => {
    if (!user) { setFavoriteIds([]); return; }
    favoritesApi.ids()
      .then(res => setFavoriteIds(res.data))
      .catch(() => {});
  }, [user]);

  const isFavorite = useCallback(
    (teamApiId) => favoriteIds.includes(teamApiId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(async (team) => {
    if (!user) return;
    try {
      const res = await favoritesApi.toggle({
        teamApiId: team.id,
        teamName: team.name,
        teamTla: team.tla || team.shortName || null,
        teamCrest: team.crest || null,
      });
      if (res.data.favorited) {
        setFavoriteIds(prev => [...prev, team.id]);
      } else {
        setFavoriteIds(prev => prev.filter(id => id !== team.id));
      }
    } catch (err) {
      console.error('Erreur toggle favoris:', err);
    }
  }, [user]);

  return { favoriteIds, isFavorite, toggleFavorite };
}
