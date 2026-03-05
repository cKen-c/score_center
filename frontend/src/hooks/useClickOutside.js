import { useEffect } from 'react';

/**
 * Ferme un élément quand on clique en dehors.
 * @param {React.RefObject} ref — ref de l'élément à surveiller
 * @param {Function} onClose — callback de fermeture
 * @param {boolean} active — si true, l'écouteur est actif
 */
export function useClickOutside(ref, onClose, active = true) {
  useEffect(() => {
    if (!active) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onClose, active]);
}
