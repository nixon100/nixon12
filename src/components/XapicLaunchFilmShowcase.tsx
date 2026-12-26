import React, { useEffect, useRef } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';

interface XapicLaunchFilmShowcaseProps {
  onOpenClubModal: () => void;
  onExploreCollection: () => void;
  isClubMember: boolean;
}

const RING_COUNT = 3;

export const XapicLaunchFilmShowcase: React.FC<XapicLaunchFilmShowcaseProps> = ({
  onOpenClubModal,
  onExploreCollection,
  isClubMember,
}) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const ringRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Smooth playback management when entering/leaving viewport
  useEffect(() => {
    const videoEl = videoRef.current;
    const runwayEl = runwayRef.current;
    if (!videoEl || !runwayEl) return;

    videoEl.playbackRate = 0.92;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.02 }
    );

    observer.observe(runwayEl);
    return () => observer.disconnect();
  }, []);

  // Cinema-grade 60fps LERP-damped scroll choreography + subtle pointer parallax
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let isRunning = false;

    let targetP = 0;
    let currentP = 0;
    let targetEntry = 0;
    let currentEntry = 0;
    let targetMx = 0;
    let targetMy = 0;
    let currentMx = 0;
    let currentMy = 0;

    const readTargets = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const vh = window.innerHeight || 840;
      const stickyTravel = Math.max(1, runway.offsetHeight - vh);

      targetEntry = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.85)));
      targetP = Math.max(0, Math.min(1, -rect.top / stickyTravel));
    };

    const applyVisuals = (p: number, entry: number, mx: number, my: number) => {
      const videoWrap = videoWrapRef.current;
      const aura = auraRef.current;
      const reveal = revealRef.current;
      const hint = hintRef.current;
      const progressBar = progressBarRef.current;
      if (!videoWrap || !reveal) return;

      if (media.matches) {
        videoWrap.style.transform = 'translate3d(0, 0, 0) scale(1)';
        videoWrap.style.opacity = p > 0.6 ? '0.18' : '1';
        videoWrap.style.filter = 'contrast(1.08) saturate(1.1) brightness(1.02)';
        reveal.style.transform = 'translate3d(0, 0, 0) scale(1)';
        reveal.style.opacity = p > 0.5 ? '1' : '0';
        reveal.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
        if (hint) hint.style.opacity = '0';
        if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
        return;
      }

      // Keep video crisp & sharp (max ~1.38x gentle cinema push-in instead of blurry over-zoom)
      const smoothEntry = 1 - Math.pow(1 - entry, 3);
      const cinemaEase = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const videoScale = 0.94 + smoothEntry * 0.06 + cinemaEase * 0.36;

      // Gentle silk fade-out & subtle optical defocus as the crisp serif finale emerges
      const fadeRaw = Math.max(0, Math.min(1, (p - 0.5) / 0.36));
      const fadeEase = fadeRaw * fadeRaw * (3 - 2 * fadeRaw);
      const videoOpacity = (0.25 + smoothEntry * 0.75) * (1 - fadeEase * 0.94);
      const blurPx = fadeEase * 8;

      const shiftX = mx * 12;
      const shiftY = my * 8;

      videoWrap.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(${videoScale.toFixed(4)})`;
      videoWrap.style.opacity = Math.max(0, videoOpacity).toFixed(4);
      videoWrap.style.filter =
        blurPx > 0.15
          ? `contrast(1.08) saturate(1.12) brightness(1.03) blur(${blurPx.toFixed(2)}px)`
          : 'contrast(1.08) saturate(1.12) brightness(1.03)';

      if (aura) {
        const auraScale = 0.85 + smoothEntry * 0.15 + cinemaEase * 0.45;
        const auraOpacity = 0.18 + Math.sin(p * Math.PI) * 0.32;
        aura.style.transform = `translate3d(${(-shiftX * 0.8).toFixed(2)}px, ${(-shiftY * 0.8).toFixed(2)}px, 0) scale(${auraScale.toFixed(4)})`;
        aura.style.opacity = auraOpacity.toFixed(4);
      }

      for (let i = 0; i < RING_COUNT; i++) {
        const ring = ringRefs.current[i];
        if (!ring) continue;
        const rawCycle = (p * 1.65 + i / RING_COUNT) % 1;
        const ringScale = 0.28 + Math.pow(rawCycle, 1.55) * 1.95;
        const ringOpacity = Math.sin(rawCycle * Math.PI) * (0.14 + smoothEntry * 0.18);
        ring.style.transform = `translate3d(0, 0, 0) scale(${ringScale.toFixed(4)})`;
        ring.style.opacity = Math.max(0, ringOpacity).toFixed(4);
      }

      // Ultra-crisp HTML typography finale reveal
      const revealRaw = Math.max(0, Math.min(1, (p - 0.52) / 0.34));
      const revealEase = 1 - Math.pow(1 - revealRaw, 3);
      const revealY = (1 - revealEase) * 28;
      const revealScale = 0.94 + revealEase * 0.06;
      reveal.style.transform = `translate3d(0, ${revealY.toFixed(2)}px, 0) scale(${revealScale.toFixed(4)})`;
      reveal.style.opacity = revealEase.toFixed(4);
      reveal.style.pointerEvents = revealEase > 0.45 ? 'auto' : 'none';

      if (hint) {
        const hintAlpha = smoothEntry * Math.max(0, 1 - p / 0.14);
        hint.style.opacity = hintAlpha.toFixed(4);
      }

      if (progressBar) {
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    const tick = () => {
      const lerp = 0.09;
      currentP += (targetP - currentP) * lerp;
      currentEntry += (targetEntry - currentEntry) * lerp;
      currentMx += (targetMx - currentMx) * 0.06;
      currentMy += (targetMy - currentMy) * 0.06;

      applyVisuals(currentP, currentEntry, currentMx, currentMy);

      const settled =
        Math.abs(targetP - currentP) < 0.0004 &&
        Math.abs(targetEntry - currentEntry) < 0.0004 &&
        Math.abs(targetMx - currentMx) < 0.0005 &&
        Math.abs(targetMy - currentMy) < 0.0005;

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentP = targetP;
        currentEntry = targetEntry;
        currentMx = targetMx;
        currentMy = targetMy;
        applyVisuals(currentP, currentEntry, currentMx, currentMy);
        isRunning = false;
        rafId = 0;
      }
    };

    const kick = () => {
      readTargets();
      if (!isRunning) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetMx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      targetMy = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      if (!isRunning) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    readTargets();
    currentP = targetP;
    currentEntry = targetEntry;
    applyVisuals(currentP, currentEntry, 0, 0);

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div id="launchFilmSection" className="w-full bg-[#000000]">
      {/* Seamless Silk Transition from Ivory Canvas to Pure Cinema Black */}
      <div
        aria-hidden="true"
        className="w-full h-16 sm:h-24 bg-gradient-to-b from-[#FAFAF8] via-[#1C1B19] to-[#000000]"
      />

      <div ref={runwayRef} className="relative w-full h-[230vh] bg-[#000000]">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#000000] flex items-center justify-center">
          {/* Ambient Champagne-Silver Optical Aura */}
          <div
            ref={auraRef}
            aria-hidden="true"
            className="absolute w-[72vmin] h-[72vmin] rounded-full pointer-events-none will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(197,176,139,0.22) 40%, rgba(0,0,0,0) 74%)',
              filter: 'blur(52px)',
            }}
          />

          {/* Subtle Concentric Depth Rings */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            {Array.from({ length: RING_COUNT }).map((_, index) => (
              <div
                key={index}
                ref={(el) => {
                  ringRefs.current[index] = el;
                }}
                className="absolute w-[64vmin] h-[64vmin] rounded-full will-change-transform"
                style={{
                  border:
                    index % 2 === 0
                      ? '1px solid rgba(255, 255, 255, 0.14)'
                      : '1px solid rgba(197, 176, 139, 0.24)',
                }}
              />
            ))}
          </div>

          {/* Edge-to-Edge Seamless Cinema Stage (Zero Side Letterbox Bars) */}
          <div
            ref={videoWrapRef}
            className="relative z-10 w-full h-full flex items-center justify-center will-change-transform origin-center pointer-events-none"
          >
            <div
              className="relative w-full h-full max-w-[1680px] flex items-center justify-center"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 88% 88% at 50% 50%, #000000 68%, rgba(0,0,0,0.45) 86%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 88% 88% at 50% 50%, #000000 68%, rgba(0,0,0,0.45) 86%, transparent 100%)',
              }}
            >
              <video
                ref={videoRef}
                className="w-full h-full object-contain bg-[#000000]"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster="/assets/aistudio/xapic-launch-poster.jpg"
                aria-label="XAPIC.IN 3D Glass Sphere Launch Film"
              >
                <source src="/assets/aistudio/xapic-launch-film.mp4" type="video/mp4" />
                <source
                  src="/assets/aistudio/390fbc4e-1c79-4812-bf8f-717be13a55b2_1a6afaf4.mov"
                  type="video/quicktime"
                />
              </video>
            </div>
          </div>

          {/* Soft Top & Bottom Cinema Vignettes for Infinite Depth */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#000000] via-[#000000]/50 to-transparent z-10 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#000000] via-[#000000]/55 to-transparent z-10 pointer-events-none"
          />

          {/* Emerging High-Resolution Couture Reveal Behind the Film */}
          <div
            ref={revealRef}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 will-change-transform opacity-0 pointer-events-none"
          >
            <p className="text-[11px] font-medium tracking-[0.28em] uppercase text-[#C5B08B] mb-4">
              Official Maison Film · Tiruppur Atelier
            </p>
            <h3 className="maison-serif italic font-normal leading-[1.04] text-4xl sm:text-6xl lg:text-[76px] text-[#FFFFFF] max-w-3xl">
              Crafted Beyond Seasons
            </h3>
            <div className="w-24 h-px bg-[#C5B08B]/60 my-6" />
            <p className="text-sm sm:text-[15px] text-[#D8D5CE] max-w-lg leading-relaxed">
              Live preview open now — pure 220 GSM Tiruppur combed cotton ahead of the full
              collection release.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={onOpenClubModal}
                className="inline-flex items-center gap-2.5 bg-[#FFFFFF] hover:bg-[#EDEAE2] text-[#000000] px-7 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{isClubMember ? 'Club Privilege Active' : 'Unlock 15% Atelier Pass'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex items-center gap-2 border border-white/35 hover:border-[#C5B08B] text-[#FFFFFF] hover:text-[#C5B08B] px-7 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Return to Collections</span>
              </button>
            </div>
          </div>

          {/* Minimal Scroll Cue */}
          <div
            ref={hintRef}
            aria-hidden="true"
            className="absolute bottom-8 inset-x-0 z-20 flex flex-col items-center gap-1.5 text-white/75 pointer-events-none"
          >
            <span className="text-[10px] font-medium tracking-[0.26em] uppercase">
              Scroll to Experience Film
            </span>
            <ChevronDown className="w-4 h-4 opacity-80 stroke-[1.4]" />
          </div>

          {/* Ultra-Thin Bottom Cinema Progress Hairline */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-[2px] bg-white/10 z-20 pointer-events-none"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#C5B08B] origin-left will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      {/* Seamless Silk Transition from Pure Cinema Black Back to Ivory Canvas */}
      <div
        aria-hidden="true"
        className="w-full h-16 sm:h-24 bg-gradient-to-b from-[#000000] via-[#1C1B19] to-[#FAFAF8]"
      />
    </div>
  );
};
