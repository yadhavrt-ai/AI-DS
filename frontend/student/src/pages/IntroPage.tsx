import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { ImageClipReveal } from '../components/CinematicMotion';
import { ZigZagReveal } from '../components/ZigZagReveal';

type IntroPhase = 'video' | 'leaving' | 'college';

function detectMobilePortrait(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches;
}

export const IntroPage: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [phase, setPhase] = useState<IntroPhase>('video');
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isMobilePortrait, setIsMobilePortrait] = useState<boolean>(detectMobilePortrait);

  useEffect(() => {
    document.title = 'AIQUBIT 2027 — College Symposium';
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
    const update = () => setIsMobilePortrait(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const videoSrc = isMobilePortrait
    ? '/videos/aiqubit-intro-mobile.mp4'
    : '/videos/aiqubit-intro.mp4';

  const transitionToCollege = () => {
    setPhase((prev) => (prev === 'college' ? 'college' : 'leaving'));
  };

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = setTimeout(() => {
      setPhase('college');
    }, 400);
    return () => clearTimeout(timer);
  }, [phase]);

  // Ensure intro video never stalls longer than ~5 seconds on slow networks
  useEffect(() => {
    if (phase !== 'video' || autoplayBlocked) return;
    const maxTimer = setTimeout(() => {
      transitionToCollege();
    }, 5300);
    return () => clearTimeout(maxTimer);
  }, [phase, autoplayBlocked]);

  useEffect(() => {
    if (phase !== 'video') return;
    const video = videoRef.current;
    if (!video) return;

    const attemptPlay = async () => {
      try {
        video.muted = true;
        await video.play();
        setAutoplayBlocked(false);
      } catch {
        setAutoplayBlocked(true);
      }
    };

    attemptPlay();
  }, [phase, videoSrc]);

  const handleManualPlay = async () => {
    const video = videoRef.current;
    if (!video) {
      transitionToCollege();
      return;
    }
    try {
      video.muted = true;
      await video.play();
      setAutoplayBlocked(false);
    } catch {
      transitionToCollege();
    }
  };

  const handleEnterSymposium = () => {
    navigate('/symposium');
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-black text-white">
      {phase !== 'college' && (
        <div
          className={`intro-overlay ${phase === 'leaving' ? 'is-leaving' : ''}`}
          aria-label="AIQUBIT Animated Intro"
        >
          <video
            key={videoSrc}
            ref={videoRef}
            autoPlay
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            controlsList="nodownload noplaybackrate nofullscreen"
            preload="auto"
            onContextMenu={(e) => e.preventDefault()}
            onEnded={transitionToCollege}
            onError={transitionToCollege}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>

          {autoplayBlocked && phase === 'video' && (
            <button
              type="button"
              onClick={handleManualPlay}
              className="absolute z-10 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cyan-400/60 bg-black/85 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(37,99,235,0.5)] backdrop-blur-md hover:bg-black"
            >
              <Play className="h-4 w-4 text-cyan-300" />
              Play AIQUBIT Intro
            </button>
          )}
        </div>
      )}

      {phase === 'college' && (
        <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4 py-12 text-center sm:px-6 lg:px-8">
          {/* Electric Blue & Cyan Glowing Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, rgba(37,99,235,0.48) 0%, rgba(14,165,233,0.34) 48%, rgba(0,0,0,0) 78%)',
            }}
          />

          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center">
            {/* 1. Left: College Logo at Top Center */}
            <ZigZagReveal direction="left" delayMs={40} immediate>
              <ImageClipReveal immediate delay={0.05}>
                <div className="mx-auto mb-8 flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-cyan-400/55 bg-white p-4 shadow-[0_0_48px_rgba(37,99,235,0.45)] sm:h-48 sm:w-48 sm:p-5">
                  <img
                    src="/images/college-logo.png"
                    alt="Karpagam Academy of Higher Education Logo"
                    className="h-full w-full object-contain"
                  />
                </div>
              </ImageClipReveal>
            </ZigZagReveal>

            {/* 2. Right: College Name */}
            <ZigZagReveal direction="right" delayMs={140} immediate>
              <h1 className="break-words font-display text-xl font-extrabold tracking-[0.08em] text-white drop-shadow-[0_0_24px_rgba(37,99,235,0.4)] sm:text-4xl sm:tracking-[0.12em] md:text-5xl">
                KARPAGAM ACADEMY OF HIGHER EDUCATION
              </h1>
            </ZigZagReveal>

            {/* 3. Left: Department Name */}
            <ZigZagReveal direction="left" delayMs={240} immediate>
              <p className="mt-4 break-words font-display text-xs font-semibold tracking-[0.12em] text-blue-200 sm:text-lg sm:tracking-[0.18em] md:text-xl">
                DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND DATA SCIENCE
              </p>
            </ZigZagReveal>

            {/* 4. Right: Association Text */}
            <ZigZagReveal direction="right" delayMs={340} immediate>
              <p className="mt-4 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-300 bg-clip-text font-display text-xs font-bold tracking-[0.28em] text-transparent uppercase sm:text-sm">
                IN ASSOCIATION WITH AIQUBIT
              </p>
            </ZigZagReveal>

            {/* 5. Left: Enter Symposium Button */}
            <ZigZagReveal direction="left" delayMs={440} immediate>
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={handleEnterSymposium}
                  className="btn-cinematic group relative inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full border border-cyan-300/60 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-10 py-4 font-display text-sm font-bold tracking-[0.2em] text-white uppercase shadow-[0_0_38px_rgba(37,99,235,0.55)] hover:border-cyan-200 hover:shadow-[0_0_55px_rgba(34,211,238,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 sm:px-12 sm:text-base"
                >
                  <span>EXPLORE SYMPOSIUM</span>
                  <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </ZigZagReveal>
          </div>
        </section>
      )}
    </div>
  );
};
