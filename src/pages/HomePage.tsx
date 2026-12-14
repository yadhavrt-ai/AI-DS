import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSymposiumData } from '../context/SymposiumDataContext';
import { Navbar } from '../components/Navbar';
import { BackToTopButton } from '../components/CinematicMotion';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { EventsSection } from '../components/EventsSection';
import { EventTimelineSection } from '../components/EventTimelineSection';
import { PrizePoolSection } from '../components/PrizePoolSection';
import { RegistrationProcessSection } from '../components/RegistrationProcessSection';
import { CoordinatorsSection } from '../components/CoordinatorsSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';

export const HomePage: React.FC = () => {
  const { events, coordinators, prizes, settings, loading } = useSymposiumData();
  const location = useLocation();

  useEffect(() => {
    document.title = 'Tech Fest 2027 — Symposium Portal';
  }, []);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
    return () => clearTimeout(timer);
  }, [location.hash]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02040a] text-white">
      <Navbar />

      <main>
        <HeroSection settings={settings} />
        <AboutSection events={events} settings={settings} />
        <EventsSection events={events} settings={settings} loading={loading} />
        <EventTimelineSection events={events} settings={settings} />
        <PrizePoolSection prizes={prizes} events={events} />
        <RegistrationProcessSection />
        <CoordinatorsSection coordinators={coordinators} events={events} />
        <ContactSection settings={settings} />
      </main>

      <Footer settings={settings} />
      <BackToTopButton />
    </div>
  );
};
