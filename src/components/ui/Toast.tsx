'use client';

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import styles from './Toast.module.css';

/* ── Types ── */

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  exiting?: boolean;
}

interface ToastContextValue {
  toast: (type: ToastType, message: string) => void;
}

/* ── Icons ── */

const icons: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

/* ── Context ── */

const ToastContext = createContext<ToastContextValue | null>(null);

/* ── Provider ── */

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const [mounted, setMounted] = useState(false);

  // Only render portal after mount
  if (!mounted) {
    // Use a microtask to set mounted after first render
    Promise.resolve().then(() => setMounted(true));
  }

  const removeToast = useCallback((id: string) => {
    // Start exit animation
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    // Remove after animation completes
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 250);
  }, []);

  const toast = useCallback(
    (type: ToastType, message: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);

      // Auto dismiss after 5 seconds
      const timer = setTimeout(() => {
        removeToast(id);
        timers.current.delete(id);
      }, 5000);

      timers.current.set(id, timer);
    },
    [removeToast]
  );

  const handleClose = useCallback(
    (id: string) => {
      const timer = timers.current.get(id);
      if (timer) {
        clearTimeout(timer);
        timers.current.delete(id);
      }
      removeToast(id);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {mounted &&
        createPortal(
          <div className={styles.container} aria-live="polite" aria-atomic="false">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={[
                  styles.toast,
                  styles[t.type],
                  t.exiting ? styles.toastExiting : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                role="status"
              >
                <span className={styles.icon} aria-hidden="true">
                  {icons[t.type]}
                </span>
                <div className={styles.content}>
                  <p className={styles.message}>{t.message}</p>
                </div>
                <button
                  className={styles.close}
                  onClick={() => handleClose(t.id)}
                  aria-label="Dismiss notification"
                  type="button"
                >
                  ✕
                </button>
                <div className={styles.progressBar} />
              </div>
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

/* ── Hook ── */

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
