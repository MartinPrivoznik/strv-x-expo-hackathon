import { useEffect } from 'react';

import { useAuth } from '@/hooks/use-auth';
import { registerAdminPushToken } from '@/lib/notifications';

/**
 * Ensures the current device's FCM token is registered for the signed-in
 * admin. Safe to call from any admin screen — `registerAdminPushToken`
 * handles permission, simulator, and arrayUnion idempotency.
 */
export function useAdminPushRegistration() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        await registerAdminPushToken(user.uid);
      } catch {
        // best effort
      }
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);
}
