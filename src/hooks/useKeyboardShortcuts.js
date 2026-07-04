import { useEffect } from 'react';

export function useKeyboardShortcuts(handlers) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      console.log("Pressed:", e.key);
      // 1. Global Shortcuts
      if (e.key === 'F1') {
        e.preventDefault();
        if (handlers.onF1) handlers.onF1();
      } else if (e.key === 'F8') {
        e.preventDefault();
        if (handlers.onF8) handlers.onF8();
      } else if (e.key === 'F9') {
        e.preventDefault();
        if (handlers.onF9) handlers.onF9();
      } else if (e.key === 'F6') {
        e.preventDefault();
        if (handlers.onF6) handlers.onF6();
      } else if (e.key === 'F7') {
        e.preventDefault();
        if (handlers.onF7) handlers.onF7();
      } else if (e.key === 'Escape') {
        if (handlers.onEscape) handlers.onEscape();
      } else if (e.altKey && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        if (handlers.onAltL) handlers.onAltL();
      } else if (e.altKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        if (handlers.onAltS) handlers.onAltS();
      } else if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        if (handlers.onAltR) handlers.onAltR();
      }

      // 2. Tally Form Field Navigation (Enter to move to next field)
      if (e.key === 'Enter') {
        const active = document.activeElement;
        if (
          active &&
          (active.tagName === 'INPUT' || active.tagName === 'SELECT') &&
          active.type !== 'submit' &&
          active.type !== 'button' &&
          !active.classList.contains('no-enter-nav')
        ) {
          const form = active.closest('form');
          if (form) {
            e.preventDefault();

            const selector =
              'input:not([disabled]):not([type=hidden]), select:not([disabled]), button:not([disabled]), [tabindex="0"]';

            const focusables = Array.from(form.querySelectorAll(selector));

            const index = focusables.indexOf(active);

            if (index !== -1 && index < focusables.length - 1) {
              focusables[index + 1].focus();

              if (focusables[index + 1].select) {
                focusables[index + 1].select();
              }
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlers]);
}