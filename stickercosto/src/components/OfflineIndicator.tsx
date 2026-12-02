import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-zinc-900 border border-purple-500 px-3.5 py-2 text-xs font-medium text-zinc-100 no-print"
    >
      <WifiOff className="w-3.5 h-3.5 text-red-400 shrink-0" aria-hidden="true" />
      <span>Modo sin conexión — tus datos locales siguen activos</span>
    </div>
  );
};
