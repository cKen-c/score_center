import { useState, useEffect } from 'react';
import { adminApi } from '../../api';
import Loader from '../../components/common/Loader';
import s from './Admin.module.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (tab !== 'dashboard') fetchTabData();
  }, [tab]);

  const fetchDashboard = async () => {
    try {
      const res = await adminApi.dashboard();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTabData = async () => {
    setLoading(true);
    try {
      let res;
      switch (tab) {
        case 'users': res = await adminApi.getUsers(); break;
        case 'sports': res = await adminApi.getSports(); break;
        case 'leagues': res = await adminApi.getLeagues(); break;
        case 'matches': res = await adminApi.getMatches(); break;
        case 'comments': res = await adminApi.getComments(); break;
        default: return;
      }
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      switch (type) {
        case 'users': await adminApi.deleteUser(id); break;
        case 'sports': await adminApi.deleteSport(id); break;
        case 'leagues': await adminApi.deleteLeague(id); break;
        case 'matches': await adminApi.deleteMatch(id); break;
        case 'comments': await adminApi.deleteComment(id); break;
      }
      setData(data.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult('');
    try {
      const res = await adminApi.sync({});
      setSyncResult(res.data.message);
      fetchDashboard();
    } catch (err) {
      setSyncResult('Erreur lors de la synchronisation.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className={s['admin-page']}>
      <div className={s['admin-header']}>
        <h1>Administration</h1>
      </div>

      <div className={s['admin-tabs']}>
        {['dashboard', 'users', 'sports', 'leagues', 'matches', 'comments'].map(t => (
          <button
            key={t}
            className={`${s['admin-tab']} ${tab === t ? s.active : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'dashboard' ? 'Tableau de bord' :
             t === 'users' ? 'Utilisateurs' :
             t === 'sports' ? 'Sports' :
             t === 'leagues' ? 'Ligues' :
             t === 'matches' ? 'Matchs' : 'Commentaires'}
          </button>
        ))}
      </div>

      {loading && <Loader />}

      {/* Dashboard */}
      {!loading && tab === 'dashboard' && stats && (
        <div>
          <div className={s['stats-grid']}>
            {[
              { label: 'Utilisateurs', value: stats.users, icon: '' },
              { label: 'Sports', value: stats.sports, icon: '' },
              { label: 'Ligues', value: stats.leagues, icon: '' },
              { label: 'Matchs', value: stats.matches, icon: '' },
              { label: 'Commentaires', value: stats.comments, icon: '' },
            ].map(stat => (
              <div key={stat.label} className={s['stat-card']}>
                <span className={s['stat-icon']}>{stat.icon}</span>
                <span className={s['stat-value']}>{stat.value}</span>
                <span className={s['stat-label']}>{stat.label}</span>
              </div>
            ))}
          </div>

          <div className={s['sync-section']}>
            <h3>Synchronisation API</h3>
            <p>Mettre à jour les matchs depuis l'API football-data.org</p>
            <button onClick={handleSync} className={s['btn-sync']} disabled={syncing}>
              {syncing ? 'Synchronisation...' : 'Synchroniser'}
            </button>
            {syncResult && <p className={s['sync-result']}>{syncResult}</p>}
          </div>
        </div>
      )}

      {/* Data tables */}
      {!loading && tab !== 'dashboard' && (
        <div className={s['admin-table-container']}>
          <table className={s['admin-table']}>
            <thead>
              <tr>
                <th>ID</th>
                {tab === 'users' && <><th>Username</th><th>Email</th><th>Rôles</th></>}
                {tab === 'sports' && <><th>Nom</th><th>Slug</th><th>Icône</th></>}
                {tab === 'leagues' && <><th>Nom</th><th>Code</th><th>Pays</th></>}
                {tab === 'matches' && <><th>Domicile</th><th>Extérieur</th><th>Score</th><th>Statut</th></>}
                {tab === 'comments' && <><th>Utilisateur</th><th>Contenu</th><th>Date</th></>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  {tab === 'users' && (
                    <>
                      <td>{item.username}</td>
                      <td>{item.email}</td>
                      <td>{item.roles?.join(', ')}</td>
                    </>
                  )}
                  {tab === 'sports' && (
                    <>
                      <td>{item.name}</td>
                      <td>{item.slug}</td>
                      <td>{item.icon}</td>
                    </>
                  )}
                  {tab === 'leagues' && (
                    <>
                      <td>{item.name}</td>
                      <td>{item.code}</td>
                      <td>{item.country}</td>
                    </>
                  )}
                  {tab === 'matches' && (
                    <>
                      <td>{item.homeTeam}</td>
                      <td>{item.awayTeam}</td>
                      <td>{item.homeScore ?? '-'} - {item.awayScore ?? '-'}</td>
                      <td><span className={`${s['status-pill']} ${s[item.status?.toLowerCase()]}`}>{item.status}</span></td>
                    </>
                  )}
                  {tab === 'comments' && (
                    <>
                      <td>{item.user?.username}</td>
                      <td className={s.truncate}>{item.content}</td>
                      <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('fr-FR') : ''}</td>
                    </>
                  )}
                  <td>
                    <button className={s['btn-delete-sm']} onClick={() => handleDelete(tab, item.id)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.length === 0 && <p className={s['empty-admin']}>Aucune donnée.</p>}
        </div>
      )}
    </div>
  );
}
