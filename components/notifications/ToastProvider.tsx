'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ToastContainer, type ToastMessage } from '@/components/notifications/ToastContainer';
import type { ToastProps } from '@/components/ui/Toast';

interface ToastContextValue {
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function buildToast(variant: ToastProps['variant'], title: string, message?: string) {
  return { variant, title, message, duration: 4000 };
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((current) => [...current, { id, ...toast }]);
  }, []);

  const value = useMemo<ToastContextValue>(() => ({
    pushToast,
    success: (title, message) => pushToast(buildToast('success', title, message)),
    error: (title, message) => pushToast(buildToast('error', title, message)),
    warning: (title, message) => pushToast(buildToast('warning', title, message)),
    info: (title, message) => pushToast(buildToast('info', title, message)),
  }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
