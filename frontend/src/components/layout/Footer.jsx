import { useState, useRef, useCallback } from 'react';
import { useContactForm } from '../../hooks/useContactForm';
import { useClickOutside } from '../../hooks/useClickOutside';
import s from './Footer.module.css';

export default function Footer() {
  const [contactOpen, setContactOpen] = useState(false);
  const { form, status, sending, handleChange, handleSubmit, resetStatus } = useContactForm();
  const panelRef = useRef(null);

  const closePanel = useCallback(() => setContactOpen(false), []);
  useClickOutside(panelRef, closePanel, contactOpen);

  return (
    <footer className={s.footer}>
      <div className={s['footer-container']}>
        <div className={s['footer-brand']}>
          <span>ScoreCenter</span>
          <p>Tous les scores en temps réel</p>
        </div>
        <div className={s['footer-links']}>
          <button
            className={`${s['footer-contact-btn']}${contactOpen ? ` ${s.active}` : ''}`}
            onClick={() => { setContactOpen(!contactOpen); resetStatus(); }}
          >
            Contact
          </button>
        </div>
        <div className={s['footer-copy']}>
          © {new Date().getFullYear()} ScoreCenter. Tous droits réservés.
        </div>
      </div>

      {/* Contact panel slides down */}
      <div className={`${s['footer-contact-panel']}${contactOpen ? ` ${s.open}` : ''}`} ref={panelRef}>
        <div className={s['footer-contact-inner']}>
          <div className={s['contact-panel-header']}>
            <h3>Contactez-nous</h3>
            <button className={s['contact-panel-close']} onClick={() => setContactOpen(false)}>✕</button>
          </div>
          <p className={s['contact-panel-desc']}>Une question ? Envoyez-nous un message.</p>

          {status.success && <div className={s['cp-success']}>{status.success}</div>}
          {status.error && <div className={s['cp-error']}>{status.error}</div>}

          <form onSubmit={handleSubmit} className={s['contact-panel-form']}>
            <input
              type="text" name="name" placeholder="Votre nom" required
              value={form.name} onChange={handleChange}
            />
            <input
              type="email" name="email" placeholder="votre@email.com" required
              value={form.email} onChange={handleChange}
            />
            <textarea
              name="message" placeholder="Votre message..." rows="4" required
              value={form.message} onChange={handleChange}
            />
            <button type="submit" disabled={sending}>
              {sending ? 'Envoi...' : 'Envoyer'}
            </button>
          </form>
        </div>
      </div>
    </footer>
  );
}
