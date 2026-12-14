import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { BackToTopButton } from '../components/CinematicMotion';
import { EventsSection } from '../components/EventsSection';
import { Footer } from '../components/Footer';
import { useSymposiumData } from '../context/SymposiumDataContext';

export const EventsPage: React.FC = () => {
  const { events, settings, loading } = useSymposiumData();
  const [searchParams] = useSearchParams();
  const selectedParam = searchParams.get('selected') ?? undefined;

  useEffect(() => {
    document.title = 'Tech Fest 2027 — Events';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02040a] text-white">
      <Navbar />
      <main>
        <EventsSection
          events={events}
          settings={settings}
          loading={loading}
          initialSelectedId={selectedParam}
        />
      </main>
      <Footer settings={settings} />
      <BackToTopButton />
    </div>
  );
};
