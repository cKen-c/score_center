import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { footballApi, commentsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import useFavorites from '../hooks/useFavorites';
import Loader from '../components/common/Loader';
import s from './MatchDetail.module.css';

export default function MatchDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [match, setMatch] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMatch();
  }, [id]);

  const fetchMatch = async () => {
    try {
      setLoading(true);
      const res = await footballApi.getMatch(id);
      setMatch(res.data);
      try {
        const commRes = await commentsApi.getByMatch(id);
        setComments(commRes.data);
      } catch {}
    } catch (err) {
      setError('Match non trouvé.');
    } finally {
      setLoading(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await commentsApi.create({ content: newComment, matchId: parseInt(id) });
      setComments([res.data, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error('Erreur commentaire:', err);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentsApi.delete(commentId);
      setComments(prev => removeCommentFromTree(prev, commentId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setEditContent(c.content);
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleEditSave = async (commentId) => {
    if (!editContent.trim()) return;
    try {
      const res = await commentsApi.update(commentId, { content: editContent });
      setComments(prev => updateCommentInTree(prev, commentId, res.data));
      setEditingId(null);
      setEditContent('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (commentId) => {
    if (!user) return;
    try {
      const res = await commentsApi.toggleLike(commentId);
      setComments(prev => updateCommentInTree(prev, commentId, res.data));
    } catch (err) {
      console.error(err);
    }
  };

  /* ── Réponses ── */
  const handleReply = (c) => {
    setReplyingTo(c.id);
    setReplyContent('');
  };

  const handleReplyCancel = () => {
    setReplyingTo(null);
    setReplyContent('');
  };

  const handleReplySend = async (parentId) => {
    if (!replyContent.trim()) return;
    try {
      const res = await commentsApi.create({
        content: replyContent,
        matchId: parseInt(id),
        parentId,
      });
      // Ajouter la réponse dans les replies du parent racine
      const rootId = res.data.parentId;
      setComments(prev =>
        prev.map(c =>
          c.id === rootId
            ? { ...c, replies: [...(c.replies || []), res.data] }
            : c
        )
      );
      setReplyingTo(null);
      setReplyContent('');
    } catch (err) {
      console.error('Erreur réponse:', err);
    }
  };

  /* ── Helpers pour mise à jour dans l'arbre ── */
  const updateCommentInTree = (list, targetId, updated) =>
    list.map(c => {
      if (c.id === targetId) return { ...updated, replies: updated.replies || c.replies };
      if (c.replies?.length) {
        return { ...c, replies: updateCommentInTree(c.replies, targetId, updated) };
      }
      return c;
    });

  const removeCommentFromTree = (list, targetId) =>
    list
      .filter(c => c.id !== targetId)
      .map(c =>
        c.replies?.length
          ? { ...c, replies: removeCommentFromTree(c.replies, targetId) }
          : c
      );

  /* ── Compteur total (commentaires + réponses) ── */
  const totalCount = comments.reduce(
    (acc, c) => acc + 1 + (c.replies?.length || 0),
    0
  );

  if (loading) return <Loader />;
  if (error) return <div className={s['error-page']}><p>{error}</p></div>;
  if (!match) return null;

  const isLive = ['LIVE', 'IN_PLAY', 'PAUSED'].includes(match.status);
  const isFinished = match.status === 'FINISHED';

  /* ── Rendu d'un commentaire (racine ou réponse) ── */
  const renderComment = (c, isReply) => (
    <div key={c.id} className={`${s.comment} ${isReply ? s['comment-reply'] : ''}`}>
      <div className={s['comment-header']}>
        <div className={s['comment-user-info']}>
          <span className={s['comment-user']}>{c.user?.username}</span>
          {isReply && c.parentUsername && (
            <span className={s['reply-to']}>→ @{c.parentUsername}</span>
          )}
          {c.edited && <span className={s['comment-edited']}>(modifié)</span>}
        </div>
        <span className={s['comment-date']}>
          {new Date(c.createdAt).toLocaleDateString('fr-FR')}
        </span>
      </div>

      {editingId === c.id ? (
        <div className={s['comment-edit-form']}>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows="3"
          />
          <div className={s['comment-edit-actions']}>
            <button className={s['btn-edit-save']} onClick={() => handleEditSave(c.id)}>Enregistrer</button>
            <button className={s['btn-edit-cancel']} onClick={handleEditCancel}>Annuler</button>
          </div>
        </div>
      ) : (
        <p className={s['comment-content']}>{c.content}</p>
      )}

      <div className={s['comment-actions']}>
        <button
          className={`${s['comment-like-btn']} ${c.likedByMe ? s.liked : ''}`}
          onClick={() => handleLike(c.id)}
          disabled={!user}
          title={user ? (c.likedByMe ? 'Retirer le like' : 'Liker') : 'Connectez-vous pour liker'}
        >
          {c.likedByMe ? '❤️' : '🤍'} {c.likesCount > 0 && <span>{c.likesCount}</span>}
        </button>

        {user && editingId !== c.id && (
          <button className={s['comment-reply-btn']} onClick={() => handleReply(c)}>Répondre</button>
        )}

        {user && user.id === c.user?.id && editingId !== c.id && (
          <button className={s['comment-edit-btn']} onClick={() => handleEdit(c)}>Modifier</button>
        )}
        {user && (user.id === c.user?.id || user.roles?.includes('ROLE_ADMIN')) && (
          <button className={s['comment-delete']} onClick={() => handleDelete(c.id)}>Supprimer</button>
        )}
      </div>

      {replyingTo === c.id && (
        <div className={s['reply-form']}>
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder={`Répondre à @${c.user?.username}...`}
            rows="2"
            autoFocus
          />
          <div className={s['comment-edit-actions']}>
            <button className={s['btn-edit-save']} onClick={() => handleReplySend(c.id)}>Répondre</button>
            <button className={s['btn-edit-cancel']} onClick={handleReplyCancel}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className={s['match-detail']}>
      <button className="back-btn" onClick={() => navigate(-1)}>← Retour</button>

      <div className={`${s['match-hero']} ${isLive ? s.live : ''}`}>
        <div className={s['match-competition']}>
          {match.competition?.name} — Journée {match.matchday}
        </div>

        <div className={s['match-main']}>
          <div className={`${s['match-team-detail']} ${s.home}`}>
            <span>{match.homeTeam?.name}</span>
            {match.homeTeam?.crest && <img src={match.homeTeam.crest} alt="" className={s['detail-crest']} />}
            {user && match.homeTeam && (
              <button
                className={`star-btn ${isFavorite(match.homeTeam.id) ? 'favorited' : ''}`}
                onClick={() => toggleFavorite(match.homeTeam)}
              >
                {isFavorite(match.homeTeam.id) ? '★' : '☆'}
              </button>
            )}
          </div>

          <div className={s['match-score-detail']}>
            {(isLive || isFinished) ? (
              <span className={`${s['detail-score']} ${isLive ? s['score-live'] : ''}`}>
                {match.score?.fullTime?.home ?? '-'} - {match.score?.fullTime?.away ?? '-'}
              </span>
            ) : (
              <span className={s['detail-time']}>
                {new Date(match.utcDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            {match.score?.halfTime?.home != null && (
              <span className={s['half-time']}>
                MT: {match.score.halfTime.home} - {match.score.halfTime.away}
              </span>
            )}
          </div>

          <div className={`${s['match-team-detail']} ${s.away}`}>
            {user && match.awayTeam && (
              <button
                className={`star-btn ${isFavorite(match.awayTeam.id) ? 'favorited' : ''}`}
                onClick={() => toggleFavorite(match.awayTeam)}
              >
                {isFavorite(match.awayTeam.id) ? '★' : '☆'}
              </button>
            )}
            {match.awayTeam?.crest && <img src={match.awayTeam.crest} alt="" className={s['detail-crest']} />}
            <span>{match.awayTeam?.name}</span>
          </div>
        </div>

        <div className={s['match-meta']}>
          <span>{new Date(match.utcDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          {match.venue && <span>📍 {match.venue}</span>}
        </div>
      </div>

      {/* Referee info */}
      {match.referees?.length > 0 && (
        <div className={s['match-info-section']}>
          <h3>Arbitre</h3>
          <p>{match.referees[0].name} ({match.referees[0].nationality})</p>
        </div>
      )}

      {/* Comments */}
      <div className={s['comments-section']}>
        <h3>Commentaires ({totalCount})</h3>

        {user && (
          <form onSubmit={handleComment} className={s['comment-form']}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Votre commentaire..."
              rows="3"
            />
            <button type="submit" className={s['btn-comment']}>Publier</button>
          </form>
        )}

        {!user && (
          <p className={s['login-prompt']}>
            <Link to="/login">Connectez-vous</Link> pour commenter.
          </p>
        )}

        <div className={s['comments-list']}>
          {comments.map(c => (
            <div key={c.id} className={s['comment-thread']}>
              {renderComment(c, false)}

              {/* Réponses */}
              {c.replies?.length > 0 && (
                <div className={s['replies-list']}>
                  {c.replies.map(r => renderComment(r, true))}
                </div>
              )}
            </div>
          ))}
          {comments.length === 0 && <p className={s['no-comments']}>Aucun commentaire pour le moment.</p>}
        </div>
      </div>
    </div>
  );
}
