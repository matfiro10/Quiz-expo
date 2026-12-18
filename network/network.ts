import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useIsOnline(): boolean {
  // Optimistic on purpose: on the first render the state is not known, and
  // telling somebody with a network that they have none is the worse error.
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnline(state.isConnected === true);
    });

    return () => unsubscribe();
  }, []);

  return online;
}

export class NetworkService {
  async isOnline(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected === true;
  }
}
