import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Toast } from '../components/Toast';

type ToastVariant = 'success' | 'error' | 'info';

type ToastContextValue = {
  showToast: (message: string, variant?: ToastVariant) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    variant: ToastVariant;
  }>({
    visible: false,
    message: '',
    variant: 'info',
  });

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    setToast({
      visible: true,
      message,
      variant,
    });

    setTimeout(() => {
      setToast((current) => ({ ...current, visible: false }));
    }, 3000);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast visible={toast.visible} message={toast.message} variant={toast.variant} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};
