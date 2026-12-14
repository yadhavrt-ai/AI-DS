import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail } from 'lucide-react';
import { Logo } from './Logo';
import { SYMPOSIUM_SUPPORT_EMAIL } from '../lib/seedData';
import type { SymposiumSettings } from '../types';

interface FooterProps {
  settings: SymposiumSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const supportEmail = settings.contactEmail || SYMPOSIUM_SUPPORT_EMAIL;
  const formattedDate = (() => {
    const d = new Date(settings.eventDate);
    if (Number.isNaN(d.getTime())) return '12 February 2027';
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();

  return (
    <footer className="no-print bg-[#020206] py-12 text-zinc-400">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex items-center gap-3.5">
          <Logo size="sm" className="border-cyan-400/30" />
          <div>
            <div className="font-display text-base font-bold tracking-wider text-white">
              Tech Fest 2027
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-blue-300" />
                {formattedDate}
              </span>
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-cyan-300"
              >
                <Mail className="h-3.5 w-3.5 text-cyan-300" />
                {supportEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <Link to="/symposium" className="hover:text-white">
            Home
          </Link>
          <Link to="/" className="hover:text-white">
            Intro
          </Link>
          <Link to="/symposium/events" className="hover:text-white">
            Events
          </Link>
          <a href="/symposium#timeline" className="hover:text-white">
            Timeline
          </a>
          <a href="/symposium#prize-pool" className="hover:text-white">
            Prize Pool
          </a>
          <a href="/symposium#coordinators" className="hover:text-white">
            Team
          </a>
          <Link to="/register" className="hover:text-cyan-300">
            Register
          </Link>
          <Link to="/my-registrations" className="hover:text-cyan-300">
            My Passes
          </Link>
        </div>

        <div className="text-xs text-zinc-500">
          © 2027 Tech Fest. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
