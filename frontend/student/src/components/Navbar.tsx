import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, ClipboardCheck, LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { label: 'Home', hash: '#home', sectionId: 'home' },
  { label: 'Events', hash: '#events', sectionId: 'events' },
  { label: 'Timeline', hash: '#timeline', sectionId: 'timeline' },
  { label: 'Registration', hash: '#process', sectionId: 'process' },
  { label: 'Team', hash: '#coordinators', sectionId: 'coordinators' },
  { label: 'Contact', hash: '#contact', sectionId: 'contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (location.pathname.startsWith('/symposium/events')) {
      setActiveSection('events');
      return;
    }
    if (location.pathname !== '/symposium') {
      setActiveSection('');
      return;
    }

    const ids = NAV_ITEMS.map((i) => i.sectionId);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  const handleNavClick = (hash: string) => {
    setMobileOpen(false);
    const targetId = hash.replace('#', '');
    setActiveSection(targetId);

    if (location.pathname !== '/symposium') {
      navigate(`/symposium${hash}`);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    showToast('Logged out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-blue-500/20 bg-[#02050e]/85 backdrop-blur-xl">
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: 'left' }}
        className="h-[2px] w-full bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-400"
      />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/symposium"
          onClick={() => handleNavClick('#home')}
          className="group flex items-center gap-3"
        >
          <Logo
            size="sm"
            className="border-cyan-400/50 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-wider text-white">
              Tech Fest <span className="text-cyber-gradient">2027</span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              College Symposium
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              (location.pathname === '/symposium' ||
                location.pathname.startsWith('/symposium/events')) &&
              activeSection === item.sectionId;
            return (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleNavClick(item.hash)}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                  isActive
                    ? 'bg-blue-500/15 text-cyan-300'
                    : 'text-zinc-300 hover:bg-blue-500/10 hover:text-cyan-200'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbarActivePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated && (
            <Link
              to="/my-registrations"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                location.pathname === '/my-registrations'
                  ? 'border-cyan-400/55 bg-cyan-500/15 text-cyan-200'
                  : 'border-blue-500/20 text-zinc-300 hover:border-cyan-400/45 hover:text-white'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-cyan-300" />
              My Passes
            </Link>
          )}

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              title={user?.email ?? 'Logout'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/25 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-red-400/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          )}

          <Link
            to="/register"
            className="btn-cinematic inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-5 py-2 text-sm font-semibold text-white shadow-[0_0_24px_rgba(37,99,235,0.45)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            Register Now
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-blue-500/30 p-2 text-white lg:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-blue-500/20 bg-[#030712] lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {user?.email && (
                <div className="mb-2 rounded-lg border border-blue-500/20 bg-black/50 px-3 py-2 text-xs text-zinc-400">
                  Signed in as <span className="text-white">{user.email}</span>
                </div>
              )}

              {NAV_ITEMS.map((item) => {
                const isActive =
                  (location.pathname === '/symposium' ||
                    location.pathname.startsWith('/symposium/events')) &&
                  activeSection === item.sectionId;
                return (
                  <button
                    key={item.hash}
                    type="button"
                    onClick={() => handleNavClick(item.hash)}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                      isActive
                        ? 'bg-blue-500/15 text-cyan-300'
                        : 'text-zinc-200 hover:bg-blue-500/10 hover:text-cyan-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <div className="mt-3 flex flex-col gap-2 border-t border-blue-500/20 pt-3">
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Register Now
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                {isAuthenticated && (
                  <Link
                    to="/my-registrations"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-blue-500/25 px-5 py-2.5 text-sm font-medium text-cyan-200"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    My Registrations
                  </Link>
                )}
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-medium text-red-300"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
