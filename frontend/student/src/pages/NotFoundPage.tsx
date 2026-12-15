import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ZigZagReveal } from '../components/ZigZagReveal';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#02040a] px-4 text-center text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.48) 0%, rgba(14,165,233,0.34) 55%, transparent 80%)',
        }}
      />

      <ZigZagReveal direction="left" immediate>
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-6 rounded-full bg-gradient-to-tr from-blue-600 via-blue-400 to-cyan-400 p-[2px]">
            <Logo size="lg" className="border-0" />
          </div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
            Error 404
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Page <span className="text-cyber-gradient">Not Found</span>
          </h1>
          <p className="mt-3 max-w-md text-sm text-zinc-400">
            The page you requested does not exist on the Tech Fest 2027 platform.
          </p>
          <Link
            to="/"
            className="btn-cinematic mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-7 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </ZigZagReveal>
    </div>
  );
};
