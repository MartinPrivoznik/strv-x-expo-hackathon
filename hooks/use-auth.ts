import { type User } from 'firebase/auth';
import { useEffect, useState } from 'react';

import { subscribeAuth } from '@/lib/auth';

type AuthState = {
  user: User | null;
  loading: boolean;
};

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    return subscribeAuth((user) => setState({ user, loading: false }));
  }, []);

  return state;
}
