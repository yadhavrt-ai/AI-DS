import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCog,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Settings,
  Trophy,
  Users,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { OverviewTab } from '../components/admin/OverviewTab';
import { RegistrationsTab } from '../components/admin/RegistrationsTab';
import { EventsTab } from '../components/admin/EventsTab';
import { CoordinatorsTab } from '../components/admin/CoordinatorsTab';
import { PrizesTab } from '../components/admin/PrizesTab';
import { SettingsTab } from '../components/admin/SettingsTab';
import { useAuth } from '../context/AuthContext';
import { useSymposiumData } from '../context/SymposiumDataContext';
import { useToast } from '../context/ToastContext';
import {
  subscribeAllPrizes,
  subscribeRegistrations,
} from '../services/firestoreService';
import type { PrizeDistribution, RegistrationRecord } from '../types';

type AdminTab =
  | 'overview'
  | 'registrations'
  | 'events'
  | 'coordinators'
  | 'prizes'
  | 'settings';

const TABS: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'registrations', label: 'Registrations', icon: ClipboardList },
  { id: 'events', label: 'Events', icon: CalendarCog },
  { id: 'coordinators', label: 'Coordinators', icon: Users },
  { id: 'prizes', label: '₹50,000 Prizes', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [allPrizes, setAllPrizes] = useState<PrizeDistribution[]>([]);

  const { profile, logoutAdmin } = useAuth();
  const { events, coordinators, settings } = useSymposiumData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubRegs = subscribeRegistrations(
      (data) => setRegistrations(data),
      (err) => showToast(`Registrations error: ${err.message}`, 'error')
    );
    const unsubPrizes = subscribeAllPrizes(
      (data) => setAllPrizes(data),
      (err) => showToast(`Prizes error: ${err.message}`, 'error')
    );
    return () => {
      unsubRegs();
      unsubPrizes();
    };
  }, [showToast]);

  const handleLogout = async () => {
    await logoutAdmin();
    showToast('Signed out from Admin Dashboard.', 'info');
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Admin Header */}
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-black/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <div>
              <div className="font-display text-base font-bold tracking-wider text-white">
                AIQUBIT ADMIN
              </div>
              <div className="text-[11px] text-zinc-400">
                Signed in as {profile?.email}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/symposium"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/30 hover:text-white"
            >
              Public Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-2">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? tab.id === 'prizes'
                        ? 'bg-[#D4AF37] text-black'
                        : 'bg-white text-black'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <OverviewTab registrations={registrations} events={events} />
        )}
        {activeTab === 'registrations' && (
          <RegistrationsTab registrations={registrations} events={events} />
        )}
        {activeTab === 'events' && (
          <EventsTab events={events} coordinators={coordinators} />
        )}
        {activeTab === 'coordinators' && (
          <CoordinatorsTab coordinators={coordinators} events={events} />
        )}
        {activeTab === 'prizes' && (
          <PrizesTab prizes={allPrizes} events={events} />
        )}
        {activeTab === 'settings' && <SettingsTab settings={settings} />}
      </main>
    </div>
  );
};
