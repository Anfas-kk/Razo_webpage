import React, { useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { assetUrl } from '../utils/assetUrl';
import { prefersReducedMotion, useRevealOnScroll } from '../utils/scroll';

export default function AboutSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);

  useRevealOnScroll(sectionRef);

  // Auto-play muted loop only while section is near/in viewport (respecting reduced motion)
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    video.muted = true;

    if (prefersReducedMotion()) {
      video.pause();
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      video.play().catch(() => { });
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!video) return;
        if (entry.isIntersecting) {
          if (!userPausedRef.current) {
            video.play().catch(() => { });
          }
        } else {
          video.pause();
        }
      },
      { rootMargin: '200px 0px', threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => { });
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };


  const alphaMaskStyle = {
    WebkitMaskImage:
      'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.65) 14%, #000 28%, #000 72%, rgba(0,0,0,0.65) 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 8%, #000 92%, transparent 100%)',
    WebkitMaskComposite: 'source-in',
    maskImage:
      'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.65) 14%, #000 28%, #000 72%, rgba(0,0,0,0.65) 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 8%, #000 92%, transparent 100%)',
    maskComposite: 'intersect'
  };

  return (
    <section
      ref={sectionRef}
      id="razo-our-story"
      className="py-24 sm:py-32 bg-[#120719] text-[#F6F1E8] border-b border-[#E5C99B]/15 relative overflow-hidden scroll-mt-20 about-section"
    >
      {/* Subtle Ambient Velvet Lighting */}
      <div
        className="absolute inset-0 pointer-events-none opacity-35 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#2D0D3F] via-[#120719] to-[#120719]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 about-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

          {/* Left Column: Editorial Brand Narrative & Founder Legacy */}
          <div className="lg:col-span-5 space-y-6 text-left reveal-fade-up about-narrative">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E5C99B]/35 bg-[#1A0A26] text-[#E5C99B] text-[10px] sm:text-xs uppercase tracking-[0.25em] font-medium about-eyebrow-badge">
              <Sparkles className="w-3.5 h-3.5 about-sparkle-icon" />
              <span className="about-eyebrow-text">Our Story & Heritage</span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-5xl text-[#F6F1E8] font-light uppercase tracking-wide leading-tight about-title">
              More Than a Jewel, <span className="text-[#E5C99B] italic about-title-accent">A Story.</span>
            </h2>

            <div className="space-y-4 text-xs sm:text-sm text-[#F6F1E8]/75 font-sans leading-relaxed about-story-text">
              <p className="about-paragraph about-paragraph-intro">
                Founded by <strong className="text-[#E5C99B] founder-highlight">{BRAND_INFO.founder}</strong> in the historic jewellery trading city of Kozhikode, <strong className="text-[#E5C99B] brand-highlight">RAZO DIAMONDS</strong> was established with a singular vision: to liberate fine diamonds from excessive metal bulk.
              </p>
              <p className="about-paragraph about-paragraph-craft">
                Traditional jewellery often obscures the stone with heavy settings. At RAZO, our craftsmen obsess over every millimeter of metal, engineering lightweight prongs and delicate architectural lines so that each diamond captures maximum light and movement.
              </p>
              <p className="font-editorial italic text-base sm:text-lg text-[#E5C99B] pt-1 about-quote">
                "Every diamond represents a story waiting to unfold—a promise, a milestone, an intimate memory preserved forever."
              </p>
            </div>

            {/* Founder Note */}
            <div className="pt-6 border-t border-[#E5C99B]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 about-founder-note">
              <div className="about-founder-info">
                <h3 className="font-cinzel text-sm sm:text-base font-bold text-[#F6F1E8] founder-name">
                  {BRAND_INFO.founder}
                </h3>
                <p className="text-xs text-[#E5C99B] uppercase tracking-wider founder-role">
                  {BRAND_INFO.role} · RAZO DIAMONDS
                </p>
              </div>

              <span className="self-start sm:self-auto text-xs font-mono text-[#E5C99B] border border-[#E5C99B]/30 px-3 py-1 rounded-full bg-[#1A0A26] atelier-tag">
                Kozhikode Atelier
              </span>
            </div>
          </div>

          {/* Right Column: Alpha-Feathered, Color-Harmonized Looping Atelier Film */}
          <div className="lg:col-span-7 reveal-fade-up about-media">
            <div
              onClick={togglePlayback}
              style={alphaMaskStyle}
              className="relative aspect-video overflow-hidden group cursor-pointer about-video-frame"
            >
              <video
                ref={videoRef}
                src={assetUrl('/assets/story/VN20261202_154911.mp4')}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="RAZO DIAMONDS Atelier Craftsmanship Story Film"
                className="w-full h-full object-cover object-center scale-[1.03] brightness-[0.95] contrast-[1.08] saturate-[0.82] transition-transform duration-700 group-hover:scale-[1.05] about-story-video"
              />

              {/* Subtle Royal Plum Hue Harmonizer (melts cool steel tones into RAZO aubergine) */}
              <div
                className="absolute inset-0 pointer-events-none bg-[#4A1C6B]/45 mix-blend-color"
                aria-hidden="true"
              />

              {/* Soft Champagne Center Highlight for Diamond Brilliance */}
              <div
                className="absolute inset-0 pointer-events-none mix-blend-screen opacity-20"
                style={{
                  background: 'radial-gradient(circle at 50% 50%, rgba(229, 201, 155, 0.28) 0%, transparent 60%)'
                }}
                aria-hidden="true"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
