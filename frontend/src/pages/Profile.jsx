import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import s from './Auth.module.css';

export default function Profile() {
  const { user, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: user?.username || '',
    password: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (form.password && form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    const payload = { username: form.username };
    if (form.password) payload.password = form.password;

    try {
      await updateProfile(payload);
      setMessage('Profil mis à jour.');
      setForm(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      setError('Erreur lors de la mise à jour.');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      try {
        await deleteAccount();
        navigate('/');
      } catch (err) {
        setError('Erreur lors de la suppression.');
      }
    }
  };

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className={s['auth-page']}>
      <div className={s['auth-card']}>
        <h1>Mon profil</h1>
        <p className={s['auth-subtitle']}>Gérez vos informations</p>

        {message && <div className={s['auth-success']}>{message}</div>}
        {error && <div className={s['auth-error']}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={s['form-group']}>
            <label>Nom d'utilisateur</label>
            <input type="text" name="username" value={form.username} onChange={handleChange} required />
          </div>
          <div className={s['form-group']}>
            <label>Nouveau mot de passe</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Laisser vide pour ne pas changer" />
          </div>
          <div className={s['form-group']}>
            <label>Confirmer le mot de passe</label>
            <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} />
          </div>
          <button type="submit" className={s['btn-auth']}>Mettre à jour</button>
        </form>

        <div className={s['danger-zone']}>
          <h3>Zone dangereuse</h3>
          <p>
            La suppression de votre compte est irréversible.
          </p>
          <button onClick={handleDelete} className={s['btn-danger']}>Supprimer mon compte</button>
        </div>
      </div>
    </div>
  );
}
