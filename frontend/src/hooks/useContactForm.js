import { useState, useCallback } from 'react';
import { contactApi } from '../api';

/**
 * Hook partagé pour le formulaire de contact (Navbar + Footer).
 */
export function useContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ success: '', error: '' });
  const [sending, setSending] = useState(false);

  const handleChange = useCallback((e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  const resetStatus = useCallback(() => {
    setStatus({ success: '', error: '' });
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setStatus({ success: '', error: '' });
    setSending(true);
    try {
      const res = await contactApi.send(form);
      setStatus({ success: res.data.message, error: '' });
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus({ success: '', error: "Erreur lors de l'envoi." });
    } finally {
      setSending(false);
    }
  }, [form]);

  return { form, status, sending, handleChange, handleSubmit, resetStatus };
}
