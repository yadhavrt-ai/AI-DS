import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_EVENTS_WITH_TIMESTAMPS,
  DEFAULT_OVERALL_PRIZE,
  DEFAULT_SETTINGS,
} from '../lib/seedData';
import { isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from './AuthContext';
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

function mergeWithOfficialEvents(remoteEvents: SymposiumEvent[]): SymposiumEvent[] {
  if (remoteEvents.length === 0) return DEFAULT_EVENTS_WITH_TIMESTAMPS;
  const remoteById = new Map(remoteEvents.map((e) => [e.eventId, e]));
  return DEFAULT_EVENTS_WITH_TIMESTAMPS.map((def) => {
    const remote = remoteById.get(def.eventId);
    if (!remote) return def;
    return {
      ...def,
      ...remote,
      // Keep official enforced rules if remote fields are missing
      minTeamSize: def.minTeamSize,
      maxTeamSize: def.maxTeamSize,
      teamRuleLabel: def.teamRuleLabel,
      participationType: def.participationType,
      iconKey: def.iconKey,
    };
  });
}

export const SymposiumDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [events, setEvents] = useState<SymposiumEvent[]>(DEFAULT_EVENTS_WITH_TIMESTAMPS);
  const [usingFallbackEvents, setUsingFallbackEvents] = useState<boolean>(true);
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [prizes, setPrizes] = useState<PrizeDistribution[]>([DEFAULT_OVERALL_PRIZE]);
  const [settings, setSettings] = useState<SymposiumSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Hardened Firestore rules allow reads only to signed-in users.
    if (!isFirebaseConfigured || !user) {
      setEvents(DEFAULT_EVENTS_WITH_TIMESTAMPS);
      setUsingFallbackEvents(true);
      setCoordinators([]);
      setPrizes([DEFAULT_OVERALL_PRIZE]);
      setSettings(DEFAULT_SETTINGS);
      setLoading(false);
      return;
    }

    const unsubEvents = subscribeEvents(
      (data) => {
        setEvents(mergeWithOfficialEvents(data));
        setUsingFallbackEvents(data.length === 0);
        setLoading(false);
      },
      () => {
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
  }, [user]);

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
    throw new Error('useSymposiumData must be used within SymposiumDataProvider');
  }
  return ctx;
}
