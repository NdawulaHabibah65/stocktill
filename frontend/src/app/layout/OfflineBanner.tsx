import { useCallback, useEffect, useState } from 'react';
import { isOffline } from '../../features/pos/offline/networkError';
import { queuedSaleCount } from '../../features/pos/offline/saleQueue';
import { syncPendingSales } from '../../features/pos/offline/saleSync';
import { toast } from '../../shared/ui/toast';

export function OfflineBanner() {
  const [online, setOnline] = useState(!isOffline());
  const [pending, setPending] = useState(queuedSaleCount());
  const [syncing, setSyncing] = useState(false);

  const runSync = useCallback(async () => {
    setSyncing(true);
    try {
      const synced = await syncPendingSales();
      if (synced > 0) {
        toast.success(`${synced} offline sale${synced === 1 ? '' : 's'} synced`);
      }
    } finally {
      setPending(queuedSaleCount());
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      void runSync();
    };
    const handleOffline = () => {
      setOnline(false);
      setPending(queuedSaleCount());
    };
    const refresh = () => setPending(queuedSaleCount());

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', refresh);
    void runSync();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', refresh);
    };
  }, [runSync]);

  if (online && pending === 0) return null;

  const message = !online
    ? `You're offline. Sales are saved on this device${pending > 0 ? ` (${pending} waiting)` : ''}.`
    : `${pending} sale${pending === 1 ? '' : 's'} waiting to sync.`;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 bg-sun-400/25 px-4 py-2.5 text-sm font-medium text-ink sm:px-6"
    >
      <span className="min-w-0 flex-1">{message}</span>
      {online && pending > 0 && (
        <button
          type="button"
          onClick={() => void runSync()}
          disabled={syncing}
          className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
        >
          {syncing ? 'Syncing...' : 'Sync now'}
        </button>
      )}
    </div>
  );
}
