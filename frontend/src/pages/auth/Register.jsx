import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import s from '../Auth.module.css';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setLoading(true);
    try {
      await register({ username: form.username, email: form.email, password: form.password });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'inscription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s['auth-page']}>
      <div className={s['auth-card']}>
        <h1>Inscription</h1>
        <p className={s['auth-subtitle']}>Créez votre compte ScoreCenter</p>

        {error && <div className={s['auth-error']}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={s['form-group']}>
            <label>Nom d'utilisateur</label>
            <input type="text" name="username" value={form.username} onChange={handleChange} required />
          </div>
          <div className={s['form-group']}>
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className={s['form-group']}>
            <label>Mot de passe</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} required />
          </div>
          <div className={s['form-group']}>
            <label>Confirmer le mot de passe</label>
            <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
          </div>
          <button type="submit" className={s['btn-auth']} disabled={loading}>
            {loading ? 'Inscription...' : 'S\'inscrire'}
          </button>
        </form>

        <p className={s['auth-switch']}>
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
