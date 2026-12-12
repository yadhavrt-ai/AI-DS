import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_EVENTS_WITH_TIMESTAMPS,
  DEFAULT_OVERALL_PRIZE,
  DEFAULT_SETTINGS,
} from '../lib/seedData';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  subscribeCoordinators,
  subscribeEvents,
  subscribePublishedPrizes,
  subscribeSettings,
} from '../services/firestoreService';
import type {
  Coordinator,
  PrizeDistribution,
  SymposiumEvent,
  SymposiumSettings,
} from '../types';

interface SymposiumDataContextValue {
  events: SymposiumEvent[];
  coordinators: Coordinator[];
  prizes: PrizeDistribution[];
  settings: SymposiumSettings;
  loading: boolean;
  error: string | null;
  firebaseReady: boolean;
  usingFallbackEvents: boolean;
}

const SymposiumDataContext = createContext<SymposiumDataContextValue | undefined>(undefined);

export const SymposiumDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [events, setEvents] = useState<SymposiumEvent[]>(DEFAULT_EVENTS_WITH_TIMESTAMPS);
  const [usingFallbackEvents, setUsingFallbackEvents] = useState<boolean>(true);
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [prizes, setPrizes] = useState<PrizeDistribution[]>([DEFAULT_OVERALL_PRIZE]);
  const [settings, setSettings] = useState<SymposiumSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubEvents = subscribeEvents(
      (data) => {
        if (data.length > 0) {
          setEvents(data);
          setUsingFallbackEvents(false);
        } else {
          setEvents(DEFAULT_EVENTS_WITH_TIMESTAMPS);
          setUsingFallbackEvents(true);
        }
        setLoading(false);
      },
      () => {
        // Gracefully keep 2027 default events if Firestore rules are pending deployment
        setEvents(DEFAULT_EVENTS_WITH_TIMESTAMPS);
        setUsingFallbackEvents(true);
        setLoading(false);
      }
    );

    const unsubCoords = subscribeCoordinators(
      (data) => setCoordinators(data),
      () => setCoordinators([])
    );

    const unsubPrizes = subscribePublishedPrizes(
      (data) => {
        if (data.length > 0) {
          setPrizes(data);
        } else {
          setPrizes([DEFAULT_OVERALL_PRIZE]);
        }
      },
      () => setPrizes([DEFAULT_OVERALL_PRIZE])
    );

    const unsubSettings = subscribeSettings(
      (data) => setSettings(data),
      () => setSettings(DEFAULT_SETTINGS)
    );

    return () => {
      unsubEvents();
      unsubCoords();
      unsubPrizes();
      unsubSettings();
      setError(null);
    };
  }, []);

  return (
    <SymposiumDataContext.Provider
      value={{
        events,
        coordinators,
        prizes,
        settings,
        loading,
        error,
        firebaseReady: isFirebaseConfigured,
        usingFallbackEvents,
      }}
    >
      {children}
    </SymposiumDataContext.Provider>
  );
};

export function useSymposiumData(): SymposiumDataContextValue {
  const ctx = useContext(SymposiumDataContext);
  if (!ctx) {
    throw new Error('useSymposiumData must be used within a SymposiumDataProvider');
  }
  return ctx;
}
